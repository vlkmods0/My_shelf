"""Merge Nintendo Europe's public game index with LaunchBox art and media."""
import datetime, json, os, re, unicodedata, urllib.request
from pathlib import Path
INDEX='https://search.nintendo-europe.com/en/select?q=*&fq=type:GAME&wt=json&rows=30000&fl=fs_id,title,system_type,image_url_sq_s,pretty_date_s,date_from,publisher,url,physical_version_b,product_code_txt'
# Explicit storefront spellings for existing LaunchBox IDs. Keep saved shelf keys.
STORE_NAMES={'162973': 'Guns, Gore and Cannoli 2',
 '167964': 'Guns, Gore and Cannoli',
 '168500': 'Hello Neighbor Hide and Seek',
 '168515': 'Knights of Pen and Paper +1 Deluxier Edition',
 '168985': 'Omega Labyrinth Life',
 '172323': 'Atelier Ryza: Ever Darkness and the Secret Hideout',
 '196482': 'Fire Emblem: Shadow Dragon & the Blade of Light',
 '209078': 'Sherlock Holmes: Crimes and Punishments',
 '215952': 'The Spirit and the Mouse',
 '417581': 'Dark Nights with Poe and Munro',
 '418907': 'Garbage Pail Kids: Mad Mike & the Quest for Stale Gum',
 '425065': 'Guns and Spurs 2',
 '446786': 'Justin Wack and the Big Time Hack',
 '449390': 'Tombi! Special Edition',
 '450619': 'Piczle Puzzle & Watch Collection',
 '455732': '雨音スイッチ -AmaneSwitch-',
 '456389': 'Suikoden I&II HD Remaster Gate Rune and Dunan Unification Wars',
 '463476': 'Söldner-X: Himmelsstürmer',
 '464813': 'EA SPORTS FC 26',
 '464820': 'EA SPORTS Madden NFL 26',
 '464827': 'Suikoden I&II HD Remaster for Nintendo Switch 2 Gate Rune and '
           'Dunan Unification Wars',
 '467534': 'Sonic Racing: CrossWorlds',
 '467622': 'SHUTEN ORDER - Nintendo Switch 2 Edition',
 '467696': 'WWE 2K25 Standard Edition',
 '467789': '"Run for Money": Hunter VS Runner! Which Side Will You Win With!?',
 '468238': 'Culdcept BEGINS - Nintendo Switch 2 Edition',
 '468828': 'Divinity: Original Sin 2 - Nintendo Switch 2 Edition',
 '468830': 'Tombi! 2: The Evil Swine Return Special Edition',
 '468838': 'Layers of Fear: The Final Masterpiece Edition',
 '470767': 'Tombi! Special Edition',
 '472873': 'Dark Auction – Nintendo Switch 2 Edition',
 '482623': 'Sesame Street: Friends & Fun'}
def edition_key(name):
    clean=unicodedata.normalize('NFC',name.lower().replace('™','').replace('®',''))
    # Preserve qualifiers, including console editions, even if a base game exists.
    return ''.join(c for c in clean if c.isalnum() or c in '+&') or clean.strip()

def add_variants(tables):
    for platform in ('switch','ps4','steam'):
        rows=tables[platform]
        base=next((i for i,r in enumerate(rows) if edition_key(r[1])=='minecraftdungeons'),len(rows)-1)
        for kind in ('Ultimate','Hero'):
            title='Minecraft Dungeons: '+kind+' Edition'
            ident='gs-dungeons-'+kind.lower()
            at=next((i for i,r in enumerate(rows) if edition_key(r[1])==edition_key(title)),None)
            if at is not None:
                rows[at][0]=ident
                if not rows[at][2]:rows[at][2]='@'+kind.lower()
                continue
            release='2021-07-28' if kind=='Ultimate' else ('2020-05-26' if platform=='steam' else '2020-09-08')
            rows.insert(base+1,[ident,title,'@'+kind.lower(),0,0,0,release,'Xbox Game Studios'])

def merge(tables,dates):
    src=os.environ.get('NINTENDO_INDEX')
    with (open(src,'rb') if src else urllib.request.urlopen(INDEX,timeout=90)) as inp:
        response=json.load(inp)['response']
    if len(response['docs'])!=response['numFound']:raise ValueError('Incomplete Nintendo index')
    for plat in ['switch','switch2']:
        output={}
        meta={}
        for d in response['docs']:
            systems=','.join(d.get('system_type',[]))
            if ('nintendoswitch2' if plat=='switch2' else 'nintendoswitch_') not in systems:continue
            name=' '.join(d['title'].replace('™','').replace('®','').split())
            if re.search(r"(?:upgrade pack|deluxe upgrade|friend.s pass|digital soundtrack|soundtrack player|season pass| demo)$",name,re.I):continue
            date=d.get('pretty_date_s','')
            if re.fullmatch(r'\d\d/\d\d/\d{4}',date):date='-'.join(date.split('/')[::-1])
            elif date=='TBD':date=''
            k=edition_key(name)
            if k in meta:continue
            img=d.get('image_url_sq_s','')
            if not img.startswith(('https://www.nintendo.com/','https://assets.nintendo.eu/')):img=''
            meta[k]=['eu'+d['fs_id'],name,img,0,0,0,date,d.get('publisher',''),d.get('url','')]
        if len(meta)<(600 if plat=='switch2' else 15000):raise ValueError('Nintendo platform missing')
        for row in tables[plat]:
            gid,name,*media=row[:6]
            name=name.strip()
            k=edition_key(name)
            if k not in meta and gid in STORE_NAMES:
                alternate=edition_key(STORE_NAMES[gid])
                if alternate in meta and alternate not in output:k=alternate
            if k in output:continue
            if plat=='switch2' and k not in meta and not media[0] and not dates.get(gid):continue
            if k in meta:
                official=meta[k]
                output[k]=[gid,official[1],media[0] or official[2],*media[1:],*official[6:]]
            else:output[k]=[gid,name,*media,dates.get(gid,'')]
        for k,row in meta.items():output.setdefault(k,row)
        if plat=='switch2':
            for row in json.loads(Path('switch2-us.json').read_text(encoding='utf8')):
                output.setdefault(edition_key(row[1]),row)
        tables[plat]=list(output.values())
        print(plat,len(output),'including',len(meta),'Nintendo Europe editions')
def write_catalog(tables):
    add_variants(tables)
    out=Path('data/catalog.js')
    text='window.catalogDate='+json.dumps(datetime.date.today().isoformat())+';\nwindow.gameCatalog='+json.dumps(tables,ensure_ascii=False,separators=(',',':'))+';\n'
    tmp=out.with_suffix('.tmp')
    tmp.write_text(text,encoding='utf8')
    tmp.replace(out)
