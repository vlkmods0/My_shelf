function musicLink(raw){
 let url
 try{url=new URL(raw.trim())}catch{return}
 if(url.protocol!=='https:'||url.username||url.password||url.port)return
 const host=url.hostname.replace(/^www\./,''),path=url.pathname,params=url.searchParams
 const result=(name,src)=>({name,src,link:url.href})
 if(host==='open.spotify.com'){
  const match=path.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([a-zA-Z0-9]{22})\/?$/)
  if(match)return result('Spotify','https://open.spotify.com/embed/'+match[1]+'/'+match[2]+'?theme=0')
 }
 if(['soundcloud.com','m.soundcloud.com','on.soundcloud.com'].includes(host)&&path.length>2)
  return result('SoundCloud','https://w.soundcloud.com/player/?color=%2352edcc&auto_play=false&url='+encodeURIComponent(url.href))
 if(['youtu.be','youtube.com','music.youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host)){
  const id=host==='youtu.be'?path.split('/')[1]:params.get('v')||path.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
  const list=params.get('list'),playlist=/^[\w-]{8,100}$/.test(list||'')
  const root='https://www.youtube-nocookie.com/embed/'
  if(/^[\w-]{11}$/.test(id||''))return result('YouTube',root+id+(playlist?'?list='+list:''))
  if(playlist)return result('YouTube',root+'videoseries?list='+list)
 }
}
const radio=(()=>{
 const player=$('soundOut'),panel=$('tuner'),status=$('soundStatus')
 let type='',capture=null,queue=[],index=0,objectURL='',request=0
 const say=s=>status.textContent=s
 function show(open){
  if(open){releaseMouse();if(G)G.move={}}
  panel.hidden=!open
  $('tune').setAttribute('aria-expanded',String(open))
  if(!open&&$('radio').contains(document.activeElement))document.activeElement.blur()
 }
 function source(name){
  for(const b of document.querySelectorAll('[data-source]')){
   const active=b.dataset.source===name
   b.setAttribute('aria-pressed',String(active));$('from-'+b.dataset.source).hidden=!active
  }
  say('')
 }
 function indicators(){
  $('toggleSong').textContent=type==='tab'?(player.muted?'▶':'Ⅱ'):(player.paused?'▶':'Ⅱ')
  $('toggleSong').title=type==='tab'?'Выключить или включить звук вкладки':'Пауза или воспроизведение'
 }
 function set(name,title){
  type=name;$('station').textContent=title
  $('radio').classList.toggle('connected',!!type)
  $('cut').hidden=$('deck').hidden=!type
  $('toggleSong').hidden=!['tab','local'].includes(type)
  $('tabGain').hidden=type!=='tab'
  $('playlist').hidden=player.hidden=type!=='local'
  $('service').hidden=type!=='link'
  indicators()
 }
 function clear(msg=''){
  request++;$('grabAudio').disabled=false
  const old=capture;capture=null
  if(old)old.getTracks().forEach(t=>{t.onended=null;t.stop()})
  set('','Музыка');player.pause();player.srcObject=null;player.removeAttribute('src')
  player.muted=false;player.load()
  if(objectURL)URL.revokeObjectURL(objectURL)
  objectURL='';queue=[]
  $('widget').replaceChildren();$('service').removeAttribute('href');say(msg)
 }
 function play(){
  const id=request
  player.play().catch(()=>{if(id===request)say('Нажми ▶ для запуска. Если файл не играет, проверь его формат.')})
 }
 function track(n){
  if(!queue.length)return
  index=(n+queue.length)%queue.length
  if(objectURL)URL.revokeObjectURL(objectURL)
  const file=queue[index]
  player.src=objectURL=URL.createObjectURL(file)
  set('local',file.name);$('nowPlaying').textContent=(index+1)+' / '+queue.length+' · '+file.name
  say('');play()
 }
 $('tune').onclick=()=>show(panel.hidden)
 $('fold').onclick=()=>show(false)
 $('cut').onclick=$('stopMusic').onclick=()=>clear('Источник отключён.')
 for(const b of document.querySelectorAll('[data-source]'))b.onclick=()=>source(b.dataset.source)
 $('addStation').onsubmit=e=>{
  e.preventDefault()
  const link=musicLink($('songUrl').value)
  if(!link)return say('Нужна полная HTTPS-ссылка Spotify, SoundCloud или YouTube.')
  clear();set('link',link.name)
  const frame=document.createElement('iframe')
  frame.title=link.name;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.height=link.name==='YouTube'?210:155
  frame.src=link.src;$('widget').append(frame);$('service').href=link.link
  say('Управление — в плеере сервиса. Если он недоступен, открой ссылку во вкладке и подключи её звук.')
 }
 $('browseMusic').onclick=()=>$('songs').click()
 $('songs').onchange=e=>{
  const files=Array.from(e.target.files);e.target.value=''
  if(!files.length)return
  clear();queue=files;track(0)
 }
 $('nextTrack').onclick=()=>track(index+1);$('prevTrack').onclick=()=>track(index-1)
 player.onended=()=>{if(type==='local'&&queue.length>1)track(index+1)}
 player.onpause=player.onplay=indicators
 player.onerror=()=>{if(type==='local')say('Файл не читается. Выбери другой трек.')}
 $('toggleSong').onclick=()=>{
  if(type==='tab'){player.muted=!player.muted;indicators()}
  else if(player.paused)play()
  else player.pause()
 }
 $('tabVol').oninput=e=>{if(type==='tab')player.volume=Number(e.target.value)}
 $('grabAudio').onclick=async()=>{
  if(!navigator.mediaDevices?.getDisplayMedia)return say('Запусти игру в Chrome на компьютере через HTTPS или localhost.')
  const id=++request
  $('grabAudio').disabled=true;say('Выбери вкладку со звуком в окне Chrome.')
  let stream
  try{
   stream=await navigator.mediaDevices.getDisplayMedia({
    video:{displaySurface:'browser',frameRate:{ideal:1},width:{ideal:32},height:{ideal:18}},
    audio:{suppressLocalAudioPlayback:true},selfBrowserSurface:'exclude',systemAudio:'exclude',surfaceSwitching:'exclude'
   })
   if(id!==request||!world.open)return
   const video=stream.getVideoTracks()[0],audioTracks=stream.getAudioTracks()
   const surface=video?.getSettings().displaySurface
   if(surface&&surface!=='browser')return say('Нужно выбрать вкладку Chrome. Окна и весь экран не используются.')
   if(!audioTracks.length)return say('Звука нет. Выбери вкладку и включи «Поделиться аудио вкладки».')
   if(video)video.enabled=false
   clear();capture=stream
   for(const t of stream.getTracks())t.onended=()=>{if(capture===stream)clear('Захват завершён в браузере.')}
   player.srcObject=new MediaStream(audioTracks)
   player.volume=Number($('tabVol').value)
   set('tab','Звук вкладки');say('Звук подключён. Пауза трека — в исходной вкладке. Кнопка ■ завершает захват.')
   play()
  }catch{
   if(capture===stream&&stream)clear()
   if(id===request)say('Вкладка не выбрана или браузер не дал доступ.')
  }finally{
   if(stream&&stream!==capture)stream.getTracks().forEach(t=>t.stop())
   if(id===request)$('grabAudio').disabled=false
  }
 }
 world.addEventListener('close',()=>{show(false);clear()})
 addEventListener('pagehide',()=>clear())
 document.addEventListener('pointerlockchange',()=>{if(locked())show(false)})
 world.addEventListener('pointerdown',e=>{if(!panel.hidden&&!$('radio').contains(e.target))show(false)})
 source('link')
 return {toggle:()=>show(panel.hidden),close:()=>show(false)}
})()
