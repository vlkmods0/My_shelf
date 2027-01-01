let quality=1,stream=null,videoTexture=null,screenVideo=null,sharePending=false
const tvs=[]
try{quality=Number(localStorage.getItem('graphics')??(matchMedia('(pointer:coarse)').matches?0:1))}catch{}
function graphics(q){
 quality=[0,1,2].includes(q)?q:1
 try{localStorage.setItem('graphics',quality)}catch{}
 Array.from($('levels').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===quality))
 $('detail').textContent=['Экономный режим · 70% разрешения · без теней','Стандартное разрешение · мягкие тени','До 175% разрешения · чёткие тени и детали'][quality]
 if(!G?.lamp)return
 const r=G.gl
 r.setPixelRatio([.7,1,Math.min(devicePixelRatio*1.35,1.75)][quality])
 G.width=0;G.dirty=true
 r.shadowMap.enabled=quality>0
 const s=G.lamp.shadow
 s.mapSize.setScalar(quality===2?1024:512)
 if(s.map){s.map.dispose();s.map=null}
 r.shadowMap.needsUpdate=true
 G.details.visible=quality>0
 G.fine.visible=quality===2
 G.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})
}
Array.from($('levels').children).forEach((b,i)=>b.onclick=()=>graphics(i))
function menu(){
 releaseMouse()
 $('openMap').hidden=$('continue').hidden=!world.open;$('three').hidden=world.open
 $('owned').textContent='В коллекции · '+shelfList().length
 $('stat').textContent=Object.values(window.gameCatalog||{}).reduce((n,a)=>n+a.length,0).toLocaleString('ru')+' изданий'
 $('start').showModal()
}
$('start').oncancel=e=>{if(!world.open)e.preventDefault()}
$('continue').onclick=()=>$('start').close()
$('two').onclick=()=>{$('start').close();catalog(tab)}
$('three').onclick=()=>{$('start').close();if(world.open)panorama();else $('mode').click()}
$('menu').onclick=$('options').onclick=menu
function catalog(p){
 releaseMouse()
 if(world.open)world.close()
 select(p)
 window.scrollTo(0,0)
}
const routes=[
 ['Игровая',0,2.12,0],['Гостиная',7.8,1.6,.88],['Кухня',12.9,-.45,-.88],['Ванная',12.8,2.22,-1.57],
 ['Спальня',10,-4.5,.62],['Улица',8,5,Math.PI],['Магазин',8,15.65,Math.PI]
]
function navigate(i){
 if(G.seated)stand();park();floorMode(i<5)
 const [,x,z,yaw]=routes[i]
 Object.assign(G,{x,z,yaw,pitch:-.13,move:{},lift:0,vy:0})
 G.cam.fov=+$('angleView').value
 $('map').close();instructions()
}
routes.forEach(([name],i)=>$('places').append(node('button',{textContent:name,onclick:()=>navigate(i)})))
$('places').append(node('button',{textContent:'Квартира · у окна',onclick:()=>{$('map').close();panorama()}}))
$('places').append(node('button',{id:'garage',textContent:'Загрузка авто…',onclick:()=>{if(streetReady){$('map').close();ride()}}}))
function mapMenu(){releaseMouse();$('map').showModal()}
$('travel').onclick=mapMenu
function zone(){
 let {x,z}=G
 if(outdoors(x,z))return "Улица"
 return routes[z>14.5?6:z>3.5?5:x<4?0:x>12?z>1?3:2:z< -3.5?4:1][0]
}
function television(m){
 m.userData.act=()=>openTV(m);m.userData.label='Телевизор'
 tvs.push([m,m.material])
}
function media(phone=true){
 releaseMouse()
 $('device').classList.toggle('phone',phone)
 $('deviceName').textContent=phone?'Телефон':'SMART TV'
 $('clock').textContent=gameTime()
 launcher();$('device').showModal()
}
$('phone').onclick=()=>media(true)
function launcher(){
 $('display').replaceChildren()
 $('viewer').hidden=true;$('launcher').hidden=false;$('apps').hidden=true
}
$('apps').onclick=launcher
$('hangup').onclick=()=>$('device').close()
$('device').onclose=launcher
let currentApp
document.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{
 const app=currentApp=b.dataset.app
 if(['shop','photos','map'].includes(app)){
  $('device').close()
  if(app==='map')mapMenu()
  else catalog(app==='photos'?'my':'ps5')
  return
 }
 $('apps').hidden=$('viewer').hidden=false;$('launcher').hidden=true
 const cast=app==='cast',yt=app==='yt'
 $('address').hidden=$('external').hidden=cast
 $('url').value=''
 $('url').placeholder=yt?'Ссылка на видео YouTube':'Адрес сайта или запрос'
 $('external').href=yt?'https://www.youtube.com/':'https://www.google.com/'
 $('share').hidden=$('end').hidden=!cast
 if(cast)return showCast()
 $('info').textContent=yt?'Вставь ссылку на видео. Если автор запретил встраивание, открой его во вкладке.':'Некоторые сайты запрещают просмотр внутри игры. Для них есть отдельная вкладка.'
 $('display').textContent=yt?'YouTube':'Браузер'
 $('url').focus()
})
$('address').onsubmit=e=>{
 e.preventDefault()
 const raw=$('url').value.trim(),yt=currentApp==='yt'
 if(!raw)return
 let url
 try{
  if(/^[a-z]+:/i.test(raw)&&!/^https?:\/\//i.test(raw))throw Error()
  url=new URL(/^https?:\/\//i.test(raw)?raw:/\s/.test(raw)||!raw.includes('.')?'https://www.google.com/search?q='+encodeURIComponent(raw):'https://'+raw)
  if(url.username||url.password)throw Error()
 }catch{$('info').textContent='Введите адрес HTTPS.';return}
 let src=url.href
 if(yt){
  const id=url.hostname==='youtu.be'?url.pathname.slice(1):/(^|\.)youtube\.com$/i.test(url.hostname)?url.searchParams.get('v')||url.pathname.match(/^\/(shorts|live|embed)\/([^/]+)/)?.[2]:null
  if(!/^[a-zA-Z0-9_-]{11}$/.test(id||'')){$('info').textContent='Укажи ссылку на конкретное видео YouTube.';return}
  src='https://www.youtube-nocookie.com/embed/'+id
 }
 $('external').href=url.href
 $('info').textContent='Если страница не открылась, воспользуйся ссылкой ниже.'
 const frame=document.createElement('iframe')
 frame.title=yt?'YouTube':'Браузер'
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.setAttribute('sandbox','allow-forms allow-scripts'+(yt?' allow-same-origin allow-presentation':''))
 frame.allow='fullscreen; picture-in-picture'
 frame.src=src
 $('display').replaceChildren(frame)
}
function showCast(){
 $('share').hidden=!!stream;$('end').hidden=!stream
 $('display').replaceChildren(stream?screenVideo:'Демонстрация экрана')
 $('info').textContent=stream?'Показ идёт на телевизорах в доме. Закрытие устройства не останавливает показ.':'Выбери окно или вкладку. Видео останется внутри этой игры. Для остановки нажми «Стоп» или заверши показ в браузере.'
}
function stopCast(){
 const old=stream;stream=null
 old?.getTracks().forEach(t=>t.stop())
 if(screenVideo){screenVideo.pause();screenVideo.srcObject=null;screenVideo=null}
 for(const [m,original] of tvs){if(m.material!==original)m.material.dispose();m.material=original}
 videoTexture?.dispose();videoTexture=null
 $('stopcast').hidden=true
 if(G)G.dirty=true
 if(currentApp==='cast'&&$('device').open)showCast()
}
$('end').onclick=$('stopcast').onclick=stopCast
$('share').onclick=async()=>{
 if(sharePending||stream)return
 if(!navigator.mediaDevices?.getDisplayMedia){$('info').textContent='Нужен браузер с демонстрацией экрана на HTTPS или localhost.';return}
 sharePending=true
 try{
  const source=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:24},audio:false})
  if(!$('device').open||currentApp!=='cast'||$('viewer').hidden){source.getTracks().forEach(t=>t.stop());return}
  if(tv.screen.firstChild)stopTV()
  stream=source
  screenVideo=node('video',{muted:true,autoplay:true,playsInline:true,srcObject:stream})
  stream.getVideoTracks()[0].onended=stopCast
  $('stopcast').hidden=false;showCast()
  await screenVideo.play()
  if(!stream)return
  videoTexture=new THREE.VideoTexture(screenVideo)
  videoTexture.encoding=THREE.sRGBEncoding
  for(const [m] of tvs)m.material=new THREE.MeshBasicMaterial({map:videoTexture})
 }catch{stopCast();$('info').textContent='Показ не начался. Проверь разрешение браузера и выбери окно.'}
 finally{sharePending=false}
}
world.addEventListener('close',stopCast)
addEventListener('pagehide',stopCast)
graphics(quality);menu()
