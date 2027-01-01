let busy=false
const touchQuery=matchMedia('(pointer:coarse)')
function refreshInput(){
 const mode=$('touchMode').selectedIndex
 world.classList.toggle('touch',mode===1||!mode&&touchQuery.matches)
 world.classList.toggle('lefty',$('lefty').checked)
 world.style.setProperty('--pad',$('padSize').value+'px')
}
function setPage(id){
 for(const b of document.querySelectorAll('[data-page]')){
  const on=b.dataset.page===id
  b.setAttribute('aria-pressed',on);$('pg-'+b.dataset.page).hidden=!on
 }
}
function prefs(){
 releaseMouse();$('weatherPicker').selectedIndex=weather.mode
 $('prefs').showModal()
}
for(const b of document.querySelectorAll('[data-page]'))b.onclick=()=>setPage(b.dataset.page)
const preferences=[...$('prefs').querySelectorAll('input,select')]
const settingValue=e=>e.type==='checkbox'?e.checked:e.tagName==='SELECT'?e.selectedIndex:e.value
const setSetting=(e,v)=>e[e.type==='checkbox'?'checked':e.tagName==='SELECT'?'selectedIndex':'value']=v
if(matchMedia('(prefers-reduced-motion:reduce)').matches)$('flashes').checked=false
let stored={}
try{stored=JSON.parse(localStorage.getItem('gs-controls')||'{}')}catch{}
const defaultValues=preferences.map(settingValue)
function settingsChanged(e,save=true){
 if(e.type==='range')e.parentNode.querySelector('output').textContent=e.value+(e.dataset.unit||'')
 if(e.id==='modelSet')changeModels()
 if(e.id==='weatherPicker')chooseWeather(e.selectedIndex)
 refreshInput()
 if(G){G.dirty=true;weather.last='';if(e.id==='angleView')G.cam.fov=+e.value}
 if(save)try{localStorage.setItem('gs-controls',JSON.stringify(Object.fromEntries(preferences.map(v=>[v.id,settingValue(v)]))))}catch{}
}
for(const e of preferences){
 if(stored?.[e.id]!=null)setSetting(e,stored[e.id])
 settingsChanged(e,false)
 e.addEventListener('input',()=>settingsChanged(e))
}
touchQuery.addEventListener('change',refreshInput)
$('wideScreen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('wideScreen').textContent='Недоступно в этом браузере'}
}
document.addEventListener('fullscreenchange',()=>$('wideScreen').textContent=document.fullscreenElement?'Выйти из полного экрана':'На весь экран')
$('resetPrefs').onclick=()=>{preferences.forEach((e,i)=>{setSetting(e,defaultValues[i]);settingsChanged(e)});graphics(touchQuery.matches?0:1)}
let toastTimer
function tell(msg){
 $('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2600)
}
function phase(percent,title){
 $('loadText').textContent=title;$('loadBar').style.width=percent+'%';$('loadPct').textContent=percent+'%'
}
const paintFrame=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
async function enterWorld(){
 if(busy)return
 busy=true;world.classList.add('loading')
 if(!world.open)world.showModal()
 $('loading').hidden=false;phase(3,'Запуск 3D')
 try{
  await paintFrame();await engine()
  if(!G){
   phase(12,'Квартира · 24 этаж');await paintFrame()
   buildWorld()
   phase(28,'Улицы и панорама');await paintFrame()
   await town()
   phase(79,'Текстуры и интерьер');await Promise.all(G.assets)
   if(!G.buildings?.length||!life.front||!G.floorReady||cars.filter(Boolean).length!==4)throw Error('Map incomplete')
   installObjects()
  }
  phase(88,'Свет и материалы')
  fillGames()
  for(const task of G.store.splice(0))task()
  instructions();if(showPlaced)$('cabinet').click();showPlaced=false
  G.cam.fov=+$('angleView').value
  const w=$('view3d').clientWidth,h=$('view3d').clientHeight
  G.gl.setSize(w,h);G.cam.aspect=w/h;G.cam.updateProjectionMatrix()
  G.cam.position.set(G.x,(G.upstairs?floorHeight:0)+1.55,G.z)
  G.cam.rotation.set(G.pitch,G.yaw,0);G.dusk.position.copy(G.cam.position)
  updateSky();updateWeather(0);cityMotion(0);pedestrians(0)
  await paintFrame()
  phase(95,'Первый кадр');await paintFrame()
  G.gl.render(G.scene,G.cam)
  if(G.gl.getContext().isContextLost())throw Error('WebGL context lost')
  phase(100,'Город готов');await paintFrame()
  $('loading').hidden=true;world.classList.remove('loading');busy=false
  G.gl.domElement.tabIndex=-1;G.gl.domElement.focus({preventScroll:true});G.dirty=true;last=0;cancelAnimationFrame(G.raf);G.raf=requestAnimationFrame(walk)
 }catch(e){
  console.error(e);$('loadText').textContent='Не удалось загрузить город'
  $('loadTip').textContent='Проверь WebGL и файлы игры. Можно открыть каталог в 2D.'
  $('skipWorld').hidden=$('again').hidden=false
 }
}
$('mode').onclick=enterWorld
let stickId=null,stickX=0,stickY=0
function neutral(){
 stickId=null;stickX=stickY=0;$('pad').firstChild.style.transform=''
}
function joystick(e){
 if(stickId!==e.pointerId)return
 const b=$('pad').getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2
 const range=b.width*.34,k=Math.max(range,Math.hypot(dx,dy))
 stickX=dx/k;stickY=-dy/k
 if(Math.hypot(stickX,stickY)<.12)stickX=stickY=0
 $('pad').firstChild.style.transform='translate('+stickX*range+'px,'+(-stickY*range)+'px)'
}
$('pad').onpointerdown=e=>{if(stickId!==null)return;stickId=e.pointerId;$('pad').setPointerCapture(stickId);joystick(e)}
$('pad').onpointermove=joystick
$('pad').onlostpointercapture=$('pad').onpointerup=$('pad').onpointercancel=e=>{if(stickId===e.pointerId)neutral()}
window.addEventListener('blur',neutral)
world.addEventListener('contextmenu',e=>{if(!$('radio').contains(e.target))e.preventDefault()})
$('interact').onclick=()=>{if(G.seated)return stand();const hit=target();if(hit)use(hit);else if(nearby())enterCar(nearby());else tell('Наведи прицел на предмет или коснись его')}
function statusHUD(hit){
 const near=!G.upstairs&&nearby()
 $('ride').hidden=!driving&&!near
 $('interact').textContent=G.seated?'Встать':hit?.userData.label||'Действие'
 $('more').hidden=shelfList().length<=20||zone()!=='Игровая'
 $('unpack').hidden=!!driving||!['Игровая','Магазин'].includes(zone())
}
