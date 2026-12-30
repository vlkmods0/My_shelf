const world=document.getElementById("world")
const locked=()=>!!document.pointerLockElement && document.pointerLockElement===G?.gl.domElement
const active=()=>world.open&&!document.querySelector('dialog[open]:not(#world)')&&!$('dlg').open&&!$('room').open
function releaseMouse(){
 if(locked())document.exitPointerLock()
 if(G)G.move={}
}
function aim(dx,dy){
 if(driving)return
 const factor=Number($('sense').value)*.000025
 G.yaw-=dx*factor
 G.pitch=Math.max(-1.545,Math.min(1.545,G.pitch-dy*factor))
}
function target(x=0,y=0){
 const ray=new THREE.Raycaster()
 G.cam.updateMatrixWorld()
 ray.far=7;ray.setFromCamera({x,y},G.cam)
 let item=ray.intersectObjects(G.scene.children,true)[0]?.object
 while(item&&!item.userData.act)item=item.parent
 return item
}
function use(item){
 if(!item||driving)return
 if(item.userData.vehicle)return enterCar(item.userData.vehicle)
 releaseMouse()
 item.userData.act()
}
function installControls(canvas){
 let firstDelta=true,fallback=!canvas.requestPointerLock,drag=null
 function error(){
  fallback=true
  $('worldmsg').textContent='Браузер не захватил мышь. Тяни для обзора или нажми «Играть».'
 }
 function lock(){
  if(!active()||locked())return
  try{canvas.requestPointerLock()?.catch?.(error)}catch(e){error()}
 }
 $('lock').onclick=()=>{
  if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches){
    $('worldmsg').textContent='Веди пальцем для обзора, нажимай стрелки для движения'
    $('settings').hidden=true
  }else lock()
 }
 document.addEventListener('pointerlockerror',error)
 document.addEventListener('pointerlockchange',()=>{
  G.move={};drag=null
  if(locked()&&!active()){releaseMouse();return}
  world.classList.toggle('fps',locked())
  if(locked()){fallback=false;firstDelta=true}
  instructions()
 })
 document.addEventListener('mousemove',e=>{if(!locked()||!active())return
  const warp=firstDelta && Math.hypot(e.movementX,e.movementY)>150
  if(e.isTrusted)firstDelta=false
  if(!warp)aim(e.movementX,e.movementY)})
 canvas.onmousedown=e=>{
  if(e.button!==0||!active())return
  if(locked())use(target())
  else if(!fallback&&!e.sourceCapabilities?.firesTouchEvents)lock()
 }
 canvas.onpointerdown=e=>{
  if(locked()||(!fallback&&e.pointerType==='mouse')||!e.isPrimary)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(locked()||drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.d+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
  aim(2*dx,2*dy)
 }
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(drag.d<6){
   const r=canvas.getBoundingClientRect()
   use(target(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height))
  }
  drag=null
 }
 canvas.onpointercancel=()=>drag=null
 world.oncancel=e=>{e.preventDefault();releaseMouse()}
 window.addEventListener('blur',releaseMouse)
 try{$('sense').value=localStorage.getItem('look-speed')||80}catch{}
 $('sense').oninput=()=>{try{localStorage.setItem('look-speed',$('sense').value)}catch{}}
 $('sense').onchange=()=>keyboardFocus()
 function keyboardFocus(){canvas.tabIndex=-1;canvas.focus({preventScroll:true})}
 canvas.onwheel=e=>{e.preventDefault();G.cam.fov=Math.max(38,Math.min(90,G.cam.fov+Math.sign(e.deltaY)*3))}
}
const KEYS={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',ShiftLeft:'run',ShiftRight:'run',ControlLeft:'run',Space:'jump'}
addEventListener('keydown',e=>{
 if(!G||!active()||e.metaKey||e.altKey||e.ctrlKey&&e.code!=='ControlLeft'&&!KEYS[e.code])return
 if(!locked()&&e.target===$('sense')&&e.code.startsWith('Arrow'))return
 const k=KEYS[e.code]
 if(k){e.preventDefault();G.move[k]=true;return}
 if(e.repeat)return
 if(e.code==='KeyT'){nextHour();return}
 if(e.code==='KeyV'){ride();return}
 if(driving){
  if(e.code==='KeyE')getOut()
  if(e.code==='KeyC')lockedView=(lockedView+1)%3
  if(e.code==='Escape')releaseMouse()
  return
 }
 if(e.code==='KeyL'){lift();return}
 if(e.code==='KeyP')media(true)
 if(e.code==='KeyM')mapMenu()
 if(e.code==='KeyE'){const item=target();if(item)use(item);else if(nearby())enterCar(nearby())}
 if(e.code==='KeyR'){releaseMouse();unpack()}
 if(e.code==='KeyF')$('cabinet').click()
 if(e.code==='KeyI'){releaseMouse();$('exit').click()}
 if(e.code==='Escape')releaseMouse()
})
addEventListener('keyup',e=>{if(G&&KEYS[e.code])G.move[KEYS[e.code]]=false})
function movePlayer(dt){
 const m=G.move,f=Number(!!m.w)-Number(!!m.s),s=Number(!!m.d)-Number(!!m.a)
 const speed=(m.run?4.3:2.45)*dt/Math.max(1,Math.hypot(f,s))
 const sin=Math.sin(G.yaw),cos=Math.cos(G.yaw)
 const x=G.x+(cos*s-sin*f)*speed,z=G.z-(cos*f+sin*s)*speed
 const clear=(x,z)=>!blocked(x,z)
 if(clear(x,G.z))G.x=x
 if(clear(G.x,z))G.z=z
 if(m.jump&&!G.lift)G.vy=4.4
 G.vy=(G.vy||0)-15*dt
 G.lift=Math.max(0,(G.lift||0)+G.vy*dt)
 if(!G.lift)G.vy=0
}
