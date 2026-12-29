// Build a portable HTML index without third-party build tools. Node.js 22/24.
// Source text stays visible in the document, including the upstream licence.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const read=p=>readFileSync(new URL('./final/'+p,import.meta.url),'utf8')
const modules=[
 'vendor/three.core.min.js','vendor/three.module.min.js','shared/book.mjs',
 'shared/forms.mjs','shared/bay.mjs','shared/cast.mjs','shared/stage.mjs',
 'case.mjs','ink.mjs','rules.mjs','play.mjs'
]
function loader(){
  const table=JSON.parse(document.getElementById('modules').textContent)
  const built=new Map()
  function toURL(key){
    if(built.has(key))return built.get(key)
    if(!Object.hasOwn(table,key))throw Error('No local module '+key)
    const source=table[key].replace(/(\bfrom\s*['"])(\.{1,2}\/[^'"]+)(['"])/g,(_,a,relative,z)=>{
      const dirs=key.split('/')
      dirs.pop()
      for(const step of relative.split('/')){
        if(step==='..')dirs.pop()
        else if(step!=='.')dirs.push(step)
      }
      return a+toURL(dirs.join('/'))+z
    })
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
    built.set(key,url)
    return url
  }
  import(toURL('play.mjs')).catch(e=>{
    console.error(e)
    document.getElementById('waiting').textContent='本机策略限制了离线模块。可按 README 指引启动 final 中的本地版本。'
  })
}
export function edition(){
  const source=JSON.stringify(Object.fromEntries(modules.map(k=>[k,read(k)]))).replaceAll('<','\\u003c')
  const ref='data:image/svg+xml;base64,'+Buffer.from(read('mark.svg')).toString('base64')
  const script='<script type="text/plain" id="three-notice">\n'+read('vendor/three-LICENSE.txt')+'</script>\n'+
    '<script type="application/json" id="modules">'+source+'</script>\n<script type="module">('+loader.toString()+')()</script>'
  const page=read('index.html').replaceAll('mark.svg',ref)
    .replace('<link rel="stylesheet" href="deck.css">',()=>'<style>\n'+read('deck.css')+'</style>')
    .replace(/<script>[\s\S]*?src="play.mjs"><\/script>/,()=>script)
    .replace('<meta name="viewport"',()=>'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\' blob:; base-uri \'none\'; form-action \'none\'">\n<meta name="viewport"')
  if(!page.includes('id="modules"')||!page.includes('three-notice'))throw Error('Missing data')
  return page
}
if(import.meta.main){
  const dest=process.argv[2]
  const body=edition()
  if(!dest||dest==='--verify'){
    if(readFileSync(new URL('./index.html',import.meta.url),'utf8')!==body)throw Error('Rebuild differs')
    console.log('STANDALONE match',modules.length,'modules',Buffer.byteLength(body),'bytes')
  }else{
    writeFileSync(resolve(dest),body,{flag:'wx'})
    console.log('STANDALONE built',modules.length,'modules',Buffer.byteLength(body),'bytes')
  }
}
