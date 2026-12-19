import React,{useState} from 'react'
import {requestPosition,publicPoint} from '../../location.js'
export function AdLocation({form,setForm}){
 const [notice,notify]=useState('')
 const exact=form.location_mode==='exact'
 const has=form.map_lat!=null
 function save(pair){
  setForm(old=>{
   const [map_lng,map_lat]=publicPoint(pair,old.location_mode)
   return {...old,map_lat,map_lng}
  })
 }
 async function gps(){
  notify('Finding location…')
  try{save(await requestPosition());notify('')}catch(e){notify(e.message)}
 }
 return <fieldset className="ad-position">
 <legend>Public location</legend>
 <select aria-label="Location precision" value={exact?'exact':'area'} onChange={e=>setForm({...form,location_mode:e.target.value,map_lat:null,map_lng:null})}>
  <option value="area">Approximate area · recommended</option><option value="exact">Exact pin · public</option>
 </select>
  <p>{exact?'The exact point will be visible to everyone.':'Only a rounded area centre is shared. Keep building numbers and private details out of the public address, photos and description.'}</p>
 <button type="button" className="button outline" onClick={gps}>Use my GPS</button>
 <button type="button" className="button outline" onClick={()=>notify('pick')}>Pick on map</button>
 {has&&<p>{exact?'Public pin':'Approximate centre'} · {form.map_lat}, {form.map_lng} <button type="button" onClick={()=>setForm({...form,map_lat:null,map_lng:null})}>Remove</button></p>}
 {notice==='pick'?<Picker onPick={pair=>{save(pair);notify('')}}/>:<span role="status">{notice}</span>}
 {!has&&<small>Without a point the ad appears only in list searches.</small>}
 </fieldset>
}
function Picker({onPick}){
 const frame=React.useRef()
 React.useEffect(()=>{
  function receive(e){
   if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data?.type==='pick')onPick(e.data.point)
  }
  window.addEventListener('message',receive)
  return ()=>window.removeEventListener('message',receive)
 },[onPick])
 return <iframe ref={frame} title="Tap to choose location" style={{width:'100%',height:360,border:0}} src="/?picker=1#map"/>
}
