export function publicPoint(pair, mode='area'){
 if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isFinite)||Math.abs(pair[0])>180||Math.abs(pair[1])>90)throw Error('Choose a valid location.')
 if(mode==='exact')return [...pair]
 return pair.map(n=>Number(n.toFixed(2)))
}
export function requestPosition(){
 return new Promise((resolve,reject)=>{
  if(!globalThis.navigator?.geolocation)return reject(Error('GPS unavailable. Choose a location manually.'))
  navigator.geolocation.getCurrentPosition(({coords})=>resolve([coords.longitude,coords.latitude]),
   ()=>reject(Error('Location unavailable. Check permission or choose a location manually.')),
   {enableHighAccuracy:true,timeout:12000,maximumAge:30000})
 })
}
export function distance(a,b){
 const r=Math.PI/180
 const h=Math.sin((a[1]-b[1])*r/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin((a[0]-b[0])*r/2)**2
 return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}
export function near(item,place,origin,km){
 if(place&&!item.address.toLowerCase().includes(place.trim().toLowerCase()))return false
 return !km||!!(origin&&item.point&&distance(origin,item.point)<=km)
}
