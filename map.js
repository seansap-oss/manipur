import streets from './streets.js'
const $=id=>document.getElementById(id)
let system,theme,type='Road map'
const dark=()=>theme==='Night'||theme==='System'&&system.matches
const start={center:[93.943,24.813],zoom:13.6,pitch:0,bearing:0}
const imageryKey='__PUBLIC_MAPTILER_KEY__'
const detailed=!imageryKey.startsWith('__')
// 256px raster zoom 14 has the same ground scale as MapLibre zoom 13.
const imageryLimit=detailed?18:13
const streetLabel=layer=>layer.id.startsWith('highway-name-')||layer.id==='imphal-street-names'
function streetLayout(layer){
 const major=layer.id.endsWith('major'),path=layer.id.endsWith('path')
 const classes=['match',['get','class'],['motorway','trunk','primary','secondary','tertiary'],'major',
  ['path','track','steps','footway','cycleway','bridleway'],'path',['rail','transit','aerialway','ferry'],'skip','minor']
 layer.filter=['all',['==',['geometry-type'],'LineString'],['==',classes,major?'major':path?'path':'minor']]
 layer.minzoom=major?10.5:path?13:12
 Object.assign(layer.layout,{
  visibility:$('streetNames').checked?'visible':'none',
  'symbol-placement':'line','text-rotation-alignment':'map','text-keep-upright':true,
  'text-max-angle':42,'text-padding':1,'symbol-spacing':major?190:135,
  'text-size':['interpolate',['linear'],['zoom'],11,major?12:10,14,major?14:12,17,major?16:14]
 })
}
function styleMap(_,style){
 const night=dark(),sat=type!=='Road map'
 // Hide generic POIs so category searches show only matching listings.
 style.layers=style.layers.filter(l=>{
  const source=l['source-layer']
  if(source==='poi'||l.id.startsWith('poi'))return false
  if(l.type==='fill-extrusion')return $('buildings').checked&&type==='Road map'
  if(!sat)return true
  return type==='Hybrid'&&(source==='transportation'||l.type==='symbol')
 })
 for(const layer of style.layers){
  const paint=layer.paint??={}
  const source=layer['source-layer']
  if(layer.type==='background')paint['background-color']=night?'#152640':'#fafaf8'
  if(layer.type==='fill'&&night){
   paint['fill-color']=({water:'#092b4f',landcover:'#163944',landuse:'#1b2d47',park:'#12514d',building:'#293d55'})[source]||'#192941'
  }else if(layer.type==='fill'&&source==='water')paint['fill-color']='#9bccf9'
  if(layer.type==='fill-extrusion'){
   paint['fill-extrusion-color']=night?'#657897':'#ebdfce'
   paint['fill-extrusion-opacity']=.87
  }
  if(layer.type==='line'&&source==='transportation'&&!paint['line-pattern']){
   const casing=/case|casing|outline/.test(layer.id)
   const main=night?'#86aac6':sat?'#ffda8a':'#ffd377'
   paint['line-color']=casing?(night||sat?'#223145':'#d3d6db'):
    ['match',['get','class'],['motorway','trunk','primary'],main,['secondary','tertiary'],night?'#6986a4':'#fff3bf',night?'#405674':'#ffffff']
   if(sat)paint['line-opacity']=.75
  }
  if(layer.type==='symbol'&&layer.layout?.['text-field']){
   paint['text-color']=night||sat?'#f1f5ff':'#485462'
   paint['text-halo-color']=night||sat?'#1c2b35':'#ffffff'
   paint['text-halo-width']=1.5
   if(streetLabel(layer)||layer.id==='label_other'){
    const area=layer.id==='label_other'
    Object.assign(layer.layout,{
     'text-field':['coalesce',['get','name:en'],['get','name_en'],['get','name:latin'],['get','name'],['get','ref'],''],
     'text-font':['Noto Sans Regular'],'text-transform':'none','text-letter-spacing':.01,
     'text-size':['interpolate',['linear'],['zoom'],11,area?13:11,14,area?17:14,17,area?19:16],
     'text-pitch-alignment':'viewport'
    })
    if(!area)streetLayout(layer)
    paint['text-halo-blur']=0
    paint['text-halo-width']=2
    paint['text-color']=night||sat?'#fff':area?'#182c43':'#314456'
    paint['text-halo-color']=night?'#112039':sat?'#182631':'#ffffff'
   }
  }
 }
 // Overview tiles omit local names. Keep a midpoint label for short or
 // curved streets until the detailed line labels can fit along the road.
 if(type!=='Satellite'){
  style.sources.localStreets={type:'geojson',data:{type:'FeatureCollection',
   features:streets.map(([name,lng,lat,angle])=>({type:'Feature',
    properties:{name,angle},geometry:{type:'Point',coordinates:[lng,lat]}}))}}
  const firstRoad=style.layers.findIndex(streetLabel)
  style.layers.splice(firstRoad<0?style.layers.length:firstRoad,0,{
   id:'imphal-street-names',source:'localStreets',type:'symbol',minzoom:12,maxzoom:16.5,
   layout:{
    visibility:$('streetNames').checked?'visible':'none',
    'text-field':['get','name'],'text-font':['Noto Sans Regular'],
    'text-size':['interpolate',['linear'],['zoom'],12,10,14,12,16,14],
    'text-rotate':['get','angle'],'text-rotation-alignment':'map',
    'text-pitch-alignment':'viewport','text-keep-upright':true,
    'text-max-width':32,'text-padding':2
   },
   paint:{'text-color':night||sat?'#fff':'#314456',
    'text-halo-color':night?'#112039':sat?'#182631':'#fff','text-halo-width':2}
  })
 }
 if(!sat){
  style.sources.imphal={type:'vector',tiles:[document.location.origin+'/imphal-{x}-{y}.pbf'],
   minzoom:14,maxzoom:14,bounds:[93.91114,24.78674,93.97704,24.84656],
   attribution:'Buildings © <a href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a>, Google Open Buildings, Microsoft, © OpenStreetMap contributors · ODbL · Heights estimated'}
  const firstLabel=style.layers.findIndex(l=>l.type==='symbol')
  const flat={id:'imphal-footprints',type:'fill',source:'imphal','source-layer':'building',minzoom:14,
   paint:{'fill-color':night?'#344969':'#dddfe3','fill-opacity':['interpolate',['linear'],['zoom'],14,0,16,.75]}}
  const blocks={
   id:'imphal-blocks',type:'fill-extrusion',source:'imphal','source-layer':'building',minzoom:14,
   paint:{
    'fill-extrusion-height':['interpolate',['linear'],['zoom'],14,0,14.8,['get','h']],
    'fill-extrusion-color':night?'#526b89':'#dce1e7',
    'fill-extrusion-opacity':.96
   }
  }
  style.layers.splice(firstLabel<0?style.layers.length:firstLabel,0,$('buildings').checked?blocks:flat)
 }
 if(sat){
  style.sources.satellite=detailed?{type:'raster',url:'https://api.maptiler.com/tiles/satellite-v2/tiles.json?key='+encodeURIComponent(imageryKey),tileSize:256}:{type:'raster',tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg'],tileSize:256,maxzoom:14,
   attribution:'<a href="https://s2maps.eu">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2024)'}
  style.layers.unshift({id:'satellite',type:'raster',source:'satellite',paint:{'raster-brightness-max':night ? .65 : 1}})
 }
 return style
}

