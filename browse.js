import {icon} from './app.js'
import {groups,samples} from './catalog.js'
const $=id=>document.getElementById(id)
const photos='1442512595331-e89e73853f31 1566073771259-6a8506099945 1552566626-52f8b828add9 1534438327276-14e5300c3a48 1540518614846-7eded433c457 1500382017468-9049fed747ef 1447933601403-0c6688de566e 1496181133206-80ce9b88a853 1558171813-4c088753af8f 1504148455328-c376907d081c 1513151233558-d860c5398176 1514933651103-005eec06c04b 1504307651254-35680f356dfd 1488459716781-31db52582fe9 1416879595882-3373a0480b5b 1582719478250-c89cae4dc85b'.split(' ')
const photoIndex=[0,6,8,4,7,5,1,15,2,3,9,10,11,12,13,14]
function photo(item,width=720){
 if(item.image?.startsWith('https://'))return item.image
 const id=photos[photoIndex[samples.indexOf(item)]]
 return id?'https://images.unsplash.com/photo-'+id+'?auto=format&fit=crop&w='+width+'&q=80':''
}
const key=item=>JSON.stringify([item.title,item.category,item.point])
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
export function createBrowserView({select,button,append,refresh,view,list,search,earth}){
 const favorites=new Set(JSON.parse(localStorage.getItem('manipur-favorites')||'[]'))
 const includes=(item,mode)=>mode==='Saved'?favorites.has(key(item)):mode==='My listings'?list().includes(item):true
 const box=$('preview'),feed=$('feed'),form=$('findForm'),field=form.querySelector('input')
 const close=()=>box.close()
 function dialog(){
  const dismiss=button('×',close);dismiss.className='close';dismiss.ariaLabel='Close'
  box.replaceChildren(dismiss);box.showModal();box.scrollTop=0
 }
 function picture(parent,item){
  const src=photo(item)
  if(src){
   const img=append(parent,'img','');img.alt='';img.loading='lazy';img.src=src
   img.onerror=()=>img.replaceWith(document.createTextNode(item.category))
  }else parent.insertAdjacentHTML('beforeend',icon(item.category))
 }
 function heart(item){
  const b=button('',()=>{
   if(favorites.has(key(item)))favorites.delete(key(item));else favorites.add(key(item))
   localStorage.setItem('manipur-favorites',JSON.stringify([...favorites]));sync();refresh()
  })
  function sync(){
   b.setAttribute('aria-pressed',favorites.has(key(item)))
   b.ariaLabel=(favorites.has(key(item))?'Unsave ':'Save ')+item.title
  }
  b.className='heart';b.innerHTML=icon('Community');sync();return b
 }
 function details(item){
  dialog()
  const image=append(box,'div','');image.className='picture';picture(image,item)
  box.append(heart(item))
  append(box,'small',item.id?'Published ad':samples.includes(item)?'Sample listing · Imphal':'Only on this device')
  append(box,'h2',item.title)
  append(box,'strong',item.offer||item.tag||item.category)
  if(item.price)append(box,'p',item.price)
  append(box,'p',item.info)
  if(item.products)for(const product of item.products.split('|'))append(box,'p',product)
  append(box,'p',item.address)
  if(item.point)box.append(button(item.area?'View area →':'View on map →',()=>{close();view(item)}))
  if(item.id)append(box,'a','Questions & private chat').href='/listing/'+item.id
  if(item.phone)append(box,'a','Call seller').href='tel:'+item.phone
  if(item.site?.startsWith('https://')){
   const a=append(box,'a','Visit seller ↗');a.href=item.site;a.target='_blank';a.rel='noopener'
  }
 }
 function card(item,root){
  const wrap=append(root,'div','');wrap.className='ad'
  const body=button('',()=>details(item))
  const image=append(body,'span','');image.className='picture';picture(image,item)
  append(image,'small',item.offer?'Offer':item.category)
  const copy=append(body,'span','');copy.className='copy'
  append(copy,'strong',item.title)
  append(copy,'b',item.price||item.offer||item.info.split('•').at(-1).trim()).className='summaryText'
  const address=append(copy,'span',item.address.split(' · ')[0]);address.insertAdjacentHTML('afterbegin',icon('pin'))
  const show=button(item.point?(item.area?'View area':'View on map'):'View ad',()=>item.point?view(item):details(item));show.insertAdjacentHTML('afterbegin',icon('map'))
  wrap.append(body,heart(item),show)
 }
 function section(items,title){
  const root=$('cards')
  if(title)append(root,'h2',title)
  const cards=append(root,'div','');cards.className='adGrid'
  items.forEach(s=>card(s,cards))
 }
 let listMode=localStorage.getItem('feed-layout')==='list'
 function layout(rows){
  listMode=rows;feed.classList.toggle('asList',rows)
  $('grid').setAttribute('aria-pressed',!rows);$('rows').setAttribute('aria-pressed',rows)
  localStorage.setItem('feed-layout',rows?'list':'grid')
 }
 layout(listMode);$('grid').onclick=()=>layout(false);$('rows').onclick=()=>layout(true)
 let slides=[],index=0,paused=reduced,newsPaused=reduced
 function pauseButton(id,isPaused,thing){
  $(id).textContent=isPaused?'▶':'Ⅱ';$(id).ariaLabel=(isPaused?'Play ':'Pause ')+thing
 }
 function slide(n){
  if(!slides.length)return
  index=(n+slides.length)%slides.length
  const item=slides[index],banner=$('banner')
  banner.replaceChildren()
  banner.style.backgroundImage=photo(item)?'url("'+photo(item,1600)+'")':'none'
  append(banner,'h2',item.offer)
  append(banner,'strong',item.title)
  const cta=button('View offer',()=>details(item));cta.insertAdjacentHTML('beforeend',icon('arrow'));banner.append(cta)
  $('dots').replaceChildren(...slides.map((_,i)=>{
   const dot=button('',()=>slide(i));dot.ariaLabel='Offer '+(i+1);dot.setAttribute('aria-pressed',i===index);return dot
  }))
 }
 $('prevOffer').onclick=()=>slide(index-1);$('nextOffer').onclick=()=>slide(index+1)
 $('pause').onclick=()=>{paused=!paused;pauseButton('pause',paused,'slideshow')}
 pauseButton('pause',paused,'slideshow')
 let start
 $('spotlight').ontouchstart=e=>{start=e.touches[0].clientX}
 $('spotlight').ontouchend=e=>{
  const d=start-e.changedTouches[0].clientX
  if(Math.abs(d)>40)slide(index+Math.sign(d))
 }
 setInterval(()=>{
  if(!paused&&!feed.hidden&&!document.hidden&&!$('spotlight').hidden&&!document.querySelector('dialog[open]')&&!$('spotlight').matches(':focus-within'))slide(index+1)
 },6500)
 $('newsPause').onclick=()=>{
  newsPaused=!newsPaused
  $('news').style.animationPlayState=newsPaused?'paused':'running'
  pauseButton('newsPause',newsPaused,'updates')
 }
 pauseButton('newsPause',newsPaused,'updates')
 if(reduced)$('news').style.animationPlayState='paused'
 const shortcuts=[['Jobs'],['Rentals'],['Businesses'],['Electronics','screen','Electronics'],['Food','food','Eat & drink'],['Resorts','Rentals','Homes & Stays','Resorts'],['Offers'],['For sale'],['Events'],['Community']]
 for(const [name,symbol,sectionName,tag] of shortcuts){
  const b=button(name,()=>select(sectionName?'Businesses':name,groups.find(g=>g.name===sectionName),tag))
  b.insertAdjacentHTML('afterbegin','<span>'+icon(symbol||name)+'</span>');$('shortcuts').append(b)
 }
 $('feedHome').onclick=()=>{form.hidden=true;select('All')}
 $('directory').onclick=$('feedCats').onclick=()=>$('menu').click()
 $('feedPost').onclick=()=>$('post').click()
 $('hearts').onclick=$('feedSaved').onclick=()=>search('','Saved')
 $('findAd').onclick=()=>{form.hidden=!form.hidden;feed.scrollTop=0;if(!form.hidden)field.focus()}
 form.onsubmit=e=>{e.preventDefault();field.blur();search(field.value.trim())}
 $('me').onclick=$('profile').onclick=()=>{
  dialog();append(box,'h2','My account')
  append(box,'p','Preview mode · Listings and favourites are saved in this browser.')
  box.append(button('Marketplace account',()=>window.location.assign('/account')),button('Messages',()=>window.location.assign('/messages')),button('My listings ('+list().length+')',()=>{close();search('','My listings')}),
   button('Saved ('+favorites.size+')',()=>{close();$('feedSaved').click()}),
   button('Explore the globe',()=>{close();earth()}))
 }
 function paint(items,state){
  const {kind,title,query,subset,fit}=state
  const home=kind==='All'&&!query&&!subset
  if(fit)feed.scrollTop=0
  field.value=query
  $('spotlight').hidden=!home
  $('feedHome').setAttribute('aria-current',home?'page':'false')
  $('feedSaved').setAttribute('aria-current',subset==='Saved'?'page':'false')
  $('news').textContent='Imphal · Local updates     ✦     '+(items.filter(s=>s.offer).map(s=>s.title+' — '+s.offer).join('     ✦     ')||items.length+' listings in this view')
  $('cards').replaceChildren()
  if(home){
   slides=items.filter(s=>s.offer);$('spotlight').hidden=!slides.length;slide(index)
   $('feedTitle').textContent=slides.length?'Featured local offers':'Local listings'
   section(slides)
   const more=items.filter(s=>!s.offer)
   const trending=more.filter(item=>samples.includes(item)).slice(0,4)
   section(trending,'Trending in Imphal')
   section(more.filter(item=>!trending.includes(item)),'More local listings')
  }else{
   $('feedTitle').textContent=(subset||query||title)+' ('+items.length+')'
   $('cards').append(button('← All listings',()=>$('feedHome').click()))
   if(items.length)section(items)
   else append($('cards'),'p',subset==='Saved'?'Tap a heart on a listing to save it here.':'No listings in this view yet.')
  }
 }
 return {paint,includes,earth}
}
