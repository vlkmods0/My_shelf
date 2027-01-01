// Interaction volumes stay independent of the batched static meshes.
const things=[],motions=[]
function stand(){
 if(!G?.seated)return
 const saved=G.seated;G.seated=null;Object.assign(G,saved)
 G.dirty=true;G.move={};neutral()
}
function sit(x,z,yaw){
 if(G.seated)return stand()
 G.seated={x:G.x,z:G.z,yaw:G.yaw,pitch:G.pitch}
 Object.assign(G,{x,z,yaw,pitch:0,lift:0,vy:0,dirty:true,move:{}})
 tell(world.classList.contains('touch')?'Коснись «Встать» для выхода':'E или движение — встать')
}
function updateObjects(dt){
 for(const a of motions){
  if(a.pos===a.goal)continue
  a.pos+=Math.sign(a.goal-a.pos)*Math.min(dt*2.5,Math.abs(a.goal-a.pos))
  a.animate(a.pos*a.pos*(3-2*a.pos));G.dirty=true
 }
}
function installObjects(){
 const A=G.flat,none=new THREE.MeshBasicMaterial({visible:false})
 function hotspot(x,y,z,w,h,d,label,fn,group=A){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),none)
  m.position.set(x,y,z);group.add(m);things.push(m)
  m.userData={label,inWorld:true,act:()=>{fn(m);G.refreshHit=true;G.dirty=true}}
  return m
 }
 function toggle(name,fn){
  let state=false
  return m=>{state=!state;fn(state);tell(name+(state?' · вкл.':' · выкл.'));sound('open')}
 }
 function bulb(x,y,z,color,name){
  const light=new THREE.PointLight(color,0,3.5);light.position.set(x,y,z);light.visible=false;A.add(light)
  const act=toggle(name,on=>{light.visible=on;light.intensity=1.65})
  return act
 }
 function hinge(x,y,z,w,h,angle,color,name,dir=1){
  const anchor=new THREE.Group();anchor.position.set(x,y,z);anchor.rotation.y=angle;A.add(anchor)
  const pivot=new THREE.Group();anchor.add(pivot)
  const panel=B(pivot,w,h,.051,color,w*.5*dir,0,0)
  B(pivot,.032,Math.min(.33,h*.55),.044,0xc2aa86,(w-.084)*dir,0,.041)
  const anim={goal:0,pos:0,animate:p=>pivot.rotation.y=-dir*p*1.4}
  motions.push(anim)
  pivot.userData={inWorld:true,label:name+' · открыть',act:()=>{
   anim.goal=1-anim.goal;pivot.userData.label=name+(anim.goal?' · закрыть':' · открыть');sound(anim.goal?'open':'close');G.refreshHit=true
  }}
  things.push(pivot)
 }
 function tap(x,y,z,len,label,count=1){
  const streams=new THREE.Group();A.add(streams)
  for(let n=0;n<count;n++){
   const k=2*Math.PI*n/count,r=count>1?.119:0
   C(streams,count>1?.006:.014,len,std(0x70d9ff,{transparent:true,opacity:.57}),x+r*Math.cos(k),y-len/2,z+r*Math.sin(k))
  }
  streams.visible=false;return toggle(label,on=>streams.visible=on)
 }
 // Gaming room and living room
 hotspot(-.62,.37,-.74,1.7,.48,1.68,'Распаковать игру',unpack)
 hotspot(0,.55,2.84,2.8,1.17,1.1,'Сесть у телевизора',()=>sit(0,2.53,0))
 hotspot(2.06,.85,-1.92,1.04,1.74,.97,'Сесть за компьютер',()=>sit(2.15,-2.04,-.28))
 hotspot(2.54,1.28,-2.98,1.63,1.08,.82,'Компьютер · открыть браузер',()=>{media(false);document.querySelector('[data-app=web]').click()})
 hotspot(-2.73,1.5,-3.23,2.21,2.7,.43,'Моя коллекция',()=>catalog('my'))
 hotspot(8.61,.6,-1,1.34,1.25,3.7,'Сесть на диван',()=>sit(8.18,-1,Math.PI/2))
 hotspot(6.84,.37,-1,1.02,.43,2.24,'Открыть плеер',()=>radio.toggle())
 hotspot(6.8,.66,-1.54,.54,.2,.62,'Альбом игр',()=>catalog('ps5'))
 hotspot(6.8,.67,-.53,.22,.25,.22,'Выпить кофе',()=>{G.coffee=life.elapsed+45;tell('Кофе · ускорение на 45 с')})
 hotspot(4.6,.4,-1.15,.8,.64,3.61,'Пульт от телевизора',()=>openTV(tvs.find(([m])=>m.position.x>4)[0]))
 hotspot(-3.4,1.66,2.7,.52,.55,.52,'Торшер',bulb(-3.35,1.47,2.43,0xffa448,'Торшер'))
 hotspot(2.74,2.35,-3.38,1.98,.58,.22,'Сменить цвет подсветки',()=>{const lights=G.flat.children.filter(m=>m.isPointLight&&m.position.y===1.8);for(const l of lights)l.color.offsetHSL(.2,0,0);tell('Цвет подсветки изменён')})
 for(let i=0;i<2;i++)hotspot(3.91,1.63,-2.29+i*1.68,.12,1.14,1.46,'Посмотреть издание',()=>open(editions[4+i]))
 for(let j=0;j<4;j++)hotspot(5.56+j*1.13,1.79,-3.34,1.03,1.5,.12,'Посмотреть издание',()=>open(editions[6+j]))
 for(const [x,z] of [[-3.38,2.58],[3.45,2.84],[5,-2.81],[11.35,2.88]]){
  const leaves=C(A,.25,.02,0x507551,x,.49,z)
  hotspot(x,.8,z,.72,1.65,.72,'Полить растение',()=>{leaves.material.color.setHex(0x204850);tell('Растение полито')})
 }
 for(const [x,w] of [[0,8],[5.5,3],[10.75,3.5]])hotspot(x,1.5,3.46,w,2.77,.05,'Окно · сменить погоду',changeWeather)
 // Bedroom
 hotspot(8,.54,-6.8,3.4,1.03,3.24,'Спать до утра',()=>{life.hour=7;updateSky();tell('07:00 · Доброе утро')})
 for(const x of [5.72,10.28]){
  hotspot(x,1.09,-7.9,.56,.81,.56,'Ночник',bulb(x,1.32,-7.47,0xffae68,'Ночник'))
  hotspot(x,.4,-7.85,.87,.8,.95,'Тумбочка · телефон',()=>media(true))
 }
 for(let i=0;i<4;i++)hinge(4.93,1.32,-7.86+i*.93+.45,.89,2.60,Math.PI/2,0x794930,'Шкаф')
 hotspot(8,2.15,-8.38,2.7,1.14,.09,'Настройки комнаты',prefs)
 // Kitchen
 for(let i=0;i<5;i++){
  const x=12.53+i*.83
  hinge(x-.40,2.17,-2.85,.79,.93,0,0x915b39,'Шкафчик')
  if(i!==1)hinge(x-.40,.48,-2.495,.79,.88,0,0x285058,'Тумба')
 }
 B(A,.84,2.23,.04,0xced9dd,16.48,1.18,-2.163)
 for(let i=0;i<4;i++){
  B(A,.8,.04,.145,0xf1f6fe,16.48,.28+i*.47,-2.09)
  for(let n=0;n<3;n++)C(A,.082,.227,[0x8cae49,0xffb547,0xd84354][n],16.26+n*.23,.414+i*.47,-2.07)
 }
 hinge(16.92,1.19,-1.966,.89,2.34,0,0x93aebe,'Холодильник',-1)
 const rings=[]
 for(const x of [13.45,13.94])for(const z of [-2.79,-3.11]){
  const ring=add(A,new THREE.TorusGeometry(.111,.015,6,30),glow(0xff4220),x,1.055,z);ring.rotation.x=Math.PI/2;ring.visible=false;rings.push(ring)
 }
 hotspot(13.7,.81,-2.87,1.08,.61,.94,'Плита',toggle('Плита',on=>rings.forEach(m=>m.visible=on)))
 hotspot(15.46,1.23,-2.97,.84,.55,.79,'Кран',tap(15.46,1.38,-2.87,.35,'Кран'))
 hotspot(15,.89,-.55,2.52,.47,1.18,'Открыть рецепт',()=>{media(false);document.querySelector('[data-app=web]').click();$('url').value='Рецепт фруктового салата'})
 const fruit=[]
 for(let i=0;i<7;i++)fruit.push(add(A,new THREE.SphereGeometry(.112,12,8),std([0xef7430,0xb82c25,0x98ba4c][i%3]),15+Math.sin(i)*.18,1.22,-.55+Math.cos(i)*.15))
 hotspot(15,1.24,-.55,.68,.27,.66,'Взять фрукт',m=>{
  const item=fruit.find(o=>o.visible)
  if(item){item.visible=false;tell('Фрукт съеден');if(!fruit.some(o=>o.visible))m.userData.label='Пополнить фрукты'}
  else{fruit.forEach(o=>o.visible=true);m.userData.label='Взять фрукт'}
 })
 for(const x of [14.22,15.74])hotspot(x,.46,.34,.54,.88,.56,'Сесть за стол',()=>sit(x,.34,0))
 // Bathroom
 hotspot(13.75,.86,1.44,1.59,1.12,.86,'Кран в ванной',tap(13.75,1.385,1.39,.24,'Кран'))
 hotspot(13.75,1.95,1.12,1.35,1.2,.08,'Свет зеркала',bulb(13.75,2.41,1.45,0xb3eeff,'Свет зеркала'))
 hotspot(16.43,1.25,2.2,1.05,2.54,2.23,'Душ',tap(16.65,2.28,1.63,2.02,'Душ',13))
 const flush=C(A,.213,.021,0x70c8fe,15.32,.661,2.72);flush.scale.z=1.36;flush.visible=false
 hotspot(15.32,.6,2.86,.82,1.29,1.1,'Смыть воду',()=>{flush.visible=true;sound('page');tell('Смыв');setTimeout(()=>{flush.visible=false;G.dirty=true},1400)})
 for(const [x,z] of [[6.84,-1],[14.22,-.55],[15.74,-.55]])hotspot(x,2.36,z,.6,.65,.6,'Подвесная лампа',bulb(x,2.04,z,0xffca6b,'Лампа'))
 for(const x of [-11,-4,0,16,22])for(const z of [3.47,14.56]){
  if(z<4&&x>=-4&&x<=16)continue
  hotspot(x,1.28,z,5.92,2.53,.15,x<0?'Кафе · кофе':'Винил · музыка',()=>{if(x<0){G.coffee=life.elapsed+45;tell('Кофе · ускорение на 45 с')}else radio.toggle()},G.scene)
 }
}
// Each range of vertices belongs to one pre-batch object, so repainting a rug
// cannot tint the whole room even when both use the same draw call.
function decorTarget(hit){
 if(!hit||!G.upstairs||hit.distance>2.6||!$('repaint').checked)return
 const mesh=hit.object
 if(!mesh.isMesh||mesh.material.transparent||!mesh.material.color)return
 let owner=mesh
 while(owner&&owner!==G.flat)owner=owner.parent
 if(!owner)return
 return {userData:{label:'Цвет отделки',act:()=>editDecor(mesh,hit.faceIndex*3)}}
}
function editDecor(mesh,vertex){
 const ranges=mesh.userData.parts
 let get,set
 if(ranges){
  const idx=ranges.findIndex(end=>end>vertex)
  if(idx<0)return
  const from=idx?ranges[idx-1]:0,to=ranges[idx],a=mesh.geometry.attributes.color
  get=()=>new THREE.Color(a.getX(from),a.getY(from),a.getZ(from))
  set=c=>{for(let k=from;k<to;k++)a.setXYZ(k,c.r,c.g,c.b);a.needsUpdate=true}
 }else{
  if(!mesh.userData.ownColor){mesh.material=mesh.material.clone();mesh.userData.ownColor=true}
  get=()=>mesh.material.color.clone()
  set=c=>mesh.material.color.copy(c)
 }
 const before=get(),original=mesh.userData.originalColors||=(new Map())
 const key=ranges?ranges.findIndex(v=>v>vertex):0
 if(!original.has(key))original.set(key,before)
 function draw(c){set(c);G.gl.render(G.scene,G.cam);G.dirty=true}
 const palette=['#f0ede1','#cfa571','#99583d','#3c2822','#202533','#546184','#2d69be','#53afaf','#127868','#a5cf67','#deaa3d','#fe6d57','#c13967','#9864ec','#484272','#121313']
 const panel=$('paintPanel')
 $('swatches').replaceChildren(...palette.map(color=>{
  const b=node('button',{title:color,onclick:()=>draw(lin(color))})
  b.style.background=color;b.setAttribute('aria-label',color);return b
 }))
 $('original').onclick=()=>draw(original.get(key))
 $('keepColor').onclick=()=>panel.close()
 $('undoColor').onclick=()=>{draw(before);panel.close()}
 panel.oncancel=()=>draw(before)
 panel.showModal()
}
