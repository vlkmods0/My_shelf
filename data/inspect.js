// CSS 3D faces keep original high-resolution covers, including cross-origin images.
const inspectCase=(()=>{
 const viewport=$('stage'),box=$('box'),q=new THREE.Quaternion(),m=new THREE.Matrix4()
 let scale=1,x=0,y=0,spin=0,pan=false,frame=0,previous=0
 const fingers=new Map(),axes=new THREE.Vector3()
 function pose(){
  if(!game)return
  const open=stage>1
  const width=open?W*2:W
  const fit=Math.min(1,viewport.clientWidth*.89/width,viewport.clientHeight*.88/H)
  const z=scale*fit
  const center=open?W*.485:0
  box.style.transform='translate3d('+x+'px,'+y+'px,0) scale3d('+[z,z,z].join(',')+') matrix3d('+m.makeRotationFromQuaternion(q).elements.join(',')+') translateX('+center+'px)'
  box.style.setProperty('--sheen',(50+45*m.elements[8])+'%')
  $('magnify').textContent=Math.round(scale*100)+'%'
 }
 function rotate(dx,dy,roll=0){
  const length=axes.set(-dy,dx,roll).length()
  if(length)q.premultiply(new THREE.Quaternion().setFromAxisAngle(axes.normalize(),length)).normalize()
  pose()
 }
 function auto(v){
  spin=v;cancelAnimationFrame(frame);previous=0
  $('autoSpin').setAttribute('aria-pressed',!!spin)
  function tick(t){
   if(!game||!$('dlg').open)return
   if(previous)rotate(Math.min(.04,(t-previous)*.00064),0)
   previous=t;frame=requestAnimationFrame(tick)
  }
  if(spin)frame=requestAnimationFrame(tick)
 }
 function reset(a=stage>1?0:.38,b=stage>1?.08:-.1){
  auto(false);scale=1;x=y=0
  q.setFromEuler(new THREE.Euler(b,a,0));pose()
 }
 function zoom(k,cx=0,cy=0){
  const ratio=Math.max(.45,Math.min(5,scale*k))/scale
  x=cx+(x-cx)*ratio;y=cy+(y-cy)*ratio;scale*=ratio;pose()
 }
 function shift(a,b){
  x=Math.max(-W*scale,Math.min(W*scale,x+a));y=Math.max(-H*scale,Math.min(H*scale,y+b));pose()
 }
 viewport.oncontextmenu=e=>e.preventDefault()
 viewport.onpointerdown=e=>{
  auto(false);viewport.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:pan||e.shiftKey||e.button>0})
  viewport.style.cursor='grabbing'
 }
 viewport.onpointermove=e=>{
  const p=fingers.get(e.pointerId);if(!p)return
  let dx=e.clientX-p.x,dy=e.clientY-p.y
  if(fingers.size===2){
   const other=[...fingers.values()].find(v=>v!==p)
   const a=p.x-other.x,b=p.y-other.y
   const d=Math.hypot(a,b)
   if(d>8){
    const r=viewport.getBoundingClientRect()
    zoom(Math.hypot(a+dx,b+dy)/d,(p.x+other.x-r.left-r.right)/2,(p.y+other.y-r.top-r.bottom)/2)
    rotate(0,0,Math.atan2(b+dy,a+dx)-Math.atan2(b,a))
   }
   shift(dx/2,dy/2)
  }else if(p.pan)shift(dx,dy)
  else rotate(dx*.009,dy*.009)
  p.x=e.clientX;p.y=e.clientY
 }
 viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=e=>{fingers.delete(e.pointerId);viewport.style.cursor='grab'}
 viewport.onwheel=e=>{
  e.preventDefault();const r=viewport.getBoundingClientRect()
  zoom(Math.exp(Math.max(-.4,Math.min(.4,-e.deltaY*.0016))),e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2)
 }
 viewport.ondblclick=()=>reset()
 $('plusz').onclick=()=>zoom(1.25);$('minusz').onclick=()=>zoom(.8)
 $('flip').onclick=()=>{auto(false);rotate(Math.PI,0)}
 $('resetCase').onclick=()=>reset()
 $('flatCase').onclick=()=>reset(0,0)
 $('spineCase').onclick=()=>reset(Math.PI/2,0)
 $('autoSpin').onclick=()=>auto(!spin)
 $('casePan').onclick=()=>{pan=!pan;$('casePan').setAttribute('aria-pressed',pan)}
 $('dlg').addEventListener('keydown',e=>{
  const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
  if(keys[e.key]){e.preventDefault();const [a,b]=keys[e.key];if(e.shiftKey)shift(a*18,b*18);else rotate(a*.11,b*.11)}
  if(e.key==='0')reset()
 })
 $('dlg').addEventListener('close',()=>{auto(false);fingers.clear();if(pan)$('casePan').click()})
 new ResizeObserver(()=>{if(game&&$('dlg').open)build()}).observe(viewport)
 return {reset,pose}
})()
