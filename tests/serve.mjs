// Run each delivered server for real and compare body bytes with the package.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readdirSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const kind={html:'text/html',js:'text/javascript',mjs:'text/javascript',txt:'text/plain',css:'text/css',svg:'image/svg+xml'}
for(const side of ['starter','final']){
  const folder=fileURLToPath(new URL('../'+side+'/',import.meta.url))
  const child=spawn(process.execPath,['serve.mjs','0'],{cwd:folder,stdio:['ignore','pipe','inherit']})
  const stopped=once(child,'exit')
  try{
    const origin=await new Promise((yes,no)=>{
      const timer=setTimeout(()=>no(new Error('server timeout')),10000)
      let log=''
      child.stdout.on('data',chunk=>{
        log+=chunk.toString()
        const found=/SALTGLASS  (http:\/\/127\.0\.0\.1:\d+\/)/.exec(log)
        if(found){clearTimeout(timer);yes(found[1])}
      })
      child.once('exit',()=>{clearTimeout(timer);no(Error('server exited'))})
    })
    let n=0
    for(const dir of ['','vendor/','shared/']){
      for(const item of readdirSync(join(folder,dir),{withFileTypes:true})){
        if(!item.isFile()||item.name==='serve.mjs'||item.name.endsWith('.md'))continue
        const path=dir+item.name
        const response=await fetch(origin+(path==='index.html'?'':path),{signal:AbortSignal.timeout(5000)})
        assert.equal(response.status,200,path)
        assert.equal(response.headers.get('content-type')?.split(';')[0],kind[path.split('.').at(-1)])
        assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(join(folder,path)))
        n++
      }
    }
    const head=await fetch(origin,{method:'HEAD'})
    assert.equal(head.status,200)
    assert.equal((await head.arrayBuffer()).byteLength,0)
    console.log('LOCAL SERVER PASS',side,n,'files + HEAD')
    if(process.argv.includes('--visual')){
      const gui=spawn(process.env.SALTGLASS_PY||'python',['-B','-u',fileURLToPath(new URL('visual.py',import.meta.url)),side,origin],{stdio:'inherit'})
      const [code]=await once(gui,'exit')
      assert.equal(code,0,side+' browser test')
    }
  }finally{
    if(child.exitCode===null)child.kill()
    await stopped
  }
}
