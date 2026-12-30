function hardware(id){
 const p=new THREE.Group(), black=0x141522, white=0xe4e6f4, blue=0x53cfff
 function part(geo,c,x,y,z,lit){
  const o=new THREE.Mesh(geo,lit?glow(c):std(c));o.position.set(x,y,z);p.add(o);return o
 }
 function rounded(w,h,d,c,x,y,z,r=.025,lit=false){
  r=Math.min(r,w*.45,h*.45,d*.45)
  const g=new THREE.BoxGeometry(w,h,d,10,8,6),a=g.attributes.position,v=new THREE.Vector3(),b=new THREE.Vector3(w/2-r,h/2-r,d/2-r),l=b.clone().negate()
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);let u=v.clone().clamp(l,b);v.sub(u).setLength(r).add(u);a.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return part(g,c,x,y,z,lit)
 }
 function dot(x,y,z,r,c,h=.024){let m=part(new THREE.CylinderGeometry(r,r,h,32),c,x,y,z);m.rotation.x=Math.PI/2;return m}
 if(CONSOLES[id][2]==='hand'){
  const vita=id==='vita',lite=id==='lite',oled=id==='oled'
  rounded(2.2,.94,.19,lite?0x22c3bb:black,0,0,0,.09)
  rounded(1.55,.91,.04,0x070713,0,0,.096)
  rounded(oled?1.49:1.39,.8,.01,0x493599,0,0,.12,.002,true).name='display'
  for(const s of [-1,1]){
   if(!vita)rounded(.34,.94,.22,lite?0x22c3bb:oled?white:id==='switch2'?0x343447:s<0?0x14cafa:0xff4944,s*.94,0,0,.103)
   let x=.933*s,y=vita?-.14:-s*.16
   dot(x,y,.12,.112,0x353544,.06);dot(x,y,.16,.087,black)
   for(let i=0;i<4;i++)dot(x+.09*Math.cos(i*1.571),-y+.09*Math.sin(i*1.571),.12,.041,lite?white:black)
   rounded(.1,.035,.06,black,x,.47,0);dot(x,-.35,.115,.032,black)
  }
 }else if(id==='pc'){
  rounded(.84,2,1.62,black,0,0,0,.065)
  for(let y of [-.59,0,.59]){
   dot(0,y,.816,.29,0x070813)
   for(let j=0;j<9;j++){let a=j*.698;rounded(.12,.2,.017,0x323049,.157*Math.cos(a),y+.157*Math.sin(a),.84).rotation.z=a+.6}
   dot(0,y,.85,.079,black)
   for(let r of [.245,.273])part(new THREE.TorusGeometry(r,.01,8,48),y?blue:0xff52db,0,y,.854,true)
  }
  for(let i=0;i<17;i++)rounded(.012,.37,.04,0x37354a,.421,.71,-.65+i*.08)
  rounded(.015,.024,1.32,blue,.423,-.66,0,.003,true)
 }else{
  let five=id.startsWith('ps5'),n=id.endsWith('pro')?3:2
  rounded(1.94,.4,1.36,black,0,0,0)
  for(let i=0;i<n;i++){
   let m=rounded(2.1,.36/n,1.42,five?white:0x282938,0,(i-(n-1)/2)*.48/n,0,.04)
   if(five){let a=m.geometry.attributes.position;for(let k=0;k<a.count;k++)a.setY(k,a.getY(k)+(i?1:-1)*.095*Math.pow(a.getX(k),4));m.geometry.computeVertexNormals()}
  }
  rounded(.92,.028,.04,0x020207,-.45,-.12,.71)
  rounded(1.88,.014,.02,blue,0,.065,.69,.003,true)
  for(let i=0;i<2;i++)rounded(.108,.042,.02,black,.58+i*.17,-.12,.713)
  for(let j=0;j<22;j++)rounded(.012,.072,.025,black,.976,0,-.6+j*.055)
 }
 return p
}
