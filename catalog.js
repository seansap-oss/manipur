import original from './directory.js'

const extra = [
 ['Food & drink','Eat & drink','Cafés|Street food|Manipuri cuisine|Restaurants|Bakeries|Desserts|Food delivery|Home kitchens|Catering|Tea stalls|Vegetarian food|Food trucks'],
 ['Leisure','Entertainment','Amusement parks|Nightlife|Cinemas|Game arcades|Live music|Karaoke|Family attractions|Arts & culture|Museums|Playgrounds'],
 ['Leisure','Fitness & wellness','Gyms|Yoga studios|Dance classes|Martial arts|Sports clubs|Swimming pools|Massage & spas|Personal trainers'],
 ['Tourism','Explore Manipur','Guided tours|Trekking|Adventure sports|Boating|Heritage sites|Nature parks|Travel agencies|Bike hire|Camping'],
 ['Local services','Health & care','Hospitals|Clinics|Dentists|Pharmacies|Eye care|Diagnostics|Home nursing|Physiotherapy|Veterinary clinics'],
 ['Local services','Education & skills','Schools|Colleges|Private tuition|Day care|Computer training|Language classes|Driving schools|Trade training'],
 ['Local services','Home services','Electricians|Plumbers|Cleaning|Pest control|Appliance repairs|Gardeners|Packers & movers|Laundry|Carpenters|Home security|Water supply'],
 ['Local services','Travel essentials','Public toilets|Petrol stations|EV charging|Parking|ATMs|Roadside assistance|Rest stops|Taxi stands'],
 ['Local services','Auto repair & spares','Spare parts|Car workshops|Motorcycle repair|Car wash|Battery suppliers|Tyre repair'],
 ['Shopping','Local crafts','Handloom shops|Bamboo products|Black pottery|Handicrafts|Local souvenirs|Art studios'],
 ['Construction','Construction materials','Cement & binders|Sand & aggregates|Bricks & concrete blocks|Ready-mix concrete|TMT bars & reinforcement|Structural steel sections|Timber & plywood|Roofing sheets & systems|Doors, windows & frames|Glass & glazing|Insulation & acoustic materials|Waterproofing & construction chemicals|Precast concrete products|Geotextiles & drainage materials|Reclaimed building materials'],
 ['Construction','Architects, design & engineering','Residential architects|Commercial architects|Interior designers|Landscape designers|Structural engineers|Civil engineering consultants|MEP design consultants|Building plans & drafting|3D visualisation & rendering|Land surveying|Quantity surveying & estimation|Project management consultants|Town planning consultants'],
 ['Construction','Construction & trade contractors','Builders & general contractors|Civil works contractors|Home renovation|Masonry & plastering|Roofing contractors|Steel fabrication & welding|Carpentry & joinery|Painting contractors|Flooring & tiling installers|Waterproofing contractors|Electrical contractors|Plumbing contractors|HVAC installers|Demolition & site clearing|Landscaping contractors|Bricklayers & masons|Handyman & small repairs|Construction labourers|Site supervisors']
]
export const groups=[...extra.map(([sector,name,items])=>({sector,name,items:items.split('|')})),...original]
export const kinds=['Businesses','Jobs','Rentals','For sale','Events','Community']
export function supports(group,kind){
 const exclusive={'Work & careers':'Jobs','Events & community':'Events','Community exchange':'Community'}[group.sector]
 if(exclusive)return kind===exclusive
 if(['Jobs','Events','Community'].includes(kind))return false
 return kind!=='Rentals'||['Homes & stays','Construction','Vehicles & transport','Property & services'].includes(group.sector)
}
export const samples=[
 ['Businesses','Valley Coffee','Thangal Bazaar · Ground floor','Local coffee and light bites',93.9363,24.8116,'Cafés','Free biscuit with coffee','Espresso ₹90|Iced coffee ₹130|Tea ₹50'],
 ['Jobs','Barista at Valley Coffee','Thangal Bazaar · Ground floor','Full-time job • ₹14,000/month',93.9363,24.8116,'Hotels, restaurants & hospitality'],
 ['Jobs','Designer at Loom Studio','Paona Bazaar · First floor','Part-time job • Textile design',93.9359,24.8059,'Media, design & creative'],
 ['Rentals','Furnished room','Kangla Road · Second floor','Room for rent • ₹6,500/month',93.945,24.813,'Rooms & shared accommodation'],
 ['Businesses','Hilltop Electronics','MG Avenue · Ground floor','Computer shop • Laptops and repairs',93.933,24.810,'Laptops','','Laptop service ₹600|USB hub ₹450'],
 ['For sale','Residential plot','Palace Compound','Land for sale • 1,200 sq ft',93.95,24.802,'Residential land'],
 ['Businesses','Lotus Garden Resort','East Imphal','Garden rooms and family dining',93.958,24.815,'Resorts','Breakfast included','Garden room ₹2,400/night|Family suite ₹4,100/night'],
 ['Businesses','Riverbend Retreat','North Imphal','Resort with riverside cottages',93.934,24.824,'Resorts','','Cottage ₹3,200/night'],
 ['Businesses','Lantern Kitchen','Khwairamband','Street food and tea',93.93,24.805,'Street food','Two teas for ₹50','Singju ₹60|Pakora ₹40'],
 ['Businesses','Peak Fitness','Chingmeirong','Gym and group classes',93.945,24.822,'Gyms','Free trial session'],
 ['Businesses','North Star Hardware','Sagolband','Building supplies and tools',93.921,24.807,'Power tools'],
 ['Businesses','Garden Carousel','Palace Compound','Rides and play area',93.942,24.798,'Amusement parks'],
 ['Businesses','Blue Hour','Imphal West','Evening music lounge',93.926,24.817,'Nightlife'],
 ['Businesses','Orchid Materials','Imphal East','Building materials supplier',93.953,24.808,'Cement & binders'],
 ['Events','Weekend makers market','Imphal West','Crafts and local food',93.929,24.798,'Food festivals & markets'],
 ['Community','Seedling giveaway','Imphal East','Free plants for neighbours',93.961,24.804,'Community giveaways']
].map(([category,title,address,info,x,y,tag,offer,products])=>({category,title,address,info,point:[x,y],tag,offer,products}))

export function matches(item,kind,group,tag,query){
 if(kind==='Offers'?!item.offer:kind!=='All'&&item.category!==kind)return false
 if(group&&(!supports(group,item.category)||!group.items.includes(item.tag)))return false
 if(tag&&item.tag!==tag)return false
 const text=[item.title,item.info,item.category,item.address,item.tag,item.offer,item.products].join(' ').toLowerCase()
 return (query.toLowerCase().match(/[\p{L}\d]+/gu)||[])
  .filter(t=>!['find','for','show','near','me','a','in','imphal','manipur','the','i','want','to','at'].includes(t))
  .every(t=>text.includes(t.replace(/s$/,'')))
}
