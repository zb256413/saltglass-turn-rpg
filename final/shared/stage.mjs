/* A self-contained orthographic playfield shared by both editions.
 * The host owns the game state and controls. This module only stages the actors. */
import {T,group,clearModels,Forms,light,star,tau} from './forms.mjs'
import {actor} from './cast.mjs'
import {surround,island,backdrop} from './bay.mjs'
import {sites} from './book.mjs'
const ease=u=>u*u*(3-2*u)
const clamp=v=>Math.min(1,Math.max(0,v))
const time=()=>performance.now()/1000
function emblems(parent){
  // Each effect is a single draw, positioned between actual actor pivots.
  const a=new Forms(),b=new Forms(),c=new Forms()
  for(let i=0;i<7;i++){
    const k=i*tau/7
    star(a,[Math.sin(k)*.73,Math.cos(k)*.73,0],i%2?.134:.187,i%2?'#fefdbf':'#ffffff')
  }
  a.ring('#ffe4a1',[0,0,-.081],.45,.036)
  const v=[[0,0,0],[.18,.095,.035],[.29,-.14,0],[.29,.125,0],[.436,-.127,0],[.652,.021,.03],[.755,-.152,.02],[1,0,0]]
  for(let j=1;j<v.length;j++)b.stick(j%3?'#fffeca':'#abd9ff',v[j-1],v[j],.036,.054,7)
  c.oval('#b0efff',[0,0,0],[.113,.125,.12])
  c.ring('#ffe9a4',[0,0,0],.21,.025)
  const flashes=[a.make(parent,light),a.make(parent,light),a.make(parent,light)]
  const bolts=[b.make(parent,light),b.make(parent,light),b.make(parent,light)]
  const orb=c.make(parent,light)
  return {flashes,bolts,orb}
}
export function stage(canvas,onLayout,opts={}){
  const engine=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:!!opts.test})
  engine.outputColorSpace=T.SRGBColorSpace
  const world=new T.Scene()
  const camera=new T.OrthographicCamera(-8,8,5,-5,.1,135)
  const ambient=new T.HemisphereLight(0xfff6ff,0xf299a3,1.734)
  const key=new T.DirectionalLight(0xffe6bc,2.162)
  key.position.set(-4,7,4)
  const back=new T.DirectionalLight(0xffbb78,2.7);back.position.set(1,5,-8)
  const sky=new T.DirectionalLight(0xb9f2ff,1.146);sky.position.set(4,3,2)
  world.add(key,back,ambient,sky)
  const stageGroup=group(world),field=group(stageGroup),edges=group(stageGroup),fxGroup=group(world)
  const effect=emblems(fxGroup)
  let backdropParams,shores,sceneKey=null,surface={},crew={},model=null
  let W=800,Y=500,sw=16,sh=10,rx=.575,tick=0,active=null,targets=[],fx=null
  let frozen=!!opts.still,stopped=false,compact=false,ratio=0,animation=0,dirty=true,last=0,laid=false
  let savedRows={},dx=1
  const position=(side,lane)=>{
    const far=lane===0,mid=lane===1
    let x
    if(compact)x=Math.max(1.66,sw*(mid?.222:.253))
    else x=Math.min(5.67,Math.max(2.035,sw*(mid?.135:far?.195:.183)))
    return new T.Vector3((side==='crew'?-1:1)*x,.0,(lane-1)*(.254*sh)/Math.sin(rx))
  }
  function setCamera(){
    const y=compact?.984:.873
    const r=rx
    camera.position.set(0,y+Math.sin(r)*32,Math.cos(r)*32)
    camera.lookAt(0,y,0)
    camera.left=-sw/2;camera.right=sw/2;camera.bottom=-sh/2;camera.top=sh/2
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }
  const projected=(side,lane,alt=0)=>{
    const point=position(side,lane)
    point.y+=alt;point.project(camera)
    return {x:(point.x*.5+.5)*W,y:(.5-.5*point.y)*Y}
  }
  function info(){
    if(!model)return
    const locations={}
    for(const u of model.people){
      const p=projected(u.team,u.lane)
      locations[u.id]={...p,top:projected(u.team,u.lane,2.46).y}
    }
    onLayout?.({locations,compact,unit:Y/sh,width:W,height:Y,rows:[0,1,2].map(r=>projected('crew',r,.07).y)})
  }
  function isles(){
    clearModels(edges)
    if(sceneKey)shores=surround(edges,sceneKey,sw)
  }
  function build(){
    clearModels(field)
    surface={};crew={}
    sceneKey=model.site
    backdropParams=backdrop(field,sceneKey)
    for(const side of ['crew','foe'])for(let i=0;i<3;i++)surface[side+i]=island(field,i,side==='crew',sceneKey)
    for(const p of model.people)crew[p.id]=actor(field,p.id)
    isles()
  }
  function fit(force=false){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(w<1||h<1||!force&&laid&&w===W&&h===Y)return
    W=w;Y=h;ratio=w/h
    compact=ratio<1.24
    sh=compact?Math.max(10.01,Math.min(14.4,7.464/ratio)):9.88
    sw=sh*ratio
    rx=compact?.588:.557
    dx=Math.min(1.0,sw/7.558)
    const dev=Math.min(1.6,window.devicePixelRatio||1)
    engine.setPixelRatio(Math.min(dev,Math.sqrt(1970000/(w*h))))
    engine.setSize(w,h,false)
    setCamera()
    if(laid)isles()
    laid=true;dirty=true;info()
  }
  function effectTime(t,dt){
    for(const obj of [...effect.flashes,...effect.bolts,effect.orb])obj.visible=false
    if(!fx)return
    const start=crew[fx.id]?.root.position
    if(!start)return
    const a=start.clone().add(new T.Vector3(0,1.154,.113))
    for(const [i,id] of fx.to.entries()){
      const end=crew[id]?.root.position
      if(!end||i>2)continue
      const b=end.clone().add(new T.Vector3(0,1.098,.159))
      const v=b.clone().sub(a)
      const dist=v.length()
      if(fx.kind==='swap')continue
      if(dt>.32&&dt<1){
        const f=effect.flashes[i]
        f.visible=true
        f.position.copy(b);f.rotation.set(-rx,0,.43+dt)
        f.scale.setScalar(Math.max(.021,Math.sin((dt-.32)*4.62)))
      }
      if(['seal','arc','volt'].includes(fx.kind)&&dt>.19&&dt<.723){
        const bolt=effect.bolts[i]
        bolt.visible=true;bolt.position.copy(a)
        bolt.scale.set(dist,.731+.32*Math.sin(t*95),1)
        bolt.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize())
      }else if(i===0&&dt<.524&&dist>.11){
        const o=effect.orb
        o.visible=true;o.position.lerpVectors(a,b,ease(dt/.524))
        o.position.y+=Math.sin(dt/.524*Math.PI)*.6
      }
    }
  }
  function draw(at){
    const t=frozen?1.138:tick
    backdropParams.clock.value=t;backdropParams.aspect.value=ratio
    shores(t)
    const dt=fx?clamp((at-fx.began)/fx.duration):1
    const surge=fx?Math.sin(Math.PI*dt):0
    for(const side of ['crew','foe'])for(let j=0;j<3;j++){
      const base=surface[side+j]
      const unit=model.people.find(u=>u.team===side&&u.lane===j)
      base.root.position.copy(position(side,j))
      base.root.scale.setScalar(dx)
      base.update(model.flood[j],!!unit&&unit.id===active,!!unit&&targets.includes(unit.id),t,unit?.hp>0?1:.13)
    }
    for(const [i,u]of model.people.entries()){
      const piece=crew[u.id]
      const dead=u.hp===0
      piece.root.visible=!dead||u.team==='crew'
      const pos=position(u.team,u.lane)
      const actorId=fx?.id===u.id,aimed=fx?.to.includes(u.id)
      const swap=fx?.kind==='swap'
      if(swap&&(actorId||aimed)&&savedRows[u.id]!==undefined&&dt<1){
        const last=position('crew',savedRows[u.id])
        pos.lerp(last,1-ease(dt))
        pos.x+=surge*(actorId?.924:-.924)
        pos.y+=surge*(actorId?.453:.172)
      }
      const jab=actorId&&!swap?Math.max(0,Math.sin(Math.PI*clamp(dt/.761))):0
      const hurt=aimed&&!swap?Math.sin(Math.PI*clamp((dt-.383)/.617)):0
      pos.x+=(u.team==='crew'?1:-1)*(jab*.624-hurt*.116)
      pos.y+=.082
      piece.root.position.copy(pos)
      const stretch=(compact?.886:1.037)*(u.id==='ray'?.94:u.id==='spike'?.963:1)*dx
      piece.root.scale.setScalar(stretch)
      piece.pose(t+i*1.622,(active===u.id||targets.includes(u.id))?.025:0,jab,hurt,u.shift,!dead,u.acted||u.stopped)
    }
    effectTime(t,dt)
    if(fx&&dt===1)fx=null
    engine.render(world,camera)
    dirty=false
    canvas.dataset.drawn='1'
  }
  function frame(now){
    if(stopped)return
    if(model&&laid&&(dirty||!frozen&&(fx||now-last>=33.2))&&!document.hidden){
      tick+=Math.min(.093,(now-last)/1000)
      draw(now/1000);last=now
    }
    if(!frozen||dirty||fx)animation=requestAnimationFrame(frame)
    else animation=0
  }
  function ask(){
    dirty=true
    if(!animation&&!stopped)animation=requestAnimationFrame(frame)
  }
  const obs=new ResizeObserver(()=>{fit();ask()})
  obs.observe(canvas)
  const visibility=()=>{if(!document.hidden)ask()}
  document.addEventListener('visibilitychange',visibility)
  canvas.addEventListener('webglcontextrestored',visibility)
  fit(true)
  return {
    set(value,selected=null,aim=[],act=null){
      if(!Object.hasOwn(sites,value.site))throw new Error('Unknown scene')
      const previous=model
      model=value
      active=selected;targets=aim
      const fresh=value.site!==sceneKey
      if(fresh)build()
      if(act&&!fresh&&!frozen){
        savedRows=Object.fromEntries((previous?.people||[]).map(p=>[p.id,p.lane]))
        fx={began:time(),duration:act.kind==='swap'?.461:.452,kind:act.kind,id:act.from,to:act.targets||[]}
      }else if(fresh||!act&&frozen)fx=null
      info();ask()
    },
    motion(animate){frozen=!animate;if(frozen)fx=null;ask()},
    refresh(){fit(true);ask()},
    stats(){return {calls:engine.info.render.calls,triangles:engine.info.render.triangles,geometries:engine.info.memory.geometries}},
    stop(){
      stopped=true;obs.disconnect()
      document.removeEventListener('visibilitychange',visibility)
      canvas.removeEventListener('webglcontextrestored',visibility)
      if(animation)cancelAnimationFrame(animation)
      clearModels(world)
      engine.dispose()
    }
  }
}
