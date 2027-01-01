# Собирает каталоги игр из открытой базы LaunchBox
import json, os, urllib.request, zipfile
import xml.etree.ElementTree as ET

PLATFORMS = {'nintendo switch 2':'switch2', 'nintendo switch':'switch', 'sony playstation 4':'ps4', 'sony playstation 5':'ps5', 'windows':'steam', 'sony playstation vita':'vita'}
TYPES = ['Box - Front', 'Box - Back', 'Box - Spine', ('Cart - Front', 'Disc')]
SHOT = 'Screenshot - Gameplay'
REGIONS = ['North America', 'United States', 'World', 'Europe', None]

if not os.path.exists('Metadata.zip'):
    req = urllib.request.Request('https://gamesdb.launchbox-app.com/Metadata.zip', headers={'User-Agent':'game-shelf'})
    with urllib.request.urlopen(req) as r, open('Metadata.zip','wb') as f:
        while chunk := r.read(1 << 20):
            f.write(chunk)

games, images, info, shots = {}, {}, {}, {}
with zipfile.ZipFile('Metadata.zip') as z, z.open('Metadata.xml') as xml:
    context = ET.iterparse(xml, events=('start','end'))
    _, root = next(context)
    for event, e in context:
        if event != 'end' or e.tag not in ('Game','GameImage'):
            continue
        gid = e.findtext('DatabaseID')
        if e.tag == 'Game':
            plat = PLATFORMS.get((e.findtext('Platform') or '').lower())
            if plat:
                info[gid] = [(e.findtext('Overview') or '')[:800], e.findtext('Developer') or '', (e.findtext('ReleaseDate') or '')[:10]]
                games[gid] = (plat, e.findtext('Name'), int(e.findtext('CommunityRatingCount') or 0))
        elif gid in games:
            kind, region = e.findtext('Type'), e.findtext('Region')
            rank = REGIONS.index(region) if region in REGIONS else len(REGIONS)
            if kind == SHOT and len(shots.setdefault(gid, [])) < 5:
                shots[gid].append(e.findtext('FileName'))
            for slot, wanted in enumerate(TYPES):
                if kind == wanted or (isinstance(wanted, tuple) and kind in wanted):
                    best = images.setdefault(gid, {})
                    if slot not in best or rank < best[slot][0]:
                        best[slot] = (rank, e.findtext('FileName'))
        root.clear()

os.makedirs('data', exist_ok=True)
for plat in PLATFORMS.values():
    rows = []
    for gid, (p, name, votes) in games.items():
        pics = images.get(gid, {})
        if p == plat and (0 in pics or plat=='switch2' or 'edition' in (name or '').lower()):
            files = [pics[i][1] if i in pics else 0 for i in range(4)]
            rows.append((1 in pics, votes, [gid, name] + files))
    rows.sort(key=lambda r: (not r[0], -r[1]))   # сначала с задней обложкой и популярные
    assert rows, 'нет игр для ' + plat
    with open(f'data/{plat}.json','w',encoding='utf-8') as f:
        json.dump([r[2] for r in rows], f, ensure_ascii=False, separators=(',',':'))
    print(plat, len(rows))

os.makedirs('data/info', exist_ok=True)
parts = [{} for _ in range(200)]
for gid in games:
    if 0 in images.get(gid, {}):
        parts[int(gid) % 200][gid] = info[gid] + [shots.get(gid, [])]
for n, part in enumerate(parts):
    with open(f'data/info/{n}.json','w',encoding='utf-8') as f:
        json.dump(part, f, ensure_ascii=False, separators=(',',':'))

# свои звуки из корня репозитория попадают на сайт
import shutil
for n in ('tear', 'open', 'take', 'page', 'close'):
    if os.path.exists(n + '.mp3'):
        shutil.copy(n + '.mp3', 'data/')

# настоящие 3D-модели консолей: положи файлы .glb в корень репозитория
os.makedirs('data/models', exist_ok=True)
for n in ('switch','oled','lite','switch2','ps4slim','ps4pro','ps5','ps5pro','pc','vita'):
    if os.path.exists(n + '.glb'):
        shutil.copy(n + '.glb', 'data/models/')
import json
from pathlib import Path
data=Path('data')
tables={k:json.loads((data/(k+'.json')).read_text(encoding='utf8')) for k in ('ps5','ps4','steam','switch','vita','switch2')}
from nintendo import merge,write_catalog
merge(tables,{gid:v[2] for gid,v in info.items()})
write_catalog(tables)
