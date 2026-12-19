import {icon,loadGlobe} from './app.js'
import {createBrowserView} from './browse.js'
import {groups,kinds,samples,supports,matches} from './catalog.js'
import {createMap,contains} from './map.js'
import {connected,loadAds} from './live.js'
import {publicPoint,requestPosition,near} from './location.js'
const params=new URLSearchParams(window.location.search)
const picker=params.has('picker')&&window.parent!==window
if(picker)document.body.classList.add('picker')
let inventory=connected?[]:samples,place='',radius=0,origin=null
const $=id=>document.getElementById(id)
const input=$('search').querySelector('input')
function button(text,onclick){
 const b=document.createElement('button')
 b.type='button';b.textContent=text;b.onclick=onclick
 return b
}
function append(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
let saved=JSON.parse(localStorage.getItem('manipur-demo')||'[]')
let map,markers=[],visible=[],kind='All',group,tag,choosing=false,point
let subset=''
function switchToFeed(){
 restoreControls();clearSelection()
 $('settings').hidden=true
 document.body.classList.remove('mapping','entering')
 document.body.classList.add('browsing')
 $('home').hidden=true;$('atlas').hidden=true;$('feed').hidden=false
 choosing=false
 render()
}
function openMap(){
 const fromFeed=!$('feed').hidden
 $('feed').hidden=true;document.body.classList.remove('browsing')
 if($('atlas').hidden&&window.location.hash!=='#map')window.history.pushState(null,'','#map')
 $('home').hidden=true;$('atlas').hidden=false;document.body.classList.add('mapping')
 if(map){map.resize();if(fromFeed)render(true);return}
 map=createMap((coords,feature)=>{
  if(picker)return window.parent.postMessage({type:'pick',point:coords},window.location.origin)
  if(choosing)return finishPicking(coords)
  clearSelection()
  if(!feature)return
  const match=visible.find(s=>s.point&&!s.area&&contains(feature.geometry,s.point))
  if(match)return show(match)
  const box=panel()
  append(box,'small','Mapped building')
  append(box,'h2',feature.properties.name||'Building in view')
  if(feature.properties.estimated)append(box,'p','Approximate footprint · Height estimated')
  append(box,'p','No matching listings in this footprint.')
  if(!connected)box.append(button('List here →',()=>{newListing();finishPicking(coords)}))
 })
 installGestures()
 render(fromFeed&&(kind!=='All'||!!subset||!!input.value))
}
function globe(){
 restoreControls()
 document.body.classList.remove('browsing')
 $('feed').hidden=true
 loadGlobe()
 document.body.classList.remove('mapping','entering')
 $('home').hidden=false;$('atlas').hidden=true;choosing=false;$('notice').textContent=''
 $('settings').hidden=true;clearSelection()
}
let timer
function restoreControls(){
 clearTimeout(timer)
 document.body.classList.remove('focus-map')
}
function installGestures(){
 const hide=()=>{
  if($('atlas').hidden||!$('settings').hidden)return
  clearTimeout(timer)
  document.body.classList.add('focus-map')
 }
 for(const event of ['dragstart','rotatestart','zoomstart','pitchstart']){
  map.on(event,e=>{if(e.originalEvent)hide()})
 }
 map.on('moveend',()=>{
  clearTimeout(timer);timer=setTimeout(restoreControls,650)
 })
 $('map').addEventListener('click',restoreControls,true)
 $('map').addEventListener('pointerdown',restoreControls,true)
 window.addEventListener('blur',restoreControls)
}
let leaving=false
function exitMap(){
 $('leave').close()
 if(window.location.hash==='#map'){
  leaving=true;window.history.back()
 }else switchToFeed()
}
$('toFeed').onclick=exitMap
$('brand').onclick=()=>{
 if(!$('atlas').hidden)return exitMap()
 if(!$('home').hidden){window.history.back();return}
 $('feedHome').click()
}
$('stay').onclick=()=>$('leave').close()
$('exitMap').onclick=exitMap
window.addEventListener('popstate',()=>{
 if(window.location.hash==='#map'){openMap();return}
 if(leaving){
  leaving=false
  if(window.location.hash==='#globe')window.history.back()
  else switchToFeed()
  return
 }
 if($('atlas').hidden){
  if(window.location.hash==='#globe')globe()
  else switchToFeed()
  return
 }
 window.history.pushState(null,'','#map')
 restoreControls()
 const dialog=document.querySelector('dialog[open]')
 if(dialog)dialog.close()
 else if(!$('settings').hidden)$('settings').hidden=true
 else if(!$('detail').hidden)clearSelection()
 else if(choosing)$('post').click()
 else $('leave').showModal()
})
$('homeMap').onclick=()=>{clearSelection();$('settings').hidden=true;$('reset').click()}
$('categories').onclick=()=>$('menu').click()
$('addPlace').onclick=()=>$('post').click()
$('deals').onclick=()=>{$('settings').hidden=true;select('Offers')}
$('viewMap').onclick=()=>$('layers').click()
$('explore').onclick=openMap
$('enter').onclick=$('target').onclick=()=>{
 document.body.classList.add('entering')
 setTimeout(openMap,matchMedia('(prefers-reduced-motion: reduce)').matches?0:650)
}
function clearSelection(){
 $('detail').hidden=true
 for(const m of markers)m.getElement().classList.remove('selected')
}
function panel(){
 clearSelection()
 $('settings').hidden=true
 const box=$('detail');box.hidden=false
 const close=button('×',clearSelection);close.className='close';close.ariaLabel='Close'
 box.replaceChildren(close);box.scrollTop=0
 return box
}
const same=(a,b)=>String(a.point)===String(b.point)
function show(item){
 if(!item.point){if(item.id)window.location.assign('/listing/'+item.id);return}
 if(choosing)return finishPicking(item.point)
 const box=panel()
 for(const m of markers)if(same(m.listing,item))m.getElement().classList.add('selected')
 const mobile=innerWidth<=760
 map.flyTo({center:item.point,zoom:Math.min(map.getMaxZoom(),item.area?13:16.8),duration:800,offset:mobile?[0,-60]:[-85,0]})
 append(box,'small',item.category+' · '+(item.id?'Published ad':samples.includes(item)?'Sample listing':'Only on this device'))
 append(box,'h2',item.title)
 append(box,'strong',item.tag||item.category)
 if(item.price)append(box,'p',item.price)
 append(box,'p',item.address)
 append(box,'p',item.info)
 if(item.offer)append(box,'div','Offer · '+item.offer).className='deal'
 if(item.products){
  const list=append(box,'ul','')
  for(const entry of item.products.split('|').filter(Boolean))append(list,'li',entry)
 }
 function link(text,url){
  const a=append(box,'a',text+' ↗');a.href=url;a.target='_blank';a.rel='noopener'
 }
 if(item.site?.startsWith('https://'))link('Website / booking',item.site)
 if(item.phone)link('Call seller','tel:'+item.phone)
 const coords=item.point.slice().reverse().join(',')
 if(item.id)link('Questions & private chat','/listing/'+item.id)
 if(item.area)append(box,'p','Approximate area only. Ask the seller for directions.')
 else{
  link('Directions','https://www.google.com/maps/dir/?api=1&destination='+coords)
  link('Street View','https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+coords)
 }
 for(const other of visible){
  if(item!==other&&!item.area&&!other.area&&same(item,other)){
   append(box,'p','Also at this address');box.append(button(other.title+' →',()=>show(other)))
  }
 }
 if(saved.includes(item))box.append(button('Remove my listing',()=>{
  saved=saved.filter(s=>s!==item);persist();render()
 }))
}
function persist(){localStorage.setItem('manipur-demo',JSON.stringify(saved))}
function select(next,section,sub){
 subset=''
 kind=next;group=section;tag=sub;input.value=''
 $('drawer').close();render(true)
}
const filters=['All','Businesses','Jobs','Rentals','Offers','For sale','Events','Community']
const strip=$('filters')
strip.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
 const before=strip.scrollLeft
 strip.scrollLeft+=e.deltaY*(e.deltaMode===1?16:1)
 if(before!==strip.scrollLeft)e.preventDefault()
},{passive:false})
let dragStart
strip.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button===0)dragStart={x:e.clientX,left:strip.scrollLeft}
})
strip.addEventListener('pointermove',e=>{
 if(!dragStart||!(e.buttons&1))return
 const dx=e.clientX-dragStart.x
 if(Math.abs(dx)>5&&strip.scrollWidth>strip.clientWidth)strip.setPointerCapture(e.pointerId)
 if(strip.hasPointerCapture(e.pointerId))strip.scrollLeft=dragStart.left-dx
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])strip.addEventListener(event,()=>{dragStart=null})
for(const key of filters){
 const b=button(key,()=>select(key))
 b.insertAdjacentHTML('afterbegin',icon(key));$('filters').append(b)
}
$('next').onclick=()=>{
 const row=$('results')
 row.scrollBy({left:row.scrollLeft+row.clientWidth>=row.scrollWidth-2?-row.scrollWidth:row.clientWidth*.8,behavior:'smooth'})
}
function render(fit=false){
 visible=picker?[]:[...(connected?[]:saved),...inventory].filter(s=>matches(s,kind,group,tag,input.value)&&feedUI.includes(s,subset)&&near(s,place,origin,radius))
 if(!$('feed').hidden){
  feedUI.paint(visible,{kind,title:tag||group?.name||kind,query:input.value,subset,fit})
  return
 }
 clearSelection();$('results').replaceChildren();$('results').scrollLeft=0
 for(const [i,b] of [...$('filters').children].entries()){
  b.ariaPressed=String(filters[i]===kind)
  if(filters[i]===kind&&fit)b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 $('summary').textContent=(tag||group?.name||(kind==='All'?'Latest':kind))+' · '+visible.length+'  ⌄'
 $('notice').textContent=!visible.length?'No matches. Select All to reset.':
  connected&&!visible.some(item=>item.point)?'These ads have no map pins yet. Browse them in the strip above.':''
 markers.forEach(m=>m.remove());markers=[]
 const seen=new Set()
 for(const item of visible){
  const b=button(item.offer||item.title,()=>show(item))
  b.title=item.title
  b.insertAdjacentHTML('afterbegin',icon(item.offer?'Offers':item.category))
  if(item.offer)b.className='featured'
  $('results').append(b)
  if(!item.point||seen.has(String(item.point)))continue
  seen.add(String(item.point))
  const pin=button('',e=>{e.stopPropagation();show(item)})
  pin.className='pin'+(item.offer?' promo':'')+(item.area?' area':'')
  pin.innerHTML=icon(item.category);pin.ariaLabel=item.title;pin.title=item.title
  pin.dataset.kind=item.category
  const marker=new maplibregl.Marker({element:pin,anchor:item.area?'center':'bottom'}).setLngLat(item.point).addTo(map)
  marker.listing=item;markers.push(marker)
 }
 $('next').hidden=$('results').scrollWidth<=$('results').clientWidth
 if(fit&&markers.length){
  const bounds=new maplibregl.LngLatBounds()
  visible.forEach(s=>{if(s.point)bounds.extend(s.point)})
  map.fitBounds(bounds,{padding:{top:Math.min(180,innerHeight*.28),bottom:Math.min(160,innerHeight*.25),left:45,right:80},maxZoom:Math.min(map.getMaxZoom(),15.5),pitch:map.getPitch(),bearing:map.getBearing(),duration:750})
 }
}
function browse(){
 const q=$('lookup').value.toLowerCase().trim()
 const root=$('browse');root.replaceChildren()
 for(const key of filters){
  const sections=groups.filter(g=>supports(g,key))
  if(!sections.length){
   if(!q)root.append(button(key+' →',()=>select(key)))
   continue
  }
  const menu=document.createElement('details')
  append(menu,'summary',key)
  menu.append(button('All '+key.toLowerCase()+' →',()=>select(key)))
  for(const g of sections){
   const full=[key,g.sector,g.name].join(' ').toLowerCase().includes(q)
   const tags=g.items.filter(t=>full||t.toLowerCase().includes(q))
   if(!tags.length)continue
   const folder=append(menu,'details','')
   const summary=append(folder,'summary',g.name)
   summary.prepend(Object.assign(document.createElement('small'),{textContent:g.sector}))
   folder.append(button('Browse this category →',()=>select(key,g)))
   for(const item of tags)folder.append(button(item,()=>select(key,g,item)))
   folder.open=!!q||group===g&&key===kind
  }
  if(menu.children.length>2){
   menu.open=!!q||key===(kind==='All'?'Businesses':kind);root.append(menu)
  }
 }
 if(!root.childElementCount)append(root,'p','No categories found.')
}
$('menu').onclick=$('summary').onclick=()=>{
 $('lookup').value='';browse();$('drawer').showModal()
}
$('lookup').oninput=browse
$('drawer').querySelector('.close').onclick=()=>$('drawer').close()
$('drawer').onclick=e=>{if(e.target===$('drawer')&&e.clientX>$('drawer').getBoundingClientRect().right)$('drawer').close()}
$('search').onsubmit=e=>{e.preventDefault();render(true)}
input.oninput=()=>{if(!input.value)render(true)}
$('mic').onclick=()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech){$('notice').textContent='Voice unavailable. Type your search instead.';return}
 const voice=new Speech();voice.lang='en-IN'
 voice.onstart=()=>$('notice').textContent='Listening…'
 voice.onresult=e=>{input.value=e.results[0][0].transcript;$('search').requestSubmit()}
 voice.onend=()=>{if($('notice').textContent==='Listening…')$('notice').textContent=''}
 voice.onerror=()=>$('notice').textContent='Check microphone access or type a search.'
 voice.start()
}
function options(id,values){$(id).replaceChildren(...values.map(v=>new Option(v,v)))}
options('category',kinds)
$('category').onchange=()=>{
 const key=$('category').value
 options('group',groups.filter(g=>supports(g,key)).map(g=>g.name))
 $('shop').hidden=key!=='Businesses';$('group').onchange()
}
$('group').onchange=()=>options('tag',groups.find(g=>g.name===$('group').value).items)
function newListing(){
 $('listing').reset();point=null
 $('choose').textContent='Choose location on map →'
 $('category').value=kinds.includes(kind)?kind:'Businesses'
 $('category').onchange()
 if(group){$('group').value=group.name;$('group').onchange();if(tag)$('tag').value=tag}
}
function finishPicking(coords){
 point=publicPoint(coords,$('privacy').value);choosing=false
 $('choose').textContent=($('privacy').value==='area'?'Area centre · ':'Public pin · ')+point.slice().reverse().join(', ')+' · Change'
 $('notice').textContent='';if(!$('editor').open)$('editor').showModal()
}
$('privacy').onchange=()=>{point=null;$('choose').textContent='Choose location on map →'}
$('gps').onclick=async()=>{
 const mode=$('privacy').value
 $('gps').disabled=true
 try{
  const coords=await requestPosition()
  if($('editor').open&&mode===$('privacy').value)finishPicking(coords)
 }catch(e){$('locHelp').textContent=e.message}
 finally{$('gps').disabled=false}
}
$('post').onclick=()=>{
 if(connected)return window.location.assign('/sell')
 if(!choosing)newListing()
 choosing=false;$('notice').textContent='';$('editor').showModal()
}
$('editor').querySelector('.close').onclick=()=>$('editor').close()
$('choose').onclick=()=>{
 $('editor').close();openMap();choosing=true;clearSelection()
 $('notice').textContent='Tap the map or a pin to set the location. Use + List to return.'
}
$('listing').onsubmit=e=>{
 e.preventDefault()
 if(!point){$('choose').click();return}
 const item={point:publicPoint(point,$('privacy').value),area:$('privacy').value!=='exact'}
 for(const key of ['title','category','tag','address','info','site','price','phone'])item[key]=$(key).value.trim()
 if(item.category==='Businesses'){
  item.offer=$('offer').value.trim();item.products=$('products').value.trim().replaceAll('\n','|')
 }
 saved.unshift(item);persist();$('editor').close()
 openMap();select('All');show(item)
}
const feedUI=createBrowserView({
 select,button,append,
 refresh:()=>render(),
 view:item=>{openMap();show(item)},
 list:()=>saved,
 search:(q,mode='')=>{subset=mode;kind='All';group=tag=null;input.value=q;render(true)},
 earth:()=>{window.history.pushState(null,'','#globe');globe()}
})
$('nearby').onclick=$('placeFilter').onclick=()=>{
 $('place').value=place;$('km').value=radius||''
 $('centre').lastElementChild.disabled=$('atlas').hidden
 if($('atlas').hidden)$('centre').value='gps'
 $('region').showModal()
}
$('region').querySelector('.close').onclick=()=>$('region').close()
function applyRegion(name,km,centre){
 place=name;radius=km;origin=centre
 for(const id of ['nearby','placeFilter'])$(id).classList.toggle('active',!!(place||radius))
 $('region').close();render(true)
}
$('clearRadius').onclick=()=>applyRegion('',0,null)
$('radiusForm').onsubmit=async e=>{
 e.preventDefault()
 const km=Number($('km').value)
 try{
  const centre=!km?null:$('centre').value==='map'?map.getCenter().toArray():await requestPosition()
  if($('region').open)applyRegion($('place').value.trim(),km,centre)
 }catch(err){$('radiusNote').textContent=err.message}
}
if(connected&&!picker){
 $('toFeed').onclick=()=>window.location.assign('/marketplace')
 $('profile').onclick=$('me').onclick=()=>window.location.assign('/account')
 document.querySelector('#drawer small').textContent='Browse Manipur'
 document.querySelector('#feedTitle').previousElementSibling.textContent='MANIPUR · CLASSIFIEDS'
 if(!window.location.hash&&!params.has('browse')&&params.get('view')!=='map')window.location.replace('/marketplace')
 else loadAds().then(ads=>{
  inventory=ads;render()
  const ad=ads.find(s=>s.id===params.get('ad'))
  if(ad&&map)show(ad)
 }).catch(()=>{$('notice').textContent='Could not load listings. Please refresh.'})
}
if(window.location.hash==='#map'||window.location.hash==='#globe'||params.get('view')==='map'){
 const isMap=window.location.hash==='#map'||params.get('view')==='map'
 window.history.replaceState(null,'',window.location.pathname+window.location.search)
 if(isMap)openMap()
 else feedUI.earth()
}else render()
if(params.has('near'))$('placeFilter').click()
