// Reference checks use public game commands. Local changes to a fresh state are unit fixtures only.
// Complete journeys in routes.json may not use fixtures or skip any command.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {start,advance,options,ready,signal,tide,wet,replay,retry,pack,unpack,forecast,blocked,fig,live} from '../final/rules.mjs'
import {study} from '../final/case.mjs'
import {sites,heroes,limits,moves} from '../final/shared/book.mjs'
const testFile=path=>readFileSync(new URL(path,import.meta.url))
const text=path=>testFile(path).toString('utf8')
const routes=JSON.parse(text('routes.json'))
const digest=path=>createHash('sha256').update(testFile(path)).digest('hex')
const read=a=>JSON.parse(JSON.stringify(a))
let passed=0
function test(key,title,fn){
  try{fn();passed++}
  catch(e){console.error('FAILED',key,title);throw e}
  console.log('PASS',key,title)
}
const eq=assert.deepStrictEqual
const step=(s,...a)=>advance(s,a).state
const seq=(s,...a)=>a.reduce((v,item)=>advance(v,item).state,s)
function deny(s,a){
  const base=read(s)
  assert.ok(blocked(s,a))
  assert.throws(()=>advance(s,a),RangeError)
  eq(s,base)
}
function input(s,a){
  const copy=read(s)
  assert.equal(blocked(s,a),'')
  const r=advance(s,a)
  eq(s,copy)
  eq(advance(s,a),r)
  return r
}
function after(s){
  for(const u of ready(s))s=step(s,u.id,'guard',u.id)
  return step(s,'night')
}
function edge(){
  return replay(routes['hinge-a'].actions.slice(0,46)).state
}
function camp1(){
  const t=routes['hinge-a'].actions
  return replay(t.slice(0,t.findIndex(a=>a[0]==='choose'))).state
}
const readHP=s=>s.party.map(u=>u.hp)
const enemyHP=s=>s.enemies.map(u=>u.hp)
test('R1.1','independent starter, shared edition and exact runtime',()=>{
  for(const path of ['shared/bay.mjs','shared/book.mjs','shared/cast.mjs','shared/forms.mjs','shared/stage.mjs',
    'vendor/three-LICENSE.txt','vendor/three.module.min.js','vendor/three.core.min.js','serve.mjs','mark.svg']){
    eq(digest('../starter/'+path),digest('../final/'+path))
  }
  const names=readdirSync(new URL('../starter/',import.meta.url))
  assert(!names.includes('rules.mjs')&&!names.includes('case.mjs'))
  for(const side of ['starter','final']){
    assert(!/<[^>]*(src|href)="https?:/i.test(text('../'+side+'/index.html')))
    eq(digest('../'+side+'/vendor/three.module.min.js'),'e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6')
    eq(digest('../'+side+'/vendor/three.core.min.js'),'61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de')
    eq(digest('../'+side+'/vendor/three-LICENSE.txt'),'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601')
  }
})
test('R2.1','starting formation, initiative, input boundaries',()=>{
  const s=start()
  eq([s.site,s.phase,s.round,s.sparks,s.swap,s.revive],['dock','fight',1,2,true,true])
  eq(readHP(s),[39,29,32]);eq(enemyHP(s),[37,31]);eq(s.party.map(u=>u.lane),[0,1,2])
  eq(options(s).length,16);eq(ready(s).map(u=>u.id),['fox','hare','owl'])
  for(const a of [['night'],['choose','sail'],['fox','arc','spike'],['owl','cut','fox'],['fox','break','crab'],
    ['hare','cut','absent'],['fox','guard','owl'],['owl','heal','fox'],['hare','seal','crab'],['swap','fox','fox'],
    null,[],[1],['__proto__','toString','constructor'],['fox','cut','spike','x']])deny(s,a)
})
test('R2.2','swap follows the wearer, zero second turns',()=>{
  const s=step(start(),'fox','guard','fox')
  deny(s,['fox','cut','spike'])
  const t=step(s,'swap','fox','owl')
  eq(t.party.map(u=>[u.lane,u.acted,u.armor]),[[2,true,12],[1,false,0],[0,false,0]])
  eq(t.sparks,3);eq(t.swap,false)
  deny(t,['swap','owl','fox']);deny(t,['fox','cut','crab'])
  eq(forecast(t).crew.map(u=>u.damage),[1,15,0])
  const z=after(t)
  eq(z.party.map(u=>u.armor),[0,0,0]);eq(z.sparks,5);eq(z.round,2)
  assert(z.swap&&ready(z).length===3)
})
test('R2.3','last-moment swap and cap',()=>{
  const g=seq(start(),['owl','guard','owl'],['fox','guard','fox'],['hare','guard','hare'])
  eq(g.sparks,5)
  const z=step(g,'swap','hare','fox')
  eq(ready(z).length,0)
  eq(readHP(step(z,'night')),[36,29,31])
  const t=step(step(z,'night'),'owl','cut','spike')
  eq(t.sparks,5)
})
test('R3.1','natural tide cycle, forecast, duration and reapplication',()=>{
  let s=start()
  eq(Array.from({length:6},(_,k)=>tide(s,k)),[1,2,1,0,1,2])
  s=step(s,'fox','wash','crab')
  eq([0,1,2].map(k=>wet(s,k)),[true,true,false])
  eq([0,1,2].map(k=>wet(s,k,1)),[true,false,true])
  const t=after(s)
  assert(wet(t,0)&&!wet(t,0,1))
  const v=step(t,'fox','wash','crab')
  assert(wet(v,0,1)&&wet(after(v),0))
})
test('R3.2','one-turn suppression then same-turn rewet',()=>{
  const a=step(start(),'hare','arc','spike')
  assert(!wet(a,1));eq(wet(a,1,2),true)
  const b=seq(a,['owl','cut','crab'],['fox','wash','spike'])
  assert(wet(b,1)&&wet(b,1,1));eq(b.pool[1],2)
  const c=step(b,'swap','hare','owl')
  assert(wet(c,1)&&!wet(c,2));eq(signal(c,fig(c,'spike')).rows,[1])
})
test('R3.3','two-sided water, only contacted rows dry',()=>{
  const s=start()
  s.pool[2]=2
  const x=seq(s,['fox','wash','crab'],['owl','cut','spike'],['hare','arc','spike'])
  eq(enemyHP(x),[31,8]);eq([0,1,2].map(j=>wet(x,j)),[false,false,true])
  eq(x.sparks,0);eq(forecast(x).crew.map(u=>u.damage),[0,9,13])
  eq(readHP(step(x,'night')),[39,20,19])
})
test('R4.1','direct hit, off lane, dry lightning',()=>{
  eq(enemyHP(step(start(),'fox','cut','crab')),[32,31])
  eq(enemyHP(step(start(),'fox','cut','spike')),[37,23])
  const a=step(start(),'hare','arc','crab')
  eq(enemyHP(a),[35,31]);assert(wet(a,1))
  eq(a.sparks,0);deny(a,['fox','wash','crab'])
})
test('R4.2','armour break bonus, no overflow or negative HP',()=>{
  const s=step(start(),'owl','guard','owl')
  eq(enemyHP(step(s,'fox','break','crab')),[17,31])
  eq(enemyHP(step(s,'fox','break','spike')),[37,16])
  s.enemies[1].hp=1
  const hit=input(s,['fox','break','spike'])
  eq(hit.events.find(e=>e.type==='damage').amount,1)
  eq(enemyHP(hit.state),[37,0]);deny(hit.state,['hare','cut','spike'])
})
test('R4.3','heal dry, wet, capped, no revival with herbs',()=>{
  const s=start()
  s.party[0].hp=7;s.party[1].hp=4;s.party[2].hp=31
  eq(readHP(step(s,'owl','heal','fox')),[18,4,31])
  eq(readHP(step(s,'owl','heal','hare')),[7,20,31])
  eq(readHP(step(s,'owl','heal','owl')),[7,4,32])
  s.party[0].hp=0;deny(s,['owl','heal','fox']);deny(s,['swap','fox','hare']);deny(s,['fox','guard','fox'])
})
test('R4.4','single revival, not an extra move',()=>{
  let s=start();s.party[0].hp=0;s.sparks=5
  const t=step(s,'owl','revive','fox')
  eq(readHP(t),[15,29,32]);eq(t.sparks,2);eq(t.revive,false)
  deny(t,['fox','cut','crab'])
  const next=after(t)
  assert(ready(next).some(u=>u.id==='fox'))
  next.party[0].hp=0;deny(next,['owl','revive','fox'])
})
test('R4.5','seal is tied to a wet target and expires',()=>{
  const s=step(start(),'fox','guard','fox')
  deny(s,['hare','seal','crab'])
  const t=step(s,'hare','seal','spike')
  eq(signal(t,t.enemies[1]),null);eq(t.sparks,0)
  assert(!wet(t,1))
  const w=after(t)
  assert(signal(w,w.enemies[1]));eq(readHP(w),[39,29,31])
})
test('R5.1','telegraph, consumed shield and empty lane',()=>{
  const s=start()
  eq(signal(s,s.enemies[0]).points,[13]);eq(signal(s,s.enemies[1]).points,[15])
  s.party[1].hp=0
  const t=after(s)
  eq(readHP(t),[39,0,31]);eq(ready(t).length,2)
  const x=forecast(s)
  eq(x.events.map(e=>e.type),['move','damage','move','miss','round'])
})
test('R5.2','phase at exactly 45, only once and cannot bypass seal',()=>{
  const s=edge(),boss=fig(s,'ray')
  eq(boss.hp,46);eq(boss.shift,false)
  boss.hp=57
  const seal=input(s,['hare','seal','ray'])
  const v=fig(seal.state,'ray')
  eq([v.hp,v.shift,v.stopped,v.flash],[45,true,true,5])
  eq(signal(seal.state,v),null)
  const w=step(seal.state,'fox','cut','ray')
  assert(fig(w,'ray').shift&&signal(w,fig(w,'ray'))===null)
  const z=step(s,'hare','arc','ray')
  eq(signal(z,fig(z,'ray')).points,[10,10,10])
  const x=step(z,'fox','wash','ray')
  eq(signal(x,fig(x,'ray')).points,[10,16,10])
  boss.hp=58
  eq(fig(step(s,'hare','seal','ray'),'ray').shift,false)
})
test('R5.3','enemy execution order and armour on living recipients only',()=>{
  const s=step(camp1(),'choose','sail')
  eq(s.enemies.map(u=>u.id),['shell','crab','spike'])
  const plan=forecast(s)
  eq(plan.events.filter(e=>e.type==='move').map(e=>e.from),['shell','crab','spike'])
  s.enemies[1].hp=0;s.enemies[1].armor=0
  eq(after(s).enemies.map(u=>u.armor),[8,0,4])
})
test('R6.1','end of eighth round, victory priority and distinct defeat triggers',()=>{
  const a=start();a.round=8
  a.enemies[0].hp=1;a.enemies[0].armor=0;a.enemies[1].hp=0
  eq(step(a,'fox','cut','crab').phase,'camp')
  const penultimate=start()
  penultimate.round=7
  let eighth
  assert.doesNotThrow(()=>{eighth=after(penultimate)})
  eq([eighth.phase,eighth.round],['fight',8])
  let b
  assert.doesNotThrow(()=>{b=after(a)})
  eq([b.phase,b.round,b.cause],['lost',8,'第八轮已过，潮水淹没盐台'])
  const c=start();c.party[0].hp=0;c.party[1].hp=1;c.party[2].hp=0
  const d=after(c)
  eq([d.phase,d.round,d.cause],['lost',1,'队伍倒下了'])
  eq(options(d),[])
})
test('R6.2','branching and supply floor, no duplicate relics',()=>{
  const c=camp1()
  eq(c.phase,'camp');eq(options(c),[['choose','sail'],['choose','prism']])
  deny(c,['choose','fuse'])
  c.party[0].hp=0;c.party[1].hp=8;c.party[2].hp=31
  const a=step(c,'choose','sail'),b=step(c,'choose','prism')
  eq([a.site,tide(a),a.sparks],['mill',2,2]);eq(readHP(a),[23,23,39])
  eq([b.site,tide(b),b.sparks],['reef',0,2]);eq(readHP(b),[16,16,32])
  eq(a.party.map(u=>u.lane),[0,1,2]);eq(a.party.map(u=>u.max),[46,36,39])
  eq(a.swap&&a.revive,true);deny(a,['choose','sail'])
  b.pool[2]=1
  const arc=step(b,'hare','arc','spike')
  eq(arc.enemies[0].hp,17);eq(arc.enemies[2].hp,24)
})
test('R6.3','second fork and recovery',()=>{
  const q=routes['hinge-a'].actions,c=replay(q.slice(0,q.findIndex(x=>x[1]==='dew'))).state
  eq(options(c),[['choose','dew'],['choose','fuse']])
  c.party[0].hp=0;c.party[1].hp=15
  const a=step(c,'choose','dew'),b=step(c,'choose','fuse')
  eq(readHP(a).slice(0,2),[30,29]);eq(readHP(b).slice(0,2),[16,23])
  eq(a.sparks,2);eq(b.sparks,3)
  a.party[1].hp=3
  eq(readHP(step(a,'owl','heal','hare'))[1],23)
  const next=step(seq(b,['fox','wash','ray'],['hare','arc','ray'],['owl','guard','owl']),'night')
  eq(next.sparks,2)
})
test('R7.1','corrupt input and fabricated states',()=>{
  for(const raw of ['','{}','[4,0,[]]','[3,17,[]]','[3,1,[["night"]]]','[3,0,[],{"hp":999}]',
      '[3,1,[["fox","guard","hare"]]]','null','[3,1,[null]]','[3,1,[["swap","__proto__","fox"]]]',null,' '.repeat(10001)]){
    assert.throws(()=>unpack(raw))
  }
  const a=routes['hinge-a'].actions
  assert.throws(()=>unpack(pack(a).slice(0,-3)))
  // Structural cap is 3*8*(3 actors + swap + enemy) + 2 choices.
  // Length 122 must pass shape checking and reach the illegal first action.
  assert.throws(()=>replay(new Array(122).fill(['night'])),/仍有队员可以行动/)
  assert.throws(()=>replay(new Array(123).fill(['night'])),/行程长度不符/)
  assert.throws(()=>pack([['fox','cut','spike'],['fox','guard','fox']]))
})
test('R7.2','same act checkpoint and repeated camp choices',()=>{
  const a=routes['hinge-b'].actions
  const b=retry(a)
  eq(b,a.slice(0,29));eq(replay(b).state.site,'house')
  eq(replay(b).state.round,1);eq(replay(b).state.gear,['prism','dew'])
  eq(retry(a.slice(0,7)),[])
  eq(retry(a.slice(0,14)),a.slice(0,12))
  assert.throws(()=>retry(routes['hinge-a'].actions))
})
test('R8.1','the tide decision at 46 HP',()=>{
  const a=routes['hinge-a'].actions,b=routes['hinge-b'].actions
  eq(study.index,46);eq(study.actions,a);eq(b[46],study.alternate)
  eq(a.slice(0,46),b.slice(0,46));eq(a.slice(47,50),b.slice(47))
  const s=edge()
  eq(s.round,5);eq(readHP(s),[5,6,2]);eq(s.sparks,3)
  for(const [ops,en,crew,outcome] of [[a,21,[5,6,2],'fight'],[b,12,[0,0,0],'lost']]){
    const r=replay(ops.slice(0,50))
    eq(fig(r.state,'ray').hp,en);eq(r.state.phase,outcome);eq(readHP(r.state),crew)
  }
  eq(replay(a).state.phase,'won')
})
test('R8.2','last chance with one point of health left on the boss',()=>{
  const a=routes['storm-a'].actions,b=routes['storm-b'].actions
  eq(a.slice(0,57),b.slice(0,57))
  const pivot=replay(a.slice(0,57)).state
  eq([pivot.round,fig(pivot,'ray').hp,readHP(pivot)],[8,10,[0,4,0]])
  eq(replay(a).state.phase,'won')
  const x=replay(b).state
  eq(x.phase,'lost');eq(x.cause,'队伍倒下了');eq(fig(x,'ray').hp,1)
})
let prefixes=0,total=0
for(const [id,r]of Object.entries(routes)){
  test('R7/R8',id+' replay incl. all prefixes',()=>{
    let s=start()
    const path=[]
    for(const cmd of r.actions){
      assert(options(s).some(a=>JSON.stringify(a)===JSON.stringify(cmd)))
      const test=forecast(s)
      const q=input(s,cmd)
      if(cmd[0]==='night')eq(q.events,test.events)
      path.push(cmd)
      const record=unpack(pack(path))
      eq(record,path)
      s=q.state
      eq(replay(record).state,s)
      prefixes++
    }
    eq(s.phase,id.endsWith('-b')?'lost':'won')
    if(r.round){
      eq(s.gear,id.split('-'));eq(s.round,r.round)
      eq(readHP(s),r.health)
    }
    eq(options(s),[])
    deny(s,['night'])
    total+=path.length
    console.log('ROUTE',id,path.length,s.phase,'R'+s.round,readHP(s).join('/'))
  })
}
console.log('REPLAY PASS',prefixes,'prefixes',total,'commands')
console.log('CHECKS PASS',passed)
