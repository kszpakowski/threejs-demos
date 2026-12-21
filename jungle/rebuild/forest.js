import {trailZ,underClearing} from './stationGround.js'
import {trailDetails} from './trailDetails.js'
import {highlands} from './highlands.js'
import {branchBatches} from './limbs.js'
import { grove } from './timberline.js'
import { broadBlade,palmFrond } from './botany.js'
import { textureSurface } from '../surfaces.js'
import * as T from 'three'
import { batch } from '../instances.js'
import { branchPlan,crownSprays,fork } from './crowns.js'
import { frondGeometry,fernMask } from '../ferns.js'
import { leafMask } from '../leafMask.js'
import { pathY,pathZ } from './layout.js'
import { surfaceProbe,rootNetwork } from './attachments.js'
import { shots } from './cameras.js'

// Reserve a clear volume around every survey station at planting time. Use
// each transformed blade's extent so long branches cannot reach into a lens.
// The same instances remain visible from all cameras and in reflections.
function planting(scene,geometry,kind,doubleSided=false){
  const add=batch(scene,geometry,kind,doubleSided)
  geometry.computeBoundingSphere()
  const sphere=new T.Sphere(),object=new T.Object3D()
  const clearances=shots.map(([,eye],i)=>new T.Sphere(new T.Vector3(...eye),
    i===5||i===6?3.37:i===0||i===1||i===7?3.7:1.04))
  function place(tint,x,y,z,sx,sy,sz,rx,ry,rz){
    object.position.set(x,y,z)
    object.scale.set(sx,sy,sz)
    object.rotation.set(rx,ry,rz,'YXZ')
    object.updateMatrix()
    sphere.copy(geometry.boundingSphere).applyMatrix4(object.matrix)
    // Keep near-bank crowns below the lowest ray from the two pool views.
    if(z>10 && z<19 && Math.abs(x)<5.5 && sphere.center.y+sphere.radius>5.8-0.60*(18.7-z))return
    if(x>22 && Math.abs(z-trailZ(x))<13)return
    if(z< -8.7 && Math.abs(x-7)<3.95 && sphere.center.y-sphere.radius<10.5)return
    const lowBank=z>10 && sphere.center.y+sphere.radius<3.6
    if(!lowBank&&clearances.some(area=>area.intersectsSphere(sphere)))return
    add(tint,x,y,z,sx,sy,sz,rx,ry,rz)
  }
  place.finish=add.finish
  return place
}


