/* The starter contains the art, story data and an interactive rig preview.
 * Implement a turn reducer, command UI, save path and ending screens for the challenge. */
import {heroes,species,sites,lanes} from './shared/book.mjs'
import {stage} from './shared/stage.mjs'
const $=key=>document.getElementById(key)
const text=$('caption'),names=$('person'),loc=$('site')
let model,wet=1,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const table=stage(document.querySelector('canvas'),()=>{},{still:quiet})
for(const [id,site]of Object.entries(sites))loc.add(new Option(site.name,id))
function load(){
  const room=sites[loc.value]
  model={
    site:room.id,
    people:[
      ...heroes.map((h,lane)=>({id:h.id,lane,hp:h.hp,name:h.name,team:'crew'})),
      ...room.enemies.map(([id,lane,hp])=>({id,lane,hp,name:species[id].name,team:'foe'}))
    ]
  }
  names.replaceChildren(...model.people.map(p=>new Option(p.name,p.id)))
  show()
}
function show(action){
  model.flood=[0,1,2].map(r=>r===wet)
  const row=model.people.find(p=>p.id===names.value)
  const aim=model.people.find(p=>p.team!==row.team&&p.lane===row.lane)||model.people.find(p=>p.team!==row.team)
  const act=action?{from:row.id,targets:[aim.id],kind:row.id==='hare'?'arc':'cut'}:null
  table.set(model,row.id,action?[aim.id]:[],act)
  $('still').setAttribute('aria-pressed',String(quiet))
  text.textContent=lanes[row.lane]+' · '+row.name+'　'+lanes[wet]+'潮湿　／　模型预览，数值保持不变'
}
loc.onchange=load
names.onchange=()=>show()
$('row').onclick=()=>{wet=(wet+1)%3;show()}
$('act').onclick=()=>{quiet=false;table.motion(true);show(true)}
$('still').onclick=()=>{quiet=!quiet;table.motion(!quiet);show()}
load()
