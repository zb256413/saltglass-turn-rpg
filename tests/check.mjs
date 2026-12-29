// Verify every listed file, independently of the current working directory.
// Additional files (e.g. a reviewer's notes or .git) do not change the delivered bytes.
import {createHash} from 'node:crypto'
import {readFileSync,realpathSync,lstatSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)))
const seen=new Set()
const read=name=>{
  const p=join(root,name)
  assert.ok(lstatSync(p).isFile(),name)
  assert.equal(realpathSync(p),p,name)
  return readFileSync(p)
}
const manifest=read('SHA256SUMS.txt').toString('utf8').trimEnd().split(/\r?\n/)
for(const row of manifest){
  const m=/^([0-9a-f]{64})  ([a-zA-Z0-9][-._a-zA-Z0-9]*(?:\/[a-zA-Z0-9][-._a-zA-Z0-9]*)*)$/.exec(row)
  assert.ok(m,'invalid manifest line')
  const [,hash,name]=m
  assert.ok(!seen.has(name.toLowerCase()),name)
  seen.add(name.toLowerCase())
  assert.equal(createHash('sha256').update(read(name)).digest('hex'),hash,name)
}
for(const f of ['brief.md','starter/index.html','final/rules.mjs','index.html','rights.md','play.md','walkthrough.md','tests/accept.mjs','tests/check.mjs','tests/visual.py','evidence/tests.txt','evidence/mobile.png'])assert.ok(seen.has(f),f)
console.log('SHA256 PASS',seen.size,'entries')
