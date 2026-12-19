import {startGlobe} from './globe.js'
const $=id=>document.getElementById(id)
const paths={
 user:'M7 8a5 5 0 1 0 10 0 5 5 0 1 0-10 0M2 22a10 8 0 0 1 20 0',
 list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
 screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
 food:'M4 3v7q3 4 6 0V3M7 3v18M19 3q-5 3-5 10h5M19 3v18',
 pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 5-8 12zM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 add:'M12 3v18M3 12h18',
 menu:'M3 5h18M3 12h18M3 19h18',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 locate:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 11v2',
 Events:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4M8 15h3',
 Community:'M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6Z',
 Offers:'M2 9h20v4H2zM4 13v8h16v-8M12 9v12M12 9Q1 7 6 3Q10 1 12 9Q14 1 18 3Q23 7 12 9',
 All:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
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
let started=false
export function loadGlobe(){
 if(!started){started=true;startGlobe($('earth'),$('target'))}
}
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
export {icon}
