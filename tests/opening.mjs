// Independent full first-round oracle. None of the game's data tables are imported here.
// The two orders of a swap have the same meaning. Like the UI, count the pair once.
import assert from 'node:assert/strict'
import {start,options,advance,forecast,wet} from '../final/rules.mjs'
const party=['fox','hare','owl'],enemy=['crab','spike']
const menu=[['cut','guard','wash','break'],['cut','guard','arc','seal'],['cut','guard']]
const cost={cut:-1,guard:-1,wash:1,break:3,arc:2,seal:3}
const initial={lanes:[0,1,2],hp:[37,31],armor:[6,0],ward:[0,0,0],used:0,water:[false,true,false],carry:[false,false,false],closed:[false,false],swap:true,n:2}
const seen=new Set()
let paths=0,checked=0,withSwap=0,withChain=0,underSeal=0
const same=assert.deepStrictEqual
function choices(b){
  const a=[]
  for(let h=0;h<3;h++)if(!(b.used&(1<<h))){
    // No one has been damaged yet, so the healer cannot heal or revive here.
    for(const skill of menu[h]){
      if(cost[skill]>b.n)continue
      if(skill==='guard'){a.push([party[h],skill,party[h]]);continue}
      for(let j=0;j<2;j++){
        if(!b.hp[j]||skill==='seal'&&!b.water[j])continue
        a.push([party[h],skill,enemy[j]])
      }
    }
  }
  if(b.swap)for(let j=0;j<2;j++)for(let k=j+1;k<3;k++)a.push(['swap',party[j],party[k]])
  if(b.used===7)a.push(['night'])
  return a
}
function move(b,[x,code,y]){
  const next=structuredClone(b)
  if(x==='swap'){
    const i=party.indexOf(code),j=party.indexOf(y)
    next.lanes[i]=b.lanes[j];next.lanes[j]=b.lanes[i];next.swap=false
    return next
  }
  const k=party.indexOf(x),j=enemy.indexOf(y)
  next.used|=(1<<k)
  next.n=Math.min(5,b.n-cost[code])
  function hit(i,n){
    const defended=Math.min(b.armor[i],n)
    next.armor[i]-=defended
    next.hp[i]=Math.max(0,b.hp[i]-n+defended)
  }
  if(code==='guard')next.ward[k]=12
  if(code==='cut')hit(j,[8,6,5][k]+(j===b.lanes[k]?3:0))
  if(code==='break'){
    next.hp[j]=Math.max(0,b.hp[j]-(b.armor[j]?20:15))
    next.armor[j]=0
  }
  if(code==='wash'){hit(j,6);next.water[j]=true;next.carry[j]=true}
  if(code==='seal'){hit(j,12);next.closed[j]=next.hp[j]>0;next.water[j]=false;next.carry[j]=false}
  if(code==='arc'){
    hit(j,b.water[j]?18:8)
    if(b.water[j]&&b.hp[1-j]&&b.water[1-j]){
      hit(1-j,6);next.water[1-j]=false;next.carry[1-j]=false;withChain++
    }
    next.water[j]=false;next.carry[j]=false
  }
  return next
}
function night(s,b){
  const harm=b.lanes.map((l,k)=>{
    const x=l===2?0:l===1?1:-1
    if(x<0||b.closed[x]||!b.hp[x])return 0
    return Math.max(0,(l===2?13:b.water[1]?15:9)-b.ward[k])
  })
  same(forecast(s).crew.map(u=>u.damage),harm)
  const t=advance(s,['night']).state
  same(t.party.map(u=>u.hp),[39-harm[0],29-harm[1],32-harm[2]])
  same(t.party.map(u=>u.armor),[0,0,0])
  same(t.enemies.map(u=>u.stopped),[false,false])
  same([0,1,2].map(i=>wet(t,i)),[b.carry[0],b.carry[1],true])
  same([t.round,t.sparks,t.swap],[2,b.n,true])
  if(!b.swap)withSwap++
  if(b.closed.some(Boolean))underSeal++
  seen.add(JSON.stringify([t.party,t.enemies,t.sparks,t.pool,t.dry]))
  paths++
}
function walk(s,b){
  same(s.phase,'fight')
  same(s.party.map(u=>u.lane),b.lanes)
  same(s.party.map(u=>u.armor),b.ward)
  same(s.party.map(u=>u.acted),[1,2,4].map(v=>!!(b.used&v)))
  same(s.enemies.map(u=>u.hp),b.hp)
  same(s.enemies.map(u=>u.armor),b.armor)
  same(s.enemies.map(u=>u.stopped),b.closed)
  same([0,1,2].map(k=>wet(s,k)),b.water)
  same([s.sparks,s.swap],[b.n,b.swap])
  const allowed=choices(b)
  same(options(s).sort(),allowed.slice().sort())
  checked++
  for(const a of allowed){
    if(a[0]==='night')night(s,b)
    else walk(advance(s,a).state,move(b,a))
  }
}
walk(start(),initial)
same([checked,paths,seen.size,withSwap,underSeal,withChain],[8237,6942,661,6408,468,120])
console.log('OPENING PASS',checked,'prefixes',paths,'complete turns',seen.size,'distinct next boards')
console.log('OPENING DETAIL',withSwap,'turns with swap',underSeal,'with seal',withChain,'chain edges')
