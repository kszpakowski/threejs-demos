import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from '../instances.js'
import {frondGeometry} from '../ferns.js'
import {textureSurface} from '../surfaces.js'
import {cutoutLeaf,heartBlade} from './foliage.js'
import {grove} from './timberline.js'
import {crownSprays,branchPlan,fork} from './crowns.js'
import {branchBatches} from './limbs.js'
import {elevation,trailZ} from './stationGround.js'
import {world} from './stationLayout.js'

export function stationForest(group,redraw){
  let seed=41474
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const fern=batch(group,frondGeometry(),'leaf',true)
  const blade=batch(group,heartBlade(),'leaf',true)
  const wood=grove(group),limbs=branchBatches(group,batch)
  const sprays=crownSprays(group,batch,redraw)
  const twig=batch(group,new T.CylinderGeometry(1,1.08,1,11,3),'post')
  const stone=batch(group,new T.DodecahedronGeometry(1,0),'rock')
  const litter=batch(group,new T.OctahedronGeometry(1),null)
  const green=()=>new T.Color().setHSL(0.19+0.094*rnd(),0.39+0.26*rnd(),0.063+0.153*rnd())
  const trees=[]
  for(let i=0;i<1220;i++){
    const x=23.16+rnd()*21,z=trailZ(x)+(rnd()-0.5)*26
    const y=elevation(x,z)
    const margin=Math.max(Math.abs(z-trailZ(x))-1.28-5.8*T.MathUtils.smoothstep(x,23,26.4),x-38.4)
    if(margin<0||Math.hypot(x-27.5,z-19.5)<5.2)continue
    if(margin>1.3 && trees.length<120 && !trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.36)){
      trees.push({x,z})
      const h=7+10*rnd(),r=0.1+0.21*rnd(),lean=(rnd()-0.5)*0.19
      const color=new T.Color().setHSL(0.087+rnd()*0.06,0.22,0.058+0.06*rnd())
      const host=wood(color,x-0.5*h*Math.sin(lean),y+h/2-0.41,z,r,h,r,0,0,lean)
      for(const b of branchPlan(h,rnd))fork(limbs,sprays,color,green,host(b.t),b.a,b.tilt,b.length,r)
      for(let j=0;j<12;j++){
        const s=1.5+2.2*rnd()
        sprays(green(),...host(0.97).toArray(),s,s,s,rnd()+0.48,j*2.4,rnd()-0.5)
      }
    }
    const l=margin>1.5?0.76+rnd()*1.84:0.31+0.52*rnd()
    for(let k=0;k<6;k++){
      const s=l*(0.6+rnd()*0.53)
      const plant=l>0.95?sprays:i%2?fern:blade
      plant(green(),x,y-0.05,z,s,s,s,k*0.19-0.47,i+k*2.4,rnd()-0.5)
    }
  }
  // Shifted layers behind the clearing block low sky gaps between mature stems.
  for(let i=0;i<580;i++){
    const x=23.3+21*rnd(),z=trailZ(x)+(rnd()-0.5)*29
    if(x<39 && Math.abs(z-trailZ(x))<9.2 || Math.hypot(x-27.5,z-19.5)<5.4)continue
    const y=elevation(x,z)+rnd()*6.2
    for(let k=0;k<6;k++){
      const s=1.6+2.6*rnd()
      sprays(green(),x,y-0.65,z,s,s,s,rnd()*1.35,2.4*k+i,rnd()-0.5)
    }
  }
  for(let i=0;i<2300;i++){
    const x=23.08+15.2*rnd(),z=trailZ(x)+14*(rnd()-0.5)
    const y=elevation(x,z),s=0.025+0.084*rnd()
    if(i%5===0)stone(0x65594b,x,y,z,s*0.64,s*0.26,s*0.52,0,i)
    else litter([0x95712e,0x63492f,0x7d7931,0x473423][i%4],x,y+0.009,z,s*0.46,0.008,s,rnd()*0.22,i*1.52)
  }
  // Last timber risers and a hand line follow the approach to the clearing.
  for(let i=0;i<92;i++){
    const x=23.42+4.14*rnd(),z=trailZ(x)+(i%2?1:-1)*(2.12+rnd()*1.34)
    if(i%2&&x>25.4)continue
    for(let k=0;k<8;k++){
      const l=0.28+0.61*rnd()
      fern(green(),x,elevation(x,z)-0.055,z,l,l,l,k*0.17-0.44,i+k*2.39,rnd()*0.32)
    }
  }
  const posts=[],risers=[]
  for(let i=0;i<4;i++){
    const x=24.18+i*0.53,z=trailZ(x)
    const points=[]
    for(let j=-5;j<=5;j++){
      const px=x-j*.177,pz=z+j*.133
      points.push(new T.Vector3(px,elevation(px,pz)-0.023-0.084*(j/5)**6,pz))
    }
    risers.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.083,10))
    if(i!==1){
      const px=x-.87,pz=z+.76,py=elevation(px,pz)
      twig(0x736044,px,py+.404,pz,.085,1.04,.085)
      posts.push(new T.Vector3(px,py+.79,pz))
    }
  }
  const timber=new T.MeshStandardMaterial({color:0x71503a})
  textureSurface(timber,'post')
  group.add(new T.Mesh(mergeGeometries(risers),timber))
  const lines=[]
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i],mid=a.clone().lerp(b,0.5)
    mid.y-=0.075
    lines.push(new T.TubeGeometry(new T.CatmullRomCurve3([a,mid,b]),18,0.024,8))
  }
  const cord=new T.MeshStandardMaterial({color:0x9c8359})
  textureSurface(cord,'tie')
  group.add(new T.Mesh(mergeGeometries(lines),cord))
  wood.finish()
  limbs.finish()
  sprays.finish()
  twig.finish()
  stone.finish()
  litter.finish()
  cutoutLeaf(fern.finish(),'fern')
  cutoutLeaf(blade.finish(),'heart')
}
