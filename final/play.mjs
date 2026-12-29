import {heroes,moves,limits,lanes,relics,chapters,camp} from './shared/book.mjs'
import {advance,ready,lit,live,fig,wet,tide,crown,person,blocked,options,replay,pack,unpack,retry,signal,signalText,forecast} from './rules.mjs'
import {stage} from './shared/stage.mjs'
import {icon,portrait} from './ink.mjs'
import {study} from './case.mjs'
const $=id=>document.getElementById(id)
const holder=$('sheet')
const saveKey='saltglass.v3'
const prefers=window.matchMedia('(prefers-reduced-motion: reduce)')
let reduce=prefers.matches
let museum=false,log=[],state,history,layout,map,bonus='',note='',infoTimer=0,saving=true
let focus=null,move=null,mark=null,swap=null
function safe(txt){
  return String(txt).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
const badge=(action,text,label='',cls='',props='')=>`<button type="button" data-op="${action}"${label?' aria-label="'+safe(label)+'" title="'+safe(label)+'"':''} class="${cls}" ${props}>${text}</button>`
const at=(k,v)=>'<span class="kv">'+k+' <b>'+v+'</b></span>'
const roster=()=>[...state.party,...state.enemies]
const name=id=>fig(state,id)?.name||''
const voice=t=>{$('spoken').textContent=t}
const asMap=s=>({site:s.site,people:[...s.party,...s.enemies],flood:[0,1,2].map(i=>wet(s,i))})
function notify(message,sticky=false){
  clearTimeout(infoTimer)
  $('notice').textContent=message
  if(!sticky)infoTimer=setTimeout(()=>{$('notice').textContent=''},2960)
}
function read(){
  let list=[]
  try{
    const raw=localStorage.getItem(saveKey)
    if(raw!==null){
      try{list=unpack(raw)}
      catch{
        saving=false
        bonus='读不到以前的进度。已开启临时旅程，重开后才能覆盖旧档。'
      }
    }
    reduce=prefers.matches||localStorage.getItem('saltglass.motion')==='still'
  }catch{
    saving=false;bonus='浏览器未开放本地保存，本局仍可玩。'
  }
  return list
}
function save(){
  if(!saving||museum)return
  try{localStorage.setItem(saveKey,pack(log))}
  catch{saving=false;bonus='未能保存，请保留本页。'}
}
function changeList(list){
  const r=replay(list)
  log=list.map(a=>a.slice());state=r.state;history=r.history
  note='';reset()
}
function reset(id){
  focus=ready(state).find(p=>p.id===id)?.id||ready(state)[0]?.id||null
  move=mark=swap=null
}
function targetList(m=move){
  if(swap&&!m)return state.party.filter(p=>live(p)&&p.id!==swap)
  if(!m||!focus)return []
  return roster().filter(p=>!blocked(state,[focus,m,p.id]))
}
function selected(){
  if(state.phase!=='fight')return null
  if(swap)return mark?['swap',swap,mark]:null
  if(focus&&move&&mark)return [focus,move,mark]
  return !focus?['night']:null
}
function validReason(k){
  const m=moves[k]
  if(!focus)return '本轮已经行动'
  if(m.cost>state.sparks)return '缺 '+(m.cost-state.sparks)+' 枚火花'
  if(targetList(k).length)return ''
  if(k==='revive')return state.revive?'无人倒下':'本战已使用'
  if(k==='heal')return '队伍无需治疗'
  if(k==='seal')return '暂无可封湿排'
  return '无目标'
}
function chooseMove(k,named){
  if(!focus||!person(focus).kit.includes(k))return
  swap=null
  const reason=validReason(k)
  if(reason){notify(reason);return}
  const targets=targetList(k),actor=fig(state,focus)
  move=k
  const linked=(k==='arc'||k==='seal')?targets.filter(v=>wet(state,v.lane)):[]
  const pool=linked.length?linked:targets
  const first=targets.find(u=>u.id===named)||pool.find(u=>u.lane===actor.lane)||pool[0]
  mark=first.id
  draw()
}
function selectUnit(id){
  const who=fig(state,id)
  if(!who)return
  if(targetList().some(u=>u.id===id)&&id!==mark){
    mark=id;draw();return
  }
  if(mark===id){voice('点击确认出手或按回车执行');return}
  if(swap&&swap===id){reset(focus);draw();return}
  if(who.team==='foe'&&focus&&live(who)){chooseMove('cut',id);return}
  if(live(who)&&!who.acted&&who.team==='crew'){reset(id);draw();return}
  notify(!live(who)?'已倒下。只有药师能回灯。':'这名队员已行动')
}
function trade(from=null){
  if(!state.swap||state.party.filter(live).length<2)return notify('本轮不能换位')
  if(swap){reset(focus);draw();return}
  move=null
  swap=from||focus||state.party.find(live).id
  mark=null;draw()
}
function shift(delta){
  const targets=targetList()
  const list=targets.length?targets:ready(state)
  if(!list.length)return
  const ix=list.findIndex(p=>p.id===(targets.length?mark:focus))
  const who=list[(ix<0?0:ix+delta+list.length)%list.length].id
  if(targets.length){mark=who;draw()}else{reset(who);draw()}
}
function crewShift(delta){
  const list=swap?state.party.filter(live):ready(state)
  if(!list.length)return
  const ix=list.findIndex(u=>u.id===(swap||focus))
  const next=list[(ix+delta+list.length)%list.length].id
  if(swap){swap=next;mark=null}else reset(next)
  draw()
}
function longSignal(u){
  const n=signal(state,u)
  if(!n)return live(u)?'本轮跳过':'已击退'
  const area=n.onto==='foe'?state.enemies:state.party
  const rows=n.rows.map((r,i)=>{
    const occupant=area.find(v=>v.lane===r&&live(v))
    return lanes[r]+(occupant?' '+occupant.name+(n.kind==='coat'?' 加甲 ':' 受击 ')+n.points[i]:' 落空')
  })
  return n.label+' · '+rows.join('，')
}
function shorthand(u){
  const p=signal(state,u)
  if(!p)return '已封流'
  return icon(p.kind==='volt'?'spark':p.kind==='coat'?'shield':'cut',14)+signalText(state,u)
}
function position(){
  if(!layout)return
  const {locations,compact,unit,width,height,rows}=layout
  const plane=$('theatre')
  plane.classList.toggle('narrow',compact)
  plane.style.setProperty('--u',unit+'px')
  for(const [id,rc]of Object.entries(locations)){
    const a=$('pawn-'+id)
    if(!a)continue
    const x=compact?(rc.x<width*.5?Math.max(rc.x,79):Math.min(rc.x,width-79)):rc.x
    a.style.left=x+'px';a.style.top=rc.y+'px'
  }
  for(let j=0;j<3;j++){
    const q=$('post-'+j)
    if(q)q.style.top=(rows[j]-(compact?.926:.664)*unit)+'px'
  }
}
function led(){
  const out=[],inRange=targetList()
  for(const u of roster()){
    const id=u.id,crew=u.team==='crew'
    if(!crew&&!live(u))continue
    const current=swap?swap===u.id:focus===u.id,target=mark===id
    const tone=[
      'pawn',crew?'ours':'them',current?'focus':'',u.acted&&crew?'spent':'',
      wet(state,u.lane)?'wet':'',target?'picked':'',inRange.some(v=>v===u)?'eligible':'',live(u)?'':'out'
    ].join(' ')
    const sig=u.armor?`<span class="ward">${icon('shield',12)}${u.armor}</span>`:''
    const v=crew?(u.hp===0?'倒下':u.acted?'已行动':current?'出手中':'待命'):longSignal(u)
    const label=`${lanes[u.lane]}${wet(state,u.lane)?'潮湿':'干燥'}，${u.name} 生命${u.hp}/${u.max} 防御${u.armor}，${v}`
    const body=`<span class="pinpoint"><span class="pick-actor"></span><span class="flag"><span class="pdesc"><b>${u.name}</b>${sig}<span class="range">${u.hp}<i>/${u.max}</i></span></span>
      <span class="bar"><span style="width:${100*u.hp/u.max}%"></span></span>
      <span class="intent">${crew?icon(u.acted?'confirm':u.hp?'compass':'revive',13)+v:shorthand(u)}</span></span></span>`
    out.push(badge('unit-'+id,body,label,tone,`id="pawn-${id}" aria-pressed="${current||target}"`))
  }
  for(let row=0;row<3;row++){
    const w=wet(state,row)
    const next=state.round===8?'':wet(state,row,1)?'下轮湿':'下轮干'
    out.push(`<div class="post ${w?'flooded':''}" id="post-${row}"><span>${w?icon('wave',16):''}${lanes[row]}</span><small>${w?'潮湿':'干燥'}${next?' · '+next:''}</small></div>`)
  }
  $('map').innerHTML=out.join('')
  position()
}
function top(){
  const c=crown(state)
  $('where').innerHTML=`<span class="act">第${'一二三'[state.gear.length]}站</span> <b>${c.name}</b><div class="route" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<=state.gear.length?'active':''}"></i>`).join('')}</div>`
  $('round').innerHTML=`${icon('glass',19)}<b>第 ${state.round} <i>/ 8</i> 回合</b>`
  $('tools').innerHTML=[
    badge(museum?'exitStudy':'study',icon(museum?'back':'compass')+`<span>${museum?'返回行旅':'试一招'}</span>`,museum?'返回自己的旅程':'转折试炼 · 一招定胜负','special'),
    badge('book',icon('book')+'<span>指南</span>','查看玩法与故事'),
    badge('journal',icon('scroll')+'<span>战报</span>','查看旅程战报'),
    badge('settings',icon('cog'),'设置与重试')
  ].join('')
}
function shortHint(m){
 if(m==='cut')return '伤害 '+person(focus).power+' · 同排 +3'
 if(m==='arc')return lit(state,'prism')?'湿排 21 · 传导 8':'湿排 18 · 传导 6'
 if(m==='heal')return lit(state,'dew')?'治疗 15 · 湿排 20':'治疗 11 · 湿排 16'
 return moves[m].hint
}
function describe(a){
  if(!a)return ''
  const r=advance(state,a)
  if(a[0]==='swap'){
    const result=forecast(r.state)
    return name(a[1])+' ⇄ '+name(a[2])+'　若立即结算 · '+result.crew.map(x=>name(x.id)+' −'+x.damage).join('　')
  }
  if(a[0]==='night'){
    const forecastNow=forecast(state)
    return forecastNow.crew.map(x=>name(x.id)+' −'+x.damage).join('　')+(forecastNow.cause?'　将败北':'')
  }
  const sum=r.events.filter(e=>!['move','end','dry'].includes(e.type)).map(e=>e.text.replace(/^[一二三]排的/,'').replace(' 生命 −0','')).join('　')
  const dries=r.events.filter(e=>e.type==='dry').map(e=>lanes[e.lane][0]).sort((a,b)=>'一二三'.indexOf(a)-'一二三'.indexOf(b))
  return sum+(dries.length?'　抽干'+dries.join('、')+'排':'')
}
function prompt(){
  const a=selected(),n=state.round===8?'已到最后一轮':'下回合 · '+lanes[tide(state,1)]+'涨潮'
  let title='轮到你了',help='选一招，再点目标或按回车确认。'
  if(!log.length)help='把幼苗送到花房。先用引潮斩浸湿盐螯，苔团直击攒火花，再用银栎的连闪。'
  if(note)help=note
  if(museum&&!move&&!swap)help=log.length===study.index?'风鳐剩 46 点。让银栎打出封流或连闪，看看哪一招能保住全队。':'试炼独立运行，原行旅进度保留。'
  if(swap){title='换位';help=mark?describe(a):name(swap)+' 与谁换位？ 可用 Q / E 更换起点。'}
  else if(move){title=moves[move].name+'预览';help=describe(a)}
  else if(!focus){title='敌方将行动';help=describe(a)+(state.swap?'　仍可免费换位':'')}
  const danger=help.includes('将败北')||help.includes('逆潮')&&!help.includes('已封流')
  $('prompt').innerHTML=`<span class="lead ${danger?'danger':''}">${icon(swap?'swap':move?'aim':focus?'flag':'glass',18)}${title}</span><span id="outcome">${safe(help)}</span><span class="next">${icon('wave',16)}${n}</span>`
  voice(title+'，'+help)
}
function hand(){
  const selectedHero=focus?person(focus):null
  const id=swap||focus
  const gems=Array.from({length:5},(_,i)=>'<i class="'+(i<state.sparks?'on':'')+'"></i>').join('')
  $('roster').innerHTML=`<div class="teamstrip">${state.party.map(u=>{
     const txt=u.hp===0?'已倒下':u.acted?'已行动':'可行动'
     const flagged=u.id===id
     return badge('actor-'+u.id,portrait(u.id)+'<span>'+u.name+'</span>',u.name+' · '+txt,'medal '+(flagged?'held ':'')+(u.acted||!live(u)?'spent':''),'aria-pressed="'+flagged+'"')
   }).join('')}</div><div class="sparks" title="全队共享的火花，上限 5">${icon('spark',16)}<b>火花 ${state.sparks}</b> ${gems}</div>`
  if(focus){
    $('skills').innerHTML=selectedHero.kit.map((key,j)=>{
      const act=moves[key],why=validReason(key)
      const pay=act.cost>0?('−'+act.cost):'+'+(-act.cost)
      return badge('skill-'+key,`<span class="fee ${act.cost<0?'up':''}">${icon('spark',13)}${pay}</span><kbd>${j+1}</kbd><span class="glyph">${icon(key,34)}</span><b>${act.name}</b><small>${why||shortHint(key)}</small>`,act.name+'　'+shortHint(key)+'　火花 '+pay+(why?'　'+why:''),'skill '+key+(key===move?' chosen':'')+(why?' locked':''),`aria-pressed="${move===key}" aria-disabled="${!!why}"`)
    }).join('')
  }else{
    const report=forecast(state)
    $('skills').innerHTML=`<div class="enemy-row"><div><b>出手顺序</b><span>${state.enemies.filter(live).map(u=>u.name+(u.stopped?'（跳过）':'')).join(' → ')}</span></div><div class="stakes">${report.crew.map(r=>{
      const u=fig(state,r.id)
      return `<span>${u.name}　${u.hp} → <b class="${u.hp&&u.hp===r.damage?'danger':''}">${u.hp-r.damage}</b></span>`
    }).join('')}</div></div>`
  }
  const accept=selected(),canSwap=state.swap&&state.party.filter(live).length>1
  const b=swap?'确认换位':move?'确认出手':focus?'选择招式':'敌方行动'
  const back=move||swap
  $('advance').innerHTML=`<div class="pairs">${badge('swap',icon('swap',16)+(state.swap?'换位':'已换位')+'<kbd>R</kbd>','每轮可免费交换两位队员的位置','trade'+(swap?' used':''),'aria-disabled="'+!canSwap+'"')}${badge('back',icon('back',16)+'取消','取消选择 · Esc','undo','aria-disabled="'+!back+'"')}</div>${badge('confirm',b+(accept?icon('step',19):''),accept?b+' · Enter':'先选择招式和目标','send'+(!focus&&!swap?' enemy':''),'aria-disabled="'+!accept+'"')}`
}
function draw(act=null){
  const mode=state.phase
  $('app').dataset.mode=mode
  $('app').dataset.demo=museum?'y':'n'
  $('app').classList.toggle('calm',reduce)
  top()
  if(mode==='fight'){
    led();prompt();hand()
  }else{
    $('map').replaceChildren()
    $('prompt').replaceChildren()
    for(const key of ['skills','roster','advance'])$(key).replaceChildren()
  }
  $('memo').innerHTML=museum?'<b>试炼</b>　'+badge('replayCase','回到分岔点'):(bonus?badge('settings',safe(bonus),'查看本地存储状态','storage-warning'):'')
  map.set(asMap(state),swap||focus,mark?[mark]:[],act)
  if(mode!=='fight'&&!holder.open)ending()
}
function pop(title,content,exit=true,small='S A L T G L A S S'){
  const current=holder.open
  holder.innerHTML=`<div class="ribbon">${small}</div><h2 id="sheetTitle">${safe(title)}</h2>${exit?badge('dismiss',icon('close'),'关闭','x'):''}<div class="sheetbody">${content}</div>`
  holder.dataset.exit=exit?'y':'n'
  if(!current)holder.showModal()
  holder.scrollTop=0
  holder.querySelector('button:not(.x)')?.focus({preventScroll:true})
}
function dismiss(){
  if(holder.open)holder.close()
}
const p=text=>'<p>'+text+'</p>'
const row=(k,v)=>'<div class="line"><b>'+k+'</b><div>'+v+'</div></div>'
function ending(){
  if(state.phase==='camp'){
    const line=state.site==='dock'?'灯在发烫。渡口修船的婆婆留下一张航线图，图上有两条去花房的路。':state.site==='mill'?'风车又响起来了。获救的孩子把最后一只电匣和半瓶雨放在窗台上。':'鸟群从盐壳下钻出来，翅尖带着露水。一盏废弃的电匣也浮上海面。'
    const picks=chapters[state.gear.length].map(id=>{
      const next=advance(state,['choose',id]).state
      const gear=relics[id]
      return badge('choose-'+id,`${icon(id,31)}<span><b>${gear.action} · ${gear.name}</b><em>${gear.help}</em><small>抵达${crown(next).name}　火花 ${next.sparks}　生命 ${next.party.map(u=>u.hp).join(' / ')}</small></span>`,'','choice')
    }).join('')
    pop(crown(state).name+' · 过关',p(line)+p('每人先恢复到至少 8 点生命，再补 8 点。选一件遗物继续。')+picks,false,'抉择　/　'+crown(state).act)
  }else if(state.phase==='lost'){
    pop('灯火暂熄',p(state.cause+'。')+p('试试换位让健康队员面对重击，或在风鳐快要变色时用封流打断它。')+
     (museum?badge('replayCase','重新试这一招','','primary'):badge('retry','从本战起点重试','','primary'))+
     badge('journal','看最后的战报')+(museum?badge('exitStudy','返回自己的行旅'):badge('reset','重开整段行旅')),false,'退潮　/　'+crown(state).name)
  }else if(state.phase==='won'){
    const line=lit(state,'sail')?'风车带起白帆，孩子们顺着新航线把水送回渡口。':'刚学会飞的海鸟衔着晶核从花房飞过，湖心传来幼鸟的第一声长鸣。'
    const after=lit(state,'dew')?'最后半瓶雨浇在根上，嫩叶展开了。':'电匣的火花点亮一整片玻璃屋顶，第一场夜雨落下来。'
    pop('幼苗抵达花房',p(line+after)+p('风鳐在玻璃墙外收拢双翼。明天开始，这盏灯会装着种子回到盐湖。')+
      row('随身遗物',state.gear.map(id=>relics[id].name).join(' · '))+row('完成行旅',log.length+' 条指令　终战第 '+state.round+' 回合')+
      (museum?badge('replayCase','再试另一招','','primary')+badge('exitStudy','返回自己的行旅'):badge('reset','再走一条路','','primary'))+badge('journal','查看战报'),false,museum?'试炼完成':'终章　/　03')
  }
}
function story(){
  const here=crown(state)
  pop(here.name,p('<b>把最后一棵幼苗送到空中花房。</b> '+here.line)+p(here.advice)+
    row('行动','每轮三人各行动一次，自定顺序。选队员、招式、目标，确认后执行。每轮另有一次免费换位，队员换排后，敌人仍打原来的排。')+
    row('火花','直击和守势得一枚。引潮斩和敷药各花一枚，连闪花两枚，碎壳、封流和回灯各花三枚。上限五枚。')+
    row('控水','对岸的三项数字按一、二、三排排列，伤害未扣个人护盾。蓝台为湿排，两岸共享。自然潮每轮换排。引潮斩浸湿到下轮末。连闪击中湿排会传导至其他湿排的敌人。连闪与封流会抽干击中的湿排。落雷在湿排多打 6 点。')+
    row('封流','本回合打断湿排敌人的预告。风鳐第一次降到 45 生命或以下，会立刻改用全排逆潮。用封流打过这条线也能拦住它。')+
    row('护甲','敌人先扣甲再扣生命，碎壳会先拆甲，有甲时多打 5 点。守势抵消本轮 12 点伤害。药师每战能复活一人一次，复活者下轮才可行动。')+
    row('胜负','八回合内击退本战所有敌人即过关。全员倒下或第八轮结束仍有敌人即失败。每战之间会补给并获得遗物。')+
    row('按键','Q / E 切换队员，1–4 选招，方向键切换目标，R 换位，Enter 执行，Esc 取消。H 指南，L 战报。也可用 Tab、空格和回车操作页面按钮。')+
    (state.gear.length?row('遗物',state.gear.map(k=>relics[k].name+' · '+relics[k].help).join('<br>')):'')+
    badge('dismiss','回到盐湖','','primary'),true,'行旅指南　/　'+here.act)
}
function journal(){
  const records=history.map((r,i)=>`<li><small>${String(i+1).padStart(2,'0')}　　 ${crown(r).name} · 第 ${r.round} 回合</small><div>${r.events.map(e=>safe(e.text)).join('　')}</div></li>`).reverse()
  const now=state.phase==='fight'?'<h3>对岸的预告</h3><small>三项数字依次对应一、二、三排，伤害未扣护盾。</small>'+state.enemies.filter(live).map(u=>row(u.name,longSignal(u))).join(''):''
  pop('旅程战报',now+'<h3>最近一次在最上面</h3><ol id="rows">'+(records.join('')||'<li>还没有行动。</li>')+'</ol><details><summary>查看完整操作记录</summary><pre>'+safe(pack(log))+'</pre></details>'+badge('dismiss','返回','','primary'))
}
function prefs(){
  const info=museum?'试炼中不写入行旅档。':saving?'已在本浏览器保留行旅进度。':bonus
  const status=map.stats()
  pop('行旅设置',p(info)+row('动画',badge('motion',reduce?'已关 · 开启动画':'已开 · 减少动态'))+
   row('显示',safe(crown(state).name)+'　WebGL 2 · Three.js r180　'+status.triangles.toLocaleString('zh-CN')+' 个三角形')+
   row('进度',museum?badge('exitStudy','返回自己的行旅'):badge('retryConfirm','本战重试')+badge('reset','重开整段行旅'))+
   p('原创人物与场景由代码绘制。引擎许可见 vendor 文件夹。整个游戏可在本地运行。')+badge('dismiss','继续','','primary'))
}
function fork(){
  pop('伤害更高，就能赢吗？',p('花房第五回合。风鳐还有 46 点生命，越过 45 点就会反击全队。你能花掉最后三枚火花。')+
    row('共同起点','程序先从头重放 46 条正常指令。接下来用银栎选择连闪或封流。')+
    row('后续操作','赤杏直击，苔团直击，让敌人行动。若仍存活，下一轮让银栎直击，最后用赤杏碎壳。')+
    p('试炼独立运行，退出后回到你的原进度。')+badge('startStudy','进入第五回合','','primary')+badge('dismiss','返回'),true,'转折试炼　/　01')
}
function loadStudy(){
  dismiss();museum=true
  changeList(study.actions.slice(0,study.index))
  reset('hare')
  draw()
}
function activate(){
  const a=selected()
  if(a)return play(a)
  notify(swap?'请选择另一位队员':'先选一个招式')
}
let parked=null
function effects(events,pre){
  const list=$('combatFX')
  list.replaceChildren()
  if(reduce||!layout)return
  let delay=0
  for(const e of events){
    if(!['damage','heal','armor'].includes(e.type))continue
    const loc=layout.locations[e.to]
    if(!loc)continue
    const t=document.createElement('span')
    t.textContent=e.type==='damage'?'−'+e.amount:'+'+e.amount
    t.className=e.type
    t.style.left=loc.x+'px'
    t.style.top=loc.top+18+'px'
    t.style.animationDelay=delay+'ms'
    t.addEventListener('animationend',()=>t.remove(),{once:true})
    list.append(t)
    delay+=74
  }
}
function play(a){
  const problem=blocked(state,a)
  if(problem){notify(problem);return}
  const was=state,actor=focus
  const step=advance(was,a)
  state=step.state
  history.push({site:was.site,round:was.round,a:a.slice(),events:step.events})
  log.push(a.slice());save()
  const act=step.events.find(e=>e.type==='move')
  const animation=a[0]==='swap'?{kind:'swap',from:a[1],targets:[a[2]]}:act
  const recap=step.events.filter(e=>!['round','dry'].includes(e.type)).map(e=>e.text.replace(/^[一二三]排的/,'')).join('　')
  reset(a[0]==='swap'?actor:null)
  note=recap
  if(a[0]==='night')note='新一轮　'+was.party.map((u,i)=>u.name+' −'+(u.hp-state.party[i].hp)).join('　')
  if(a[0]==='choose'){dismiss();note=crown(state).advice}
  draw(animation)
  effects(step.events,was);voice(recap)
}
const gearOps={
  swap:()=>trade(),
  back:()=>{reset(focus);draw()},
  confirm:activate,
  dismiss:()=>{dismiss();if(state.phase!=='fight')ending()},
  book:story,
  journal,
  settings:prefs,
  motion:()=>{
    reduce=!reduce
    try{localStorage.setItem('saltglass.motion',reduce?'still':'on')}catch{}
    map.motion(!reduce);$('app').classList.toggle('calm',reduce);prefs()
  },
  study:fork,
  startStudy:()=>{parked=log;loadStudy()},
  replayCase:loadStudy,
  exitStudy:()=>{dismiss();museum=false;changeList(parked);parked=null;draw()},
  reset:()=>pop('重开整段行旅？',p('这会从盐阶渡口重新开始，替换本地进度。')+badge('dismiss','保留进度')+badge('fresh','确认重开','','warning')),
  fresh:()=>{dismiss();museum=false;saving=true;bonus='';changeList([]);save();draw()},
  retryConfirm:()=>pop('从这场战斗的起点重试？',p('本战内的指令会撤销。已经走过的路线与遗物会保留。')+badge('dismiss','先不重试')+badge('retry','确认重试','','primary')),
  retry:()=>{dismiss();changeList(retry(log));save();draw()}
}
function command(code){
  const [key,pick]=code.split('-')
  if(key==='actor'){
    if(swap){if(!live(fig(state,pick)))return;swap=pick;mark=null;draw();return}
    if(!ready(state).some(p=>p.id===pick)){notify('这位队员当前无法行动');return}
    reset(pick);draw();return
  }
  if(key==='unit')return selectUnit(pick)
  if(key==='skill')return chooseMove(pick)
  if(key==='choose')return play(['choose',pick])
  if(Object.hasOwn(gearOps,code))gearOps[code]()
}
function buttons(e){
  const b=e.target.closest('button[data-op]')
  if(!b||holder.open&&!holder.contains(b))return
  const code=b.dataset.op
  if(b.getAttribute('aria-disabled')==='true'&&code!=='confirm'&&!code.startsWith('skill-'))return
  command(code)
  if(!holder.open&&e.detail===0&&!document.activeElement?.closest('button')){
    const item=$('app').querySelector('button[data-op="'+code+'"]')
    item?.focus({preventScroll:true})
  }
}
function keyboard(e){
  if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey||e.repeat||holder.open||state.phase!=='fight')return
  const k=e.key.toLowerCase()
  if(['enter',' '].includes(k)&&document.activeElement?.matches('button'))return
  const actions={
    q:()=>crewShift(-1),e:()=>crewShift(1),arrowup:()=>shift(-1),arrowdown:()=>shift(1),
    arrowleft:()=>shift(-1),arrowright:()=>shift(1),enter:activate,r:()=>trade(),
    escape:gearOps.back,h:story,l:journal
  }
  if(focus&&['1','2','3','4'].includes(k)){
    e.preventDefault();chooseMove(person(focus).kit[Number(k)-1]);return
  }
  if(Object.hasOwn(actions,k)){
    e.preventDefault()
    if(k!=='enter')document.activeElement?.blur()
    actions[k]()
  }
}
async function boot(){
  changeList(read())
  try{
    map=stage($('lake'),l=>{layout=l;position()},{still:reduce})
    draw()
  }catch(err){
    $('waiting').textContent='盐湖无法显示。请用支持 WebGL 2 的新版本浏览器，开启硬件加速后重新载入。'
    console.error(err)
    return
  }
  $('waiting').hidden=true
  if(bonus)notify(bonus)
  document.addEventListener('click',buttons)
  document.addEventListener('keydown',keyboard)
  holder.addEventListener('cancel',e=>{
    e.preventDefault()
    if(holder.dataset.exit==='y')gearOps.dismiss()
  })
  window.addEventListener('pagehide',e=>{if(!e.persisted)map.stop()})
}
boot()
