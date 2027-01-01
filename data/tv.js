// Perspective TV overlay, adapted from the owner's KinoRoom 3D player.
const tv={screen:$('liveScreen'),panel:$('tvRemote'),mesh:null,local:'',dark:false}
function tvNote(msg){$('tvNote').textContent=msg}
function openTV(mesh){
 releaseMouse();radio.close()
 tv.mesh=mesh;world.classList.add('cinema');tv.panel.hidden=false
 if(!tv.screen.firstChild)tvNote('Вставь ссылку, выбери свой файл или покажи экран. «В комнату» оставит видео на телевизоре.')
 fitTV()
}
function fitTV(){
 if(!world.classList.contains('cinema'))return
 const maxHeight=innerHeight-tv.panel.offsetHeight-32
 const w=Math.min(innerWidth-24,Math.max(100,maxHeight)*16/9)
 Object.assign(tv.screen.style,{visibility:'visible',transform:'none',width:w+'px',height:w*9/16+'px',left:(innerWidth-w)/2+'px',top:Math.max(5,(maxHeight-w*9/16)/2+8)+'px'})
}
new ResizeObserver(fitTV).observe(tv.panel)
addEventListener('resize',fitTV)
function foldTV(){
 world.classList.remove('cinema');tv.panel.hidden=true
 tv.screen.removeAttribute('style')
 if(G){G.dirty=true;G.move={}}
 projectTV()
}
function projectTV(){
 if(world.classList.contains('cinema'))return
 const el=tv.screen,mesh=tv.mesh
 el.style.visibility='hidden'
 if(!el.firstChild||!mesh||!G?.upstairs)return
 const lounge=mesh.position.x>4
 if(lounge?zone()!=='Гостиная':zone()!=='Игровая')return
 const {width:w,height:h}=mesh.geometry.parameters
 const clip=new THREE.Matrix4().multiplyMatrices(G.cam.projectionMatrix,G.cam.matrixWorldInverse).multiply(mesh.matrixWorld)
 const coords=clip.elements
 const at=(x,y)=>coords[3]*x+coords[7]*y+coords[15]
 if([at(w/2,h/2),at(-w/2,h/2),at(w/2,-h/2),at(-w/2,-h/2)].some(v=>v<.05))return
 // Clip coordinates to screen pixels. Keep the perspective divide in the CSS fourth row.
 const sx=G.width/2,sy=G.height/2
 const matrix=new THREE.Matrix4().set(sx,0,0,sx,0,-sy,0,sy,0,0,1,0,0,0,0,1)
 matrix.multiply(clip).multiply(new THREE.Matrix4().set(w/1280,0,0,-w/2,0,-h/720,0,h/2,0,0,1,0,0,0,0,1))
 const e=matrix.elements;e[2]=e[6]=e[8]=e[9]=e[11]=e[14]=0;e[10]=1
 el.style.transform='matrix3d('+e.join(',')+')';el.style.visibility='visible'
}
function stopTV(){
 const v=tv.screen.querySelector('video')
 if(v){v.pause();v.removeAttribute('src');v.load()}
 tv.screen.replaceChildren();$('outsideTV').hidden=true
 if(tv.local)URL.revokeObjectURL(tv.local)
 tv.local=''
 if(stream)stopCast()
 if(tv.dark)dimTV()
 tvNote('Телевизор выключен.')
}
function dimTV(){
 tv.dark=!tv.dark;$('tvDark').setAttribute('aria-pressed',tv.dark)
 if(!G)return
 G.flat.traverse(o=>{if(o.isLight){if(tv.dark){o.userData.originalLight=o.intensity;o.intensity*=.14}else if(o.userData.originalLight!=null)o.intensity=o.userData.originalLight}})
 G.dirty=true
}
function videoTV(src){
 const v=node('video',{src,playsInline:true,controls:true,autoplay:true})
 v.onerror=()=>tvNote('Источник или кодек недоступен. Попробуй другой файл или «Мой экран».')
 tv.screen.replaceChildren(v)
 tvNote('Нажми «В комнату», чтобы оставить видео на стене.')
 v.play().catch(()=>{if(v===tv.screen.firstChild&&!v.error)tvNote('Нажми ▶ на видео, чтобы начать просмотр.')})
}
$('tvAddress').onsubmit=e=>{
 e.preventDefault()
 const raw=$('tvSource').value.trim()
 if(!raw)return tvNote('Сначала вставь ссылку.')
 let url
 try{url=new URL(raw.includes('://')?raw:'https://'+raw);if(!/^https?:$/.test(url.protocol)||url.username||url.password)throw Error()}catch{return tvNote('Проверь адрес страницы или видео.')}
 const yt=musicLink(url.href),tw=url.hostname.match(/^(?:www\.|m\.)?twitch\.tv$/)&&url.pathname.match(/^\/(?:videos\/(\d+)|([\w]+))\/?$/)
 const frame=node('iframe',{title:'KinoRoom TV',allow:'autoplay; encrypted-media; fullscreen; picture-in-picture',referrerPolicy:'strict-origin-when-cross-origin'})
 let src=url.href
 if(yt?.name==='YouTube')src=yt.src+(yt.src.includes('?')?'&':'?')+'rel=0&playsinline=1'
 else if(tw){
  if(!location.hostname)return tvNote('Для Twitch открой игру через localhost или GitHub Pages.')
  src='https://player.twitch.tv/?'+(tw[1]?'video='+tw[1]:'channel='+tw[2])+'&parent='+encodeURIComponent(location.hostname)
 }else frame.setAttribute('sandbox','allow-scripts allow-forms allow-presentation')
 stopTV();$('outsideTV').href=url.href;$('outsideTV').hidden=false
 if(/\.(mp4|webm|ogv|ogg|m3u8)$/i.test(url.pathname))return videoTV(src)
 frame.src=src;tv.screen.replaceChildren(frame)
 tvNote('Если сервис блокирует плеер, открой страницу в отдельной вкладке и выбери «Мой экран».')
}
$('fileTV').onclick=()=>$('videoFile').click()
$('videoFile').onchange=e=>{
 const file=e.target.files[0];if(!file)return
 stopTV();tv.local=URL.createObjectURL(file);videoTV(tv.local);e.target.value=''
}
$('foldTV').onclick=foldTV;$('tvDark').onclick=dimTV;$('endTV').onclick=stopTV
$('expandTV').onclick=async()=>{try{await tv.screen.requestFullscreen()}catch{tvNote('Полноэкранный режим недоступен. Используй кнопку плеера.')} }
$('castTV').onclick=()=>{stopTV();foldTV();media(false);document.querySelector('[data-app=cast]').click();$('share').click()}
addEventListener('keydown',e=>{if(world.classList.contains('cinema')&&e.key==='Escape'){e.preventDefault();foldTV()}})
world.addEventListener('close',()=>{stopTV();foldTV()})
