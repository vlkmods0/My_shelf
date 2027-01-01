// Coordinates in metres. The same partitions drive walking and visible walls.
const obstacles=[]
function blocked(x,z){
 if(G.upstairs&&z>3.04||!G.upstairs&&x>=-4.2&&x<=17.2&&z<3.92&&z> -8.6)return true
 if(cars.some(c=>c&&inVehicle(c,x,z,.2)))return true
 if(outdoors(x,z)){
  if(!onRoad(x,z,1.56))return true
  return obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
 }
 if(z<3.5&&(x< -3.74||x>16.73||z< -3.5&&(x<4.24||x>11.76)))return true
 if(z>14.5&&(x<4.23||x>11.77))return true
 if(x<4&&z<3.5&&(z< -2.46||Math.hypot(x+.62,z+.74)<1.06||x>1.35&&x<3.8&&z< -2.24||Math.hypot(x-2.06,z+1.92)<.69||Math.abs(x)<1.64&&z>2.18||Math.hypot(x+3.4,z-2.7)<.32))return true
 return obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
}
function district(){
 const S=G.scene,pi=Math.PI,side=pi/2,coal=0x191c2a,oak=0xa56c48,brass=0xd3975d,cream=0xe8d9bb,walls=0x938b95
 const warm=glow(0xffca86),cool=glow(0x72ecff),red=glow(0xff506b)
 G.details=new THREE.Group();G.fine=new THREE.Group();G.flat.add(G.details,G.fine)
 S.background=new THREE.Color(0x755895).convertSRGBToLinear()
 S.fog=new THREE.FogExp2(0x988997,.009)
 const upper=new THREE.Group(),ground=new THREE.Group();G.flat.add(upper);S.add(ground);let group=upper
 const block=(x,z,w,d)=>obstacles.push([x-w/2-.22,x+w/2+.22,z-d/2-.22,z+d/2+.22])
 function box(x,y,z,w,h,d,c,solid=false,a=0){
  if(solid)block(x,z,w,d)
  return B(group,w,h,d,c,x,y,z,a)
 }
 function sphere(x,y,z,w,h,d,c,p=group){
  const m=add(p,new THREE.SphereGeometry(1,16,10),c.isMaterial?c:std(c),x,y,z);m.scale.set(w,h,d);return m
 }
 function plane(x,y,z,w,h,t,a=0){
  const m=add(group,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),x,y,z,a)
  m.castShadow=false;return m
 }
 function sign(txt,x,y,z,w,h,a=0,color='#a4fff1',bg='#121723'){
  return plane(x,y,z,w,h,paintTex(768,160,c=>{
   c.fillStyle=bg;c.fillRect(0,0,768,160)
   c.font='bold 96px Arial';c.textAlign='center';c.fillStyle=c.shadowColor=color;c.shadowBlur=12;c.fillText(txt,384,113,704)
  }),a)
 }
 function wall(x,z,w,d,c=walls){box(x,1.5,z,w,3,d,c,true)}
 function lintel(x,z,w,d,txt,a){
  box(x,2.69,z,w,.62,d,coal)
  const depth=.12
  for(const angle of [a,a+pi])sign(txt,x+Math.sin(angle)*depth,2.68,z+Math.cos(angle)*depth,Math.max(w,d)*.9,.31,angle)
 }
 function plant(x,y,z,k=1){
  C(group,.24*k,.48*k,0xb07650,x,y+.24*k,z)
  C(group,.253*k,.05*k,brass,x,y+.46*k,z)
  for(let j=0;j<11;j++){
   const a=j*2.4,r=.29*k*(j%4+1)/4
   const m=sphere(x+r*Math.sin(a),y+k*(.83+j%3*.09),z+r*Math.cos(a),.097*k,.44*k,.041*k,j%2?0x438967:0x265e58,group)
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.32+j%5*.18
  }
 }
 function rug(x,z,w,d,c){
  box(x,.012,z,w,.024,d,c)
  for(let s of [-1,1])for(let t of [.08,.14]){
   box(x+s*(w/2-t),.026,z,.02,.002,d-2*t,brass)
   box(x,.026,z+s*(d/2-t),w-2*t,.002,.02,brass)
  }
 }
 function pend(x,z,len){
  C(group,.012,len,coal,x,3-len/2,z)
  add(group,new THREE.CylinderGeometry(.105,.26,.24,24),std(brass),x,3-len,z)
  sphere(x,2.88-len,z,.14,.085,.14,warm)
 }
 // Shared floor and openings
 let timber=paintTex(1024,1024,c=>{
  for(let i=0;i<20;i++){
   const y=i*51.2
   for(let j=-1;j<3;j++){
    let x=(j+(i%3)/3)*512
    c.fillStyle='hsl(26,34%,'+(30+Math.random()*8)+'%)';c.fillRect(x,y,511,50.7)
    for(let p=0;p<130;p++){c.fillStyle=Math.random()<.5?'#110d0a18':'#ffe2b316';c.fillRect(x+Math.random()*390,y+Math.random()*50,Math.random()*120,.7)}
   }
  }
 },3,2)
 box(10.5,-.055,0,13,.11,7,std(0xffffff,{map:timber,roughness:.38}))
 box(8,-.055,-6,8,.11,5,std(0xffffff,{map:timber}))
 box(10.5,3.08,0,13.1,.16,7.1,0x45404d)
 box(8,3.08,-6,8,.16,5,0x48404b)
 wall(4,-1.35,.14,4.3,0x343044);wall(4,2.95,.14,1.1,0x343044)
 lintel(4,1.6,.18,1.6,'LOUNGE',side)
 wall(7,-3.5,6,.14);wall(11.83,-3.5,.34,.14)
 lintel(10.83,-3.5,1.66,.18,'BEDROOM',0)
 wall(4,-6,.15,5);wall(12,-6,.15,5);wall(8,-8.5,8,.15,0x434456)
 wall(14.5,-3.5,5,.15);wall(17,0,.15,7)
 wall(12,-2.53,.14,1.94);wall(12,1,.14,1.15);wall(12,3.18,.14,.64)
 lintel(12,-.57,.18,1.99,'KITCHEN',side);lintel(12,2.22,.18,1.28,'BATH',side)
 wall(14.5,1,5,.12,0x587379)
 wall(14.25,3.5,5.5,.16)
  plant(-3.38,0,2.58,1.32);plant(3.45,0,2.84);plant(5,0,-2.81);plant(11.35,0,2.88)
 // Lounge
 box(4.15,1.5,-1.24,.14,3,3.93,0x53392f)
 for(let j=0;j<35;j++)box(4.24,1.49,-3.13+.11*j,.06,2.97,.042,oak)
 box(4.35,1.65,-1.15,.13,1.8,3.2,coal)
 const art=new THREE.CanvasTexture(skyline(0,'',true));art.encoding=THREE.sRGBEncoding
 if(location.protocol!=='file:'){
  const pic=new Image()
  pic.onload=()=>{art.image=pic;art.needsUpdate=true;G.dirty=true}
  G.assets.push(new Promise(ok=>{pic.addEventListener('load',ok);pic.addEventListener('error',ok)}))
  pic.src='data/loft.png'
 }
 television(plane(4.426,1.65,-1.15,3.11,1.72,art,side))
 box(4.54,.37,-1.15,.7,.52,3.47,oak,true);box(4.55,.654,-1.15,.73,.045,3.58,coal)
 box(4.904,.565,-1.15,.018,.018,3.45,warm)
 for(let i=-1;i<2;i++)box(4.91,.38,-1.15+i*1.12,.02,.31,1.07,0x553831)
 rug(7.2,-1,4.1,3.76,0x243753)
 block(8.61,-1.03,1.16,3.46)
 box(6.84,.49,-1,.98,.085,2.11,oak,true)
 for(let z of [-1.8,-.2])box(6.84,.26,z,.8,.46,.066,coal)
 for(let i=0;i<3;i++)box(6.8,.56+i*.044,-1.54,.38,.041,.51,i%2?brass:coal,false,i*.16)
 C(group,.085,.2,cream,6.8,.64,-.53)
 pend(6.84,-1,.66)
 for(let x of [5.1,10.9,15.45])box(x,2.965,0,.045,.04,6.5,warm)
 // Bedroom
 rug(8,-5.96,5.45,4.46,0x46395b)
 box(8,.31,-6.8,3.2,.46,3.03,oak,true)
 box(8,.6,-6.8,3.22,.36,3.04,cream)
 box(8,.8,-8.18,3.55,1.55,.18,0x624332)
 box(8,.798,-6.35,3.25,.08,2.15,0x315463)
 box(8,.85,-5.71,3.3,.05,.62,0xc98152)
 for(let s of [-1,1]){
  sphere(8+s*.77,.89,-7.77,.68,.17,.43,cream)
  box(8+s*2.28,.38,-7.9,.85,.76,.8,oak,true)
  C(group,.039,.53,brass,8+s*2.28,1,-7.9);C(group,.25,.32,warm,8+s*2.28,1.33,-7.9)
 }
 plane(8,2.15,-8.39,2.68,1.11,art)
 for(let i=0;i<4;i++){
  box(4.48,1.32,-7.86+i*.93,.76,2.64,.92,oak,true)
  box(4.88,1.23,-7.56+i*.93,.044,.61,.035,brass)
 }
 // Kitchen
 const tile=paintTex(256,256,c=>{c.fillStyle='#525767';c.fillRect(0,0,256,256);c.fillStyle='#c1c3ca';c.fillRect(1,1,254,254)},9,8)
 box(14.5,.012,-1.25,5,.024,4.5,std(0xffffff,{map:tile}))
 for(let i=0;i<5;i++){
  const x=12.53+i*.83
  box(x,.48,-2.96,.815,.92,.83,0x285058,true)
  box(x,2.17,-3.14,.81,.95,.5,oak)
  for(let y of [.79,1.78])box(x,y,y<1?-2.53:-2.87,.35,.026,.04,brass)
 }
 box(14.2,.96,-2.95,4.19,.085,.93,cream)
 box(14.2,1.67,-2.88,4.15,.026,.04,warm)
 box(16.48,1.19,-2.81,.88,2.36,1.17,0xa6b8c8,true)
 for(let y of [.54,1.68])box(16.19,y,-2.19,.05,.64,.062,coal)
 box(16.48,1.08,-2.21,.88,.025,.03,coal)
 box(13.7,1.012,-2.95,1.06,.035,.72,coal)
 for(let x of [13.45,13.94])for(let z of [-2.79,-3.11])C(group,.135,.019,x<13.5?red:0x777887,x,1.04,z)
 box(13.7,.52,-2.52,.81,.55,.045,coal)
 box(13.7,.53,-2.49,.68,.36,.032,0x34364a)
 box(15.46,1.015,-2.95,.79,.03,.59,0x53687a)
 C(group,.034,.41,0xb5c1d0,15.46,1.21,-3.21);box(15.46,1.4,-3.05,.06,.06,.38,0xb5c1d0)
 box(15,.55,-.55,2.25,1,.82,oak,true);box(15,1.08,-.55,2.5,.09,1.15,cream)
 for(let x of [14.22,15.74]){pend(x,-.55,.78);C(group,.23,.12,coal,x,.76,.34);C(group,.05,.7,brass,x,.37,.34);block(x,.34,.43,.43)}
 // Bathroom
 box(14.5,.02,2.25,5,.04,2.46,std(0xbddae1,{map:tile}))
 box(13.75,.53,1.44,1.46,.96,.73,oak,true)
 box(13.75,1.028,1.44,1.56,.07,.79,cream)
 sphere(13.75,1.064,1.47,.46,.09,.3,0xf7ffff)
 C(group,.032,.32,brass,13.75,1.22,1.18)
 box(13.75,1.95,1.094,1.34,1.18,.035,cool)
 box(13.75,1.95,1.12,1.28,1.12,.032,0x92acbd)
 box(15.32,.66,3.15,.68,1.09,.38,0xeeeef7,true)
 sphere(15.32,.39,2.79,.36,.32,.56,0xeeeeff)
 sphere(15.32,.63,2.72,.33,.05,.46,0x333b49)
 const seat=add(group,new THREE.TorusGeometry(.32,.057,8,36),std(0xffffff),15.32,.66,2.72)
 seat.rotation.x=side;seat.scale.y=1.39;block(15.32,2.77,.67,1)
 box(16.46,.15,2.2,.96,.25,2.25,cream,true)
 box(15.98,1.38,1.8,.026,2.32,1.46,std(0x8eeafa,{transparent:true,opacity:.32}))
 C(group,.032,1.6,brass,16.83,1.55,1.63);C(group,.17,.05,brass,16.65,2.32,1.63)
 box(16.74,2.33,1.63,.27,.05,.06,brass)
 box(14.5,2.96,2.36,3,.04,.08,cool)
 group=ground
 // Dusk sky and a ring of high rises
 const facade=[0,1,2,3].map(i=>new THREE.MeshBasicMaterial({map:paintTex(256,512,c=>{
  c.fillStyle=['#28253f','#242a43','#433552','#17283b'][i];c.fillRect(0,0,256,512)
  for(let j=0;j<20;j++)for(let k=0;k<8;k++){
   c.fillStyle=Math.random()<.41?['#a9cee0','#f4b478','#fff2c8','#a495c8'][Math.random()*4|0]:'#14182a'
   c.fillRect(k*32+3,j*25+5,25,13)
   c.fillStyle='#15192d';c.fillRect(k*32+12,j*25+5,2,14)
  }
 })}))
 function palm(x,z,k){
  C(group,.26,.57,coal,x,.29,z);block(x,z,.52,.52)
  add(group,new THREE.CylinderGeometry(.082,.153,k,10),std(oak),x,k/2,z)
  for(let j=0;j<12;j++){
   const a=j*2.4
   const l=sphere(x+Math.sin(a)*.78,k+.25+(j%3)*.16,z+Math.cos(a)*.78,.24,.09,1.18,j%2?0x1e5852:0x206859)
   l.rotation.order='YXZ';l.rotation.y=a;l.rotation.x=(j%4-1)*.31
  }
 }
 for(let x of [-12,-6,1,13,19,23])for(let z of [4.53,13.47]){
  palm(x,z,3.4+Math.random()*1.7)
  C(group,.062,3.3,coal,x+1.9,1.65,z);block(x+1.9,z,.14,.14)
  C(group,.32,.1,warm,x+1.9,3.3,z)
  C(group,.35,.1,coal,x+1.9,3.4,z)
 }
 // Store and neighbours
 for(const x of [-11,-4,0,16,22])for(const z of [-.55,18.6]){
  if(z<0&&x>=-4&&x<=16)continue
  box(x,3.25,z,6.3,6.5,7.8,facade[2])
  box(x,1.64,z+(z<0?3.93:-3.93),6.26,3.28,.08,coal)
  sign(x<0?'CAFÉ   24':'VINYL',x,2.38,z+(z<0?4:-4),4,.8,z<0?0:pi,'#ffbc83')
 }
 box(8,-.055,17.5,8,.11,6,0x453957)
 box(8,3.25,17.5,8.32,.32,6.25,coal)
 wall(4,17.5,.16,6,coal);wall(12,17.5,.16,6,coal);wall(8,20.5,8,.15,coal)
 for(let x of [5.53,10.47]){
  box(x,.33,14.5,3.06,.66,.15,coal,true)
  box(x,1.59,14.5,3.02,1.88,.04,std(0x95dbef,{transparent:true,opacity:.13}))
  for(let s of [-1,1])box(x+1.5*s,1.55,14.5,.083,3.1,.17,cool)
 }
 box(8,2.97,14.43,8.29,1.07,.25,coal)
 sign('GAME   SCOPE',8,2.99,14.28,5.12,.93,pi,'#82ffef')
 box(8,2.47,14.26,8.3,.044,.05,red)
 for(let x of [5.5,8,10.5])box(x,3.064,17.55,.075,.035,5.9,cool)
 const storeGames=editions.slice(0,18)
 const colors=[0x3f89ff,0x213cbd,0x262837,0xe03336,0x4067a7,0xff2544]
 for(let i=0;i<6;i++){
  const x=4.98+i*1.21,plat=storeGames[i].plat
  box(x,1.23,20.06,1.18,2.44,.57,0x372b45,true)
  const banner=sign(P[plat].name,x,2.24,19.75,1.16,.33,pi)
  banner.userData={act:()=>catalog(plat),label:'Каталог · '+P[plat].name}
  for(let j=0;j<3;j++){
   const g=storeGames[i+j*6],y=.52+j*.59
   box(x,y-.273,19.61,1.18,.044,.52,colors[i])
   for(let k=0;k<12;k++)box(x-.55+k*.049,y-.025,19.58,.048,.456,.24,k%3?colors[i]:cream)
   const t=paintTex(256,320,c=>{c.fillStyle='#252841';c.fillRect(0,0,256,320);c.fillStyle='#fff';c.font='bold 19px Arial';c.fillText(g.name,8,155,240)})
   const f=plane(x+.314,y,19.44,.389,.504,t,pi)
   f.userData={stock:true,act:()=>open(g),label:g.name}
   G.store.push(()=>picture3d(g.img).then(pic=>{if(pic){f.material.map.dispose();f.material.map=pic;G.dirty=true}}))
  }
 }
 box(5.61,.54,17.51,2.17,1.08,1.13,oak,true)
 box(5.61,1.12,17.51,2.28,.09,1.21,coal)
 const kiosk=sign('КАТАЛОГ',5.61,1.46,17.24,1.64,.49,pi)
 kiosk.userData={act:()=>catalog('ps5'),label:'Выбрать игру бесплатно'}
 sign('FREE PICK',5.61,.6,16.93,1.91,.46,pi,'#ff95bd')
 plant(11.3,0,15.32)
 // Accent lighting and fine detail
 for(const [x,y,z,c,p,r] of [[7,2.53,-1,0xffbd79,1.55,7],[14.6,2.4,-.73,0xffedcb,1.22,6],[8,2.5,18,0xb2caff,1.82,7],[8,2.3,-6,0xffbf85,1.25,6]]){
  const l=new THREE.PointLight(c,p,r);l.position.set(x,y,z);(z>10?S:G.flat).add(l)
 }
 for(let i=0;i<28;i++)B(G.fine,.036,2.8,.08,oak,5.12+i*.165,1.49,-3.39)
 for(let x of [5,10.95,14.1])for(let z of [-2.4,.5,2.68])C(G.details,.104,.042,warm,x,2.959,z)
 for(let i=0;i<30;i++)B(G.fine,.045,.09+i%4*.017,.06,brass,4.71,.74,-2.58+i*.042)
 // Pool light on the pavement, weave in the carpet and shadows under furniture.
 const poolTex=paintTex(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.3,'#ffffffa3');g.addColorStop(1,'#fff0')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function pool(x,y,z,w,d,color=0x080510,power=.72,vertical=false){
  const m=add(z>4?ground:upper,new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:poolTex,color,transparent:true,opacity:power,depthWrite:false,blending:color===0x080510?THREE.NormalBlending:THREE.AdditiveBlending}),x,y,z)
  if(!vertical)m.rotation.x=-side
  m.raycast=()=>{};m.castShadow=false
 }
 for(const [x,y,z,w,d] of [[-.62,.024,-.74,2.7,2.7],[2.06,.007,-1.92,1.74,1.66],[0,.008,2.84,4.7,1.8],[0,.008,-2.93,5.7,1.25],[6.84,.036,-1,2.37,3.53],[8.6,.032,-1.05,2.45,6.6],[4.6,.015,-1.18,2.4,6],[8,.038,-6.8,6.3,5.1],[15,.045,-.55,4.6,2.56],[15.3,.055,2.81,1.5,1.74],[14.11,.048,-2.52,7.7,1.49],[5.6,.012,17.5,4,2.52],[8,.015,19.67,12,1.9]])pool(x,y,z,w,d)

 for(let x of [-10.1,-4.1,2.9,14.9,20.9,24.9])for(let z of [5.87,12.13])pool(x,.013,z,5.6,3.6,0xff9950,.41)
 for(const x of [4.1,7.04,8.96,11.91])pool(x,.013,13.83,1.13,4.68,0x29ffed,.58)
 pool(8,.01,14,12,2,0xff3c80,.33)
 for(const x of [5.72,10.28])pool(x,1.5,-8.405,2.57,2.64,0xff973d,.44,true)
 group=upper
 for(let j=0;j<4;j++){
  let x=5.56+j*1.13
  box(x,1.79,-3.39,1.019,1.46,.085,coal)
  const t=new THREE.CanvasTexture(skyline(2+j*3));t.encoding=THREE.sRGBEncoding
  plane(x,1.79,-3.338,.951,1.39,t)
 }
 for(let x of [2.5,-2.5])for(let z of [-2.61,2.61])C(group,.112,.04,warm,x,2.97,z)
 for(let j=0;j<4;j++){
  let x=13.3+j*.947
  box(x,1.436,-3.382,.938,.7,.015,0x485362)
 }
 for(let i=0;i<7;i++)for(let j=0;j<3;j++){
  const x=12.82+i*.56
  B(G.details,.552,.209,.028,0xb2a798,x,1.13+.223*j,-3.352)
 }
 for(let i=0;i<3;i++){
  C(group,.081,.26,0x394653,12.51+i*.205,1.14,-3.1)
  C(group,.085,.041,brass,12.51+i*.205,1.28,-3.1)
 }
 for(const s of [-1,1]){
  let x=8+s*2.28
  for(let i=0;i<2;i++){
   box(x,.245+i*.32,-7.484,.795,.29,.036,0x754936)
   box(x,.245+i*.32,-7.45,.26,.032,.02,brass)
  }
 }
 for(let j=0;j<9;j++)for(let k=0;k<5;k++)
  B(G.details,.54,.572,.026,0x495969,12.32+j*.55,.315+k*.58,3.391)
 box(15.32,.22,2.88,.41,.41,.46,0xe4e1dd)
 for(let i=0;i<3;i++)C(group,.054,.23+i*.03,[0x267a77,brass,0xe8d7c6][i],14.15+i*.117,1.18,1.29)
 group=ground
 // Perspective storefronts
 for(const x of [-11,-4,0,16,22])for(const z of [-.55,18.6]){
   if(z<0&&x>=-4&&x<=16)continue
   const a=z<0?0:pi,f=z<0?1:-1
   for(let i=-1;i<2;i++){
    const X=x+i*1.69,Z=z+4*f
    box(X,1.02,Z,1.57,1.76,.04,0x513551)
    plane(X,1.03,Z+.035*f,1.48,1.66,art,a)
    box(X,1.92,Z+.21*f,1.72,.08,.53,coal)
    box(X,1.885,Z+.47*f,1.71,.032,.034,x<0?warm:cool)
   }
 }
 // Make every box in the rack selectable.
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const g=storeGames[i+j*6]
   const pick=box(4.70+i*1.21,.52+j*.59,19.435,.725,.481,.02,std(0xffffff,{transparent:true,opacity:0,depthWrite:false}))
   pick.userData={stock:true,act:()=>open(g),label:g.name}
 }
 // Batch static surfaces in each part of the house.
 batch(upper);batch(ground);batch(G.fine);batch(G.details)
}
function batch(group){
 const bins=new Map(),v=new THREE.Vector3(),n=new THREE.Vector3(),normal=new THREE.Matrix3()
 for(const o of [...group.children]){
  if(!o.isMesh||o.userData.act||o.material.map||o.material.transparent||o.material.fog===false)continue
  const lit=o.material.isMeshStandardMaterial?1:0
  const key=[lit,Math.floor(o.position.x/7),Math.floor(o.position.z/7)].join()
  if(!bins.has(key))bins.set(key,{lit,pos:[],nor:[],rgb:[],parts:[]})
  const b=bins.get(key),g=o.geometry,a=g.attributes,c=o.material.color
  o.updateMatrix();normal.getNormalMatrix(o.matrix)
  for(let j=0;j<(g.index?.count||a.position.count);j++){
   let i=g.index?g.index.getX(j):j
   v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix)
   n.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize()
   b.pos.push(v.x,v.y,v.z);b.nor.push(n.x,n.y,n.z);b.rgb.push(c.r,c.g,c.b)
  }
  b.parts.push(b.pos.length/3);group.remove(o);g.dispose()
 }
 for(const {lit,pos,nor,rgb,parts} of bins.values()){
  const g=new THREE.BufferGeometry()
  for(const [name,arr] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(name,new THREE.Float32BufferAttribute(arr,3))
  const m=add(group,g,lit?std(0xffffff,{vertexColors:true}):new THREE.MeshBasicMaterial({vertexColors:true}))
  m.userData.parts=parts;m.castShadow=group===G.interior
 }
}
