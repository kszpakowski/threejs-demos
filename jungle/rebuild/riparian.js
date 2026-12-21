import { heartBlade,cutoutLeaf } from './foliage.js'
import * as T from 'three'
import { rootNetwork,surfaceProbe } from './attachments.js'
import { batch } from '../instances.js'
import { frondGeometry } from '../ferns.js'

// Sample the actual displaced faces. Keep the anchors in world space when orbiting.
export function colonize(group,rocks){
  let seed=873
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const hit=surfaceProbe([rocks])
  const plants=batch(group,frondGeometry(),'leaf',true)
  const hearts=batch(group,heartBlade(),'leaf',true)
  plantPatches(hit,plants,hearts,rnd)
  for(const [batch,kind] of [[plants,'fern'],[hearts,'heart']]){
    const mesh=batch.finish()
    mesh.name='Cascade '+kind
    cutoutLeaf(mesh,kind)
  }

  const {branch,finish}=rootNetwork(group)
  for(let j=0;j<8;j++){
    let path=[]
    for(let k=0;k<=32;k++){
      const t=k/32
      const x=-0.52+3.26*t+0.11*Math.sin(t*12)+0.04*Math.sin(t*33)
      const fork=(j%2?1:-1)*0.18*j*Math.max(0,0.84-t)
      const y=0.52+3.48*t+0.22*Math.sin(t*6)+fork+0.06*Math.sin(j+t*17)
      const site=hit(x,y,2,0,0,-1)
      const radius=j===0?0.054:0.012+0.009*Math.sin(j*3.4)
      if(!site){
        branch(path,radius)
        path=[]
        continue
      }
      const inset=0.29*(1-T.MathUtils.smoothstep(Math.min(t,1-t),0,0.11))
      path.push(site.p.addScaledVector(site.n,0.021-inset))
      if(k===32)branch(path,radius)
    }
  }
  finish()
  // Fallen leaves lie tangent to upward faces. Avoid the active channels.
  const leaf=new T.PlaneGeometry(2,2,6,2)
  const pos=leaf.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getY(i)*(1-x*x)
    pos.setXYZ(i,x,0.24*x*x+0.13*Math.abs(z),z)
  }
  leaf.computeVertexNormals()
  const bits=batch(group,leaf,null,true)
  const gravel=batch(group,new T.DodecahedronGeometry(1),'rock')
  const up=new T.Vector3(0,1,0)
  for(let i=0;i<685;i++){
    const site=i<80?hit(3.82+rnd()*1.04,1.05,1.48+rnd()*0.91,0,-1,0)
      :hit(0.3+5.7*rnd(),6.2,3.48-7.75*rnd(),0,-1,0)
    if(!site||site.n.y<0.46||site.p.y<0.08)continue
    const {p,n}=site
    // Let a few small leaves catch on the exposed ridge between the two outlets.
    const divider=p.x>2.88&&p.x<3.41&&p.z>0&&i%3===0
    if(!divider&&p.x>1.7&&p.x<4.42&&p.z<0.8&&p.y<1.45)continue
    p.addScaledVector(n,0.009)
    const q=new T.Quaternion().setFromUnitVectors(up,n)
    q.multiply(new T.Quaternion().setFromAxisAngle(up,rnd()*6.28))
    const e=new T.Euler().setFromQuaternion(q,'YXZ')
    const r=(0.018+0.042*rnd())*(divider?0.73:1)
    if(p.x>4.94 && p.z>0 && i%4===0){
      gravel(0x70614c,p.x,p.y,p.z,r,r*0.66,r*0.88,e.x,e.y,e.z)
    }
    bits(i%3?0x815833:0xb68f58,p.x,p.y,p.z,r,r,r*0.47,e.x,e.y,e.z)
  }
  bits.finish()
  gravel.finish()
}

// Each rosette has one growth habit. Probe a second crevice for a
// neighbouring species, retaining a full single plant when the ray misses.
function plantPatches(hit,plants,hearts,rnd){
  const roots=[]
  for(let i=0;i<165;i++){
    const right=i%2
    const a=rnd(),b=rnd()
    const u=right?3.55-b*5.1:0.13+2.55*a
    const v=right?0.39+a*2.9:1.42+2.24*b
    function probe(offset){
      const site=right?hit(3.55,v,u+offset,1,-0.23,0):hit(u+offset,v,2,0,-0.09,-1)
      if(!site)return
      const {p,n}=site
      if(n.y<0.03||p.y<0.35||right&&p.x<4.64||!right&&p.y<1.6)return
      if(roots.some(q=>q.distanceToSquared(p)<(offset?0.24:0.49)**2))return
      roots.push(p)
      return p
    }
    const root=probe(0)
    if(!root)continue
    const neighbor=i%7===2&&i%5!==1&&probe(0.31)
    const size=(right?0.8:0.69)*(0.56+0.69*rnd())*(right&&root.z<0.7?0.57:1)
    function rosette(p,broad,count){
      const blade=broad?hearts:plants
      for(let j=0;j<count;j++){
        const l=size*(0.6+rnd()*0.64)
        const tint=new T.Color().setHSL(0.213+rnd()*0.085,0.39+rnd()*0.26,0.077+0.15*rnd())
        const pitch=(broad?0.59:0.86)-j/(count-1)+0.27*Math.sin(i*3.1)
        blade(tint,p.x,p.y-0.014,p.z,l*(broad?0.86:1.32+0.26*Math.sin(i)),l,l,pitch,j*2.4+rnd()*0.45+i,0.4-rnd()*0.8)
      }
    }
    rosette(root,i%5===1,neighbor?5:10)
    if(neighbor)rosette(neighbor,true,5)
  }
}