export function createMap(onClick){
 system=matchMedia('(prefers-color-scheme: dark)')
 theme=localStorage.getItem('map-theme')||'System'
 $('streetNames').checked=localStorage.getItem('street-names')!=='off'
 const map=new maplibregl.Map({container:'map',style:null,...start,maxPitch:70,attributionControl:false,
  pixelRatio:Math.min(window.devicePixelRatio||1,3),maxTileCacheSize:90})
 map.addControl(new maplibregl.AttributionControl({compact:true}))
 function updateNames(){
  const visibility=$('streetNames').checked?'visible':'none'
  for(const layer of map.getStyle()?.layers||[]){
   if(streetLabel(layer)&&layer.layout?.visibility!==visibility)map.setLayoutProperty(layer.id,'visibility',visibility)
  }
 }
 map.on('style.load',updateNames)
 $('streetNames').onchange=()=>{
  localStorage.setItem('street-names',$('streetNames').checked?'on':'off')
  if(map.isStyleLoaded())updateNames()
  else map.once('idle',updateNames)
 }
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
 let roadZoom=start.zoom
 function switchMap(next){
  const sat=next!=='Road map'
  if(type==='Road map')roadZoom=map.getZoom()
  type=next
  map.stop()
  map.setMaxZoom(sat?imageryLimit:21)
  map.setMaxPitch(sat?0:70)
  map.jumpTo({pitch:0,bearing:0,zoom:sat?Math.min(imageryLimit,map.getZoom()):roadZoom})
  $('buildings').checked=false
  $('angle').disabled=$('buildings').disabled=sat
  $('streetNames').disabled=type==='Satellite'
  $('resolution').hidden=!sat||detailed
  $('credit').hidden=!sat||!detailed
  $('notice').textContent='';redraw()
 }
 for(const b of $('types').children)b.onclick=()=>switchMap(b.textContent)
 for(const b of $('themes').children)b.onclick=()=>{theme=b.textContent;redraw()}
 system.onchange=()=>{if(theme==='System')redraw()}
 function perspective(angle){
  if(type!=='Road map')switchMap('Road map')
  $('buildings').checked=angle>0
  redraw()
  map.easeTo(angle?{pitch:angle,zoom:Math.max(15.4,map.getZoom())}:{pitch:0,bearing:0})
 }
 $('buildings').onchange=()=>perspective($('buildings').checked?54:0)
 $('layers').onclick=()=>{$('settings').hidden=!$('settings').hidden;$('detail').hidden=true}
 $('settings').querySelector('.close').onclick=()=>$('settings').hidden=true
 $('north').onclick=()=>map.resetNorth()
 $('left').onclick=()=>map.rotateTo(map.getBearing()-30)
 $('right').onclick=()=>map.rotateTo(map.getBearing()+30)
 $('plus').onclick=()=>map.zoomIn()
 $('minus').onclick=()=>map.zoomOut()
 $('tilt').onclick=()=>perspective(map.getPitch()>0?0:54)
 $('angle').oninput=()=>map.setPitch(Number($('angle').value))
 map.on('pitchend',()=>{
  const raised=map.getPitch()>0
  if(type==='Road map'&&$('buildings').checked!==raised){
   $('buildings').checked=raised
   redraw()
  }
 })
 $('reset').onclick=()=>{switchMap('Road map');map.flyTo(start);$('detail').hidden=true}
 function camera(){
  $('atlas').classList.toggle('overview',map.getZoom()<14.5)
  $('angle').value=map.getPitch()
  $('tilt').textContent=map.getPitch()>0?'2D':'3D'
  $('north').firstElementChild.style.transform='rotate('+(-map.getBearing())+'deg)'
  const {lat,lng}=map.getCenter()
  const url='https://www.google.com/maps/@?api=1&map_action='
  $('street').href=url+'pano&viewpoint='+lat+','+lng
  $('sat').href=$('resolution').href=url+'map&basemap=satellite&zoom='+Math.max(18,Math.round(map.getZoom()))+'&center='+lat+','+lng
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
