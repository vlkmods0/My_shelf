function skyline(i,title='',wide=false){
 const canvas=document.createElement('canvas'),w=canvas.width=wide?1280:420,h=canvas.height=wide?650:560,c=canvas.getContext('2d')
 let seed=10+i*73;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const hue=[269,188,12,220,340,145,35,296,202,6,164,244,319,24,175,248,45,356,192,270][i%20],col=(d,l)=>'hsl('+(hue+d)+',86%,'+l+'%)'
 const sky=c.createLinearGradient(0,0,0,h)
 ;[[0,7,0],[.35,39,0],[.62,66,53],[.72,77,86],[1,15,0]].forEach(([a,l,d])=>sky.addColorStop(a,col(d,l)))
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 for(let j=0;j<480;j++){c.fillStyle='#ffffff90';c.fillRect(rnd()*w,rnd()*h*.6,rnd()*2,1.5)}
 const x=w*(wide?.55:.35+rnd()*.3),y=h*.44,r=h*.21
 c.shadowBlur=50;c.shadowColor=col(66,68);c.fillStyle='#ffecb5';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.shadowBlur=0
 for(let j=0;j<10;j++){c.fillStyle=col(52,59);c.fillRect(x-r,y+j*r*.1,r*2,j*.85)}
 for(let k=0;k<4;k++){
  for(let j=0;j<w;){
   let b=8+rnd()*(30+k*12),top=h*(.52+k*.083-rnd()*.33*Math.abs(j-x)/w*2)
   c.fillStyle=col(0,28-k*7);c.fillRect(j,top,b,h);c.fillRect(j+4,top-rnd()*47,2,50)
   for(let a=j+3;a<j+b-4;a+=6)for(let t=top+5;t<h*.85;t+=8)if(rnd()<.25){c.fillStyle=rnd()<.65?col(64,67):'#78edff';c.fillRect(a,t,3,4)}
   j+=b
  }
 }
 const floor=c.createLinearGradient(0,h*.78,0,h);floor.addColorStop(0,col(5,20));floor.addColorStop(1,'#09061e');c.fillStyle=floor;c.fillRect(0,h*.78,w,h)
 c.strokeStyle=col(32,54);c.beginPath()
 for(let j=-20;j<21;j++){c.moveTo(x+j*14,h*.78);c.lineTo(x+j*115,h)}
 for(let j=0;j<12;j++){c.moveTo(0,h*.78+j*j*1.2);c.lineTo(w,h*.78+j*j*1.2)}c.stroke()
 if(title){c.fillStyle='#fff';c.textAlign='center';c.font='italic 1000 65px sans-serif';c.fillText(title.toUpperCase(),w/2,101,w-34);c.font='bold 15px monospace';c.fillText('N O V A    /    '+String(i+1).padStart(2,'0'),w/2,h-34)}
 return canvas
}
