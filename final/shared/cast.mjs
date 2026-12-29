/* Saltglass cast. Each role has a silhouette, distinct prop and a common set of animation pivots. */
import {Forms,group,tau,paint,star,H,AX,light} from './forms.mjs'
const ink='#2e223e',sole='#473148',cream='#fff3d6',white='#fffce8',gold='#ffb952',shine='#ffe294',rust='#913633',teal='#12636c'
const both=[1,-1]
function eyes(f,x,y,z,r=.073,owl=false){
  for(const s of both){
    if(owl){
      f.oval(cream,[s*x,y,z-.045],[.26,.27,.105])
      f.ring('#be743c',[s*x,y,z+.038],.195,.031)
    }
    f.oval(ink,[s*x,y,z+(owl?.066:0)],[r,r*1.24,r*.79])
    f.oval(white,[s*x+.018,y+r*.51,z+r*.657+(owl?.066:0)],r*.34,null,9)
  }
}
function company(id,pivots){
  const {body,head,arm,tail}=pivots
  const f=new Forms(),face=new Forms(),gear=new Forms(),plume=new Forms()
  const fox=id==='fox',hare=id==='hare'
  const coat=fox?'#17636c':hare?'#5546a1':'#198677'
  const dark=fox?'#19404c':hare?'#34316d':'#166058'
  const band=fox?'#ffac28':hare?'#0fbfdd':'#e9754a'
  const skin=fox?'#f66930':hare?'#ffeedb':'#b45a3d'
  const edge=fox?'#c33b25':hare?'#674eaf':'#803c33'
  const paw=fox?'#73363a':hare?'#f0c3ac':'#693135'
  for(const s of both){
    const x=s*.192
    f.oval(sole,[x,.143,s*.064],[.176,.143,.23])
    f.oval('#bd6742',[x,.225,s*.064],[.17,.141,.16])
    f.vase(gold,[x,.278,s*.064],.15,.15,.067)
  }
  f.vase(coat,[0,.545,0],.277,.46,.548,16)
  f.vase(dark,[0,.346,0],.45,.47,.127)
  f.vase(gold,[0,.392,0],.45,.455,.037)
  f.oval(dark,[0,.751,-.012],[.439,.219,.352])
  f.oval(band,[0,.838,0],[.49,.19,.423])
  f.oval(shade(band),[-.255,.74,.316],[.116,.091,.079])
  f.oval(gold,[0,.704,.364],[.105,.107,.06])
  f.jewel(fox?'#eb4243':hare?'#376bdb':'#2a8d74',[0,.701,.414],[.053,.071,.035])
  f.stick(coat,[-.302,.73,.05],[-.446,.494,.225],.17,.125)
  f.oval(paw,[-.429,.544,.245],[.127,.131,.145])
  gear.stick(coat,[0,0,0],[.091,-.169,.236],.16,.122)
  gear.oval(paw,[.102,-.141,.247],.139)
  if(fox){
    // Crescent blade, separate guard and grip.
    gear.stick(sole,[-.013,-.349,.362],[.259,.106,.362],.044,.05)
    gear.oval(gold,[-.005,-.338,.362],.068)
    gear.tile('#d8f8ee',[[.106,.083],[.31,.07],[.78,.626],[.802,.946],[.62,.778]],.324,.062)
    gear.tile('#49c3cd',[[.202,.106],[.313,.112],[.775,.635],[.799,.942]],.387,.012)
    gear.stick(gold,[.052,.161,.363],[.381,-.025,.363],.052,.049)
    gear.oval('#1e8799',[.225,.068,.413],.06)
    // White-tipped brush and a torn travel scarf.
    plume.stick(edge,[0,0,0],[-.48,.14,-.13],.14,.245)
    plume.oval(skin,[-.52,.25,-.127],[.394,.245,.237],[0,0,.38])
    plume.stick(cream,[-.712,.32,-.153],[-1.027,.694,-.122],.226,.018)
    f.tile(band,[[-.21,.934],[-1.068,1.04],[-.918,.861],[-1.011,.731],[-.426,.713]],-.24,.06)
    face.oval(skin,[0,.02,0],[.604,.505,.476],null,23)
    for(const s of both){
      face.tile(edge,[[-.189*s,.194],[.149*s,.122],[.116*s,.63]],-.112,.256,[.044,0,-s*.32],[s*.327,.077])
      face.oval(skin,[s*.422,.346,.016],[.18,.38,.171],[.042,0,-s*.385])
      face.oval('#57293b',[s*.44,.401,.155],[.083,.211,.061],[.042,0,-s*.347])
      face.oval(cream,[s*.27,-.115,.284],[.29,.187,.144],[0,0,s*.278])
      face.oval('#ff9d7b',[s*.343,-.078,.433],[.063,.026,.028])
      face.oval(ink,[s*.222,.222,.424],[.086,.022,.022],[0,0,s*.295])
    }
    face.oval(cream,[0,-.108,.347],[.24,.191,.231])
    face.oval(ink,[0,-.048,.569],[.092,.058,.071])
    face.stick(sole,[0,-.068,.573],[0,-.124,.56],.014)
    face.oval(sole,[0,-.148,.552],[.061,.015,.015])
    face.jewel(shine,[0,.263,.43],[.044,.072,.023])
    eyes(face,.206,.074,.454,.071)
    face.ring(gold,[-.546,.163,.137],.091,.021)
  }else if(hare){
    for(const s of both){
      const r=[-.19,0,-s*.22],p=[s*.235,.447,-.045]
      face.oval('#f8e6ff',p,[.153,.453,.134],r)
      face.oval('#f07fa4',[s*.252,.504,.045],[.073,.308,.078],r)
    }
    face.oval(skin,[0,-.01,0],[.573,.481,.473],null,23)
    face.oval('#d2b1ff',[0,.277,-.024],[.552,.255,.45])
    face.oval('#6252b7',[0,.228,-.013],[.583,.204,.47])
    for(const s of both){
      face.oval(edge,[s*.466,.044,.001],[.168,.232,.222])
      face.oval('#f68384',[s*.328,-.101,.38],[.071,.041,.034])
      face.oval('#604094',[s*.268,.162,.411],[.072,.023,.032],[0,0,-s*.2])
    }
    face.ring(gold,[0,.321,.414],.131,.034)
    face.oval('#1ad3ef',[0,.326,.446],[.094,.095,.048])
    face.oval(white,[0,.351,.489],.037)
    eyes(face,.212,.012,.444,.069)
    face.oval('#9b4a61',[0,-.089,.46],[.056,.036,.032])
    for(const s of both)face.oval(cream,[s*.069,-.159,.413],[.1,.081,.086])
    gear.stick(ink,[.069,-.346,.257],[.295,.411,.297],.034)
    gear.ring('#314081',[.324,.495,.3],.303,.069)
    gear.ring(gold,[.324,.495,.337],.304,.031)
    gear.ring('#6ce1f2',[.324,.495,.313],.225,.019)
    gear.tile('#63f5ff',[[.174,.417],[.313,.417],[.228,.287],[.5,.566],[.365,.566],[.439,.715]],.345,.022)
    plume.oval('#f5efff',[-.14,.092,-.247],[.231,.23,.234])
    for(const s of both){
      plume.oval('#95d6f8',[-.394,.325+s*.121,-.201],[.421,.074,.146],[0,0,s>0?.2:-.43])
      plume.jewel(gold,[-.747,.314+(s>0?.041:.235),-.201],[.056,.114,.041])
    }
  }else{
    f.block('#733743',[-.159,.597,-.303],[.695,.612,.461])
    f.block('#c15d37',[-.16,.733,-.335],[.708,.238,.509])
    f.block(gold,[-.48,.622,-.329],[.097,.471,.088])
    f.vase('#8cd5bc',[-.41,.93,-.329],.087,.088,.226)
    f.vase(sole,[-.41,1.059,-.329],.064,.064,.069)
    face.oval(skin,[0,-.029,0],[.561,.492,.462],null,21)
    eyes(face,.214,.015,.372,.094,true)
    face.jewel('#ef8d30',[0,-.104,.49],[.118,.114,.128])
    face.oval('#155e5d',[0,.293,-.013],[.777,.107,.607],[0,0,.033],24)
    face.oval('#38b28f',[0,.342,-.05],[.487,.317,.403])
    face.ring('#ffcb6c',[0,.398,-.027],.444,.042,H)
    face.oval('#c7dd51',[-.071,.674,.004],[.213,.072,.086],[0,0,-.33])
    star(face,[.369,.411,.287],.125,'#ffde7e',5)
    gear.stick('#703a3d',[.047,-.611,.337],[.351,.558,.286],.035,.05)
    for(let i=0;i<6;i++){
      const q=i*tau/6
      gear.oval('#ffdf9c',[.378+.146*Math.sin(q),.582+.146*Math.cos(q),.316],[.097,.157,.091],[0,0,-q])
    }
    gear.oval('#f58842',[.378,.582,.409],.119)
    plume.oval('#956038',[-.181,.014,-.237],[.205,.25,.178],[0,0,-.61])
  }
  f.make(body,paint,id+' · coat')
  face.make(head,paint,id+' · mask')
  gear.make(arm,paint,id+' · tool')
  plume.make(tail,paint,id+' · train')
}
function shade(hex){return ({'#ffac28':'#e7722b','#0fbfdd':'#3389ba','#e9754a':'#a1374a'})[hex]}
function coast(id,p){
  const {body,head,arm,tail}=p
  const f=new Forms(),m=new Forms(),a=new Forms(),b=new Forms()
  if(id==='crab'){
    const shell='#cc302f',ridge='#f95929',sand='#f5a146'
    f.oval('#863346',[0,.451,0],[.683,.306,.519],null,18)
    f.oval('#ffd59b',[0,.442,.205],[.578,.207,.436])
    for(const s of both){
      for(let i=0;i<3;i++){
        const z=(i-1)*.349
        const j=[s*(.876-.07*Math.abs(i-1)),.39,z]
        f.stick(shell,[s*.371,.393,z*.7],j,.123,.109,8)
        f.stick(ridge,j,[j[0]+s*.088,.029,z*1.35],.116,.018,8)
      }
      const claw=s===1?a:b
      claw.stick(shell,[0,0,0],[s*.244,.19,.13],.1,.159)
      claw.oval(ridge,[s*.236,.334,.15],[.279,.304,.266],[0,0,-s*.657])
      claw.oval(sand,[s*.282,.285,.382],[.077,.069,.063])
      claw.stick('#f65a2c',[s*.364,.455,.134],[s*.195,.809,.138],.19,.041,10)
      claw.stick('#ea3426',[s*.163,.443,.17],[s*.074,.667,.18],.127,.03,10)
      m.oval(ink,[s*.296,.115,.31],[.164,.259,.152])
      m.oval(shine,[s*.282,.133,.416],[.079,.111,.061])
      m.oval(ink,[s*.249,.132,.465],[.034,.063,.038])
      m.oval('#a32a32',[s*.283,.287,.425],[.214,.054,.075],[0,0,s*.338])
    }
    m.oval(ridge,[0,-.021,0],[.711,.41,.547],null,19)
    m.oval(shell,[0,-.02,.224],[.635,.338,.329])
    for(const s of [-1,0,1]){
      m.jewel('#f89035',[s*.325,.281,-.056],[.126,.269,.159],[0,0,-s*.39])
    }
    m.oval(ink,[0,-.095,.553],[.127,.032,.033])
    m.jewel(cream,[.076,-.104,.571],[.033,.068,.039])
  }else if(id==='spike'){
    const deep='#41265c'
    f.oval('#261f52',[0,.814,-.045],[.751,.73,.643])
    m.oval('#56326e',[0,0,.112],[.684,.611,.588],null,21)
    for(let i=0;i<11;i++){
      const q=tau*i/11,x=Math.sin(q),y=Math.cos(q)
      const base=[x*.56,y*.53,0],k=.955+.109*Math.cos(i*4.42)
      m.stick(i%3?'#8749ad':'#a8459a',base,[x*k,y*k,0],.181,.013,6)
      m.jewel(i%3?'#d28eff':'#ffa473',[x*(k-.058),y*(k-.058),0],[.063,.133,.066],[0,0,-q])
    }
    m.oval('#261339',[0,.023,.55],[.492,.265,.15])
    for(const s of both){
      m.oval('#f1b5ff',[s*.185,.03,.69],[.101,.072,.038],[0,0,s*.45])
      const fin=s===1?a:b
      fin.oval('#79399b',[s*.11,.015,.035],[.213,.157,.127])
      fin.stick('#c766b1',[s*.16,0,0],[s*.39,-.284,.027],.13,.01,6)
    }
    m.jewel('#fff390',[0,.356,.553],[.092,.151,.117])
    m.jewel('#ffd091',[0,-.194,.697],[.095,.082,.072])
  }else if(id==='shell'){
    f.oval('#593561',[0,.267,0],[.695,.24,.773])
    f.oval('#db7290',[0,.381,.054],[.686,.272,.759])
    f.oval('#734582',[0,.92,-.138],[.757,.676,.578])
    f.oval('#dd749c',[0,.956,-.088],[.702,.654,.541])
    const path=[]
    for(let i=0;i<=23;i++){
      const t=i*.474,r=.645-.025*i
      path.push([r*Math.sin(t),.983+r*Math.cos(t),.23+(i/23)*.297])
    }
    f.path('#ffdfaa',path,.061)
    m.oval('#55335d',[0,-.02,0],[.494,.353,.321])
    for(const s of both){
      const spoke=s===1?a:b
      spoke.stick('#41254d',[0,0,0],[s*.097,.42,.06],.048,.027)
      spoke.oval('#ffa047',[s*.097,.494,.064],[.139,.203,.141])
      spoke.oval(shine,[s*.101,.515,.082],[.121,.147,.129])
      m.oval('#fbcf92',[s*.156,.024,.287],[.053,.103,.034])
    }
    m.oval('#ff9e76',[0,-.074,.316],[.069,.031,.029])
  }else{
    f.oval('#172645',[0,.974,-.12],[.618,.347,.777])
    f.path('#24395d',[[0,.914,-.37],[.36,1.013,-.99],[.65,1.664,-1.129],[.13,1.967,-1.156]],.068)
    f.jewel('#ffad44',[.065,1.992,-1.158],[.178,.237,.188],[0,0,1.024])
    m.oval('#27356a',[0,0,0],[.781,.462,.66])
    m.oval('#ecac8b',[0,-.194,.041],[.715,.267,.587])
    m.oval('#222049',[0,.046,.377],[.577,.302,.379])
    for(const s of both){
      const wing=s===1?a:b
      wing.oval('#214476',[s*.406,0,-.181],[.861,.184,.56],[0,s*.413,s*.3])
      wing.stick('#1c3256',[s*.68,.026,-.273],[s*1.36,.952,-.539],.343,.027,6)
      wing.stick('#0cbcc6',[s*.4,.126,.146],[s*1.34,.882,-.385],.156,.028,5)
      for(let j=0;j<3;j++)wing.jewel(j===1?'#fffddb':'#ffb255',[s*(.217+.252*j),.185+.064*j,-.02+.082*j],[.107,.076,.173],[0,0,.27*s])
      m.oval('#ffcb53',[s*.274,.114,.696],[.134,.058,.083],[0,0,.301*s])
      m.stick('#263260',[s*.32,-.174,.463],[s*.774,-.366,1.052],.131,.034)
      m.jewel('#47e8dc',[s*.785,-.372,1.048],[.075,.105,.125])
      m.jewel('#f3a635',[s*.307,.421,-.036],[.168,.383,.174],[0,0,-s*.268])
    }
    m.jewel('#46d6da',[0,.423,-.006],[.263,.515,.254])
    m.jewel('#fef0ab',[0,.397,.369],[.138,.239,.128])
  }
  f.make(body,paint,id+' · body')
  m.make(head,paint,id+' · face')
  a.make(arm,paint,id+' · outer fin')
  b.make(tail,paint,id+' · inner fin')
}
const anchors={
 crab:[[0,.815,.055],[.563,.554,.195],[-.563,.554,.195]],
 spike:[[0,.913,.024],[.569,.679,.203],[-.569,.679,.203]],
 shell:[[0,.645,.546],[.324,.781,.605],[-.324,.781,.605]],
 ray:[[0,1.094,.13],[.34,1.038,-.143],[-.34,1.038,-.143]]
}
export function actor(parent,id){
  const root=group(parent),body=group(root),other=Object.hasOwn(anchors,id)
  const [h,a,t]=other?anchors[id]:[[0,1.377,.052],[.335,.723,.063],[-.163,.436,-.197]]
  const head=group(body,...h),arm=group(body,...a),tail=group(body,...t)
  const limbs={head,arm,tail,body}
  if(other)coast(id,limbs);else company(id,limbs)
  const wide=id==='ray',hover=wide||id==='spike'
  const mats=[]
  root.traverse(n=>{
    if(n.isMesh){
      n.material=n.material.clone()
      n.userData.once=true
      mats.push(n.material)
    }
  })
  function pose(t,lift=0,kick=0,hit=0,bold=false,alive=true,muted=false){
    const wave=Math.sin(t*2.69),hop=Math.cos(t*2.69)
    body.rotation.set(-.036-.13*hit,(other?-.45:.5)+.051*wave+(other?.18:-.215)*kick,(other?.23:-.23)*kick+.013*wave+.067*hit)
    head.rotation.set(-.19+.031*wave-.193*kick,.049*Math.cos(1.77*t),-.041*hop)
    body.position.y=lift+(hover?.167+.121*wave:.014*(wave+1))+kick*.21
    body.scale.set(1+.021*hit,1+.02*wave-.129*hit,1+.027*hit)
    arm.rotation.set(-kick*.25,.151*wave,(wide?.327:.145)*hop-.714*kick)
    tail.rotation.set(.102*hop,.196*wave,wide?-.327*hop:other?-.128*hop+.31*kick:.179*wave)
    if(!alive){
      body.rotation.z=other?-1.215:1.232
      body.position.y=.071
      body.scale.setScalar(.48)
    }
    for(const m of mats){
      if(!alive)m.color.set('#796781')
      else if(bold)m.color.set('#ff9a8e')
      else if(muted)m.color.set('#d9dfef')
      else m.color.set('#ffffff')
      m.emissive.setRGB(.218*hit+(bold?.078:0),.114*hit,.092*hit)
    }
  }
  return {root,pose,body,id,other}
}
