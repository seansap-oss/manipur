import config from './connection.js'
export const connected=Boolean(config.url&&config.publicKey)
export async function loadAds(){
 const rows=[]
 for(let offset=0;;offset+=500){
  const r=await fetch(config.url+'/rest/v1/listings?status=eq.published&select=id,title,description,location,location_mode,map_lat,map_lng,price,category_id,images&order=published_at.desc.nullslast,id&limit=500&offset='+offset,{headers:{apikey:config.publicKey}})
  if(!r.ok)throw Error('Could not load published ads')
  const page=await r.json();rows.push(...page)
  if(page.length<500)break
 }
 return rows.map(s=>({
  id:s.id,title:s.title,info:s.description,address:s.location,tag:s.category_id,
  category:({jobs:'Jobs',happenings:'Events',property:/rent|lease/i.test(s.title+' '+s.description)?'Rentals':'For sale',motors:'For sale'})[s.category_id]||'Businesses',
  price:'₹'+s.price,area:s.location_mode!=='exact',point:s.map_lat==null?null:[s.map_lng,s.map_lat],
  image:s.images?.[0]
 }))
}
