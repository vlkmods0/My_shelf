// Model set II. Dimensions are local to each machine. Geometry is shared by
// the apartment and inspection copies, with one draw per fixed material.
function studioModel(id){
 const T=THREE,root=new T.Group(),base=0x1b2030,ink=0x080c14,rubber=0x303845,
 silver=0xa6b4c3,ice=0xe5eaf2,cyan=0x40d8ff,coral=0xff593c
 const materials=new Map()
 function mat(c,finish='shell'){
  if(c.isMaterial)return c
  const key=c+finish
  if(!materials.has(key))materials.set(key,finish==='lit'?glow(c):std(c,{
   roughness:finish==='steel'?.28:finish==='gloss'?.18:.48,metalness:finish==='steel'?.58:.07}))
  return materials.get(key)
 }
 function addPart(g,c,x,y,z){
  const obj=new T.Mesh(g,mat(c));obj.position.set(x,y,z);root.add(obj);return obj
 }
 function block(w,h,d,c,x,y,z,r=0){
  if(!r)return addPart(new T.BoxGeometry(w,h,d),c,x,y,z)
  const a=w/2,b=h/2,s=new T.Shape()
  r=Math.min(a,b,r)
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b)
  s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  const bevel=Math.min(r*.25,d*.14,.014)
  const g=new T.ExtrudeGeometry(s,{depth:d-2*bevel,curveSegments:5,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel})
  g.center();return addPart(g,c,x,y,z)
 }
 function dial(x,y,z,r,d,c){
  return addPart(new T.CylinderGeometry(r,r,d,24),c,x,y,z).rotateX(Math.PI/2)
 }
 function ring(x,y,z,r,t,c){return addPart(new T.TorusGeometry(r,t,6,36),c,x,y,z)}
 function light(c){return mat(c,'lit')}
 function label(text,x,y,z,size,color='#e5eaf8'){
  const tex=paintTex(96,96,c=>{c.fillStyle=color;c.font='bold 76px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,48,52)})
  addPart(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z)
 }
 function port(x,y,z,w,h){
  block(w,h,.012,mat(silver,'steel'),x,y,z,.006)
  block(w*.89,h*.74,.012,ink,x,y,z+.006,.004)
  block(w*.68,h*.16,.01,0x456089,x,y,z+.011)
 }
 if(CONSOLES[id][2]==='hand'){
  const vita=id==='vita',lite=id==='lite',oled=id==='oled',next=id==='switch2'
  const shell=lite?0x19b6ae:vita?0x151824:0x161923
  const h=vita?1.06:next?.966:1,w=vita?2.18:lite?2.33:next?2.63:2.42
  const grip=vita?.47:lite?.414:next?.426:.36,core=w-2*grip
  block(vita||lite?w:core+.03,h,.174,mat(shell,vita?'gloss':'shell'),0,0,0,vita?.45:lite?.20:.055)
  const sw=vita?1.21:next?1.676:oled?1.612:lite?1.39:1.465,sh=sw*9/16
  block(sw+.084,sh+.094,.024,mat(ink,'gloss'),0,0,.091,.048)
  const tex=new T.CanvasTexture(skyline(next?4:oled?1:lite?11:vita?3:0,'',true));tex.encoding=T.sRGBEncoding
  addPart(new T.PlaneGeometry(sw,sh),new T.MeshBasicMaterial({map:tex}),0,0,.105).name='display'
  for(const s of [-1,1]){
   const x=s*(w/2-grip/2),c=lite?ice:next?0x242731:oled?0xf4f4f2:s<0?0x00bbe8:0xff4839
   const rim=next?(s<0?cyan:coral):rubber
   if(!lite&&!vita){
    block(grip-.018,h-.008,.196,c,x,0,0,.117)
    block(.027,h-.064,.19,c,s*(core/2+.025),0,0,.011)
    block(.014,h-.12,.189,next?rim:ink,s*core/2,0,0)
    block(grip*.89,h*.79,.125,c,x,-.055,-.108,.14)
   }
   block(grip*.78,.082,.134,mat(vita?silver:rubber,'steel'),x,h*.475,-.046,.04)
   block(grip*.72,.113,.116,lite?ice:base,x,h*.42,-.134,.039)
   const y=vita?-.127:s<0?.181:-.135
   dial(x,y,.107,.127,.044,ink);ring(x,y,.132,.104,.015,rim)
   dial(x,y,.153,.066,.06,rubber);dial(x,y,.19,.104,.045,lite?ice:rubber)
   ring(x,y,.211,.088,.01,lite?0xbac3cc:0x151822)
   dial(x,y,.214,.074,.007,lite?ice:0x242732)
   const fy=vita?.166:s<0?-.108:.184
   if(s<0&&(lite||vita)){
    for(const t of [0,Math.PI/2])block(.082,.248,.053,lite?ice:rubber,x,fy,.123,.014).rotation.z=t
   }else for(let i=0;i<4;i++){
    const a=i*Math.PI/2,u=x+.097*Math.cos(a),v=fy+.097*Math.sin(a)
    dial(u,v,.118,.047,.05,lite?ice:ink)
    dial(u,v,.145,.041,.008,lite?ice:rubber)
    label((s<0?'▶▲◀▼':vita?'○△□×':'AXYB')[i],u,v,.151,.055,lite?'#36404c':'#fff')
   }
   if(!vita){
    block(.07,.024,.023,lite?ice:ink,x-s*.086,.365,.111,.006)
    if(s>0)block(.024,.07,.023,lite?ice:ink,x-s*.086,.365,.111,.006)
   }
   dial(x-s*.044,-.329,.106,.046,.025,ink)
   if(s>0)ring(x-s*.044,-.329,.122,.032,.006,mat(silver,'steel'))
   if(next&&s>0)block(.089,.044,.018,ink,x-.042,-.419,.106,.012)
   for(let k=0;k<6;k++)dial(s*(sw*.43+k*.017),-h*.458,.099,.005,.012,ink)
   for(let j of [-1,1])dial(s*(core*.46),j*h*.402,-.093,.014,.015,mat(rubber,'steel'))
  }
  block(.248,.014,.075,ink,core*.33,h/2,.002,.004)
  for(let k=0;k<9;k++)block(.027,.013,.081,ink,-.26+k*.055,h/2,0)
  block(core*.84,vita?.63:next?.29:.405,.021,mat(vita?0x222838:base,'gloss'),0,vita?0:-.215,-.093,.042)
  if(next||oled)block(core*.73,.19,.024,ink,0,-.205,-.104,.023)
 }else if(id==='pc'){
  const trim=mat(0x434f62,'steel')
  block(.96,2,1.73,base,0,0,0,.05)
  block(.94,1.91,.046,ink,0,0,.879,.03)
  for(const y of [-.58,0,.58]){
   const c=light(y<0?0xbb60ff:y?cyan:0x66ffe2)
   for(let j=0;j<9;j++){
    const a=j*Math.PI*2/9
    block(.079,.174,.016,trim,.15*Math.sin(a),y+.15*Math.cos(a),.914,.036).rotation.z=-a+.47
   }
   ring(0,y,.925,.253,.017,c);ring(0,y,.922,.278,.006,c)
   dial(0,y,.93,.084,.032,base);ring(0,y,.948,.061,.004,c)
  }
  for(let s of [-1,1]){
   block(.015,1.72,1.48,ink,s*.483,0,0)
   for(let i=0;i<4;i++)block(.041,.73,.079,trim,s*.504,.354,-.34+i*.155)
   for(let i=0;i<4;i++)block(.05,.67,.017,light(i%2?cyan:0xba67fd),s*.526,.354,-.34+i*.155)
   block(.06,.24,1.29,trim,s*.505,-.225,-.04)
   block(.06,.018,1.22,light(cyan),s*.512,-.205,-.04)
   block(.015,1.8,1.53,std(0x678cae,{transparent:true,opacity:.28,depthWrite:false}),s*.55,0,0)
   for(let j of [-1,1])block(.16,.094,.235,rubber,s*.33,-1.03,.64*j,.012)
  }
  for(let i=0;i<24;i++)block(.71,.012,.019,ink,0,1,-.67+.052*i)
  port(.28,.866,.904,.136,.045)
 }else{
  const five=id.startsWith('ps5'),pro=id.endsWith('pro')
  if(five){
   block(2.05,.367,1.38,mat(0x171927,'gloss'),0,0,0,.124)
   // Sculpted top and bottom shells. Curvature increases toward the front fins.
   function wing(sign,start,end){
    const n=40,m=14,verts=[],idx=[]
    for(let layer=0;layer<2;layer++)for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const u=start+(end-start)*i/n,v=j/m
     const x=u*(1.08+.087*v),z=-.728+v*1.498
     const bow=.203+.038*u*u+.119*Math.pow(Math.abs(u),4)*v*v+.022*Math.cos(v*5+u*1.4)
     const drive=sign<0?.12*T.MathUtils.smoothstep(u,.12,.6)*(1-T.MathUtils.smoothstep(u,.89,1)):0
     verts.push(x,sign*(bow+drive+.041*layer),z)
    }
    const stride=n+1,L=stride*(m+1),quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d)
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
     const a=j*stride+i,b=a+1,c=b+stride,d=a+stride
     quad(a,b,c,d);quad(L+a,L+d,L+c,L+b)
     if(!i)quad(a,d,L+d,L+a)
     if(i===n-1)quad(b,L+b,L+c,c)
     if(!j)quad(a,L+a,L+b,b)
     if(j===m-1)quad(d,c,L+c,L+d)
    }
    if(sign<0)idx.reverse()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals()
    addPart(g,ice,0,0,0)
   }
   for(const sign of [-1,1]){
    if(pro){wing(sign,-1,-.3);wing(sign,-.173,1)
     for(let i=0;i<3;i++)block(.023,.052,1.435,rubber,-.316+i*.052,sign*.216,0)
    }else wing(sign,-1,1)
    for(let k=0;k<29;k++)block(.015,.345,.033,rubber,sign*1.012,0,-.61+.043*k).rotation.y=sign*.32
    block(1.81,.013,.016,light(0x499fff),0,sign*.164,.698)
   }
   block(1,.16,1.38,ice,.52,-.212,.023,.07)
   block(.786,.026,.017,ink,.51,-.201,.727,.012)
   for(let i=0;i<2;i++)port(-.74+.2*i,-.058,.693,.123,.047)
   dial(.84,.019,.695,.024,.013,silver)
  }else{
   const n=pro?3:2
   block(1.94,n*.168,1.39,ink,0,0,0,.055)
   for(let i=0;i<n;i++){
    const y=(i-(n-1)/2)*.193
    block(2.1,.15,1.51,mat(i===n-1?0x393d49:0x262932,'shell'),0,y,-.019*i,.06)
    if(i<n-1)for(const s of [-1,1])for(let k=0;k<29;k++)block(.068,.04,.014,rubber,s*.986,y+.096,-.66+k*.046)
   }
   block(.95,.024,.03,ink,-.444,pro?.095:0,.745)
   block(.82,.01,.022,light(0x78dfff),-.466,pro?-.096:.012,.752)
   for(const x of [.54,.77])port(x,pro?-.096:0,.751,.14,.045)
   for(let i=0;i<11;i++)block(.012,.003,1.21,ink,-.93+.023*i,(n-1)*.0965+.084,-.024)
  }
  const bottom=five?-.405:pro?-.292:-.201
  for(const s of [-1,1])for(const t of [-1,1])block(.16,.048,.115,rubber,.78*s,bottom,.53*t,.023)
  for(let j=0;j<24;j++)block(.018,.113,.046,ink,-.88+j*.044,0,-.745)
  for(let i=0;i<3;i++)block(.153,.073,.06,mat(silver,'steel'),.34+i*.213,0,-.749,.006)
 }
 // Combine repeated details into static batches, leaving display and textures independent.
 const bins=new Map()
 for(const o of [...root.children]){
  if(o.material.map||o.material.transparent)continue
  const bin=bins.get(o.material)||{pos:[],norm:[],index:[]}
  bins.set(o.material,bin);o.updateMatrix();const g=o.geometry;g.applyMatrix4(o.matrix)
  const start=bin.pos.length/3
  for(const f of g.attributes.position.array)bin.pos.push(f)
  for(const f of g.attributes.normal.array)bin.norm.push(f)
  for(let i=0;i<(g.index?.count||g.attributes.position.count);i++)bin.index.push(start+(g.index?g.index.getX(i):i))
  root.remove(o);g.dispose()
 }
 for(const [material,b] of bins){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));geom.setIndex(b.index);addPart(geom,material,0,0,0)
 }
 return root
}
