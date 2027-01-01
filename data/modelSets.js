// Cache templates. Inserting a cartridge modifies only the viewer clone.
const templates=new Map()
const modelVersion=()=>$('modelSet').value
function getHardware(key,version){
 const id=version+'/'+key
 if(!templates.has(id)){
  const factory=async()=>{
   if(version==='new')return studioModel(key)
   if(location.protocol!=='file:'){
    try{return (await new THREE.GLTFLoader().loadAsync('data/models/'+key+'.glb')).scene}catch{}
   }
   return hardware(key)
  }
  templates.set(id,factory())
 }
 return templates.get(id).then(m=>m.clone())
}
async function replaceDevice(unit){
 const version=modelVersion(),request=++unit.seq
 const model=await getHardware(unit.key,version)
 if(unit.seq!==request)return
 model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3())
 const scale=unit.span/Math.max(size.x,size.y,size.z)
 model.scale.multiplyScalar(scale)
 model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale)
 unit.group.clear();unit.group.add(model);unit.version=version
 G.gl.shadowMap.needsUpdate=G.dirty=G.refreshHit=true
}
function changeModels(){
 const version=modelVersion()
 for(const b of document.querySelectorAll('[data-version]'))b.setAttribute('aria-pressed',String(version===b.dataset.version))
 if(G?.devices)Promise.all(G.devices.map(replaceDevice)).catch(()=>tell('Не удалось заменить модель'))
 if($('room').open&&R?.selected)pick(R.selected,true)
}
for(const button of document.querySelectorAll('[data-version]'))button.onclick=()=>{
 if(modelVersion()===button.dataset.version)return
 $('modelSet').value=button.dataset.version
 $('modelSet').dispatchEvent(new Event('input'))
}
$('previewModels').onclick=()=>openRoom(null,R?.selected||'switch2')
$('room').addEventListener('close',()=>{loading++;anim=null;if(R)cancelAnimationFrame(R.raf)})
