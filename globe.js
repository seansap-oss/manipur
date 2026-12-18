export async function startGlobe(canvas,marker){
 const sky=document.querySelector('#stars')
 function stars(){
  sky.width=innerWidth;sky.height=innerHeight
  const ctx=sky.getContext('2d')
  for(let n=0;n<innerWidth*innerHeight/650;n++){
   const x=Math.random()*innerWidth,y=Math.random()*innerHeight,r=Math.random()**6
   ctx.fillStyle='rgba(218,233,255,'+(.12+r*.7)+')'
   ctx.beginPath();ctx.arc(x,y,.48+r*.68,0,7);ctx.fill()
   if(r>.97){ctx.fillStyle='#86bfff18';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill()}
  }
 }
 stars();window.addEventListener('resize',stars)
 async function texture(src){
  const img=new Image();img.src=src;await img.decode()
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.canvas.width=4096;ctx.canvas.height=2048;ctx.drawImage(img,0,0,4096,2048)
  return ctx.getImageData(0,0,4096,2048).data
 }
 const [land,cloud]=await Promise.all(['earth.jpg','clouds.png'].map(texture))
 const ctx=canvas.getContext('2d'),rad=Math.PI/180
 let lon=85,lat=20,drag,frame
 function render(){
  const size=drag?520:Math.min(1680,Math.round((canvas.clientWidth||900)*Math.min(devicePixelRatio,1.65)))
  canvas.width=canvas.height=size
  const image=ctx.createImageData(size,size),out=image.data
  const c=Math.cos(lat*rad),s=Math.sin(lat*rad)
  // Inverse orthographic projection. The light falls from the upper left.
  for(let j=0;j<size;j++){
   const y=1-(2*j+1)/size
   for(let i=0;i<size;i++){
    const x=(2*i+1)/size-1,z2=1-x*x-y*y
    if(z2<0)continue
    const z=Math.sqrt(z2)
    const u=(2048+lon*4096/360+Math.atan2(x,z*c-y*s)*2048/Math.PI)&4095
    const v=Math.min(2047,Math.floor(1024-Math.asin(y*c+z*s)*2048/Math.PI))
    const k=4*(v*4096+u),p=(j*size+i)*4
    const l=Math.min(1,Math.max(0,(-.65*x+.58*y+.43*z+.2)*1.22))
    const light=.025+l*1.18,air=(1-z)**3*(.15+l),shine=(1-z)**10*l
    const mist=cloud[k+3]/255*cloud[k]*.95
    out[p]=(land[k]*1.14+mist)*light+air*48+shine*160
    out[p+1]=(land[k+1]*1.12+mist)*light+air*130+shine*135+3
    out[p+2]=(land[k+2]*1.22+mist)*light+air*242+shine*100+8
    out[p+3]=255
   }
  }
  ctx.putImageData(image,0,0)
  const a=(93.94-lon)*rad,b=24.82*rad
  marker.style.left=(50+50*Math.cos(b)*Math.sin(a))+'%'
  marker.style.top=(50-50*(Math.sin(b)*c-Math.cos(b)*Math.cos(a)*s))+'%'
  marker.hidden=Math.sin(b)*s+Math.cos(b)*Math.cos(a)*c<.12
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,lon,lat}}
 canvas.onpointermove=e=>{
  if(!drag)return
  lon=drag.lon-(e.clientX-drag.x)*135/canvas.clientWidth
  lat=Math.max(-85,Math.min(85,drag.lat+(e.clientY-drag.y)*135/canvas.clientWidth))
  cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
 }
 canvas.onlostpointercapture=()=>{drag=null;render()}
 document.querySelector('#rotate').onclick=()=>{lon=85;lat=20;render()}
 render();canvas.parentElement.classList.add('ready')
}
