// Weather evolves only while the 3D world is running.
const weather={
 modes:['Авто','Ясно','Дождь','Гроза','Туман'],mode:0,cycle:[1,2,3,2,4,1,4,2],
 index:0,remain:35,rain:0,mist:0,storm:0,wet:{value:0},strike:2,flash:0,
 current(){return this.mode||this.cycle[this.index]}
}
function weatherLabel(){
 const w=weather
 $('climate').textContent=['','☀','☂','ϟ','≋'][w.current()]+' '+w.modes[w.current()]+(w.mode?'':' · А')
 $('climate').title='B — сменить погоду · '+w.modes[w.mode]
}
function chooseWeather(n){
 const w=weather
 w.mode=n;w.remain=45;w.strike=1.6;w.flash=0
 if(!n)w.index=0
 if(G)G.dirty=true
 weatherLabel()
}
function changeWeather(){chooseWeather((weather.mode+1)%5)}
function createRain(){
 const w=weather,xyz=[],ends=[],speed=[]
 for(let i=0;i<6000;i++){
  const x=Math.random()*32,y=Math.random()*16,z=Math.random()*32,v=.75+Math.random()*.55
  xyz.push(x,y,z,x,y,z);ends.push(0,1);speed.push(v,v)
 }
 const geom=new THREE.BufferGeometry()
 geom.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
 geom.setAttribute('endPoint',new THREE.Float32BufferAttribute(ends,1))
 geom.setAttribute('speed',new THREE.Float32BufferAttribute(speed,1))
 const mat=new THREE.ShaderMaterial({
  uniforms:{clock:{value:0},amount:{value:0},gust:{value:0},tint:{value:new THREE.Color()}},
  vertexShader:`
   attribute float endPoint,speed;
   uniform float clock,amount,gust;
   varying float opacity;
   varying vec3 world;
   void main(){
    vec3 box=vec3(32.,16.,32.);
    vec3 velocity=vec3(1.6+gust*2.,-14.,-.6);
    vec3 p=position+velocity*clock*speed;
    world=mod(p-cameraPosition+box*.5,box)-box*.5+cameraPosition;
    float d=distance(world,cameraPosition);
    opacity=(1.-smoothstep(8.,16.,d))*smoothstep(.45,1.9,d)*(.14+endPoint*.55)*amount;
    world+=velocity*speed*.024*endPoint;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`
   varying float opacity;varying vec3 world;uniform vec3 tint;
   void main(){
    if(world.y<0. || (world.z<3.54 && world.z> -8.7 && world.x> -4.2 && world.x<17.2 && world.y<72.4)
      || (world.z>14.47 && world.z<20.6 && world.x>3.8 && world.x<12.2 && world.y<4.))discard;
    gl_FragColor=vec4(tint,opacity);
   }`,transparent:true,depthWrite:false
 })
 w.lines=new THREE.LineSegments(geom,mat)
 w.lines.frustumCulled=false;w.lines.raycast=()=>{};w.lines.visible=false;G.scene.add(w.lines)
 const u=G.dusk.material.uniforms
 u.overcast={value:0};u.flash={value:0};u.fogTint={value:new THREE.Color()}
 G.dusk.material.fragmentShader='uniform float overcast,flash;uniform vec3 fogTint;\n'+G.dusk.material.fragmentShader.replace(
  'gl_FragColor=mix(mix(a,b,daylight),c,darkness);',`
   vec4 sky=mix(mix(a,b,daylight),c,darkness);
   float horizon=1.-smoothstep(0.,.23,abs(v.y-.5));
   gl_FragColor=vec4(mix(sky.rgb,fogTint*(.48+.52*horizon),overcast)+vec3(.52,.63,.88)*flash,1.);
  `)
 const points=[]
 let x=0,y=58
 for(let i=0;i<36;i++){
  let dx=Math.random()*5-2.25,dy=1.15+Math.random()*.9
  points.push(x,y,0,x+dx,y-dy,0)
  if(i%7===2)points.push(x,y,0,x-dx*2.6,y-4,0,x-dx*2.6,y-4,0,x-dx*3,y-7,0)
  x+=dx;y-=dy
 }
 const bolt=new THREE.BufferGeometry()
 bolt.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
 w.bolt=new THREE.LineSegments(bolt,new THREE.LineBasicMaterial({transparent:true,color:0xd3e3ff,fog:false,depthWrite:false}))
 w.bolt.visible=false;w.bolt.raycast=()=>{};G.scene.add(w.bolt)
 weatherLabel()
}
function weatherAudio(){
 if(!+$('thunder').value||!world.open||!active()||weather.current()!==3)return
 try{
  audio ||= new AudioContext()
  if(audio.state!=='running')return
  const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*2.5),audio.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const src=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain(),now=audio.currentTime
  src.buffer=buffer;f.type='lowpass';f.frequency.setValueAtTime(450,now);f.frequency.exponentialRampToValueAtTime(65,now+2)
  v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime((G.upstairs?.29:.61)*$('thunder').value/100+.001,now+.05);v.gain.exponentialRampToValueAtTime(.001,now+2.4)
  src.connect(f).connect(v).connect(audio.destination);src.start()
 }catch{}
}
function updateWeather(dt){
 const w=weather
 if(!w.mode&&(w.remain-=dt)<=0){
  w.index=(w.index+1)%w.cycle.length;w.remain=[48,68,40,44,64][w.current()];weatherLabel()
 }
 const kind=w.current(),approach=(v,to,k)=>v+Math.sign(to-v)*Math.min(Math.abs(to-v),k*dt)
 w.storm=approach(w.storm,kind===3?1:0,.59)
 w.rain=approach(w.rain,kind===3?1:kind===2?.76:0,.69)
 w.mist=approach(w.mist,kind===4?1:0,.46)
 w.wet.value=approach(w.wet.value,kind===2||kind===3?1:0,kind===2||kind===3?.54:.035)
 w.flash*=Math.exp(-dt*6)
 if(kind===3&&(w.strike-=dt)<=0){
  w.strike=7+Math.random()*11
  w.flash=$('flashes').checked?.62:0
  w.bolt.position.set(G.x-3+Math.random()*11,G.upstairs?55:0,G.z+33)
  setTimeout(weatherAudio,540+Math.random()*920)
 }
 w.bolt.visible=w.flash>.035;w.bolt.material.opacity=Math.min(1,w.flash*4)
 const overcast=Math.min(.98,.82*w.rain+.94*w.mist),night=life.night.value
 const u=G.dusk.material.uniforms
 u.overcast.value=overcast;u.flash.value=w.flash
 u.fogTint.value.setHex(0xafc3d8).lerp(new THREE.Color(0x233452),night)
 G.ambient.intensity=G.ambient.intensity*(1-.26*overcast)+w.flash*1.52
 if(G.sunlight)G.sunlight.intensity*=1-.74*overcast
 life.moon.material.opacity*=1-overcast;life.sun.material.opacity*=1-overcast
 for(const f of [G.twilight,G.streetFog]){
  f.density+=w.mist*(G.upstairs?.021:.042)+w.rain*.007
  f.color.lerp(u.fogTint.value,overcast*.91).addScalar(w.flash*.25)
 }
 w.lines.visible=w.rain>.005
 if(w.lines.visible){
  const v=w.lines.material.uniforms
  v.clock.value=life.elapsed;v.amount.value=w.rain;v.gust.value=w.storm
  v.tint.value.setHex(0xd9eaff).lerp(new THREE.Color(0x7faaff),night*.68)
  w.lines.geometry.setDrawRange(0,[4400,8000,12000][quality])
 }
}
// Project a second render from the camera reflected across the road plane.
// The asphalt normal map distorts the image and breaks up the specular highlights.
function wetAsphalt(floor){
 const w=weather
 w.floor=floor;w.eye=new THREE.PerspectiveCamera()
 w.project=new THREE.Matrix4();w.clip=[new THREE.Plane(new THREE.Vector3(0,1,0),.029)]
 w.surface=new THREE.WebGLRenderTarget(2,2,{depthBuffer:true,stencilBuffer:false})
 w.active={value:0}
 floor.material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{mirror:{value:w.surface.texture},projectRoad:{value:w.project},wet:w.active})
  s.vertexShader='varying vec3 roadPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   roadPos=(modelMatrix*vec4(transformed,1.)).xyz;
  `)
  s.fragmentShader='uniform sampler2D mirror;uniform mat4 projectRoad;uniform float wet;varying vec3 roadPos;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',`
   if(wet>.001){
    vec4 clip=projectRoad*vec4(roadPos,1.);
    vec2 p=clip.xy/clip.w*.5+.5;
    vec3 n=texture2D(normalMap,vUv).rgb-.5;
    vec2 ripple=n.xy*vec2(.023,.084);
    float pool=smoothstep(.20,.76,texture2D(map,vUv*.35).r*1.5+.27);
    float fresnel=1.-clamp(normalize(cameraPosition-roadPos).y,0.,1.);
    float intensity=wet*(.29+.45*fresnel)*(.68+.32*pool);
    p=clamp(p+ripple,vec2(.004),vec2(.996));
    vec3 reflected=texture2D(mirror,p).rgb*.5+texture2D(mirror,p+vec2(.001,.008)).rgb*.25+texture2D(mirror,p-vec2(.001,.008)).rgb*.25;
    gl_FragColor.rgb=gl_FragColor.rgb*(1.-wet*.53)+intensity*reflected*vec3(.78,.9,1.);
   }
   #include <tonemapping_fragment>
  `)
 }
}
function roadReflection(t){
 const w=weather
 if(!w.floor)return
 w.active.value=G.upstairs||!$('mirrors').checked?0:w.wet.value
 if(w.active.value<.001)return
 const r=G.gl,cam=G.cam,eye=w.eye,rt=w.surface
 const width=[320,540,800][quality],height=Math.max(100,Math.round(width/cam.aspect))
 if(w.last===G.view&&t-w.time<[130,70,36][quality])return
 w.last=G.view;w.time=t
 rt.setSize(width,height)
 eye.position.copy(cam.position);eye.position.y=-cam.position.y-.10
 eye.up.set(0,-1,0)
 const dir=cam.getWorldDirection(new THREE.Vector3());dir.y*=-1
 eye.lookAt(dir.add(eye.position));eye.projectionMatrix.copy(cam.projectionMatrix)
 eye.updateMatrixWorld();w.project.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
 const previous=r.getRenderTarget(),planes=r.clippingPlanes,rain=w.lines.visible
 w.floor.visible=false;w.lines.visible=false
 r.clippingPlanes=w.clip
 try{r.setRenderTarget(rt);r.render(G.scene,eye)}
 finally{r.setRenderTarget(previous);r.clippingPlanes=planes;w.floor.visible=true;w.lines.visible=rain}
}
