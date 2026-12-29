/* Sky, salt lake, far shores and the small islands. No bitmap textures. */
import {T,Forms,group,ink,tau,H,AX,seed,star,velvet,light} from './forms.mjs'
const vert=`varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.999,1.0);}`
const frag=`
varying vec2 v;
uniform float clock, aspect, season;
float h(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float field(vec2 p){
 vec2 a=floor(p), f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(h(a),h(a+vec2(1.,0.)),f.x),mix(h(a+vec2(0.,1.)),h(a+1.),f.x),f.y);
}
float edge(float x){return smoothstep(-.0018,.0018,x);}
void main(){
 vec2 p=vec2((v.x-.5)*aspect,v.y);
 float t=clock*.19;
 vec2 sun=vec2(-.047,.917);
 float dx=p.x-sun.x;
 float d=length(p-sun);
 vec3 sky=mix(vec3(1.,.802,.609),vec3(.924,.481,.61),smoothstep(.788,1.09,p.y));
 sky=mix(sky,vec3(.85,.633,.861),season*.275);
 if(v.y>.65){
  float clouds=field(vec2(p.x*4.+t*.07,32.*p.y))+.50*field(vec2(12.*p.x+t*.046,79.*p.y));
  sky=mix(sky,vec3(1.,.861,.704),.42*smoothstep(.73,.89,clouds));
  sky+=vec3(.20,.166,.098)*exp(-5.*d);
  sky=mix(sky,vec3(1.,.99,.82),edge(.072-d));
  for(int k=0;k<3;k++){
    float i=float(k);
    float x=(p.x+.17*i)*7.8;
    float cap=.776+.063*abs(sin(2.23*x+.68))+.059*abs(cos(.91*x-1.2))-.036*i;
    cap+=.031*field(vec2(x*6.,i))-.052*exp(-13.*abs(dx));
    vec3 rock=mix(vec3(.946,.627,.603),vec3(.442,.418,.607),i*.42);
    sky=mix(sky,rock,edge(cap-v.y)*.84);
    sky=mix(sky,vec3(1.,.8,.677),.5*edge(.012-abs(cap-v.y))*(1.-edge(.01+sin(6.*x))));
  }
 }
 float y=clamp((.776-p.y)*1.34,.0,1.);
 float lanes=field(vec2(9.*p.x+t*.41,129.*p.y+t*.125));
 float filaments=field(vec2(27.*p.x+t*.63,272.*p.y-t*.174));
 float gleam=lanes*.67+filaments*.33;
 vec3 water=mix(vec3(.98,.745,.642),vec3(.26,.749,.789),smoothstep(.0,.29,y));
 water=mix(water,vec3(.107,.409,.568),smoothstep(.20,1.12,y));
 water+=season*vec3(.007,-.026,.035);
 water=mix(water,vec3(1.,.76,.56),.52*exp(-abs(5.1*dx))*(1.-y));
 water+=(gleam-.54)*.092;
 float band=abs(dx+(gleam-.46)*.375);
 water=mix(water,vec3(1.,.926,.724),exp(-20.*band)*(1.-y)*.76*edge(gleam-.33));
 water+=vec3(.13,.124,.1)*smoothstep(.68,.797,gleam);
 water+=vec3(.21,.16,.075)*smoothstep(.795,.84,gleam);
 vec3 c=mix(water,sky,edge(p.y-.776));
 c+=vec3(.19,.143,.07)*exp(-170.*abs(.776-p.y));
 float corn=clamp(1.-pow(abs(v.x-.5)*1.66,3.)*.12,0.,1.);
 gl_FragColor=vec4(c*corn,1.);
}`
export function backdrop(parent,site){
  const uniforms={clock:{value:0},aspect:{value:1},season:{value:({dock:0,mill:.3,reef:.66,house:1})[site]}}
  const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,depthTest:false,depthWrite:false,uniforms})
  const b=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  b.frustumCulled=false
  b.userData.once=true
  b.renderOrder=-99
  parent.add(b)
  return uniforms
}
const oil='#2e3458',ochre='#ec8c48',clay='#cf5851',rose='#dd7472',copper='#b65649'
const edge='#7a4d68',ice='#ddfff6',chalk='#fff3d3',lit='#fff7c6',mint='#61d5ba',indigo='#3b4770',blue='#208a9e',gold='#ffc65e',stone='#ddb396'
function shade(g,size,y,opacity,hex,x=0,z=0){
  const mat=new T.MeshBasicMaterial({transparent:true,opacity,color:hex,depthWrite:false})
  const m=new T.Mesh(new T.CircleGeometry(1,26),mat)
  m.rotation.x=-Math.PI/2
  m.scale.set(size,size*.76,1)
  m.position.set(x,y,z)
  m.userData.once=true
  g.add(m)
  return m
}
function scatter(f,p,r,base,tip,q){
  const [x,y,z]=p
  for(let i=0;i<3;i++){
    const u=.81+i*1.5,w=r*(i===0?1.:.66),dx=Math.sin(u)*r*.18,dz=Math.cos(u)*r*.23
    const A=[x+dx,y,z+dz]
    const B=[x+2*dx,y+w*.712,z+1.42*dz]
    f.stick(base,A,B,w*.134,w*.161,5)
    f.stick(tip,B,[x+2.419*dx,y+w,z+1.638*dz],w*.16,.006,5)
  }
}
export function island(parent,lane,party,site){
  const g=group(parent)
  const r=site==='house'&&!party&&lane===1?1.14:1
  const rainbow=party?['#7b7494','#905575','#ac6f6b']:['#ab596c','#80547a','#a47085']
  const side=party?-1:1
  const f=new Forms()
  f.vase('#2d5669',[0,-.82,0],1*r,.63*r,.738,9)
  f.vase(rainbow[lane],[0,-.497,.0],1.182*r,1.015*r,.484,9)
  f.vase(ochre,[0,-.263,0],1.17*r,1.195*r,.126,9)
  f.vase(edge,[0,-.194,0],1.277*r,1.217*r,.11,9)
  f.vase(stone,[0,-.122,0],1.288*r,1.295*r,.128,9)
  f.vase(chalk,[0,-.048,0],1.232*r,1.29*r,.09,9)
  for(let j=0;j<9;j++){
    const q=tau*(j+.5)/9
    f.jewel('#ffda78',[Math.sin(q)*1.157*r,-.093,Math.cos(q)*1.157*r],[.085,.233,.129],[0,q,0])
  }
  scatter(f,[.967*r*side,-.229*r,-.44*r],.613*r,'#3ea6ac','#9bdedf',.2)
  f.make(g,velvet,'stratified salt')
  const disks=[false,true].map(w=>{
    const d=new Forms()
    d.vase(w?'#33c2da':'#fac482',[0,.008,0],1.05*r,1.05*r,.045,32)
    d.ring(w?'#d1fffc':'#fff7d2',[0,.039,0],1.017*r,.037,H,42)
    d.ring(w?'#a1f3eb':'#e19867',[0,.038,0],.861*r,.018,H,42)
    for(let j=0;j<6;j++){
      const q=j*tau/6
      d.jewel(w?'#edffff':'#ae674a',[.885*r*Math.cos(q),.041,.885*r*Math.sin(q)],[.082,.03,.082],[0,q,0])
    }
    return d.make(g,velvet,w?'flood':'dry')
  })
  const c=new Forms()
  c.ring('#ffec8c',[0,.092,0],1.225*r,.052,H,50)
  c.ring('#fffbd0',[0,.096,0],1.105*r,.015,H,50)
  const selected=c.make(g,light,'active')
  const h=new Forms()
  h.ring('#fffcfa',[0,.154,0],1.304*r,.029,H,32)
  for(let j=0;j<4;j++){
    const q=tau*j/4+.3926
    h.jewel('#f9f9df',[1.313*r*Math.cos(q),.162,1.313*r*Math.sin(q)],[.086,.089,.086])
  }
  const aim=h.make(g,light,'aim')
  const foam=new Forms()
  for(const [x,z,s]of [[0,0,1.26],[.19,-.12,1.493],[-.08,.1,1.658]])foam.ring('#a6f5de',[x,-.671,z],r*s,.012,H,42)
  const ripples=foam.make(g,light,'ripples')
  const s1=shade(g,.692,.058,.22,'#4c2d4a',.036,-.021)
  const s2=shade(g,.43,.065,.185,'#56203d')
  shade(g,1.193,-.673,.23,'#0c3753')
  return {root:g,update(on,active,target,t,alpha){
    disks[0].visible=!on;disks[1].visible=on
    selected.visible=active;aim.visible=target
    selected.scale.setScalar(1+.019*Math.sin(t*3.0))
    aim.rotation.y=t*1.73
    ripples.scale.setScalar(.985+.035*Math.sin(t*2.7+lane))
    s1.material.opacity=.22*alpha;s2.material.opacity=.185*alpha
  }}
}
function pennon(f,x,y,z,h,col,dir=1){
  f.vase(oil,[x,y+.5*h,z],.036,.052,h,7)
  f.oval(gold,[x,y+h,z],.083)
  f.tile(col,[[0,0],[dir*h*.47,-h*.08],[dir*h*.23,-h*.153],[dir*h*.38,-h*.244],[0,-h*.217]],z,.027,null,[x,y+h*.95])
  star(f,[x+dir*.115*h,y+.842*h,z+.044],.051*h,lit)
}
function wind(f,rot,x,y,z,h,r,side){
  f.vase(stone,[x,y+h*.5,z],h*.169,h*.266,h,9)
  f.vase(indigo,[x,y+h*.774,z],h*.213,h*.2,h*.111,9)
  f.vase(clay,[x,y+h*1.112,z],.012,h*.307,h*.448,9)
  for(let i=0;i<3;i++)f.block(oil,[x+(i-1)*h*.089,y+h*.6,z+h*.193],[h*.029,h*.122,h*.07])
  const fan=new Forms()
  for(let k=0;k<5;k++){
    const q=tau*k/5
    fan.stick(oil,[0,0,0],[r*Math.cos(q),r*Math.sin(q),0],.036,.028)
    fan.tile(k%2?chalk:gold,[[r*.29,0],[r*.86,-r*.226],[r*.976,-r*.024],[r*.5,r*.065]],.017,.038,[0,0,q])
  }
  fan.oval(ochre,[0,0,.059],.122)
  rot.push([x,y+h*.897,z+h*.303,fan,side*.44])
}
function greenhouse(x,y,z,f){
  f.vase(creamColor,[x,y+.18,z],1.05,1.3,.373,10)
  f.vase(blue,[x,y+.729,z],1.033,1.026,.709,10)
  f.vase(gold,[x,y+1.105,z],1.03,1.045,.11,10)
  f.oval('#61b8ba',[x,y+1.089,z],[1.048,1.06,1.048])
  for(let i=0;i<10;i++){
    const q=tau*i/10
    f.stick(gold,[x,y+2.148,z],[x+.761*Math.sin(q),y+1.862,z+.761*Math.cos(q)],.043)
    f.stick(chalk,[x+1.059*Math.sin(q),y+.281,z+1.059*Math.cos(q)],[x+1.063*Math.sin(q),y+1.094,z+1.063*Math.cos(q)],.045)
  }
  f.jewel(gold,[x,y+2.23,z],[.167,.326,.161])
}
const creamColor='#f5d8ac'
export function surround(parent,site,wide){
  const rand=seed(8644+site.length)
  const g=group(parent),far=new Forms(),rock=new Forms(),shine=new Forms()
  const w=Math.min(wide,35),rot=[],parts=[]
  const mode=site==='house'?3:site==='mill'?1:site==='reef'?2:0
  for(const d of [-1,1]){
    const a=d*Math.max(5.04,w*.399)
    // The near corner is a handful of tall, faceted crystals and a wooden pier.
    const c=d*(w*.497),z=5.14
    for(let j=0;j<14;j++){
      const x=c+d*rand()*2.5-d*.59,Z=z+rand()*3-.21
      const h=rand()*1.446+.852
      rock.vase(j%3===0?copper:edge,[x,h*.49-1.03,Z],.628,.72,h,6)
      rock.vase(j%2?rose:stone,[x,h-.955,Z],.645,.661,.21,6)
      if(j%2===0)scatter(rock,[x,h-.884,Z],.58+rand()*.86,mode===2?'#954990':blue,mode===2?'#feaaa6':mint)
    }
    for(let i=0;i<9;i++){
      const x=a+(i-4)*.357*d
      const h=.688+rand()*.727
      far.vase(i%3===0?'#c58270':'#b97574',[x,-.716,-5.44],.578,.684,h,7)
      far.vase('#f6c496',[x,h*.5-.653,-5.44],.588,.607,.186,7)
    }
    if(mode===1||mode===0&&d===-1)wind(far,rot,a,-.183,-5.48,1.74,mode===1?1.13:.92,d)
    if(mode===3)greenhouse(a,-.295,-5.11,far)
    if(mode===2||mode===0&&d===1){
      for(let j=0;j<4;j++)scatter(far,[a+(j-1.5)*d*.52,-.382,-5.412+j*.145],1.31+rand()*1.079,mode===2?'#915897':'#687dad',mode===2?'#ee9da8':'#fa8593')
      pennon(far,a-d*1.24,-.18,-5.08,1.742,clay,d)
    }else pennon(far,a+d*1.13,-.261,-5.02,1.24,clay,d)
    // Small staggered landing posts, mooring ropes and far-side settlements.
    if(w>11){
      for(let i=0;i<6;i++){
        const x=(w*.506-i*.386)*d
        rock.block(i%2?'#d27c55':'#cc7255',[x,-.154,3.1+i*.152],[.377,.15,.914],[0,.125*d,0])
        for(let u of [-1,1])rock.vase('#473148',[x,-.577,3.1+i*.152+u*.299],.048,.062,.786,8)
      }
      let cable=[]
      for(let i=0;i<3;i++){
        const x=d*(w*.516-.911*i),h=.721+rand()*.155,z1=2.982+.39*i
        rock.vase('#663451',[x,-1+h,z1],.089,.098,h*2,9)
        rock.vase(gold,[x,-1+2*h,z1],.106,.096,.08,9)
        cable.push([x,-1+2*h-.146,z1])
        if(i!==2)cable.push([x-d*.456,-1+2*h-.393,z1+.161])
        if(i===2&&w>16)pennon(rock,x,-1+2*h,z1,1.24,d<0?clay:blue,-d)
      }
      rock.path('#953f45',cable,.026)
    }
    const cove=new Forms()
    for(let i=0;i<23;i++){
      const x=d*(1.91+.356*i),z1=-7.01-rand()*.53
      const h=.21+rand()*.49
      cove.vase('#c78a85',[x,-.569,z1+.015],.494,.551,.285,8)
      cove.vase('#edaf92',[x,-.402,z1+.015],.456,.494,.070,8)
      cove.block(i%2?'#f1bc98':'#ffc99d',[x,-.343+h*.5,z1],[.34,h,.272])
      cove.vase(i%3?'#ca8681':'#ce8580',[x,-.345+h+.088,z1],.01,.278,.22,4,[0,.78,0])
      cove.block('#be7774',[x,-.302+h*.57,z1+.143],[.10,.137,.029])
      if(i%2===0)cove.facet('#a76877',[x-.08,-.317,z1+.22],[.197,.308,.151])
      if(i>7&&i%6===2){
        cove.vase('#dc997e',[x,.063,z1-.256],.18,.23,1.569,8)
        cove.vase('#ba6a69',[x,1.036,z1-.256],.02,.287,.593,8)
        cove.block('#aa6460',[x,.563,z1-.086],[.065,.167,.042])
      }
    }
    cove.make(g,light,'faded port')
    for(let i=0;i<16;i++){
      const x=a+d*(rand()-.5)*2.756,z0=-5.09+rand()*.256
      const sz=rand()*.24+.126
      far.facet(i%4===0?'#80ac86':'#48697c',[x,.092,z0],[sz*1.2,sz,sz*1.153],[.15,.273,.053],1)
      if(i%5===0)far.jewel('#ffb034',[x,.093+sz,z0],[.081,.141,.07])
    }
    for(let i=0;i<3;i++){
      const r=.79+i*.18
      for(let j=0;j<2;j++){
        shine.ring('#ace5d2',[a+d*(j===0?-.87:.751),-.971,-5.47],r,.011,H)
      }
    }
    for(let i=0;i<14;i++){
      let x=d*(w*.215+rand()*w*.333),z1=(rand()-.5)*9.25
      if(z1>3.9||Math.abs(x)<(w<11?3.65:3.18))continue
      const s=rand()*.21+.055
      rock.facet(i%2?'#50a399':'#716e91',[x,-.622,z1],[s*1.25,s*.93,s],[.14,.2,i])
      shine.ring('#9fdfd5',[x,-.641,z1],s*1.524,.011,H,13)
    }
  }
  far.make(g,velvet,'far bank')
  rock.make(g,velvet,'the docks')
  shine.make(g,light,'shore foam')
  for(const [x,y,z,fan,speed]of rot){
    const q=group(g,x,y,z)
    fan.make(q,velvet,'cloth and timber')
    parts.push([q,speed])
  }
  for(let i=0;i<21;i++){
    const q=group(g,(rand()-.5)*w,-.62,rand()*12-6)
    const m=new Forms()
    star(m,[0,0,0],.035+.057*rand(),'#fffed1')
    m.make(q,light,'sun glint')
    parts.push([q,0,i*.52])
  }
  return t=>{
    for(const [part,speed,offset]of parts){
      if(speed)part.rotation.z=speed*t
      else part.scale.setScalar(.01+.877*Math.max(0,Math.sin(offset+1.437*t))**5)
    }
  }
}
