// A complete day lasts eight minutes in active 3D play.
const life={hour:17.7,day:{value:0},night:{value:0},vehicles:[],people:[],pools:[],elapsed:0}
const gameTime=()=>[Math.floor(life.hour),Math.floor(life.hour*60)%60].map(x=>String(x).padStart(2,'0')).join(':')
function nextHour(){
 life.hour=[6,12,18,23,30].find(h=>h>life.hour+.05)%24
 G.dirty=true
 updateSky()
}
function glassTower(mat){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.uDay=life.day;shader.uniforms.uNight=life.night
  shader.fragmentShader='uniform float uDay; uniform float uNight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 glass=diffuseColor.rgb;
   float Y=max(glass.r,max(glass.g,glass.b));
   float lit=smoothstep(0.095,0.43,Y);
   vec3 office=mix(vec3(.038,.083,.16),vec3(.28,.49,.69),clamp(vUv.y*.65+Y*.25,0.,1.));
   vec3 midday=office*(.39+.42*lit+min(Y*5.,.72));
   vec3 evening=glass*.24+glass*(lit*1.95)+vec3(.003,.005,.014);
   diffuseColor.rgb=mix(mix(glass,midday,uDay),evening,uNight);
  `)
 }
 return mat
}
function softLight(){
 if(!life.halo)life.halo=paintTex(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [t,v] of [[0,1],[.15,.77],[.5,.26],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+v+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 return life.halo
}
function lightSheet(points,color,brightness){
 const mat=new THREE.MeshBasicMaterial({map:softLight(),color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
 const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,points.length)
 points.forEach(([x,y,z,w,h],i)=>m.setMatrixAt(i,new THREE.Matrix4().makeScale(w,1,h).setPosition(x,y,z)))
 m.raycast=()=>{};G.scene.add(m)
 life.pools.push([mat,brightness])
}
function initLife(){
 const dusk=G.dusk.material.map
 const stars=paintTex(2048,1024,c=>{
  const g=c.createLinearGradient(0,0,0,1024)
  for(const [t,v] of [[0,'#030517'],[.32,'#070e2d'],[.46,'#1c3067'],[.51,'#64447b'],[.65,'#0b1329'],[1,'#030914']])g.addColorStop(t,v)
  c.fillStyle=g;c.fillRect(0,0,2048,1024)
  for(let i=0;i<4500;i++){
   let size=.4+Math.random()**5*1.7
   c.fillStyle='rgba(210,233,255,'+(.2+Math.random()*.8)+')';c.fillRect(Math.random()*2048,Math.random()*499,size,size)
  }
 })
 const blue=paintTex(8,256,c=>{
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1260bc');g.addColorStop(.49,'#c0e5ff');g.addColorStop(1,'#405786');c.fillStyle=g;c.fillRect(0,0,8,256)
 })
 G.dusk.material=new THREE.ShaderMaterial({
  uniforms:{evening:{value:dusk},morning:{value:blue},night:{value:stars},daylight:life.day,darkness:life.night},
  side:THREE.BackSide,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`varying vec2 v; uniform sampler2D morning,evening,night; uniform float daylight,darkness;
  void main(){
   vec4 a=texture2D(evening,v),b=texture2D(morning,v),c=texture2D(night,v);
   gl_FragColor=mix(mix(a,b,daylight),c,darkness);
  }`
 })
 G.dusk.renderOrder=-10;life.sun=G.dusk.children[0]
 const moonTex=paintTex(256,256,c=>{
  let g=c.createRadialGradient(128,128,0,128,128,128)
  for(const [t,color] of [[0,'#ffffff'],[.25,'#b6d5ff'],[.26,'#8cc6ff72'],[1,'#538aff00']])g.addColorStop(t,color)
  c.fillStyle=g;c.fillRect(0,0,256,256)
  c.save();c.beginPath();c.arc(128,128,32,0,7);c.clip()
  for(let j=0;j<65;j++){c.fillStyle='#446aa51c';c.beginPath();c.arc(98+Math.random()*64,98+Math.random()*64,Math.random()*6,0,7);c.fill()}
  c.restore()
 })
 life.moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex,fog:false,transparent:true,depthWrite:false}))
 life.moon.scale.setScalar(76);G.dusk.add(life.moon)
 life.moon.raycast=life.sun.raycast=()=>{}
 life.beacons=[]
 const beacons=new THREE.SpriteMaterial({map:softLight(),color:0xff394d,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})
 for(const [x,y,z] of G.roofLights){
  const b=new THREE.Sprite(beacons);b.position.set(x,y,z);b.scale.setScalar(1.7);b.raycast=()=>{};life.beacons.push(b);G.scene.add(b)
 }
 const pools=[]
 for(const x of crossX)for(const z of crossZ)for(const sign of [-1,1]){
  const X=x+6.86*sign,Z=z+(roadWidth(z)+2.73)*sign
  pools.push([X,.028,Z,11,11])
 }
 for(let x of [-10.1,-4.1,2.9,14.9,20.9,24.9])for(let z of [4.53,13.47])pools.push([x,.03,z,8,9])
 lightSheet(pools,0xffb468,.63)
 createRain();initWalkers()
 updateSky()
}
function updateSky(){
 const h=life.hour,angle=(h-6)*Math.PI/12,alt=Math.sin(angle)
 const day=life.day.value=THREE.MathUtils.smoothstep(alt,.08,.54)
 const dark=life.night.value=1-THREE.MathUtils.smoothstep(alt,-.4,.08)
 const dusk=1-dark-day
 const blend=(target,a,b,c)=>target.setHex(a).lerp(new THREE.Color(b),day).lerp(new THREE.Color(c),dark)
 life.sun.position.set(31+(h-18)*11,23+alt*152,206)
 life.sun.material.opacity=1-dark
 life.moon.position.set(23+Math.sin((h-22)*Math.PI/12)*18,12-alt*33,216)
 life.moon.material.opacity=dark
 if(G.sky)G.dusk.material.uniforms.morning.value=G.reflection
 G.ambient.intensity=.87+.38*day-.47*dark
 blend(G.ambient.color,0xcecbff,0xe0edff,0x838ce4)
 if(G.sunlight){
  G.sunlight.intensity=1.12*day+.63*dusk+.075*dark
  blend(G.sunlight.color,0xff934a,0xfff1cb,0x7593ff)
  G.sunlight.position.set(-Math.cos(angle)*38,Math.max(5,alt*50),23)
 }
 blend(G.twilight.color,0x463067,0x99ceff,0x0a1234)
 blend(G.streetFog.color,0x977685,0xa2c7e0,0x0a102a)
 G.twilight.density=.0063+.0014*day
 G.streetFog.density=.009+.002*dark
 for(const [m,k] of life.pools)m.opacity=k*(dark+.32*dusk)
 if(life.beacons.length)life.beacons[0].material.opacity=(dark+.28*dusk)*(.64+.36*Math.sin(life.elapsed*3.8))
 const text=(dark>.55?'☾':day>.55?'☀':'◒')+'  '+gameTime()
 if($('tod').textContent!==text)$('tod').textContent=text
}
// Distance along four straights and four quarter-circle bends.
function circuit(i,j,sidewalk=false){
 const off=sidewalk?7.52:2
 const edge=z=>sidewalk?roadWidth(z)+(z===9?.93:1.51):(z===9?1:2)
 const l=crossX[i]+off,r=crossX[i+1]-off,t=crossZ[j]+edge(crossZ[j]),b=crossZ[j+1]-edge(crossZ[j+1])
 const radius=sidewalk?1.36:5.4,arc=radius*Math.PI/2
 const starts=[[l+radius,t,1,0],[r,t+radius,0,1],[r-radius,b,-1,0],[l,b-radius,0,-1]]
 const runs=[r-l-radius*2,b-t-radius*2],length=2*(runs[0]+runs[1])+4*arc
 function at(d){
  d=(d%length+length)%length
  for(let n=0;n<4;n++){
   const [x,z,dx,dz]=starts[n],s=runs[n%2]
   if(d<s)return [x+dx*d,z+dz*d,Math.atan2(dx,dz)]
   d-=s
   if(d<arc||n===3){
    const a=d/radius,A=s+radius*Math.sin(a),B=radius*(1-Math.cos(a))
    return [x+dx*A-dz*B,z+dz*A+dx*B,Math.atan2(dx,dz)-a]
   }
   d-=arc
  }
 }
 return {at,length}
}
function groupInstances(geom,mat,count){
 const m=new THREE.InstancedMesh(geom,mat,count)
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
 m.raycast=()=>{};m.frustumCulled=false;G.scene.add(m);return m
}
function startTraffic(){
 const templates=cars.slice(1).map(c=>c.root.children[0])
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const loop=circuit(i,j)
  const count=i===1&&Math.abs(j-1.5)<1?5:3
  for(let k=0;k<count;k++){
   const kind=(i*2+j+k)%3
   const vehicle=templates[kind].clone()
   const parent=new THREE.Group()
   vehicle.scale.x*=.83;vehicle.scale.y*=.94;vehicle.scale.z*=.9
   const wheels=[]
   vehicle.traverse(o=>{
    if(o.isMesh){o.castShadow=false;o.raycast=()=>{}}
    if(/^wheel-(front|back)-/.test(o.name))wheels.push(o)
   })
   parent.add(vehicle,carShade(2.36,5));G.scene.add(parent)
   const d=(k+.18+((i*3+j)*.193)%1)*loop.length/count
   const [x,z,a]=loop.at(d)
   parent.position.set(x,-.048,z);parent.rotation.y=a
   life.vehicles.push({loop,d,root:parent,wheels,angle:a,width:1.58,length:3.94,speed:0,cruise:6.1+.7*((i+j)%5),spin:0})
  }
 }
 const n=life.vehicles.length+1
 function lampMat(color){return new THREE.MeshBasicMaterial({color,map:softLight(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})}
 life.front=groupInstances(new THREE.PlaneGeometry(1,1),lampMat(0xc7edff),n*2)
 life.rear=groupInstances(new THREE.PlaneGeometry(1,1),lampMat(0xff2525),n*2)
 life.beams=groupInstances(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),lampMat(0xb2ddff),n)
 life.red=groupInstances(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),lampMat(0xff2725),n)
}
function cityMotion(dt){
 if(!life.front)return
 const near=G.upstairs?130:[37,59,84][quality]
 const M=new THREE.Matrix4(),scale=new THREE.Vector3(),pos=new THREE.Vector3()
 let count=0
 function lights(c){
  const {x,z}=c.root.position,a=c.angle,s=Math.sin(a),b=Math.cos(a),k=c.length*.5
  const big=G.upstairs?1.75:1
  for(let d=0;d<=1;d++){
   const dx=(d-.5)*c.width*.65
   for(const face of [-1,1]){
    pos.set(x+s*(k+.021)*face+dx*b,face>0?.572:.665,z+b*(k+.021)*face-dx*s)
    scale.set(1.02*big,.58*big,1)
    M.compose(pos,G.cam.quaternion,scale)
    ;(face===1?life.front:life.rear).setMatrixAt(2*count+d,M)
   }
  }
  M.makeRotationY(a).scale(scale.set(4.7,1,8.3)).setPosition(x+s*4,-.027,z+b*4)
  life.beams.setMatrixAt(count,M)
  M.makeRotationY(a).scale(scale.set(3.4,1,2.5)).setPosition(x-s*k,-.024,z-b*k)
  life.red.setMatrixAt(count++,M)
 }
 for(const c of life.vehicles){
  const braking=c.speed*c.speed/24+dt*c.speed
  let wait=life.vehicles.some(v=>v!==c&&v.loop===c.loop&&(v.d-c.d+c.loop.length)%c.loop.length<5.4+braking)
  for(let i=0;!wait&&i<=Math.ceil(braking/1.4);i++){
   const [px,pz]=c.loop.at(c.d+2.15+Math.min(braking,i*1.4))
   wait=(!G.upstairs&&!driving&&Math.hypot(px-G.x,pz-G.z)<1.24)||
    cars.some(v=>v&&inVehicle(v,px,pz,.8))
  }
  c.speed=Math.max(0,Math.min(c.cruise,c.speed+dt*(wait?-12:3.6)))
  const travel=c.speed*dt
  c.d=(c.d+travel)%c.loop.length
  c.spin+=travel/.33
  const [x,z,a]=c.loop.at(c.d)
  c.root.position.set(x,-.048,z);c.angle=c.root.rotation.y=a
  c.root.visible=Math.hypot(x-G.x,z-G.z)<near
  if(!c.root.visible)continue
  if(!G.upstairs)for(const w of c.wheels)w.rotation.x=c.spin
  lights(c)
 }
 if(driving)lights(driving)
 const alpha=life.night.value+.24*(1-life.day.value-life.night.value)
 for(const m of [life.front,life.rear,life.beams,life.red]){
  const lens=m===life.front||m===life.rear
  m.count=count*(lens?2:1);m.instanceMatrix.needsUpdate=true
  m.material.opacity=lens?.22+.78*alpha:alpha*(m===life.beams?.46:.34)
 }
}
// Articulated walkers share geometry. Each leg solves the knee from its planted foot.
function initWalkers(){
 const clothes=[0x358280,0xd57348,0x4d6e9c,0x8a4d73,0xbd9d6b,0x507190,0x952e47,0xb8c6cd]
 const skin=[0xb67551,0x865439,0xdba27b,0xf1c490,0x674332]
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const loop=circuit(i,j,true),crowded=i===1&&(j===1||j===2)
  const N=crowded?17:7
  for(let k=0;k<N;k++){
   const id=life.people.length
   const size=.89+((id*13)%17)*.01
   life.people.push({loop,size,d:loop.length*(k+.22+((i+j)*.16)%1)/N,dir:k%3?-1:1,pace:1.02+(id*7%13)*.032,
    stride:.63*size,coat:clothes[id%8],pants:[0x203044,0x41394a,0x303133,0x455471][id%4],skin:skin[id%5],hair:[0x332122,0x58382d,0x1d1923,0x8b623e][id%4],cap:id%4===1,bag:id%3===0})
  }
 }
 life.bodies=groupInstances(new THREE.SphereGeometry(1,9,7),std(0xffffff),life.people.length*26)
 life.bodies.setColorAt(0,new THREE.Color(0xffffff))
 life.shadows=groupInstances(new THREE.PlaneGeometry(.93,.59).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:softLight(),color:0x090915,transparent:true,opacity:.81,depthWrite:false}),life.people.length)
}
function pedestrians(dt){
 const body=life.bodies,shadow=life.shadows
 let index=0,num=0
 const mat=new THREE.Matrix4(),rot=new THREE.Quaternion(),pitch=new THREE.Quaternion(),pos=new THREE.Vector3(),scale=new THREE.Vector3(),rgb=new THREE.Color()
 const up=new THREE.Vector3(0,1,0),right=new THREE.Vector3(1,0,0)
 for(const p of life.people){
  p.d=(p.d+p.dir*dt*p.pace+p.loop.length)%p.loop.length
  if(G.upstairs)continue
  let [x,z,a]=p.loop.at(p.d)
  if(Math.hypot(x-G.x,z-G.z)>[20,32,48][quality])continue
  if(p.dir<0)a+=Math.PI
  const sn=Math.sin(a),cs=Math.cos(a),size=p.size
  x+=.195*cs;z-=.195*sn
  rot.setFromAxisAngle(up,a)
  shadow.setMatrixAt(num++,mat.makeRotationY(a).setPosition(x,.016,z))
  function part(dx,y,dz,w,h,d,color,tilt=0){
   pos.set(x+size*(cs*dx+sn*dz),y*size,z+size*(cs*dz-sn*dx))
   scale.set(w*size,h*size,d*size)
   pitch.setFromAxisAngle(right,tilt).premultiply(rot)
   body.setMatrixAt(index,mat.compose(pos,pitch,scale));body.setColorAt(index++,rgb.setHex(color).convertSRGBToLinear())
  }
  function link(dx,y,z,Y,Z,r,color){
   part(dx,(y+Y)/2,(z+Z)/2,r,Math.hypot(Y-y,Z-z)*.62,r,color,Math.atan2(z-Z,y-Y))
  }
  const phase=p.dir*p.d/p.stride*Math.PI
  const hip=.901-.033*Math.cos(2*phase),sway=.022*Math.sin(phase)
  part(sway,hip,0,.184,.14,.131,p.pants)
  part(sway,hip+.305,.018,.209,.35,.141,p.coat,.065)
  part(sway,hip+.508,.032,.241,.113,.133,p.coat)
  part(sway,hip+.631,.04,.073,.103,.071,p.skin)
  part(sway,hip+.765,.057,.108,.147,.119,p.skin)
  part(sway,hip+.789,.169,.023,.026,.022,p.skin)
  part(sway,hip+.845,.032,.118,.097,.126,p.hair)
  if(p.cap)part(sway,hip+.842,.103,.129,.03,.135,p.coat)
  if(p.bag)part(sway,hip+.354,-.135,.158,.221,.108,0x252c41)
  for(const s of [-1,1]){
   const f=phase+(s<0?Math.PI:0),stride=Math.cos(f),raise=Math.max(0,-Math.sin(f))
   const ay=.092+.132*raise,az=.292*stride
   const rise=hip-ay,span=Math.hypot(rise,az),bend=Math.sqrt(Math.max(0,.437**2-(span/2)**2))
   const ky=(hip+ay)/2+az/span*bend,kz=az/2+rise/span*bend
   link(s*.105,hip,0,ky,kz,.089,p.pants)
   link(s*.105,ky,kz,ay,az,.069,p.pants)
   part(s*.105,ay-.031,az+.049,.076,.051,.144,0x23202a,raise*.38)
   const ey=hip+.254,ez=-stride*.115,hy=hip+.038+.052*stride*stride,hz=.08-stride*.247
   link(s*.222+sway,hip+.516,.03,ey,ez,.071,p.coat)
   link(s*.222+sway,ey,ez,hy,hz,.054,p.coat)
   part(s*.222+sway,hy-.025,hz,.04,.073,.048,p.skin)
  }
 }
 body.count=index;shadow.count=num
 body.instanceMatrix.needsUpdate=shadow.instanceMatrix.needsUpdate=true
 if(body.instanceColor)body.instanceColor.needsUpdate=true
}
function alive(dt,t){
 life.elapsed+=dt
 life.hour=(life.hour+dt/20)%24
 if(!G.dirty&&!driving&&t-(life.rendered||0)<(G.upstairs&&weather.rain<.01?110:32))return
 life.rendered=t
 const delta=Math.min(.35,life.elapsed-(life.moved||0));life.moved=life.elapsed
 updateSky();updateWeather(delta);cityMotion(delta);pedestrians(delta)
 G.dirty=true
}
