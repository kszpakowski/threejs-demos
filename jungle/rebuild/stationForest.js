import {maps} from '@jungle/three-assets/maps'
import {finishTimbers} from './banks.js'
import {timberGeometry,litterBlade} from '@jungle/three-assets/riverTerrain'
import * as T from 'three'
import {trailSteps} from '@jungle/three-assets/steps'
import {batch} from '../instances.js'
import {frondGeometry} from '../ferns.js'
import {textureSurface} from '../surfaces.js'
import {cutoutLeaf,heartBlade} from './foliage.js'
import {grove} from './timberline.js'
import {crownSprays,branchPlan,fork} from './crowns.js'
import {branchBatches} from './limbs.js'
import {elevation,trailZ} from './stationGround.js'
import {world,origin,yaw} from './stationLayout.js'

export function stationForest(group,redraw,soil){
  const first=group.children.length
  let seed=41474
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const fern=batch(group,frondGeometry(),'leaf',true)
  const blade=batch(group,heartBlade(),'leaf',true)
  const wood=grove(group),limbs=branchBatches(group,batch)
  const sprays=crownSprays(group,batch,redraw)
  const stone=batch(group,new T.DodecahedronGeometry(1,0),'rock')
  const litter=batch(group,litterBlade(false),null,true)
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
    else litter([0x95712e,0x63492f,0x7d7931,0x473423][i%4],x,y+0.009,z,s,s*.52,s*.46,rnd()*0.22,i*1.52)
  }
  for(let i=0;i<92;i++){
    const x=23.42+4.14*rnd(),z=trailZ(x)+(i%2?1:-1)*(2.12+rnd()*1.34)
    if(i%2&&x>25.4)continue
    for(let k=0;k<8;k++){
      const l=0.28+0.61*rnd()
      fern(green(),x,elevation(x,z)-0.055,z,l,l,l,k*0.17-0.44,i+k*2.39,rnd()*0.32)
    }
  }
  // Separate seed keeps the forest canopy fixed while the clearing fills in.
  seed=81453
  for(const [u,v,size] of [
    [-4.3,1.9,1.12],[-3.4,1.8,.59],[-2.2,1.55,.46],[-1.44,1.65,.32],
    [1.71,1.5,.36],[2.43,1.44,.55],[3.32,1.82,.48],[3.93,1.48,.55],
    [4.67,1.85,.77],[5.49,1.44,.69],[5.86,2.25,.84],[-4.7,4.1,1.26]
  ]){
    for(let i=0;i<5;i++){
      const {x,z}=world(u+.5*(rnd()-.5),0,v+.38*rnd())
      for(let j=0;j<9;j++){
        const s=size*(.35+.68*rnd())
        fern(new T.Color().setHSL(.207+.052*rnd(),.49,.15+.13*rnd()),
          x,elevation(x,z)-.024,z,s,s,s,rnd()*.8-.32,j*2.4+i,rnd()*.3)
      }
    }
  }
  // Small runners colonize the margins, leaving a worn route up the middle.
  for(let i=0;i<930;i++){
    const u=rnd()*11-5,v=1.5+rnd()*7
    if(Math.abs(u-.24+.45*(v-2))<1.17+.28*Math.sin(v*3))continue
    const radius=.08+rnd()*.31
    for(let j=0;j<8;j++){
      const {x,z}=world(u+radius*(rnd()-.5),0,v+radius*(rnd()-.5))
      if(Math.abs(z-trailZ(x))<.84 && x<26)continue
      const s=(.025+.075*rnd())*(.62+radius)
      blade(new T.Color().setHSL(.18+.075*rnd(),.42,.08+.12*rnd()),
        x,elevation(x,z)-.013,z,s*.58,s,s,-.22-.68*rnd(),j*2.4+i,0)
    }
  }
  // Fallen leaves collect along the edge of the worn trail.
  for(let i=0;i<510;i++){
    const x=23.5+5.9*rnd(),side=i%2?1:-1
    const z=trailZ(x)+side*(.14+1.93*Math.sqrt(rnd()))
    const size=.032+.08*rnd()
    litter([0x856121,0x563119,0x776b25,0x432619][i%4],x,elevation(x,z)+.006,z,
      size,.5*size,.43*size,.12*rnd(),6.28*rnd(),.18*rnd())
  }
  // Last timber risers and a hand line follow the approach to the clearing.
  const logs=batch(group,timberGeometry(),null)
  const steps=trailSteps({trailZ,elevation,
    post:(color,x,y,z)=>logs(0xa58c69,x,y,z,1.94,1.23,1.94),
    log(x,y,z,turn,span,slope,i){
      // Rotate the long local Y axis across the path, retaining the
      // measured crossfall between the two buried ends.
      const r=[1.86,1.68,1.97,1.78][i]
      logs(i%2?0xb49b77:0xa98c69,x,y+.012,z,r,2*span*Math.hypot(1,slope),r,
        0,turn,Math.atan(slope)-Math.PI/2)
    }
  })
  finishTimbers(logs)
  const timber=new T.MeshStandardMaterial({color:0x71503a})
  textureSurface(timber,'trailRiser')
  group.add(new T.Mesh(steps.timber,timber))
  // Continue the station soil and its verge coordinate across every tread.
  const {position,uv}=steps.beds.attributes
  for(let i=0;i<position.count;i++){
    uv.setX(i,.5+(position.getZ(i)-trailZ(position.getX(i)))/18.48)
  }
  group.add(new T.Mesh(steps.beds,soil))
  const cord=new T.MeshStandardMaterial({color:0x9c8359})
  textureSurface(cord,'trailCord')
  group.add(new T.Mesh(steps.cord,cord))
  wood.finish()
  limbs.finish()
  sprays.finish()
  stone.finish()
  Object.assign(litter.finish().material,maps('litter'),{alphaTest:.4,roughness:.85})
  cutoutLeaf(fern.finish(),'fern')
  cutoutLeaf(blade.finish(),'heart')
  // The rear canopy used to grow through the hidden volume. Cull only
  // intersecting instances after placement to retain the seed downstream.
  const frame=new T.Matrix4().makeRotationY(yaw).setPosition(origin).invert()
  const clear=new T.Box3(new T.Vector3(-3.48,.72,-5.03),new T.Vector3(3.48,3.68,0))
  const mat=new T.Matrix4(),bounds=new T.Box3()
  for(const mesh of group.children.slice(first)){
    if(!mesh.isInstancedMesh)continue
    mesh.geometry.computeBoundingBox()
    let count=0
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,mat)
      if(bounds.copy(mesh.geometry.boundingBox).applyMatrix4(mat.premultiply(frame)).intersectsBox(clear))continue
      if(count!==i){
        mesh.getMatrixAt(i,mat)
        mesh.setMatrixAt(count,mat)
        if(mesh.instanceColor)mesh.instanceColor.copyAt(count,mesh.instanceColor,i)
      }
      count++
    }
    mesh.count=count
  }
}
