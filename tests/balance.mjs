/* Fixed policy sweep. Does not change any game files. Run in a separate Node.js process. */
import {start,advance,ready,options,wet,forecast,fig,live} from '../final/rules.mjs'
function totals(v){return v.reduce((n,u)=>n+u.hp+u.armor,0)}
function score(s,plan=[1,.65,2.4,9,12,0]) {
 const [d,aid,resource,kill,down,protect]=plan
 let total=-totals(s.enemies)*d+s.sparks*resource-s.enemies.filter(live).length*kill
 let f=forecast(s)
 if(!f)return total+2000
 for(const [i,u] of s.party.entries()){
   total+=aid*(u.hp-f.crew[i].damage)+resource*.5*(!u.acted&&u.hp>0)
   if(u.hp===0)total-=down
   else if(u.hp===f.crew[i].damage)total-=down*.65
 }
 total+=s.enemies.filter(u=>u.hp&&wet(s,u.lane)).length*.36
 const defending=s.enemies.find(u=>u.id===protect)
 if(defending)total-=defending.hp*.26
 return total
}
function play(order=['sail','dew'],plan){
 let s=start(), tape=[],lines=[]
 while(s.phase==='camp'||s.phase==='fight'){
   let a
   if(s.phase==='camp')a=['choose',order[s.gear.length]]
   else{
      const ls=options(s),opts=ls.filter(a=>a[0]!=='swap')
      let rank=a=>score(advance(s,a).state,plan)
      opts.sort((a,b)=>rank(b)-rank(a))
      a=opts[0]
      const moves=ls.filter(a=>a[0]==='swap')
      if(moves.length&&plan?.[6]!==false){
        moves.sort((a,b)=>rank(b)-rank(a))
        if(rank(moves[0])>score(s,plan)+.2)a=moves[0]
      }
   }
   const r=advance(s,a)
   s=r.state
   tape.push(a)
   if(a[0]==='night'||s.phase!=='fight')lines.push([s.site,s.round,s.phase,s.party.map(t=>t.hp).join('/'),s.enemies.map(t=>t.hp).join('/')].join(' '))
 }
 return {s,tape,lines}
}
import {sites,species} from '../final/shared/book.mjs'
function tweak(hp,sl,sp,ward,arm,storm){
 let t=sites.house.enemies
 t[0][2]=hp;t[1][2]=sl;t[2][2]=sp
 species.shell.pattern[0].value=ward;species.ray.armor=arm;species.ray.surge.value=storm
}

function census(){
 const before=[[100,29,32,6,10,11],[90,21,26,4,8,9],[84,22,26,5,8,10],[100,21,24,4,8,10],[90,18,23,4,8,10]]
 return before.map(profile=>{
    tweak(...profile)
    const by={};let wins=0
    for(const a of ['sail','prism'])for(const b of ['dew','fuse']){
      const counts=by[a+'-'+b]={}
      for(let w of [0,.4,.81,1.1])for(let r of [.4,1.7,3])for(let d of [3,12,27])for(let p of ['crab','shell','spike']){
        const res=play([a,b],[1,w,r,11,d,p])
        const key=res.s.phase+'-'+res.s.site
        if(res.s.phase==='won')wins++
        counts[key]=(counts[key]||0)+1
      }
    }
    return {profile,wins,trials:432,by}
 })
}

import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const table=census()
if(process.argv.includes('--print'))console.log(JSON.stringify(table,null,2))
else{
 const expected=JSON.parse(readFileSync(new URL('balance.json',import.meta.url)))
 assert.deepEqual(table,expected)
 for(const row of table)console.log('BALANCE',row.profile.join('/'),row.wins,'of',row.trials)
 console.log('SWEEP PASS',table.reduce((v,r)=>v+r.trials,0))
}
