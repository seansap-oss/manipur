const $=id=>document.getElementById(id)
let system,theme,type='Road map'
const dark=()=>theme==='Night'||theme==='System'&&system.matches
const start={center:[93.936,24.808],zoom:15.4,pitch:53,bearing:-18}
function styleMap(_,style){
 const night=dark(),sat=type!=='Road map'
 // Hide generic POIs so category searches show only matching listings.
 style.layers=style.layers.filter(l=>{
  const source=l['source-layer']
  if(source==='poi'||l.id.startsWith('poi'))return false
  if(l.type==='fill-extrusion')return $('buildings').checked&&type!=='Satellite'
  if(!sat)return true
  return type==='Hybrid'&&(source==='transportation'||l.type==='symbol')
 })
 for(const layer of style.layers){
  const paint=layer.paint??={}
  const source=layer['source-layer']
  if(layer.type==='background')paint['background-color']=night?'#182433':'#f9f9f7'
  if(layer.type==='fill'&&night){
   paint['fill-color']=({water:'#102f51',landcover:'#193839',landuse:'#273342',park:'#194538',building:'#394554'})[source]||'#202d3b'
  }else if(layer.type==='fill'&&source==='water')paint['fill-color']='#9bccf9'
  if(layer.type==='fill-extrusion'){
   paint['fill-extrusion-color']=night?'#657897':'#ebdfce'
   paint['fill-extrusion-opacity']=.87
  }
  if(layer.type==='line'&&source==='transportation'&&!paint['line-pattern']){
   const casing=/case|casing|outline/.test(layer.id)
   const main=night||sat?'#f5bb63':'#ffd377'
   paint['line-color']=casing?(night||sat?'#223145':'#d3d6db'):
    ['match',['get','class'],['motorway','trunk','primary'],main,['secondary','tertiary'],night?'#a48f7c':'#fff3bf',night?'#55657d':'#ffffff']
   if(sat)paint['line-opacity']=.75
  }
  if(layer.type==='symbol'&&layer.layout?.['text-field']){
   paint['text-color']=night||sat?'#f1f5ff':'#485462'
   paint['text-halo-color']=night||sat?'#1c2b35':'#ffffff'
   paint['text-halo-width']=1.5
  }
 }
 if(type!=='Satellite'&&$('buildings').checked){
  style.sources.imphal={type:'vector',tiles:[document.location.origin+'/imphal-{x}-{y}.pbf'],
   minzoom:14,maxzoom:14,bounds:[93.91114,24.78674,93.97704,24.84656],
   attribution:'Buildings © <a href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a>, Google Open Buildings, Microsoft, © OpenStreetMap contributors · ODbL · Heights estimated'}
  const firstLabel=style.layers.findIndex(l=>l.type==='symbol')
  style.layers.splice(firstLabel<0?style.layers.length:firstLabel,0,{
   id:'imphal-blocks',type:'fill-extrusion',source:'imphal','source-layer':'building',minzoom:14,
   paint:{
    'fill-extrusion-height':['interpolate',['linear'],['zoom'],14,0,14.8,['get','h']],
    'fill-extrusion-color':['match',['get','tone'],0,night?'#546776':'#e6ccab',1,night?'#495870':'#acc5ce',2,night?'#657687':'#f2e6d4',3,night?'#536282':'#d8aea0',night?'#667985':'#d1d5c7'],
    'fill-extrusion-opacity':.96
   }
  })
 }
 if(sat){
  style.sources.satellite={type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,
   attribution:'<a href="https://s2maps.eu">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024)'}
  style.layers.unshift({id:'satellite',type:'raster',source:'satellite',paint:{'raster-brightness-max':night ? .65 : 1}})
 }
 return style
}

export function createMap(onClick){
 system=matchMedia('(prefers-color-scheme: dark)')
 theme=localStorage.getItem('map-theme')||'Light'
 const map=new maplibregl.Map({container:'map',style:null,...start,maxPitch:70,attributionControl:false,
  pixelRatio:Math.min(window.devicePixelRatio||1,1.75),maxTileCacheSize:90})
 map.addControl(new maplibregl.AttributionControl({compact:true}))
 function redraw(){
  document.body.classList.toggle('night',dark())
  localStorage.setItem('map-theme',theme)
  for(const id of ['types','themes']){
   for(const b of $(id).children)b.setAttribute('aria-pressed',b.textContent===(id==='types'?type:theme))
  }
  map.setStyle('https://tiles.openfreemap.org/styles/liberty',{transformStyle:styleMap,diff:false})
 }
 map.on('error',e=>{
  if(!e.sourceId||e.sourceId==='satellite')$('notice').textContent='Some map data is unavailable. Check your connection or switch layers.'
 })
 for(const b of $('types').children)b.onclick=()=>{
  type=b.textContent
  if(type==='Satellite'&&map.getZoom()>14)map.easeTo({zoom:14})
  $('buildings').disabled=type==='Satellite'
  $('notice').textContent='';redraw()
 }
 for(const b of $('themes').children)b.onclick=()=>{theme=b.textContent;redraw()}
 system.onchange=()=>{if(theme==='System')redraw()}
 $('buildings').onchange=redraw
 $('layers').onclick=()=>{$('settings').hidden=!$('settings').hidden;$('detail').hidden=true}
 $('settings').querySelector('.close').onclick=()=>$('settings').hidden=true
 $('north').onclick=()=>map.resetNorth()
 $('left').onclick=()=>map.rotateTo(map.getBearing()-30)
 $('right').onclick=()=>map.rotateTo(map.getBearing()+30)
 $('plus').onclick=()=>map.zoomIn()
 $('minus').onclick=()=>map.zoomOut()
 $('tilt').onclick=()=>map.easeTo(map.getPitch()>30?{pitch:0}:{pitch:57,zoom:Math.max(15.4,map.getZoom())})
 $('angle').oninput=()=>map.setPitch(Number($('angle').value))
 $('reset').onclick=()=>{map.flyTo(start);$('detail').hidden=true}
 function camera(){
  $('angle').value=map.getPitch()
  $('tilt').textContent=map.getPitch()>30?'2D':'3D'
  $('north').firstElementChild.style.transform='rotate('+(-map.getBearing())+'deg)'
  const {lat,lng}=map.getCenter()
  const url='https://www.google.com/maps/@?api=1&map_action='
  $('street').href=url+'pano&viewpoint='+lat+','+lng
  $('sat').href=url+'map&basemap=satellite&zoom='+Math.round(map.getZoom())+'&center='+lat+','+lng
 }
 map.on('move',camera);camera()
 map.on('click',e=>{
  $('settings').hidden=true
  const feature=map.queryRenderedFeatures(e.point).find(f=>f.sourceLayer==='building')
  onClick(e.lngLat.toArray(),feature)
 })
 redraw()
 return map
}

// Match a pin to a footprint, including multipolygons and interior courtyards.
export function contains(geometry,[x,y]){
 function inside(ring){
  let hit=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[c,d]=ring[j]
   if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
  }
  return hit
 }
 const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates
 return polygons.some(([outer,...holes])=>inside(outer)&&!holes.some(inside))
}