export function forest(scene,redraw,cliff,trails) {
  let seed=2983
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const trunks=grove(scene)
  const hosts=[]
  const ledge=surfaceProbe([cliff])
  const climbers=rootNetwork(scene)
  const fern=planting(scene,frondGeometry(),'leaf',true)
  const limbs=branchBatches(scene,planting)
  const palm=batch(scene,palmFrond(),'leaf',true)
  const leaf=planting(scene,broadBlade(),'leaf',true)
  const shoots=crownSprays(scene,planting,redraw)
  const color=(shade=1)=>new T.Color().setHSL(0.178+0.13*rnd(),0.34+0.39*rnd(),(0.042+0.13*rnd())*shade)
  function bush(x,y,z,l,n=10){
    const d=Math.abs(x)-6
    if(d>2&&d<13&&Math.abs(z-pathZ(d,Math.sign(x)))<2.65)l*=0.43
    for(let i=0;i<n;i++){
      const s=l*(0.6+rnd()*0.64)
      const blade=i%3?leaf:fern
      blade(color(),x,y,z,s*(0.68+0.27*Math.sin(i*4.8)),s,s,rnd()*1.34-0.97,2.4*i,rnd()-0.5)
    }
  }
  function tree(x,y,z,h,r) {
    if (z>5 && z<15 && Math.abs(x)<11) return
    if(x>22 && Math.abs(z-trailZ(x))<13)z=trailZ(x)+(z<trailZ(x)?-14:14)
    // Shift deep woodland stems out of the trail even when they start below
    // the bank. Include trunk lean at the elevation of the path.
    const d=Math.abs(x)-6
    if(d>0){
      const center=pathZ(d,Math.sign(x))
      const margin=1.65+0.12*Math.max(0,pathY(d)-y)+r
      if(Math.abs(z-center)<margin)z=center+(z>center?margin:-margin)
    }
    if(z< -6 && x> -3 && x<8.5){
      h*=0.52+0.22*Math.sin(5.3*x+z)
    }
    const lean=0.41*(rnd()-0.5)
    // Check the trunk at eye level, including its lean, before placing limbs.
    for(const [,eye] of shots){
      const offset=T.MathUtils.clamp(eye[1]-y,0,h)*Math.tan(lean)
      if(Math.hypot(x-offset-eye[0],z-eye[2])<2.1+r){
        x=eye[0]+Math.sign(x)*(2.2+r)+offset
      }
    }
    if(z< -9.5 && z> -22 && Math.abs(x-7)<4.4)x=7+(x<7?-1:1)*(4.7+0.29*Math.abs(x-7))
    // Roots at the rear of the falls belong on the cap rock. Preserve
    // the crown elevation where possible when raising the trunk base.
    if(z< -6 && z> -14 && x> -3 && x<8.5){
      const site=ledge(x,12,z,0,-1,0)
      if(site && site.p.y>y){
        h=Math.max(2.1,h-(site.p.y-y))
        y=site.p.y
      }
    }
    // Place roots above the new passage while retaining the canopy height.
    // The last bend meets the taller chamber roof. Allow for the buried
    // trunk foot and keep attached limbs above the vault too.
    const cap=5.4+3.45*T.MathUtils.smoothstep(-z,16,18.3)
    if(z< -10 && z> -21 && x< -2 && x> -16 && y<cap){
      h=Math.max(2.1,h+y-cap)
      y=cap
    }
    // Keep placement randomness independent of the number of branches.
    const state=seed
    const bark=new T.Color().setHSL(0.063+rnd()*0.076,0.24+rnd()*0.28,0.027+rnd()*0.088)
    const attach=trunks(bark,x-h*0.5*Math.sin(lean),y+h*0.5-0.35,z,r*0.68,h+0.7,r*0.68,0,0,lean)
    const offset=z-pathZ(d,Math.sign(x))
    if(y>=5&&d>3.7&&d<13.2&&Math.abs(offset)<3.7)
      hosts.push({x,z,r,h,attach,offset})
    // Anchor a few climbing vines on the sampled trunk axis. Keep the
    // main tree seed unchanged so the survey cameras retain clear paths.
    if(r>0.17&&Math.abs(x)<17&&Math.abs(z)<9&&Math.sin(x*13+z*4)>0.21){
      const path=[]
      for(let k=0;k<=24;k++){
        const f=k/24,t=0.026+f*0.38,angle=11*f+z
        const point=attach(t)
        const radius=r*(0.78-0.18*f)*Math.min(1,6*f,7*(1-f))
        point.x+=Math.cos(angle)*radius
        point.z+=Math.sin(angle)*radius
        path.push(point)
        if(k%2===0&&k>2&&k<23){
          const l=0.22+0.21*Math.sin(angle*5)**2
          leaf(0x56722e,point.x,point.y,point.z,l*0.76,l,l,0.2+0.41*Math.cos(angle),1.57-angle,0.36)
        }
      }
      climbers.branch(path,0.022,true,38)
    }
    for(const {t,a,tilt,length} of branchPlan(h,rnd)){
      fork(limbs,shoots,bark,color,attach(t),a,tilt,length,r)
    }
    seed=state
    for(let j=0;j<14;j++){
      const sz=1.1+rnd()*1.75
      const angle=2.4*j
      shoots(color(),x-h*Math.sin(lean)+1.2*Math.sin(angle),y+h-1.6*rnd(),z+1.2*Math.cos(angle),
        sz,sz,sz,0.22+1.68*rnd(),angle,rnd()-0.5)
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<75;i++){
      const d=0.25+15.2*rnd()
      const x=s*(6+d),z=pathZ(d,s)+(i%2?1:-1)*(1.36+rnd()*5.38)
      if(d<4.4 && Math.abs(z)<5.4)continue
      tree(x,pathY(d),z,6.7+7.5*rnd(),0.08+0.28*rnd())
      bush(x,pathY(d)+0.4,z,1.1)
    }
    for(let i=0;i<88;i++){
      const d=0.17+12*rnd(),z=pathZ(d,s)+(i%2?1:-1)*(1.41+1.52*rnd())
      if(d<4.2 && Math.abs(z)>1.65)continue
      bush(s*(6+d),pathY(d)+0.12,z,0.3+0.5*rnd(),9)
    }
    for(let i=0;i<27;i++)tree(s*(13+rnd()*8),2.5,rnd()*20-7,10+6*rnd(),0.3)
    for(let i=0;i<38;i++)tree(s*(6.8+6*rnd()),0.2,12+10*rnd(),10+5*rnd(),0.34)
  }
  const savedSeed=seed
  // The river bends out of sight behind a low, wooded bank.
  function shoreHeight(x,z){
    const edge=10.72+0.006*x*x+0.22*Math.sin(1.7*x)+0.13*Math.cos(x*3)
    const rise=T.MathUtils.smoothstep(z-edge,-0.65,5.6)
    return -0.28+3.45*rise+0.26*Math.sin(x*1.23+z)*rise+0.12*Math.cos(x*3-z*2)
  }
  const ridge=new T.PlaneGeometry(54,22,180,84).rotateX(-Math.PI/2).translate(0,0,20)
  const p=ridge.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,shoreHeight(p.getX(i),p.getZ(i)))
  ridge.computeVertexNormals()
  const shore=new T.Mesh(ridge,new T.MeshStandardMaterial({color:0x39402a}))
  textureSurface(shore.material,'trail')
  scene.add(shore)
  for(let i=0;i<75;i++){
    const x=(i%2?1:-1)*(11+6*Math.abs(Math.sin(i*3.86))),z=12.8+1.25*Math.sin(i*16.5)
    bush(x,shoreHeight(x,z),z,1.8)
    tree(x,1.3,z,7+6*rnd(),0.18+rnd()*0.22)
  }
  for(let i=0;i<180;i++){
    const x=24*rnd()-12,z=11.2+rnd()*3
    const l=0.7+rnd()*0.8
    bush(x,shoreHeight(x,z),z,x> -6&&x<9?l*0.46:l,8)
  }
  for(let i=0;i<90;i++){
    const x=rnd()*24-12,z=15.3+rnd()*7
    if(x> -6 && x<9)continue
    tree(x,2,z,7+7*rnd(),0.19+rnd()*0.32)
    bush(x,shoreHeight(x,z),z,1.65)
  }
  // Place shrubs on the actual elliptical slope of the distant bank.
  for(let i=0;i<175;i++){
    const x=rnd()*26-13,z=11.8+rnd()*6.7
    // Keep an open channel along both sight lines across the pool.
    if(x> -6 && x<9)continue
    const y=shoreHeight(x,z)
    if(y<0.24)continue
    for(let k=0;k<4;k++){
      const l=1.1+2.42*rnd()
      shoots(color(),x,y-0.12,z,l,l,l,rnd(),2.4*k,rnd()-0.5)
    }
    bush(x,y,z,1.18,6)
  }
  // Low cover along the distant waterline and taller growth beyond the pool.
  for(let i=0;i<175;i++){
    const x=-7+rnd()*17,z=11.4+rnd()*5.4
    const y=shoreHeight(x,z)
    for(let k=0;k<3;k++){
      const l=0.47+0.91*rnd()
      shoots(color(),x,y-0.14,z,l,l,l,rnd(),2.4*k,rnd()-0.5)
    }
  }
  for(let i=0;i<35;i++){
    const x=-8+rnd()*16,z=22.3+2.7*rnd()
    tree(x,1.3,z,7+5*rnd(),0.18+0.23*rnd())
    bush(x,shoreHeight(x,z),z,1.65,7)
  }
  // Break the waterline with interlocking weathered rock and low planting.
  const ledges=batch(scene,new T.DodecahedronGeometry(1,1),'rock')
  for(let i=0;i<215;i++){
    const x=rnd()*27-14,z=11.2+0.006*x*x+rnd()*3.8
    const y=shoreHeight(x,z),r=(0.16+rnd()**2*0.68)*(0.42+0.58*T.MathUtils.smoothstep(Math.abs(x),2,5))
    ledges(i%3?0x535748:0x464338,x,y-0.09,z,r*1.58,r*0.68,r,0.18,i,0.25*Math.sin(i))
    if(i%2)bush(x,y+0.04,z,0.64+rnd()*0.43,8)
  }
  ledges.finish()
  for(let i=0;i<180;i++){
    const x=rnd()*21-11,z=16.8+rnd()*5.6
    bush(x,shoreHeight(x,z),z,0.94+rnd()*0.78,8)
  }
  seed=savedSeed
  for(let i=0;i<94;i++){
    const x=rnd()*31-15.5
    tree(x,2,-11-rnd()*8,8+9*rnd(),0.13+0.36*rnd())
  }
  for(let i=0;i<50;i++){
    const x=rnd()*10-8
    bush(x,6.77+0.48*Math.sin(x*6),-5.73+rnd()-(x>0?1.8:0),1.18)
    if(i%2)tree(x,5.75,-7.1,4+rnd()*7,0.12+0.17*rnd())
  }
  for (const [x,y,z,h] of [[1.32,3.03,-4.32,7.88],[-7.6,5.2,-4.5,6.2],[9.6,5.2,-6.8,5.74]]){
    trunks(0x655643,x,y+h*0.5,z,0.171,h,0.19)
    for(let j=0;j<24;j++){
      const size=(2.63+1.96*rnd())*(x<0?0.57:x>5?0.72:j===18||j===20||j===21?1.15:1)
      const tint=j>21?0x786040:color(0.92),roll=0.29*rnd()
      if(x===1.32){
        // Keep the emerging spears upright and the older outer fronds pendant.
        if([5,8,13,16,19,22].includes(j))continue
        const reach=j<4?size*1.12:j===21?4.08:size
        const pitch=j<4?-1.03+j*0.13:-0.63+j*0.071
        palm(j===21?0x656137:tint,x,y+h,z,reach*0.88,reach,reach,pitch,2.4*j+0.12*Math.sin(j),roll-0.1)
        if(j===21)palm(0x364722,x,y+h,z,3.8,4.52,4.43,0.68,-0.26,-0.09)
      }else palm(tint,x,y+h,z,size,size,size,-0.5+j*0.071,2.4*j,roll)

    }
  }
  // Break the exposed rim into alternating clusters of ferns and roots.
  for(const s of [-1,1]) {
    for(let i=0;i<38;i++){
      const z=(i%2?1:-1)*(1.32+1.12*rnd())
      const x=s*(5.95+0.3*rnd())
      bush(x,5.23,z,(0.31+0.43*rnd())*(s>0&&z>0?0.58:1),9)
    }
    for(let i=0;i<43;i++) {
      const t=3.3+rnd()*12
      const sign=i%2?1:-1
      const x=s*(6+t), z=pathZ(t,s)+sign*(1.9+rnd()*3.1)
      for(let j=0;j<6;j++){
        const l=0.82+rnd()*1.34
        shoots(color(),x,pathY(t)+0.11,z,l,l,l,rnd(),j,0.4-rnd())
      }
    }
  }
  // Layer shrubs around the limestone rim and beneath the palms.
  for(let i=0;i<125;i++){
    const x=-7.1+rnd()*13.8,z=-4-rnd()*2.9
    const y=5.1+1.05*rnd()+0.53*Math.cos(x*1.3)
    if(x>0.15)continue
    for(let j=0;j<4;j++){
      const l=0.88+rnd()*1.97
      shoots(color(),x,y,z,l,l,l,rnd()*0.85,2.4*j+x,rnd()-0.5)
    }
    bush(x,y+0.2,z,0.72+rnd()*0.63)
  }
  // Small clumps rooted on the central shelf behind the main palm.
  // Leave the eastern lip clear for the reverse views over the falls.
  for(let i=0;i<25;i++){
    const x=-0.65+2.13*rnd(),z=-5.26+0.6*rnd()
    const y=5.28+0.26*Math.cos(2.1*x)
    bush(x,y,z,0.65+rnd()*0.49,7)
    for(let k=0;k<4;k++){
      const l=0.66+0.69*rnd()
      shoots(color(1.13),x,y,z,l,l,l,rnd()*0.55,2.4*k,rnd()-0.5)
    }
  }
  // The secondary crown sits behind the waterfall in the clearing.
  trunks(0x675945,10.52,10.22,-11.2,0.13,8.8,0.14)
  for(let j=0;j<20;j++){
    const size=1.9+rnd()*1.47
    palm(color(1.16),10.52,14.62,-11.2,size,size,size,-0.86+j*0.088,2.4*j,0.3*rnd())
  }
  // Root the lower tier in the sheltered upper ledge, below the sky gap.
  for(let i=0;i<38;i++){
    const x=0.7+2.86*rnd(),z=-9.44-1.6*rnd()
    const base=6.01+0.44*Math.cos(x*1.53)
    for(let k=0;k<6;k++){
      const l=1.03+1.83*rnd()
      shoots(color(1.05),x,base,z,l,l,l,0.25+rnd()*0.9,k*2.4+x,rnd()-0.5)
    }
  }
  // Understory in front of the back wall. Place the sapling on the
  // opposite side of the water channel from the near-camera shelf.
  const sapling=new T.Color(0x514330)
  const base=(ledge(2.37,12,-8.7,0,-1,0)?.p.y??5.15)-0.07
  const height=10.18-base
  const saplingPoint=trunks(sapling,2.37+height*0.5*Math.sin(0.13),base+height*0.5,-8.7,
    0.081,height,0.085,0,0,-0.13)
  for(let i=0;i<8;i++){
    const t=i/8
    fork(limbs,shoots,sapling,color,saplingPoint(0.38+0.56*t),
      i*2.4,0.83+0.25*Math.sin(i),1.2+0.53*rnd(),0.096)
  }
  for(let i=0;i<36;i++){
    const x=1.48+2.75*rnd()
    const l=0.92+1.4*rnd()
    shoots(color(1.16),x,5.48+rnd()*0.76,-8.65+rnd()*0.67,l,l,l,0.42+rnd(),2.4*i,rnd()-0.5)
  }
  // Place short plants on the actual ledges between the cave and the falls.
  // Limit their reach so they stay below the two reverse survey cameras.
  for(let i=0;i<94;i++){
    const x=0.1+6.6*rnd(),z=-5.4-rnd()*5.4
    const site=ledge(x,10,z,0,-1,0)
    if(!site || site.p.y<5.7 || site.n.y<0.44)continue
    const {p}=site
    const size=x>3 && z>-8?0.34:0.62+0.38*rnd()
    for(let j=0;j<7;j++){
      const l=size*(0.62+0.46*rnd())
      const blade=j%3?leaf:fern
      blade(color(1.21),x,p.y-0.03,z,l,l,l,rnd()*1.7-0.94,2.4*j+i,0.42-rnd())
    }
  }

  // Two distant slopes rise behind the approach trails. Let gaps between
  // individual trees reveal terrain with parallax when orbiting.
  for(const side of [-1,1]){
    const hill=new T.PlaneGeometry(34,40,52,55).rotateX(-Math.PI/2)
    const points=hill.attributes.position
    function height(x,z){
      const rise=T.MathUtils.smoothstep(Math.max((Math.abs(x)-18)*1.48,z-19),0,13)
      return underClearing(x,-1.5+rise*(10+2*Math.cos(x*0.52)+1.6*Math.sin(z*0.72+x*0.19)),z)
    }
    for(let j=0;j<points.count;j++){
      const x=points.getX(j)+side*17,z=points.getZ(j)+18
      points.setXYZ(j,x,height(x,z),z)
    }
    hill.computeVertexNormals()
    const slope=new T.Mesh(hill,shore.material)
    scene.add(slope)
    for(let i=0;i<62;i++){
      const x=side*(24+7*rnd()),z=17*rnd()-1
      const y=height(x,z)
      if(i%4===0)tree(x,y,z,4.2+5*rnd(),0.18)
      for(let j=0;j<5;j++){
        const l=1.5+2.6*rnd()
        shoots(color(),x,y-0.18,z,l,l,l,rnd(),2.4*j,rnd()-0.5)
      }
    }
    for(let i=0;i<105;i++){
      const x=side*rnd()*31,z=20+13*rnd()
      const y=height(x,z)
      if(i%5===0)tree(x,y,z,4.6+rnd()*5.2,0.17)
      for(let k=0;k<6;k++){
        const l=1.6+2.65*rnd()
        shoots(color(),x,y-0.2,z,l,l,l,0.7*rnd(),k*2.4,rnd()-0.5)
      }
    }
  }
  highlands(scene,shore.material,shoots,tree,color,rnd)
  // Back the western switchback with shorter crowns above the path.
  for(let i=0;i<9;i++){
    const d=13.2+0.38*i
    const z=pathZ(d,-1)+1.55+i*0.29
    tree(-6-d,pathY(d)-0.58,z,4.7+1.5*rnd(),0.19)
    bush(-6-d,pathY(d)+0.04,z,1.52)
  }
  trailDetails(scene,trails,hosts,fern,leaf)
  climbers.finish()
  shoots.finish()
  limbs.finish()
  palm.finish()
  trunks.finish()
  for(const [add,mask] of [[fern,fernMask()],[leaf,leafMask('broad')]]){
    const material=add.finish().material
    material.alphaMap=mask
    material.alphaTest=0.42
    material.alphaToCoverage=true
  }
}
