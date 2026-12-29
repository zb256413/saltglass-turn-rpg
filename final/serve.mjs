// Local static launcher for the package. Node.js 22 or 24, standard library.
import http from 'node:http'
import {readFile,realpath} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join,extname,resolve} from 'node:path'
const root=await realpath(fileURLToPath(new URL('.',import.meta.url)))
const host='127.0.0.1',port=Number(process.argv[2]||4260)
const mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.svg':'image/svg+xml','.txt':'text/plain'}
if(!Number.isInteger(port)||port<0||port>65535)throw Error('Expected port 1..65535 or 0 for automatic selection')
const server=http.createServer(async(req,res)=>{
  const reject=(n)=>{res.writeHead(n,{'content-type':'text/plain'});res.end(http.STATUS_CODES[n])}
  if(req.headers.host!==host+':'+server.address().port)return reject(403)
  if(!['GET','HEAD'].includes(req.method))return reject(405)
  const url=req.url.split('?')[0]
  const file=url==='/'?'index.html':url.slice(1)
  if(!/^((shared|vendor)\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(file)||file==='serve.mjs')return reject(404)
  const kind=mime[extname(file)]
  if(!kind)return reject(404)
  try{
    const path=join(root,file)
    if(resolve(await realpath(path))!==path)return reject(403)
    const buffer=await readFile(path)
    res.writeHead(200,{
      'content-type':kind+'; charset=utf-8','content-length':buffer.length,'cache-control':'no-store',
      'x-content-type-options':'nosniff','referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin',
      'content-security-policy':"default-src 'none'; font-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
    })
    res.end(req.method==='HEAD'?undefined:buffer)
  }catch{reject(404)}
})
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port in use. Try node serve.mjs 0':e.code);process.exitCode=1})
server.listen(port,host,()=>{
  console.log('SALTGLASS  http://'+host+':'+server.address().port+'/')
  console.log('Stop with Ctrl+C')
})
