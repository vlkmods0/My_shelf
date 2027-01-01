// Original catalog jackets. The illustration is generated locally, including offline.
function editionJacket(kind){
 const hero=kind==='hero'
 const [gold,dark,mid]=hero?['#96f5ff','#071630','#126691']:['#ffd680','#1e0b26','#982453']
 let lines=''
 for(let k=0;k<13;k++){
  const x=64+k*13,y=670-k*17
  lines+='<path d="M'+x+' '+y+' L'+x+' 370 L280 '+(182+k*14)+' L'+(560-x)+' 370 V'+y+'" stroke="'+gold+'" fill="none" opacity="'+(.14+k*.031)+'" stroke-width="3"/>'
 }
 const symbol=hero?'M280 300 L360 330 V390 Q350 460 280 493 Q210 460 200 390 V330 Z M280 334 V463':'M188 348 L242 388 L280 307 L318 388 L372 348 L344 450 H216 Z M220 475 H340'
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="560" height="840" viewBox="0 0 560 840">
 <defs><radialGradient id="light"><stop stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>
 <rect width="560" height="840" fill="url(#light)"/><rect x="16" y="16" width="528" height="808" rx="6" fill="none" stroke="${gold}" opacity=".6" stroke-width="2"/>
 ${lines}<path d="${symbol}" stroke="${gold}" stroke-width="10" fill="${dark}" stroke-linejoin="round"/>
 <g text-anchor="middle" font-family="Arial, sans-serif" fill="${gold}"><text x="280" y="69" font-size="18" letter-spacing="6">GAME SHELF</text>
 <text x="280" y="143" font-size="42" letter-spacing="5" fill="white">MINECRAFT</text>
 <text x="280" y="204" font-weight="900" font-size="67" fill="white">DUNGEONS</text>
 <text x="280" y="694" font-size="61" font-weight="bold" letter-spacing="5">${hero?'HERO':'ULTIMATE'}</text>
 <text x="280" y="740" font-size="21" letter-spacing="9">EDITION</text>
 <path stroke="${gold}" stroke-width="2" d="M135 777 H425"/></g></svg>`
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
