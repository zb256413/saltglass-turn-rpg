/* Geometry construction for the Saltglass model kit.
 * Bake transforms and vertex colours per articulated piece. Index buffers stay shared inside each piece.
 * All values are local metres, y up, faces toward camera +z when the piece is at rest. */
import * as T from '../vendor/three.module.min.js'
export {T}
const {Vector3:V,Matrix4:M,Quaternion:Q,Euler:E}=T
const geo=new Map()
function base(key,make){
  if(!geo.has(key))geo.set(key,make())
  return geo.get(key)
}
export const tau=2*Math.PI
export const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.08})
export const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
export const velvet=new T.MeshLambertMaterial({vertexColors:true})
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  if(parent)parent.add(g)
  return g
}
export function ink(hex){
  return new T.Color(hex)
}
function quat(a){
  if(a?.isQuaternion)return a
  if(!Array.isArray(a))return new Q()
  return new Q().setFromEuler(new E(...a,'XYZ'))
}
const unit=new V(1,1,1),up=new V(0,1,0)
export class Forms {
  constructor(){
    this.xy=[];this.norm=[];this.rgb=[];this.idx=[]
  }
  add(shape,coat,xyz,dims,rotate){
    const color=coat?.isColor?coat:ink(coat)
    const s=Array.isArray(dims)?new V(...dims):unit.clone().multiplyScalar(dims)
    const mat=new M().compose(new V(...xyz),quat(rotate),s)
    const normalMat=new T.Matrix3().getNormalMatrix(mat)
    const p=new V(),start=this.xy.length/3
    const {normal:n,position:a}=shape.attributes
    for(let j=0;j<a.count;j++){
      p.fromBufferAttribute(a,j).applyMatrix4(mat)
      this.xy.push(p.x,p.y,p.z)
      p.fromBufferAttribute(n,j).applyNormalMatrix(normalMat)
      this.norm.push(p.x,p.y,p.z)
      this.rgb.push(color.r,color.g,color.b)
    }
    const index=shape.index
    for(let j=0;j<(index?index.count:a.count);j++)this.idx.push(start+(index?index.getX(j):j))
    return this
  }
  oval(col,p,sz,r,n=16){
    return this.add(base('o'+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*.65|0))),col,p,sz,r)
  }
  facet(col,p,sz,r,l=0){
    return this.add(base('i'+l,()=>new T.IcosahedronGeometry(1,l)),col,p,sz,r)
  }
  jewel(col,p,sz,r){
    return this.add(base('j',()=>new T.OctahedronGeometry(1)),col,p,sz,r)
  }
  block(col,p,sz,r){
    return this.add(base('b',()=>new T.BoxGeometry()),col,p,sz,r)
  }
  vase(col,p,rt,rb,h,n=16,r){
    const rad=Math.max(rt,rb),a=rt/rad,b=rb/rad
    return this.add(base('v'+[a,b,n].join('-'),()=>new T.CylinderGeometry(a,b,1,n)),col,p,[rad,h,rad],r)
  }
  stick(col,p0,p1,ra,rb=ra,n=10){
    const a=new V(...p0),b=new V(...p1),to=b.clone().sub(a)
    return this.vase(col,a.lerp(b,.5).toArray(),rb,ra,to.length(),n,new Q().setFromUnitVectors(up,to.normalize()))
  }
  ring(col,p,r,t,rot,n=26){
    const q=t/r
    return this.add(base('r'+q+'-'+n,()=>new T.TorusGeometry(1,q,7,n)),col,p,r,rot)
  }
  path(col,ps,r,n=6){
    const curve=new T.CatmullRomCurve3(ps.map(p=>new V(...p)))
    const tube=new T.TubeGeometry(curve,Math.max(6,ps.length*2),r,n,false)
    this.add(tube,col,[0,0,0],1)
    tube.dispose()
    return this
  }
  tile(col,pts,z,h,rot,at=[0,0]){
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
    s.closePath()
    const plate=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,steps:1})
    this.add(plate,col,[at[0],at[1],z],1,rot)
    plate.dispose()
    return this
  }
  make(parent,mat=paint,name='model'){
    const g=new T.BufferGeometry()
    for(const [k,value]of [['position',this.xy],['normal',this.norm],['color',this.rgb]]){
      g.setAttribute(k,new T.Float32BufferAttribute(value,3))
    }
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    mesh.name=name
    parent.add(mesh)
    return mesh
  }
}
export const H=[-Math.PI/2,0,0]
export const AX=[Math.PI/2,0,0]
export function star(f,p,size,col='#ffe082',n=4){
  const points=Array.from({length:2*n},(_,i)=>{
    const q=i*Math.PI/n
    return [Math.sin(q)*(i%2?.37:1)*size,Math.cos(q)*(i%2?.37:1)*size]
  })
  f.tile(col,points,p[2],.032,null,p)
}
export function seed(n){
  return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}
}
export function clearModels(root){
  const trash=new Set()
  root.traverse(node=>{
    if(node.geometry&&!node.userData.keep)trash.add(node.geometry)
    if(node.material&&node.userData.once)trash.add(node.material)
  })
  for(const thing of trash)thing.dispose()
  root.clear()
}
