import {startGlobe} from './globe.js'
const $=id=>document.getElementById(id)
const paths={
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
 arrow:'M3 12h18m-7-7 7 7-7 7',
 sound:'M3 10v4m5-9v14m5-17v20m5-15v10m4-7v4',
 drag:'M8 7a4 4 0 0 1 8 0v10a4 4 0 0 1-8 0zM12 7v3M4 9l-3 3 3 3m16-6 3 3-3 3',
 search:'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4',
 Jobs:'M3 7h18v13H3zM9 7V4h6v3M3 12h18M12 11v3',
 Businesses:'M4 11v10h16V11M2 11l3-8h14l3 8H2M9 21v-6h6v6',
 Rentals:'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',
 'For sale':'M3 3h9l10 10-9 9L3 12zM8 7v1'
}
function icon(key){return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
startGlobe($('earth'),$('target'))
let sound
$('audio').onclick=async()=>{
 if(!sound){
  sound=new AudioContext()
  for(const frequency of [146.83,220,293.66,369.99]){
   const tone=sound.createOscillator(),gain=sound.createGain()
   tone.frequency.value=frequency;gain.gain.value=.013
   tone.connect(gain).connect(sound.destination);tone.start()
  }
 }else if(sound.state==='running')await sound.suspend()
 else await sound.resume()
 $('audio').innerHTML=icon('sound')+(sound.state==='running'?'Sound on':'Sound off')
}
const samples=[
 ['Businesses','Valley Coffee','Thangal Bazaar · Ground floor','Café • Coffee, tea and local snacks',93.9363,24.8116],
 ['Jobs','Barista at Valley Coffee','Thangal Bazaar · Ground floor','Full-time job • ₹14,000 / month',93.9363,24.8116],
 ['Jobs','Designer at Loom Studio','Paona Bazaar · First floor','Part-time job • Textile design',93.9359,24.8059],
 ['Rentals','Furnished room','Kangla Road · Second floor','Room for rent • ₹6,500 / month',93.945,24.813],
 ['Businesses','Hilltop Electronics','MG Avenue · Ground floor','Computer shop • Laptops and repairs',93.933,24.810],
 ['For sale','Residential plot','Palace Compound','Land for sale • 1,200 sq ft',93.95,24.802]
].map(([category,title,address,info,x,y])=>({category,title,address,info,point:[x,y]}))
let saved=JSON.parse(localStorage.getItem('manipur-demo')||'[]')
let map,markers=[],category='All',choosing=false,point
const input=$('search').querySelector('input')
const button=(text,action)=>{
 const b=document.createElement('button');b.textContent=text;b.onclick=action;return b
}
// Preserve the provider's geometry, labels, zoom rules and attribution.
function styleMap(previous,style){
 for(const layer of style.layers){
  const paint=layer.paint??={}
  const source=layer['source-layer']
  if(layer.type==='background')paint['background-color']='#233934'
  if(layer.type==='fill'&&paint['fill-color']){
   paint['fill-color']=({water:'#204561',landcover:'#214834',landuse:'#324842',building:'#53645b',park:'#24543e'})[source]||'#334740'
  }
  if(layer.type==='fill-extrusion')paint['fill-extrusion-color']='#a99d7e'
  if(layer.type==='line'&&paint['line-color']){
   paint['line-color']=source==='transportation'?
    (/case|casing|outline/.test(layer.id)?'#182c2b':['match',['get','class'],['motorway','trunk','primary'],'#d9ae65',['secondary','tertiary'],'#ab9971','#73847b']):
    source==='waterway'?'#427d98':'#546b62'
  }
  if(layer.type==='symbol'&&layer.layout?.['text-field']){
   paint['text-color']='#f7f1da';paint['text-halo-color']='#142c27';paint['text-halo-width']=1.5
  }
 }
 return style
}
function openMap(){
 $('home').hidden=true;$('atlas').hidden=false;document.body.classList.add('mapping')
 if(map){map.resize();return}
 const lib=window.maplibregl
 map=new lib.Map({container:'map',style:null,center:[93.941,24.808],zoom:14.1,pitch:49,bearing:-12})
 map.setStyle('https://tiles.openfreemap.org/styles/liberty',{transformStyle:styleMap})
 map.once('error',()=>{if(!map.isStyleLoaded())$('notice').textContent='Map data unavailable. Check your connection and refresh.'})
 map.addControl(new lib.NavigationControl(),'bottom-right')
 map.on('load',()=>{
  if(!map.getLayer('local-buildings')&&!map.getStyle().layers.some(l=>l.type==='fill-extrusion')&&map.getSource('openmaptiles')){
   map.addLayer({id:'local-buildings',source:'openmaptiles','source-layer':'building',type:'fill-extrusion',minzoom:14,paint:{'fill-extrusion-color':'#dbc6a3','fill-extrusion-height':['coalesce',['get','render_height'],6],'fill-extrusion-opacity':.85}})
  }
 })
 map.on('click',e=>{
  if(choosing){
   point=e.lngLat.toArray();choosing=false
   $('choose').textContent=point.slice().reverse().map(n=>n.toFixed(5)).join(', ')+' · Change'
   $('notice').textContent='';$('editor').showModal()
  }else $('detail').hidden=true
 })
 render()
}
$('brand').onclick=()=>{document.body.className='';$('home').hidden=false;$('atlas').hidden=true;choosing=false;$('notice').textContent=''}
$('explore').onclick=openMap
$('enter').onclick=$('target').onclick=()=>{
 document.body.classList.add('entering')
 setTimeout(openMap,matchMedia('(prefers-reduced-motion: reduce)').matches?0:650)
}
function show(item){
 const box=$('detail');box.hidden=false;box.replaceChildren()
 map.flyTo({center:item.point,zoom:16.8,pitch:57,duration:950,offset:innerWidth>760?[0,0]:[0,-80]})
 const close=button('×',()=>box.hidden=true);close.className='close';close.ariaLabel='Close';box.append(close)
 function line(tag,text){const el=document.createElement(tag);el.textContent=text;box.append(el);return el}
 line('small',item.category+' · '+(samples.includes(item)?'Sample listing':'Only on this device'))
 line('h2',item.title);line('p',item.address);line('p',item.info)
 const a=line('a','Directions in Google Maps ↗')
 a.href='https://www.google.com/maps/dir/?api=1&destination='+item.point.slice().reverse().join(',');a.target='_blank';a.rel='noopener'
 for(const other of [...saved,...samples]){
  if(item!==other&&String(item.point)===String(other.point)){
   line('p','Also at this address');box.append(button(other.title+' →',()=>show(other)))
  }
 }
 if(saved.includes(item)){
  line('p','');box.append(button('Remove my listing',()=>{
   saved=saved.filter(s=>s!==item);persist();render()
  }))
 }
}
function persist(){localStorage.setItem('manipur-demo',JSON.stringify(saved))}
function render(fit=false){
 $('detail').hidden=true;$('results').replaceChildren();$('filters').replaceChildren()
 for(const name of ['All','Businesses','Jobs','Rentals','For sale']){
  const b=button(name,()=>{category=name;input.value='';render(true)})
  if(name===category)b.className='active'
  $('filters').append(b)
 }
 const terms=input.value.toLowerCase().match(/[\p{L}\d]+/gu)?.filter(t=>!['find','for','show','near','me','a','in','imphal','manipur','the','i','want','to','at'].includes(t)).map(t=>t.replace(/s$/,''))||[]
 const items=[...saved,...samples].filter(s=>(category==='All'||category===s.category)&&terms.every(t=>[s.title,s.info,s.category,s.address].join(' ').toLowerCase().includes(t)))
 $('notice').textContent=items.length?'':'No matches. Try “jobs” or “room”.'
 markers.forEach(m=>m.remove());markers=[]
 const seen=new Set()
 for(const item of items){
  const b=button(item.title,()=>show(item)),tag=document.createElement('small')
  tag.textContent=item.category;b.prepend(tag);$('results').append(b)
  if(seen.has(String(item.point)))continue
  seen.add(String(item.point))
  const pin=button('',e=>{
   e.stopPropagation()
   if(choosing){point=item.point;finishPicking()}else show(item)
  })
  pin.className='pin';pin.innerHTML=icon(item.category);pin.ariaLabel=item.title
  markers.push(new maplibregl.Marker({element:pin,anchor:'bottom'}).setLngLat(item.point).addTo(map))
 }
 if(fit&&items.length){
  const bounds=new maplibregl.LngLatBounds()
  items.forEach(s=>bounds.extend(s.point))
  map.fitBounds(bounds,{padding:Math.min(120,innerWidth/5),maxZoom:16,duration:850})
 }
}
$('search').onsubmit=e=>{e.preventDefault();category='All';render(true)}
input.onsearch=()=>{if(!input.value)render(true)}
$('mic').onclick=()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech){$('notice').textContent='Voice search unavailable here. Type your search instead.';return}
 const voice=new Speech();voice.lang='en-IN'
 voice.onstart=()=>$('notice').textContent='Listening…'
 voice.onresult=e=>{input.value=e.results[0][0].transcript;$('search').requestSubmit()}
 voice.onend=()=>{if($('notice').textContent==='Listening…')$('notice').textContent=''}
 voice.onerror=()=>$('notice').textContent='Couldn’t hear you. Check microphone access or type a search.'
 voice.start()
}
function finishPicking(){
 choosing=false
 $('choose').textContent=point.slice().reverse().map(n=>n.toFixed(5)).join(', ')+' · Change'
 $('notice').textContent='';$('editor').showModal()
}
$('post').onclick=()=>{choosing=false;$('notice').textContent='';$('editor').showModal()}
$('editor').querySelector('.close').onclick=()=>$('editor').close()
$('choose').onclick=()=>{
 $('editor').close();openMap();choosing=true;$('detail').hidden=true
 $('notice').textContent='Tap the map to set the location. Use + List to return.'
}
$('listing').onsubmit=e=>{
 e.preventDefault()
 if(!point){$('choose').click();return}
 const item={point}
 for(const key of ['title','category','address','info'])item[key]=$(key).value.trim()
 saved.unshift(item);persist();$('editor').close();e.target.reset()
 point=null;$('choose').textContent='Choose location on map →'
 input.value='';category='All';openMap();render();show(item)
}
