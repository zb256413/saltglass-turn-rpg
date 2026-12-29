/* The rules have no DOM, timers, RNG, browser storage or Three.js imports.
 * A command is an array. It produces a fresh state and an ordered list of events.
 * Rendering and previews both read these results. */
import {heroes,moves,species,sites,relics,chapters,camp,limits,lanes} from './shared/book.mjs'
export const enc = 3
export const fig=(s,id)=>[...s.party,...s.enemies].find(u=>u.id===id)
export const person=id=>heroes.find(h=>h.id===id)
export const crown=s=>sites[s.site]
export const live=u=>!!u&&u.hp>0
export const ready=s=>s.phase==='fight'?s.party.filter(u=>live(u)&&!u.acted):[]
export const tide=(s,future=0)=>{
  const pat=crown(s).tide
  return pat[(s.round-1+future)%pat.length]
}
export function wet(s,lane,future=0){
  const r=s.round+future
  return s.dry[lane]!==r && (s.pool[lane]>=r || lane===tide(s,future))
}
export const lit=(s,gear)=>s.gear.includes(gear)
const knows=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key)
const value=(s)=>Math.min(limits.sparks,limits.opening+Number(lit(s,'fuse')))
function chapter(site,party,gear){
  const enemies=sites[site].enemies.map(([id,l,hp])=>({
    id,name:species[id].name,team:'foe',lane:l,hp,max:hp,armor:species[id].armor,
    stopped:false,shift:false,flash:0
  }))
  const s={site,party,enemies,gear,round:1,turns:0,phase:'fight',swap:true,revive:true,
    pool:[0,0,0],dry:[0,0,0],cause:''}
  s.sparks=value(s)
  return s
}
export function start(){
  return chapter('dock',heroes.map(({id,name,hp},lane)=>({
    id,name,team:'crew',lane,hp,max:hp,armor:0,acted:false
  })),[])
}
function rest(s,key){
  const party=s.party.map((u,lane)=>{
    const max=u.max+(key==='sail'?camp.sail:0)
    const hp=Math.min(max,Math.max(camp.floor,u.hp)+camp.provision+(key==='sail'?camp.sail:key==='dew'?camp.dew:0))
    return {...u,lane,hp,max,armor:0,acted:false}
  })
  return chapter(relics[key].route,party,[...s.gear,key])
}
export function signal(s,u){
  if(!live(u)||u.stopped||u.team!=='foe')return null
  const enemy=species[u.id],list=u.shift?enemy.shifted:enemy.pattern
  const intent=u.flash===s.round?enemy.surge:list[(s.round-1)%list.length],w=intent.where
  const rows=w==='all'?[0,1,2]:w==='tide'?[tide(s)]:w==='own'?[u.lane]:Array.isArray(w)?w.slice():[w]
  const points=rows.map(x=>intent.value+(intent.kind==='volt'&&wet(s,x)?limits.wetBolt:0))
  return {...intent,rows,points,group:w==='all',onto:intent.kind==='coat'?'foe':'crew'}
}
export function signalText(s,u){
  const n=signal(s,u)
  if(!n)return live(u)?'本轮封流':'已击退'
  const plus=n.kind==='coat'?'+':''
  if(n.group&&n.points.every(x=>x===n.points[0]))return n.label+' · 全排 '+plus+n.points[0]
  if(n.group)return n.label+' '+n.points.join(' / ')
  if(n.points.every(x=>x===n.points[0]))return n.label+' '+n.rows.map(k=>lanes[k][0]).join('、')+'排 '+plus+n.points[0]
  return n.label+' '+n.rows.map((i,j)=>lanes[i][0]+' '+n.points[j]).join(' / ')
}
export function blocked(s,a){
  if(!Array.isArray(a)||a.length>3||!a.length||a.some(v=>typeof v!=='string'))return '指令格式有误'
  const [x,y,z]=a
  if(x==='choose')return a.length===2&&s.phase==='camp'&&chapters[s.gear.length]?.includes(y)?'':'此处没有这件遗物'
  if(s.phase!=='fight')return '本战已结束'
  if(x==='night')return a.length===1&&!ready(s).length?'':'仍有队员可以行动'
  if(a.length!==3)return '请选择目标'
  if(x==='swap'){
    if(!s.swap)return '本回合已换位'
    if(!person(y)||!person(z)||y===z||!live(fig(s,y))||!live(fig(s,z)))return '选择两名不同的在场队员'
    return ''
  }
  const h=person(x)
  if(!h||!h.kit.includes(y)||!knows(moves,y))return '没有这招'
  const actor=fig(s,x),target=fig(s,z),m=moves[y]
  if(!live(actor)||actor.acted)return '这位队员本轮无法行动'
  if(!target)return '找不到目标'
  if(y==='revive'&&!s.revive)return '每场只能回灯一次'
  if(m.target==='foe'&&(target.team!=='foe'||!live(target)))return '选择一名在场敌人'
  if(m.target==='self'&&actor!==target)return '守势只用于本人'
  if(m.target==='down'&&(target.team!=='crew'||live(target)))return '选择倒下的队友'
  if(m.target==='hurt'&&(target.team!=='crew'||!live(target)||target.hp>=target.max))return '选择受伤的在场队员'
  if(y==='seal'&&(!wet(s,target.lane)||target.stopped))return '只能封住湿排上仍有预告的敌人'
  if(s.sparks<m.cost)return '还差 '+(m.cost-s.sparks)+' 枚火花'
  return ''
}
export function options(s){
  if(s.phase==='camp')return chapters[s.gear.length].map(x=>['choose',x])
  if(s.phase!=='fight')return []
  const choices=[],can=a=>{if(!blocked(s,a))choices.push(a)}
  for(const u of ready(s))for(const code of person(u.id).kit){
    const m=moves[code]
    for(const t of m.target==='foe'?s.enemies:m.target==='self'?[u]:s.party)can([u.id,code,t.id])
  }
  if(s.swap)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)can(['swap',s.party[i].id,s.party[j].id])
  can(['night'])
  return choices
}
export function check(s){
  const rule=(ok,x)=>{if(!ok)throw new Error('Invalid state / '+x)}
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
  rule(knows(sites,s.site)&&int(s.sparks,0,5)&&int(s.round,1,8),'limits')
  rule(['fight','camp','won','lost'].includes(s.phase),'phase')
  rule(s.party.length===3&&s.enemies.length===sites[s.site].enemies.length,'occupants')
  for(const side of [s.party,s.enemies]){
    rule(new Set(side.map(u=>u.lane)).size===side.length,'row clash')
    for(const u of side)rule(int(u.lane,0,2)&&int(u.hp,0,u.max)&&int(u.armor,0,64),'vitals')
  }
  rule(s.gear.length===Number(crown(s).act)-1,'relic count')
  if(s.phase==='fight')rule(s.party.some(live)&&s.enemies.some(live),'terminal')
  if(['won','camp'].includes(s.phase))rule(!s.enemies.some(live)&&s.party.some(live),'empty board')
  if(s.phase==='lost')rule(!s.party.some(live)||s.round===8,'loss')
  return s
}
function copy(s){
  return {...s,party:s.party.map(u=>({...u})),enemies:s.enemies.map(u=>({...u})),
    pool:s.pool.slice(),dry:s.dry.slice(),gear:s.gear.slice()}
}
export function advance(before,a){
  const error=blocked(before,a)
  if(error)throw new RangeError(error)
  const s=copy(before),events=[], [x,y,z]=a
  const emit=(type,text,props={})=>events.push({type,text,...props})
  const done=(state=s)=>({state:check(state),events})
  const name=u=>lanes[u.lane]+'的'+u.name
  function armour(u,n){
    u.armor+=n
    emit('armor',name(u)+' 获得 '+n+' 点'+(u.team==='foe'?'甲':'护盾'),{to:u.id,amount:n})
  }
  function wound(u,n,skip=false,remove=false){
    const loss=remove?u.armor:Math.min(n,u.armor)
    const amount=Math.min(u.hp,n-(remove?0:loss))
    u.armor-=loss
    u.hp-=amount
    emit('damage',name(u)+(loss?' 破防 '+loss:'')+' 生命 −'+amount+(u.hp?'':u.team==='crew'?' · 倒下':' · 击退'),{to:u.id,amount,loss,down:!u.hp})
    if(live(u)&&u.id==='ray'&&!u.shift&&u.hp*2<=u.max){
      u.shift=true;u.flash=s.round
      emit('surge','风鳐变色，预告改为全排逆潮'+(u.stopped||skip?'，本轮已封流':''),{to:u.id})
    }
  }
  function dry(l){
    s.pool[l]=0;s.dry[l]=s.round
    emit('dry',lanes[l]+' 水面已干',{lane:l})
  }
  if(x==='choose'){
    const next=rest(s,y)
    emit('camp','带上'+relics[y].name+'，抵达'+crown(next).name)
    emit('round','第 1 回合 · '+lanes[tide(next)]+' 涨潮')
    return done(next)
  }
  if(x==='swap'){
    const one=fig(s,y),two=fig(s,z)
    ;[one.lane,two.lane]=[two.lane,one.lane]
    s.swap=false
    emit('swap',one.name+'与'+two.name+'换位',{from:y,to:z})
    return done()
  }
  if(x==='night'){
    for(const u of s.enemies){
      if(!live(u))continue
      const n=signal(s,u)
      if(!n){emit('skip',u.name+' 被封流，略过');continue}
      const on=n.onto==='foe'?s.enemies:s.party
      const aims=n.rows.map(l=>on.find(v=>v.lane===l&&live(v)))
      emit('move',u.name+' · '+n.label,{from:u.id,targets:aims.filter(Boolean).map(v=>v.id),kind:n.kind})
      for(const [i,v]of aims.entries()){
        if(!v){emit('miss',lanes[n.rows[i]]+' 落空');continue}
        if(n.kind==='coat')armour(v,n.points[i])
        else wound(v,n.points[i])
      }
      if(!s.party.some(live))break
    }
    s.party.forEach(u=>{u.armor=0})
    if(!s.party.some(live)||s.round===limits.rounds){
      s.phase='lost'
      s.cause=!s.party.some(live)?'队伍倒下了':'第八轮已过，潮水淹没盐台'
      emit('end',s.cause)
    }else{
      s.round++
      s.swap=true
      s.party.forEach(u=>{u.acted=false})
      s.enemies.forEach(u=>{u.stopped=false})
      if(lit(s,'fuse'))s.sparks=Math.min(limits.sparks,s.sparks+1)
      emit('round','第 '+s.round+' 回合 · '+lanes[tide(s)]+' 涨潮')
    }
    return done()
  }
  const actor=fig(s,x),t=fig(s,z),m=moves[y],soaked=wet(s,t.lane)
  actor.acted=true
  s.turns++
  s.sparks=Math.min(limits.sparks,s.sparks-m.cost)
  const gain=s.sparks-before.sparks
  emit('move',actor.name+' · '+m.name+(gain?'　火花 '+(gain>0?'+':'')+gain:''),{from:actor.id,targets:[t.id],kind:y})
  switch(y){
    case 'cut':
      wound(t,person(x).power+(actor.lane===t.lane?limits.face:0));break
    case 'guard':
      armour(t,m.ward);break
    case 'break':
      wound(t,m.base+(t.armor?m.bonus:0),false,true);break
    case 'wash':
      wound(t,m.base)
      s.dry[t.lane]=0;s.pool[t.lane]=s.round+1
      emit('pool',lanes[t.lane]+' 浸湿至下轮末',{lane:t.lane})
      break
    case 'arc':{
      const targets=soaked?[t,...s.enemies.filter(u=>t!==u&&live(u)&&wet(s,u.lane))]:[t]
      events[0].targets=targets.map(v=>v.id)
      for(const v of targets){
        const relic=lit(s,'prism')?(v===t?camp.prism:camp.relay):0
        wound(v,(t===v?m.base+(soaked?m.bonus:0):m.splash)+relic)
        if(soaked)dry(v.lane)
      }
      break
    }
    case 'seal':
      wound(t,m.base,true)
      dry(t.lane)
      if(t.hp){
        t.stopped=true
        emit('seal',t.name+' 本轮不能行动',{to:t.id})
      }
      break
    case 'heal':
    case 'revive':{
      const amount=Math.min(t.max-t.hp,m.base+(y==='heal'?((soaked?m.bonus:0)+(lit(s,'dew')?camp.dewHeal:0)):0))
      if(y==='revive'){
        s.revive=false
        t.acted=true
      }
      t.hp+=amount
      emit('heal',t.name+(y==='revive'?' 回到队伍 · 本轮已行动':'')+' 生命 +'+amount,{to:t.id,amount})
      break
    }
    default: throw new Error('Unhandled skill')
  }
  if(!s.enemies.some(live)){
    s.phase=s.gear.length===2?'won':'camp'
    emit('end',s.phase==='won'?'玻璃灯已送达，花房里下起了雨':'道路已打开')
  }
  return done()
}

