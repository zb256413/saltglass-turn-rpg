// A passing baseline is mandatory. A syntax error, missing import or timeout cannot count as detection.
// Each trial uses an isolated copy. Only the designated rule text in that copy changes.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,cpSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
const mutations=[
 ['opening-spark','limits.opening+Number','1+Number'],
 ['premature-night',"a.length===1&&!ready(s).length","a.length===1"],
 ['duplicate-action','!live(actor)||actor.acted','!live(actor)'],
 ['extra-swap','s.swap=false','s.swap=true'],
 ['forget-shield-reset','s.party.forEach(u=>{u.armor=0})','s.party.forEach(u=>{u.armor=u.armor})'],
 ['pool-one-turn','s.pool[t.lane]=s.round+1','s.pool[t.lane]=s.round'],
 ['rewet-impossible','s.dry[t.lane]=0','s.dry[t.lane]=s.dry[t.lane]'],
 ['chain-leaves-water','if(soaked)dry(v.lane)','if(soaked&&t===v)dry(v.lane)'],
 ['no-same-row','?limits.face:0','?0:0'],
 ['ignore-armour','Math.min(n,u.armor)','0'],
 ['drop-break-bonus','(t.armor?m.bonus:0)','0'],
 ['no-wet-heal','((soaked?m.bonus:0)+','(0+'],
 ['revived-extra-turn','t.acted=true','t.acted=false'],
 ['no-seal','t.stopped=true','t.stopped=false'],
 ['water-bonus-off','?limits.wetBolt:0','?0:0'],
 ['strict-below','u.hp*2<=u.max','u.hp*2<u.max'],
 ['late-surge','u.flash=s.round','u.flash=s.round+1'],
 ['armour-dead','v.lane===l&&live(v)','v.lane===l&&(n.kind==="coat"||live(v))'],
 ['loss-on-seven','s.round===limits.rounds','s.round===limits.rounds-1'],
 ['missing-supply-floor','Math.max(camp.floor,u.hp)','u.hp'],
 ['no-spark-relic',"if(lit(s,'fuse'))","if(false)"],
 ['wrong-retry','return list.slice(0,at)','return list.slice(0,0)'],
 ['bad-length','list.length>122','list.length>121'],
 ['no-archive-version','raw[0]!==enc||raw[1]!==raw[2]?.length||input!==canonical(raw[2])','raw[1]!==raw[2]?.length']
]
const root=fileURLToPath(new URL('../',import.meta.url))
const b=mkdtempSync(join(tmpdir(),'saltglass-mutation-'))
const path=join(b,'final','rules.mjs'),source=readFileSync(join(root,'final','rules.mjs'),'utf8')
function run(){
  const r=spawnSync(process.execPath,['tests/accept.mjs'],{cwd:b,encoding:'utf8',timeout:25000})
  if(r.error)throw r.error
  return r
}
try{
  for(const side of ['starter','final'])cpSync(join(root,side),join(b,side),{recursive:true})
  mkdirSync(join(b,'tests'))
  for(const file of ['accept.mjs','routes.json'])cpSync(join(root,'tests',file),join(b,'tests',file))
  const ok=run()
  assert.equal(ok.status,0,ok.stderr)
  assert.ok(ok.stdout.includes('CHECKS PASS 30'))
  console.log('BASELINE PASS')
  let detected=0
  for(const [label,before,after]of mutations){
    assert.equal(source.split(before).length,2,label)
    writeFileSync(path,source.replace(before,after))
    const r=run()
    const line=/^FAILED (R[^ ]*)/m.exec(r.stderr)
    if(r.status===1&&line&&r.stderr.includes('ERR_ASSERTION')){
      detected++
      console.log('CAUGHT',label,line[1])
    }else console.log('REVIEW',label,r.status,line?.[1],r.stderr.split('\n').find(x=>x.startsWith('Error:')||x.startsWith('RangeError:'))||'')
  }
  assert.equal(detected,mutations.length)
  console.log('MUTATIONS PASS',detected,'detected out of',mutations.length)
}finally{
  rmSync(b,{recursive:true,force:true})
}
