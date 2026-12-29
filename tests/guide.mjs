// Reproduce the shipped turn-by-turn guide from the actual commands.
import {readFileSync} from 'node:fs'
import {heroes,lanes,moves,species,relics,sites} from '../final/shared/book.mjs'
import {start,advance} from '../final/rules.mjs'
const routes=JSON.parse(readFileSync(new URL('./routes.json',import.meta.url)))
const name=id=>heroes.find(h=>h.id===id)?.name||species[id].name
function show([a,b,c]){
  if(a==='swap')return '换位 '+name(b)+' ↔ '+name(c)
  if(a==='night')return '敌方行动'
  if(a==='choose')return '选'+relics[b].name
  return name(a)+' · '+moves[b].name+(a===c&&b==='guard'?'':' → '+name(c))
}
const rows=['# 一步一步送灯','',
'每行先执行第二栏，再对照同行的剩余生命和火花。生命按赤杏、银栎、苔团的固定顺序排列，换位后也不变。敌人按行动顺序列出。营地行显示抵达下一站后的数值。','',
'每条出招或换位都要确认。选遗物后自动出发。若默认目标不同，请改选表中目标。按 L 看战报，记录的指令条数与第一栏一致。','',
'## A　从盐阶渡口到花房','']
function guide(key,after){
  rows.push('| # · 出招前地点及回合 | 操作 | 出招后我方 | 出招后敌方 | 火花 |','|---|---|---|---|---|')
  let s=start(),i=0
  for(const a of routes[key].actions){
    const prior=s
    s=advance(s,a).state
    if(++i<=after)continue
    const at=a[0]==='choose'?'营地':sites[prior.site].short+' '+prior.round
    rows.push('| '+i+' · '+at+' | '+show(a)+' | '+s.party.map(u=>u.hp).join(' / ')+' | '+s.enemies.map(u=>u.name+' '+u.hp+(u.armor?'＋甲'+u.armor:'')).join('，')+' | '+s.sparks+' |')
  }
  rows.push('')
}
guide('hinge-a',0)
rows.push('## B　第 47 步只改银栎的技能','','前 46 步照 A。下面先让银栎使出连闪。接下来三步和 A 完全相同。第 50 步队伍倒下。点本战重试，应回到 A 第 29 步落定后。用第 30 至 52 步改走胜局。','')
guide('hinge-b',46)
rows.push('## C　另一条路，从风车撑到第八轮','','带上白帆和电匣。最后只有赤杏站着。这里可验证第八轮内全歼仍然获胜。','')
guide('sail-fuse',0)
const body=rows.join('\n')
if(process.argv.includes('--print'))process.stdout.write(body)
else{
 const path=new URL('../walkthrough.md',import.meta.url)
 if(readFileSync(path,'utf8').replaceAll('\r\n','\n')!==body)throw Error('Guide is stale')
 console.log('GUIDE PASS',rows.filter(x=>/^\| \d/.test(x)).length,'rows')
}