// The journal stores only legal choices. Summaries and numeric stats are always derived.
const canonical=a=>JSON.stringify([enc,a.length,a])
export function replay(list){
  if(!Array.isArray(list)||list.length>122)throw new RangeError('行程长度不符')
  let state=start()
  const history=[]
  for(const a of list){
    const step=advance(state,a)
    history.push({site:state.site,round:state.round,a:a.slice(),events:step.events})
    state=step.state
  }
  return {state,history}
}
export function pack(list){
  replay(list)
  return canonical(list)
}
export function unpack(input){
  if(typeof input!=='string'||input.length>9900)throw new TypeError('存档超长')
  const raw=JSON.parse(input)
  if(!Array.isArray(raw)||raw.length!==3||raw[0]!==enc||raw[1]!==raw[2]?.length||input!==canonical(raw[2]))throw new Error('版本或存档记录异常')
  replay(raw[2])
  return raw[2]
}
export function retry(list){
  const {state}=replay(list)
  if(!['lost','fight'].includes(state.phase))throw new Error('不在战斗中')
  let at=list.length
  while(at&&list[at-1][0]!=='choose')at--
  return list.slice(0,at).map(a=>a.slice())
}
export function forecast(s){
  // An enemy-only preview from the current arrangement. No action is committed.
  if(s.phase!=='fight')return null
  const p=copy(s)
  p.party.forEach(u=>{u.acted=true})
  const out=advance(p,['night'])
  return {events:out.events,crew:s.party.map((u,i)=>({id:u.id,damage:u.hp-out.state.party[i].hp})),cause:out.state.cause}
}
