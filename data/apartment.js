// The 24th floor and the street share the same world coordinates.
const floorHeight=69
function floorMode(up){
 if(G.seated)stand();G.upstairs=up;G.move={};G.vy=G.lift=0;G.dirty=true
 G.scene.fog=up?G.twilight:G.streetFog
 G.dusk.visible=true
 if(G.sky)G.sky.visible=false
 $('lift').textContent=up?'Лифт ↓':'Лифт ↑'
}
function panorama(){
 park();floorMode(true)
 Object.assign(G,{x:2.2,z:1.59,yaw:Math.PI-.145,pitch:-.06})
 G.cam.fov=innerWidth<innerHeight?77:65
 instructions()
}
function lift(){
 if(driving||!G)return
 const down=G.upstairs
 if(down)navigate(5)
 else {floorMode(true);Object.assign(G,{x:8,z:2.56,yaw:0,pitch:-.14});G.cam.fov=+$('angleView').value}
 const n=$('landing')
 n.textContent=down?'01  /  ВЫХОД НА УЛИЦУ':'24  /  КВАРТИРА'
 n.getAnimations().forEach(a=>a.cancel())
 n.animate([{opacity:1},{opacity:1,offset:.36},{opacity:0}],{duration:1050})
}
function penthouse(){
 const A=G.flat,S=G.scene
 G.streetFog=S.fog
 G.twilight=new THREE.FogExp2(0x413468,.0063)
 let seed=8432
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const sunset=paintTex(1024,1024,c=>{
  const g=c.createLinearGradient(0,0,0,1024)
  for(const [n,col] of [[0,'#090e26'],[.24,'#151440'],[.34,'#3d347f'],[.407,'#97549a'],[.46,'#ff8f76'],[.498,'#ffd890'],[.545,'#6c5275'],[.65,'#1f1c40'],[1,'#090f26']])g.addColorStop(n,col)
  c.fillStyle=g;c.fillRect(0,0,1024,1024)
  for(let j=0;j<1200;j++){
   c.fillStyle='rgba(255,245,237,'+rand()*.72+')'
   c.fillRect(rand()*1024,rand()*406,.85,.85)
  }
  for(let k=0;k<200;k++){
   const x=rand()*1024,y=350+rand()*115
   c.fillStyle=rand()<.5?'#ffcdaf0b':'#35205910'
   c.beginPath();c.ellipse(x,y,rand()*48,rand()*2.3,.015,0,Math.PI*2);c.fill()
  }
 })
 G.dusk=add(S,new THREE.SphereGeometry(267,80,48),new THREE.MeshBasicMaterial({map:sunset,side:THREE.BackSide,fog:false}),0,0,0)
 G.dusk.raycast=()=>{};G.dusk.castShadow=false
 const glowSun=paintTex(512,512,c=>{
  const g=c.createRadialGradient(256,256,0,256,256,256)
  for(const [r,col] of [[0,'#fffbd6'],[.203,'#fffbd4'],[.21,'#ffce87e3'],[.335,'#ffa15780'],[1,'#ff650000']])g.addColorStop(r,col)
  c.fillStyle=g;c.fillRect(0,0,512,512)
 })
 const sun=new THREE.Sprite(new THREE.SpriteMaterial({map:glowSun,fog:false,transparent:true,depthWrite:false}))
 sun.position.set(29,28,212);sun.scale.setScalar(105);G.dusk.add(sun);G.roofLights=[]
 // The sun follows the camera with the sky, so only its relative elevation is needed.

 const shells=[[],[],[],[]];G.towerSites=[]
 const faces=[]
 function windows(k){
  const tex=paintTex(512,2048,c=>{
   const g=c.createLinearGradient(0,0,0,2048)
   g.addColorStop(0,['#3d4c79','#583453','#303859','#5d5778'][k]);g.addColorStop(.46,'#191e3b');g.addColorStop(1,'#090e22')
   c.fillStyle=g;c.fillRect(0,0,512,2048)
   for(let i=0;i<16;i++){
    c.fillStyle=i%4===0?'#080f21aa':'#090d2755';c.fillRect(i*32,0,4,2048)
   }
   for(let j=0;j<42;j++){
    const y=11+48*j,p=.12+rand()*.45
    c.fillStyle='#090b20';c.fillRect(0,y,512,4)
    let on=false
    for(let i=0;i<16;i++){
     const x=i*32+4
     if(rand()<.62)on=rand()<p
     c.fillStyle=on?['#ffc773','#ffdca1','#fb9562','#88cfff','#d1eeff'][rand()*5|0]:'#0c153055'
     c.globalAlpha=on?.38+rand()*.62:.8
     c.fillRect(x,y+6,26,29);c.globalAlpha=1
     c.fillStyle='#080d285e';c.fillRect(x,y+29,26,7)
     if(rand()>.48)c.fillRect(x+12,y+6,2,29)
     if(on&&rand()>.57)c.fillRect(x,y+7,26,rand()*15)
    }
   }
  })
  tex.anisotropy=4
  return glassTower(new THREE.MeshBasicMaterial({map:tex}))
 }
 for(let k=0;k<4;k++)faces.push(windows(k))
 const roof=std(0x252238),edge=std(0x141929),neon=[glow(0x74ddff),glow(0xff8256),glow(0xf69ccd),glow(0xffdfbb)]
 const chunks=new THREE.Group();S.add(chunks)
 function tower(x,z,w,d,h,k,spire=false){
  shells[k%4].push(new THREE.Matrix4().makeScale(w,h,d).setPosition(x,h/2,z))
  G.towerSites.push({x,z,w,d})
  const line=neon[k%4]
  B(chunks,w+.2,1,d+.2,edge,x,h,z)
  B(chunks,w+.26,.22,d+.26,line,x,h+.53,z)
  B(chunks,w*.73,2,d*.69,roof,x,h+1.36,z)
  if(k%3===0)for(const s of [-1,1])B(chunks,.15,h*.75,.15,line,x+s*(w*.5-.1),h*.62,z-d*.5-.08)
  if(spire){
   G.roofLights.push([x,h+16.2,z])
   B(chunks,w*.49,4,d*.46,edge,x,h+4,z)
   B(chunks,w*.5,.33,d*.47,line,x,h+6,z)
   C(chunks,.13,10,edge,x,h+11,z);C(chunks,.22,.65,glow(0xff453c),x,h+16,z)
  }
 }
 // Plots between the four avenues. Leave a gap to the west of the tallest tower for sunset.
 for(const [x,z,w,d,h,k,s] of [
  [-11,32,9,9,80,0,1],[4,34,10,8,58,1],[19,33,9,9,75,2],[-32,48,8,10,91,1],[27,49,8,11,97,0,1],
  [-56,34,10,9,69,0],[-45,51,12,10,78,2],[58,40,11,9,84,1],[74,46,11,11,64,3],
  [-62,89,16,14,99,0,1],[-41,100,14,15,83,2],[-9,91,13,14,100,3,1],[6,104,12,15,70,1],[24,93,10,11,78,0],
  [57,102,13,11,95,2],[74,88,14,14,107,0,1],[84,106,9,9,65,1]
 ])tower(x,z,w,d,h,k,s)
 for(let i=0;i<29;i++){
  const x=-195+i*14
  tower(x,154+rand()*42,9+rand()*4,11,42+rand()*42,i,i%5===0)
 }
 for(const [i,list] of shells.entries()){
  const g=new THREE.BoxGeometry()
  g.clearGroups()
  const inst=new THREE.InstancedMesh(g,faces[i],list.length)
  list.forEach((mat,j)=>inst.setMatrixAt(j,mat))
  inst.raycast=()=>{};S.add(inst)
 }
 batch(chunks)
 // Residential tower and street entrance.
 const facade=glassTower(new THREE.MeshBasicMaterial({map:faces[2].map.clone()}))
 facade.map.repeat.set(1,.56);facade.map.needsUpdate=true
 const base=add(S,new THREE.BoxGeometry(21,65.8,11.96),[facade,facade,edge,edge,facade,facade],6.5,36.02,-2.49)
 base.castShadow=false
 B(S,21,.25,12.1,edge,6.5,68.82,-2.5)
 B(S,21,.25,12.1,edge,6.5,72.17,-2.5)
 B(S,21,3.16,11.96,0x242338,6.5,1.53,-2.5)
 for(let x=-3;x<17;x+=2)if(x<6||x>10){
  B(S,1.83,2.18,.035,0x382942,x,1.44,3.51)
  B(S,1.63,.043,.042,neon[3],x,2.53,3.54)
 }
 function door(p,sign,action,away){
  const g=new THREE.Group();p.add(g);g.position.set(8,0,away?3.54:3.39);g.rotation.y=away?0:Math.PI
  g.userData={label:action,act:lift}
  B(g,2.04,2.95,.13,0x161723,0,1.47,0)
  for(const s of [-1,1]){
   B(g,.836,2.3,.07,0x53495c,s*.423,1.16,.075)
   B(g,.035,2.44,.04,neon[3],s*.88,1.24,.114)
  }
  B(g,1.79,.035,.04,neon[3],0,2.46,.114)
  const text=paintTex(768,128,c=>{
   c.fillStyle='#131324';c.fillRect(0,0,768,128)
   c.fillStyle='#ffdcaa';c.font='bold 58px Arial';c.textAlign='center';c.fillText(sign,384,85)
  })
  add(g,new THREE.PlaneGeometry(1.88,.32),new THREE.MeshBasicMaterial({map:text}),0,2.69,.086)
  B(g,.12,.34,.04,edge,.748,1.26,.13)
  B(g,.063,.063,.02,neon[0],.748,1.29,.164)
 }
 door(A,'24    /    ЛИФТ    ↓','Спуститься на улицу',false)
 door(S,'01    /    ЛИФТ    ↑','Подняться в квартиру',true)
 // Bronze mullions, glazing and warm perimeter light.
 for(const [x,w,n] of [[0,8,3],[5.5,3,1],[10.75,3.5,2]]){
  B(A,w,.14,.16,edge,x,.07,3.49);B(A,w,.16,.16,edge,x,2.925,3.49)
  for(let i=0;i<=n;i++){
   const X=x-w/2+i*w/n
   B(A,.052,2.85,.1,edge,X,1.5,3.49)
   B(A,.008,2.82,.012,0xa88268,X-.021,1.5,3.433)
  }
  B(A,w,.012,.04,neon[3],x,.153,3.416)
  const pane=B(A,w,2.72,.012,std(0x96bdff,{transparent:true,opacity:.046,depthWrite:false}),x,1.5,3.51)
  pane.castShadow=false
 }
 floorMode(true)
}
