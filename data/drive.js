// Local model bundles work over HTTPS and when opening the project from disk.
const townFiles={},cars=[],crossX=[-82,-22,38,98],crossZ=[-111,-51,9,69,129]
const roadWidth=z=>z===9?4.02:6
let driving=null,lockedView=0,streetReady=false
const between=(n,a,b)=>n>=a&&n<=b
const onRoad=(x,z,pad=0)=>between(x,-88-pad,104+pad)&&between(z,-117-pad,135+pad)&&
 (crossX.some(u=>Math.abs(x-u)<=6+pad)||crossZ.some(v=>Math.abs(z-v)<=roadWidth(v)+pad))
function inVehicle(c,x,z,r=0){
 const a=c.angle,dx=x-c.root.position.x,dz=z-c.root.position.z
 return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<c.width/2+r&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<c.length/2+r
}
function outdoors(x,z){
 return !(x>=-4&&x<=17&&z>=-3.5&&z<3.5||x>4&&x<12&&z>=-8.5&&z< -3.5||x>=4&&x<=12&&z>14.5&&z<=20.5)
}
function townModel(id){
 const raw=atob(townFiles[id]),bytes=new Uint8Array(raw.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
 delete townFiles[id]
 return new Promise((resolve,reject)=>new THREE.GLTFLoader().parse(bytes.buffer,'',o=>resolve(o.scene),reject))
}
function townTexture(name){
 let t
 G.assets.push(new Promise((resolve,reject)=>{
  t=new THREE.TextureLoader().load('data:image/jpeg;base64,'+townFiles[name],()=>{G.dirty=true;resolve()},undefined,reject)
 }))
 delete townFiles[name]
 t.encoding=THREE.sRGBEncoding;return t
}
function normalized(m,w,h,d){
 const b=new THREE.Box3().setFromObject(m),v=b.getSize(new THREE.Vector3()),p=b.getCenter(new THREE.Vector3())
 m.position.sub(p);m.position.y+=v.y/2
 const g=new THREE.Group();g.add(m);g.scale.set(w/v.x,h?h/v.y:w/v.x,d?d/v.z:w/v.x)
 return g
}
function placeModel(m,x,z,a=0,y=0){
 const parent=new THREE.Group();parent.add(m);parent.position.set(x,y,z);parent.rotation.y=a;(y>=0?G.flat:G.scene).add(parent);G.dirty=true;return parent
}
function carShade(w,d){
 const tex=paintTex(128,128,c=>{
  c.filter='blur(8px)';c.fillStyle='#03020af5';c.fillRect(14,12,100,104)
 })
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.y=.012;m.raycast=()=>{};return m
}
async function furnish(){
 const [couch,chair]=await Promise.all(['sofa_02','modern_arm_chair_01'].map(townModel))
 placeModel(normalized(couch.clone(),2.65,1.02,1.02),0,2.87,Math.PI)
 placeModel(normalized(couch,3.46,1.11,1.16),8.61,-1.03,-Math.PI/2,.03)
 placeModel(normalized(chair.clone(),1.04),-2.88,.56,2.23)
 placeModel(normalized(chair,1.06),10.83,-7.43,-.81)
 obstacles.push([-3.61,-2.18,-.15,1.27],[10.12,11.53,-8.17,-6.7])
}
function streetSurface(){
 const t=townTexture('asphalt_02_diff_1k'),normal=townTexture('asphalt_02_nor_gl_1k')
 normal.encoding=THREE.LinearEncoding
 for(const tex of [t,normal]){
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(46,55);tex.anisotropy=4
 }
 const sky=townTexture('sunset')
 sky.mapping=THREE.EquirectangularReflectionMapping
 G.sky=new THREE.Mesh(new THREE.SphereGeometry(265,48,36),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,fog:false}))
 G.sky.visible=false;G.sky.rotation.y=-Math.PI/2;G.sky.raycast=()=>{};G.scene.add(G.sky)
 G.reflection=sky
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(218,278),std(0x999da7,{map:t,normalMap:normal,roughness:.79,normalScale:new THREE.Vector2(.45,.45)}))
 wetAsphalt(floor);floor.position.set(8,-.05,9);floor.rotation.x=-Math.PI/2;G.scene.add(floor)
 const sun=G.sunlight=new THREE.DirectionalLight(0xffd4a0,1.18);sun.position.set(-30,36,17);G.scene.add(sun)
 // Long boulevards, side streets and pavements.
 const lines=[],yellow=[],slabs=[],edges=[]
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
  const x=crossX[i],z=crossZ[j],r=roadWidth(z)
  if(i<3){
   for(let k=8;k<54;k+=4)if(z!==9||Math.abs(x+k-8)>3)lines.push([x+k,z,2,.11])
   for(let s of [-1,1])yellow.push([x+30,z+s*(r-.36),48,.095])
  }
  if(j<4){
   const r2=roadWidth(z+60)
   for(let k=8;k<54;k+=4)lines.push([x,z+k,.11,2])
   for(let s of [-1,1])yellow.push([x+s*5.62,z+30+(r-r2)/2,.095,60-r-r2])
   if(i<3){
    const left=x+6,top=z+r,bottom=z+60-r2
    const cx=x+30,cz=(top+bottom)/2
    slabs.push([cx,cz,48,bottom-top])
    edges.push([cx,top+.08,48,.16],[cx,bottom-.08,48,.16],[left+.08,cz,.16,bottom-top],[left+47.92,cz,.16,bottom-top])
   }
  }
 }
 for(let j=0;j<9;j++)lines.push([8,5.56+j*.86,2.8,.44])
 for(const x of [-88.25,104.25])slabs.push([x,9,.5,253])
 for(const z of [-117.25,135.25])slabs.push([8,z,193,.5])
 function pieces(list,height,depth,color){
  const inst=new THREE.InstancedMesh(new THREE.BoxGeometry(1,depth,1),std(color),list.length)
  list.forEach(([x,z,w,d],i)=>inst.setMatrixAt(i,new THREE.Matrix4().makeScale(w,1,d).setPosition(x,height,z)))
  G.scene.add(inst)
 }
 pieces(lines,-.042,.006,0xeee9d9);pieces(yellow,-.041,.005,0xffb436)
 pieces(slabs,-.066,.105,0x827c81);pieces(edges,-.023,.072,0xb4afa7)
 const base=B(G.scene,265,.1,320,0x494457,8,-.13,9);base.castShadow=false
 G.dirty=true
}
async function blocks(){
 const homes=['b','e','i','n','q'].map(n=>'building_type_'+n)
 const offices=['a','e','i','m','skyscraper_a','skyscraper_c','skyscraper_d'].map(n=>'building_'+n)
 const names=[...homes,...offices,'tree_large'],models={}
 await Promise.all(names.map(async n=>{
  const m=await townModel(n)
  m.traverse(o=>{if(o.isMesh){o.material.roughness=.76;o.material.metalness=.04}})
  models[n]=m
 }))
 const clusters=[]
 function building(id,x,z,w,angle,depth){
  if(G.towerSites.some(t=>Math.abs(t.x-x)<(t.w+w)/2&&Math.abs(t.z-z)<(t.d+(depth||w))/2))return
  const g=normalized(models[id].clone(),w,0,depth)
  const node=placeModel(g,x,z,angle,-.012)
  node.userData.tree=id==='tree_large';clusters.push(node)
 }
 let seed=369
 const roll=n=>{seed=seed*16807%2147483647;return seed%n}
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const x=crossX[i]+30,z=crossZ[j]+30
  const suburb=i===0||j===3
  const choices=suburb?homes:offices
  for(const side of [-1,1])for(let k=-1;k<=1;k++){
   if(i===1&&((j===1&&side===1)||(j===2&&side===-1)))continue
   building(choices[roll(choices.length)],x+k*14,z+side*14,11+roll(3),side===1?0:Math.PI,12)
  }
  for(const side of [-1,1]){
   building(choices[roll(choices.length)],x+14*side,z,12,side*Math.PI/2,12)
   building('tree_large',x+side*20.8,z+6.7,3.4,0)
   building('tree_large',x+side*20.8,z-6.7,3.8,0)
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<16;i++)building(offices[roll(7)],8+s*105,-105+i*15,13,-s*Math.PI/2,12)
  for(let i=0;i<13;i++)building(offices[roll(7)],-82+i*15,9+s*135,13,s>0?Math.PI:0,12)
 }
 G.buildings=clusters;cityFinish();G.dirty=true
}
function drawCars(c,model){
 const hero=c.id==='concept'
 const wheels=[],stops=[]
 model.traverse(o=>{
  if(hero&&/^Wheel(Front|Rear)[LR]$/.test(o.name)){
   o.quaternion.identity()
   wheels.push({o,front:o.name.includes('Front')})
  }else if(!hero&&/^wheel-(front|back)-/.test(o.name))wheels.push({o,front:o.name.includes('front')})
  if(!o.isMesh)return
  const mat=o.material
  if(hero){
   mat.envMap=G.reflection;mat.envMapIntensity=1.15
   if(mat.name==='Glass'){mat.transmission=0;mat.transparent=true;mat.opacity=.57;mat.depthWrite=false;mat.color.setHex(0x101c29)}
   if(mat.name==='Paint 1 Carmine'){mat.color.setHex(0xc51708);mat.metalness=.56;mat.roughness=.21}
   if(mat.name==='Headlight')mat.emissive.setHex(0xe4faff)
   if(mat.name==='Brakelight'){mat.emissive.setHex(0xff0900);stops.push(mat)}
  }
 })
 c.wheels=wheels;c.stops=stops
 if(hero){
  const glowRed=new THREE.MeshBasicMaterial({color:0xff172a})
  const fade=paintTex(96,96,ctx=>{
   const g=ctx.createRadialGradient(48,48,0,48,48,48)
   g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0')
   ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  })
  c.bloom=new THREE.SpriteMaterial({map:fade,color:0xff182c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
  for(const s of [-1,1]){
   const strip=B(c.root,.48,.038,.032,glowRed,s*.49,.72,-2.333,-s*.16)
   strip.castShadow=false
   const sprite=new THREE.Sprite(c.bloom);sprite.scale.set(.99,.32,1);sprite.position.set(.49*s,.72,-2.37);c.root.add(sprite)
  }
 }
 const g=normalized(model,c.width,hero?1.32:c.id==='suv'?1.75:1.49,c.length)
 c.root.add(g,carShade(c.width*1.57,c.length*1.29))
 c.root.userData={vehicle:c,label:'За руль · '+c.name,act:()=>enterCar(c)}
 G.dirty=true
}
async function vehicles(){
 const specs=[['concept','GT',5.22,6.11,Math.PI/2,4.68,2.08],['taxi','Такси',-9,11.99,-Math.PI/2,4.28,1.88],['suv','Внедорожник',42.6,25,0,4.5,1.96],['sedan','Седан',-26.72,-16,Math.PI,4.29,1.84]]
 await Promise.all(specs.map(async ([id,name,x,z,angle,length,width],i)=>{
  const root=new THREE.Group();root.position.set(x,-.046,z);root.rotation.y=angle;G.scene.add(root)
  const c={id,name,root,angle,width,length,speed:0,turn:0,spin:0}
  const m=await townModel(id)
  drawCars(c,m);cars[i]=c
  if(c.bloom)c.bloom.opacity=.35
  if(!i){streetReady=true;$('ride').disabled=false;$('ride').textContent='За руль';$('garage').textContent='Машина GT'}
 }))
 startTraffic()
}
async function town(){
 await script('data/city/surface.js')
 streetSurface();G.floorReady=true;phase(38,'Кварталы и здания')
 let done=0
 await Promise.all([['metro',blocks],['lounge',furnish],['motor',vehicles]].map(async ([name,fn])=>{
  await script('data/city/'+name+'.js');await fn()
  phase(38+13*(++done),['Парк машин и мебель','Городское движение','Карта собрана'][done-1])
 }))
}
function vehicleClear(c,x,z,a){
 const sn=Math.sin(a),cs=Math.cos(a)
 for(const along of [-.5,-.25,0,.25,.5])for(const side of [-.5,.5]){
  const u=x+sn*c.length*along+cs*c.width*side,v=z+cs*c.length*along-sn*c.width*side
  if(life.vehicles.some(n=>inVehicle(n,u,v,.04))||!onRoad(u,v,-.08)||cars.some(other=>other&&other!==c&&inVehicle(other,u,v,.08)))return false
 }
 return true
}
function park(){
 if(!driving)return
 neutral();driving.speed=0;driving=null;G.move={};G.dirty=true;G.lift=G.vy=0
 world.classList.remove('driving');$('ride').textContent='За руль';$('action').textContent=''
 G.cam.fov=+$('angleView').value;G.pitch=-.16;instructions()
}
function getOut(){
 if(!driving)return
 const c=driving,p=c.root.position
 for(const a of [c.angle+Math.PI/2,c.angle-Math.PI/2,c.angle,c.angle+Math.PI])for(const r of [1.79,2.29,3.1,3.7]){
  const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r
  if(!blocked(x,z)&&onRoad(x,z,1)){
   park();Object.assign(G,{x,z,yaw:a,pitch:-.31});return
  }
 }
 $('worldmsg').textContent='Подъедь ближе к центру дороги для выхода'
}
function nearby(){
 return cars.find(c=>c&&inVehicle(c,G.x,G.z,2.1))
}
function enterCar(c){
 if(!c||driving)return
 neutral();floorMode(false);driving=c;lockedView=0;G.move={};G.dirty=true;G.cam.fov=66
 world.classList.add('driving');$('ride').hidden=false
 $('ride').textContent='Выйти';$('action').textContent='';$('aim').classList.remove('hot')
 $('worldmsg').textContent='W газ · S тормоз и задний ход · A/D руль · Пробел ручник · C камера · E выйти'
}
function ride(){
 if(driving)getOut()
 else if(streetReady)enterCar(nearby()||cars[0])
}
function drive(dt){
 const c=driving,p=c.root.position,m=G.move
 const throttle=Number(!!m.w)-Number(!!m.s),steer=Math.max(-1,Math.min(1,Number(!!m.a)-Number(!!m.d)-stickX))
 const braking=m.jump||throttle*c.speed<0
 const limit=c.id==='concept'?28:21
 const before=[c.speed,c.angle,c.spin,c.turn,lockedView,braking].join()
 const steps=Math.max(1,Math.ceil(dt*90)),tick=dt/steps
 for(let i=0;i<steps;i++){
  const drag=m.jump?19:braking?14:1.6
  if(!throttle||braking)c.speed=Math.sign(c.speed)*Math.max(0,Math.abs(c.speed)-drag*tick)
  else c.speed=Math.max(-9,Math.min(limit,c.speed+throttle*(c.id==='concept'?8.7:6.2)*tick))
  c.turn+=(steer*.64/(1+Math.abs(c.speed)*.054)-c.turn)*Math.min(1,8*tick)
  const d=c.speed*tick,a=c.angle+d*Math.tan(c.turn)/2.72
  const x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d
  if(vehicleClear(c,x,z,a)){
   c.angle=a;p.x=x;p.z=z;c.spin+=d/.342
  }else c.speed=0
 }
 c.root.rotation.y=c.angle
 for(const {o,front} of c.wheels){
  const turn=front?c.turn:0
  if(c.id==='concept')o.rotation.set(c.spin,0,turn,'ZXY')
  else o.rotation.set(c.spin,turn,0,'YXZ')
 }
 for(const mat of c.stops)mat.emissiveIntensity=braking?4:.55
 if(c.bloom)c.bloom.opacity=braking?.97:.35
 G.x=p.x;G.z=p.z;G.yaw=c.angle
 if(Math.abs(c.turn)<.0002)c.turn=0
 if(c.last!==before||c.speed||steer)G.dirty=true
 c.last=before
 const sn=Math.sin(c.angle),cs=Math.cos(c.angle)
 if(lockedView===1){
  G.cam.position.set(p.x+sn*1.22,1.36,p.z+cs*1.22)
  G.cam.lookAt(p.x+sn*12,.97,p.z+cs*12)
 }else{
  const far=lockedView===2?10.6:6.65
  let dist=far
  for(let i=2;i<far;i+=.2)if(!onRoad(p.x-sn*i,p.z-cs*i,1.2)){dist=i;break}
  const h=lockedView===2?6.8:3.08+(far-dist)*.45
  G.cam.position.set(p.x-sn*dist,h,p.z-cs*dist)
  G.cam.lookAt(p.x+sn*2.6,.65,p.z+cs*2.6)
 }
 $('km').textContent=Math.round(Math.abs(c.speed)*3.6)
 $('gear').textContent=c.name+'  /  '+(c.speed<0?'R':c.speed>0?'D':'N')
 miniMap()
}
function miniMap(){
 const ctx=$('radar').getContext('2d')
 ctx.fillStyle='#101723';ctx.fillRect(0,0,320,320)
 ctx.save();ctx.translate(160,160);ctx.scale(1.12,1.12);ctx.translate(-G.x,-G.z)
 ctx.fillStyle='#526277'
 for(const x of crossX)ctx.fillRect(x-6,-117,12,252)
 for(const z of crossZ)ctx.fillRect(-88,z-roadWidth(z),192,2*roadWidth(z))
 ctx.fillStyle='#ffe184';ctx.fillRect(2,-7,12,10)
 ctx.fillStyle='#f78cbd';ctx.fillRect(3,15,10,8)
 ctx.fillStyle='#fff';for(const c of cars)if(c&&c!==driving)ctx.fillRect(c.root.position.x-2,c.root.position.z-2,4,4)
 ctx.restore();ctx.save();ctx.translate(160,160);ctx.rotate(-driving.angle)
 ctx.fillStyle='#6ffff0';ctx.beginPath();ctx.moveTo(0,14);ctx.lineTo(-10,-10);ctx.lineTo(0,-6);ctx.lineTo(10,-10);ctx.fill();ctx.restore()
}
function cityFinish(){
 // Shared meshes keep street decoration and the far skyline inexpensive.
 const poles=[],arms=[],lenses=[],stripes=[],stops=[],lit=[],glass=[],tails=[]
 const skyline=paintTex(256,512,ctx=>{
  ctx.fillStyle='#383952';ctx.fillRect(0,0,256,512)
  for(let y=6;y<510;y+=15)for(let x=3;x<256;x+=15){
   ctx.fillStyle=Math.random()<.18?'#ffc986':Math.random()<.5?'#606580':'#222940'
   ctx.fillRect(x,y,11,9)
  }
 })
 const span=(arr,x,y,z,w,h,d)=>arr.push([x,y,z,w,h,d])
 for(let i=0;i<4;i++)for(let j=0;j<5;j++){
  const x=crossX[i],z=crossZ[j],r=roadWidth(z)
  for(const s of [-1,1]){
   if(i+(s>0?1:0)<4&&i+(s>0?1:0)>0){
    for(let k=0;k<8;k++)span(stripes,x+s*8,-.035,z+(k-3.5)*r*.22,2.32,.008,r*.12)
    span(stops,x+s*10,-.034,z-s*r*.45,.19,.008,r*.84)
   }
   if(j+(s>0?1:0)<5&&j+(s>0?1:0)>0){
    for(let k=0;k<8;k++)span(stripes,x+(k-3.5)*1.3,-.035,z+s*(r+2),.72,.008,2.32)
    span(stops,x+s*2.7,-.034,z+s*(r+4),5.1,.008,.19)
   }
   const X=x+s*6.86,Z=z+s*(r+.7)
   span(poles,X,2.72,Z,.15,5.44,.15)
   span(arms,X-s*1.98,5.26,Z,4.1,.102,.13)
   span(arms,X-s*3.84,4.71,Z,.49,1.23,.4)
   for(let k=0;k<3;k++)span(k===2?lit:glass,X-s*3.84,5.07-k*.35,Z,.24,.23,.42)
   span(arms,X,4.68,Z+s*1.09,.092,.11,2.2)
   span(lenses,X,4.6,Z+s*2.03,.42,.11,.84)
  }
 }
 for(let i=0;i<110;i++){
  const a=i*2*Math.PI/110,h=12+((i*47)%25)
  span(tails,8+Math.sin(a)*139,h/2-1,9+Math.cos(a)*164,8+i%5,h,13)
 }
 function mesh(arr,mat){
  const m=new THREE.InstancedMesh(new THREE.BoxGeometry(),mat,arr.length)
  arr.forEach(([x,y,z,w,h,d],i)=>m.setMatrixAt(i,new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
  m.raycast=()=>{};G.scene.add(m)
 }
 mesh(tails,new THREE.MeshBasicMaterial({map:skyline,color:0xc5c6da,fog:true}))
 mesh([...arms,...poles],std(0x252533));mesh(glass,std(0x42394b))
 mesh(lenses,glow(0xffde9b));mesh(lit,glow(0x42ffbb));mesh([...stripes,...stops],std(0xe4e2d9))
 // Soft ambient occlusion at the foot of buildings.
 const tex=paintTex(256,256,c=>{
  c.filter='blur(20px)';c.fillStyle='#171329';c.fillRect(39,39,178,178)
 })
 const ground=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.72}),G.buildings.length)
 G.buildings.forEach((b,i)=>{
  const p=b.position
  const k=b.userData.tree?6:20
  ground.setMatrixAt(i,new THREE.Matrix4().makeScale(k,1,k).setPosition(p.x+1,-.009,p.z-.5))
 })
 ground.raycast=()=>{};G.scene.add(ground)
}
