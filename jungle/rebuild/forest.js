import {woodAxis,woodTint} from '@jungle/three-assets/woodAxis'
import {gradeHill,clearTrail,blocksTrail} from './riverPath.js'
import {bushBlades,trunkClimber,canopyLeaders,canopyLayers} from '@jungle/three-assets/forestGeometry'
import {bankShelf,riverBend,shoreline as baseLine,shoreHeight as baseHeight,forestSlope,approachHeight} from '@jungle/three-assets/riverTerrain'
import {catalogPalm} from './catalogPlants.js'
import {trailZ} from './stationGround.js'
import {trailDetails} from './trailDetails.js'
import {highlands} from './highlands.js'
import {branchBatches} from './limbs.js'
import { grove } from './timberline.js'
import {descentMargin,westMargin} from './riverRoute.js'
import {westBlade,separateShoots} from './westLeaves.js'
import { broadBlade } from './botany.js'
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
    if(z>10 && z<19 && Math.abs(x)<5.5 && sphere.center.y-sphere.radius<10 && sphere.center.y+sphere.radius>5.8-0.60*(18.7-z))return
    if(x>22 && Math.abs(z-trailZ(x))<13)return
    if(z< -8.7 && Math.abs(x-7)<3.95 && sphere.center.y-sphere.radius<10.5)return
    const lowBank=z>10 && sphere.center.y+sphere.radius<3.6
    if(!lowBank&&clearances.some(area=>area.intersectsSphere(sphere)))return
    if((kind==='bark'||(x>7&&x<22))&&blocksTrail(geometry,object.matrix,kind!=='bark'))return
    add(tint,x,y,z,sx,sy,sz,rx,ry,rz)
    return true
  }
  place.finish=add.finish
  return place
}


// Pull the south spur back into the bend. The grade and all planting
// sample the same profile. Ease back into the original hill behind it.
function setback(x){
  return T.MathUtils.smoothstep(x,-6,-2.8)*(1-T.MathUtils.smoothstep(x,1,7))*
    (3.15+.32*Math.sin(1.38*x))
}
const shoreline=x=>baseLine(x)+setback(x)
const shoreHeight=(x,z)=>baseHeight(x,z-setback(x)*(1-T.MathUtils.smoothstep(z,14.4,19)))

// The tree on the outside of the station bend shares its light gap with
// the low crossing. Turn its leaders up before generating their daughters.
function trailLeader(limbs,sprays,bark,flush,base,a,tilt,length,r){
  const {x,y,z}=base
  // Carry the single crossing over the walking line. Its solid elbow
  // must stop a standing eye while leaving room to pass underneath.
  if(x>15&&x<15.2&&z>3.85&&z<4&&y>8&&y<8.4&&Math.cos(a)>.9){
    a+=.16
    tilt*=.94
    length*=1.14
    r*=1.22
  }
  if(x>15&&x<15.6&&z>3.5&&z<3.8&&y>8&&y<9.1&&Math.cos(a)>.8){
    const high=y>8.6
    a+=high?.55:-.76
    tilt*=high?.41:.58
    length*=high?.9:.85
    r*=.82
  }
  fork(limbs,sprays,bark,flush,base,a,tilt,length,r)
}

export function forest(scene,redraw,cliff,trails) {
  const first=scene.children.length
  let seed=2983
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const trunks=grove(scene,blocksTrail)
  const hosts=[],outerBank=[],leaders=[]
  const ledge=surfaceProbe([cliff])
  const climbers=rootNetwork(scene)
  const fern=planting(scene,frondGeometry(),'leaf',true)
  const limbs=branchBatches(scene,planting,blocksTrail)
  // fork emits the parent, then each child and its shoots in sequence.
  // Keep the procedural random stream even when pruning a subtree.
  let parent,child,pruned
  const connected=[(tint,x,y,z,...shape)=>{
    // Prune the blind spur over the upper flight with all its sockets.
    const spur=x>16&&x<16.55&&y>8.55&&y<9.1&&z>3.35&&z<3.8
    pruned=parent&&spur
    child=parent&&!spur&&limbs[0](tint,x,y,z,...shape)
  },(...args)=>{parent=limbs[1](...args)}]
  connected.sweep=({x,y,z},radius,length)=>{
    const d=Math.abs(x)
    // Carry the visible leaders over the far pool through one curved
    // crotch instead of joining repeated straight segments in silhouette.
    if(z>12&&z<22&&d<10&&y>12.6&&radius>.15&&length>1.8)return true
    if(x< -26&&x> -34&&z> -13&&z<1&&y>10&&y<18&&length>.78)return true
    return d>5&&d<16&&Math.abs(z)<4.4&&y<13.2&&radius>.128&&length>.82
  }
  connected.acceptSweep=g=>{
    pruned=false
    return child=limbs.near.grown(g)
  }
  const attachedShoot=(...args)=>{
    if(child)shoots(...args)
    else if(pruned)shoots.skip()
  }
  const distantLeaf=planting(scene,broadBlade(),'leaf',true)
  const closeLeaves=[0,1,2].map(shape=>planting(scene,westBlade(shape),'leaf',true))
  function leaf(tint,x,y,z,sx,sy,sz,pitch,yaw,roll){
    // Shorten the tuft behind the north buttress at its shared socket.
    if(Math.hypot(x-14.78,y-7.82,z-.28)<.08){
      sx*=.52
      sy*=.52
      sz*=.52
    }
    if(x< -27&&x> -31&&z> -9&&z< -2&&y>7&&y<12){
      const size=.61+.13*Math.cos(yaw*4+x)
      return closeLeaves[Math.floor(Math.abs(13*x+3*yaw))%3](tint,x,y,z,sx*size,sy*size,sz*size,pitch,yaw,roll)
    }
    if(x< -14||x> -5||z<8||z>14.7||y>4)
      return distantLeaf(tint,x,y,z,sx,sy,sz,pitch,yaw,roll)
    const shape=Math.floor(Math.abs(13*x+7*z+3*yaw))%3
    return closeLeaves[shape](tint,x,y,z,sx,sy,sz,pitch+.04,yaw,roll)
  }
  const shoots=crownSprays(scene,planting,redraw)
  const color=(shade=1)=>new T.Color().setHSL(0.178+0.13*rnd(),0.34+0.39*rnd(),(0.042+0.13*rnd())*shade)
  const shrubStems=planting(scene,new T.CylinderGeometry(.61,1,1,7),'bark')
  // Narrow the upper stem to the width of the adjoining leaf petioles.
  const sprig=new T.CylinderGeometry(.13,1,1,8,7)
  const pos=sprig.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=pos.getY(i)+.5
    const scale=1+.22*Math.sin(Math.PI*t)
    pos.setX(i,pos.getX(i)*scale+.46*Math.sin(Math.PI*t))
    pos.setZ(i,pos.getZ(i)*scale)
  }
  sprig.computeVertexNormals()
  const westStems=planting(scene,sprig,'bark')
  let gradedShore
  function plantHeight(x,z,original){
    if(!gradedShore||x< -11||x> -4.1||z<9||z>15)return original
    return gradedShore(x,9,z,0,-1,0)?.p.y??original
  }
  function bush(x,y,z,l,n=10){
    y=plantHeight(x,z,y)
    const d=Math.abs(x)-6
    if(d>2&&d<13&&Math.abs(z-pathZ(d,Math.sign(x)))<2.65)l*=0.43
    const local=x> -15&&x< -3&&z>6&&z<17&&y<5
    bushBlades(leaf,fern,color,rnd,x,y,z,l,n,local?westStems:shrubStems)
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
    // At the downhill elbow the young bole bends into a single leader.
    // Keep the original height for the seeded woodland distribution.
    const originalHeight=h
    const bent=Math.hypot(x-(h+.35)*Math.sin(lean)+28.4,z+4.3)<.44&&Math.abs(y+h-12)<.4
    if(bent){
      h=10.93-y
      r*=.74
    }
    const attach=trunks(bark,x-h*0.5*Math.sin(lean),y+h*0.5-0.35,z,r*0.68,h+0.7,r*0.68,0,0,lean,bent)
    if(!attach){
      seed=state
      canopyLayers(()=>{},color,rnd,x,y,z,h,lean)
      return
    }
    if(x< -26&&x> -32&&z> -11&&z<1)outerBank.push({attach,r})
    const tip=attach(1)
    if(tip.x< -26&&tip.x> -34&&tip.z> -13&&tip.z<0&&tip.y>10&&tip.y<20)
      leaders.push({attach,r,bark,tip,bent})
    const offset=z-pathZ(d,Math.sign(x))
    if(y>=5&&d>3.7&&d<13.2&&Math.abs(offset)<3.7)
      hosts.push({x,z,r,h,attach,offset})
    // Anchor a few climbing vines on the sampled trunk axis. Keep the
    // main tree seed unchanged so the survey cameras retain clear paths.
    if(r>0.17&&Math.abs(x)<17&&Math.abs(z)<9&&Math.sin(x*13+z*4)>0.21){
      trunkClimber(attach,r,z,leaf,climbers.branch)
    }
    for(const {t,a,tilt,length} of branchPlan(originalHeight,rnd)){
      const base=attach(t)
      const western=base.x< -26&&base.x> -34&&base.z> -13&&base.z<1&&base.y>10
      const wood=western?bark.clone().lerp(new T.Color(.044,.038,.023),.66):bark
      const sapling=western&&tip.y<14
      if(bent)fork([()=>{},()=>{}],()=>shoots.skip(),wood,color,base,a,tilt,length,r*.32)
      else fork(connected,attachedShoot,wood,color,base,a,tilt,length,r*(sapling?.32:western?.76:1))
    }
    seed=state
    if(z>14&&z<19&&Math.abs(x)<6&&h>8&&h<16){
      // Secondary growth in the gaps between mature crowns. Avoid an
      // identical tier of radial forks on every young trunk.
      const turn=x*3.1+z*.74
      const flush=()=>new T.Color().setHSL(.222+.026*Math.cos(turn),.48,.13)
      for(let j=0;j<5;j++){
        const a=turn+j*2.39
        const at=.34+.102*j+.052*Math.sin(3*a)
        fork(connected,attachedShoot,bark,flush,attach(at),a,.87+.32*Math.sin(a),
          h*(.18+.063*Math.cos(a*1.7)),r*(1.15-.075*j))
      }
    }
    if(h>6&&Math.abs(x)<16&&(Math.abs(z)<7 || (z>=15 && h>=16)))canopyLeaders(attach,h,r,connected,attachedShoot,bark,trailLeader)
    canopyLayers(bent?()=>shoots.skip():shoots,color,rnd,x,y,z,originalHeight,lean)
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
  const ridge=riverBend()
  const slope=ridge.attributes.position
  for(let i=0;i<slope.count;i++)slope.setY(i,shoreHeight(slope.getX(i),slope.getZ(i)))
  gradeHill(ridge)
  ridge.computeVertexNormals()
  const shore=new T.Mesh(ridge,new T.MeshStandardMaterial({color:0x39402a}))
  textureSurface(shore.material,'trail')
  scene.add(shore)
  // Place whole plants, including the crowns, on the triangles left after
  // cutting the descent. Preserve the seed by testing density before fitting.
  gradedShore=surfaceProbe([shore])
  for(let i=0;i<75;i++){
    const x=(i%2?1:-1)*(11+6*Math.abs(Math.sin(i*3.86))),z=12.8+1.25*Math.sin(i*16.5)
    bush(x,shoreHeight(x,z),z,1.8)
    tree(x,Math.min(1.3,shoreHeight(x,z)-.23),z,7+6*rnd(),0.18+rnd()*0.22)
  }
  for(let i=0;i<180;i++){
    const x=24*rnd()-12,z=shoreline(x)+.86+rnd()*3
    const l=0.7+rnd()*0.8
    bush(x,shoreHeight(x,z),z,x> -6&&x<9?l*0.46:l,8)
  }
  for(let i=0;i<90;i++){
    const x=rnd()*24-12,z=15.3+rnd()*7
    if(x> -6 && x<9)continue
    tree(x,Math.min(2,shoreHeight(x,z)-.23),z,7+7*rnd(),0.19+rnd()*0.32)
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
      shoots(color(),x,plantHeight(x,z,y)-0.12,z,l,l,l,rnd(),2.4*k,rnd()-0.5)
    }
    bush(x,y,z,1.18,6)
  }
  // Low cover along the distant waterline and taller growth beyond the pool.
  for(let i=0;i<175;i++){
    const x=-7+rnd()*17,z=shoreline(x)+.84+rnd()*5.4
    const y=shoreHeight(x,z)
    for(let k=0;k<3;k++){
      const l=0.47+0.91*rnd()
      shoots(color(),x,plantHeight(x,z,y)-0.14,z,l,l,l,rnd(),2.4*k,rnd()-0.5)
    }
  }
  for(let i=0;i<35;i++){
    const x=-8+rnd()*16,z=22.3+2.7*rnd()
    tree(x,Math.min(1.3,shoreHeight(x,z)-.23),z,7+5*rnd(),0.18+0.23*rnd())
    bush(x,shoreHeight(x,z),z,1.65,7)
  }
  // Break the waterline with interlocking weathered rock and low planting.
  const ledges=batch(scene,bankShelf(),'rock')
  for(let i=0;i<215;i++){
    const x=rnd()*27-14,z=shoreline(x)+.4+rnd()*3.8
    const y=shoreHeight(x,z),r=(0.16+rnd()**2*0.68)*(0.42+0.58*T.MathUtils.smoothstep(Math.abs(x),2,5))
    ledges(i%3?0x535748:0x464338,x,plantHeight(x,z,y)-0.09,z,r*1.58,r*0.68,r,0.18,i,0.25*Math.sin(i))
    if(i%2)bush(x,y+0.04,z,0.64+rnd()*0.43,8)
  }
  // Follow the zero crossing of the actual bank instead of assuming
  // a fixed inlet width. Keep this scatter independent of the forest seed.
  for(let i=0;i<148;i++){
    const x=-9+18*((i*.61803398875)%1)
    let lo=shoreline(x)-1,hi=lo+4
    for(let k=0;k<9;k++){
      const mid=(lo+hi)*.5
      if(shoreHeight(x,mid)<0)lo=mid
      else hi=mid
    }
    const z=lo+.51*Math.sin(13*i)
    const r=.08+.46*Math.cos(i*7.7)**6
    ledges(i%3?0x877557:0x455035,x,plantHeight(x,z,shoreHeight(x,z))-.13*r,z,1.31*r,.73*r,r,.27,i,.17)
  }
  // Small patches of understory climb above the lower rock line.
  for(let i=0;i<68;i++){
    const x=8.91*Math.sin(2.4*i),z=shoreline(x)+1.4+.84*Math.cos(4*i)
    const y=shoreHeight(x,z)
    for(let j=0;j<5;j++){
      const size=.47+.23*Math.sin(i*2.7+j)
      shoots(new T.Color(j%2?0x52632b:0x405e25),x,plantHeight(x,z,y)-.05,z,size,size,size,.87+j*.13,i+2.4*j,.25)
    }
  }
  // The cut bank faces the bridge. Sample the displaced triangles so
  // the shelves and plant crowns stay rooted through the graded bend.
  const shoreHit=gradedShore
  // Fractured shelves embedded in the steep cut. Sample across the face
  // so shallow pockets on the water side also receive understory.
  for(let i=0;i<48;i++){
    const x=-8.88+4.03*((i*.618034)%1),y=.15+1.84*((i*.414214)%1)
    const site=shoreHit(x,y,10.15,0,0,1)
    if(!site||site.p.z>14.1||site.p.z<11.45||site.n.z>-.22)continue
    const {p}=site,r=.23+.38*Math.cos(3.76*i)**2
    ledges(i%2?0x615e47:0x494e39,p.x,y,p.z+.22*r,r*1.25,r*.96,r,.33,i,.25*Math.sin(i))
  }
  for(let i=0;i<118;i++){
    const x=-4.6+10.2*((i*.618034)%1)
    const z=shoreline(x)+.84+4.65*((i*.414214)%1)
    const hit=shoreHit(x,10,z,0,-1,0)
    if(!hit||hit.p.y<.2||hit.p.y>4.65||hit.n.y<.32)continue
    const y=hit.p.y,r=.32+.46*Math.cos(4.37*i)**2
    if(i%4===0){
      ledges(i%8?0x70624a:0x585445,x,y-.15*r,z,1.14*r,.66*r,r,.27,i,.18)
    }else{
      for(let j=0;j<8;j++){
        const l=(.64+.65*r)*(.77+.27*Math.sin(i+j*3.1))*T.MathUtils.lerp(.46,1,T.MathUtils.smoothstep(y,.27,.87))
        const place=j%4?fern:leaf
        place([0x57752a,0x344c16,0x70912d,0x426522][(i+j)%4],x,y-.052,z,l,l,l,
          .46-j*.14,i+2.4*j,.16*Math.sin(i+j))
      }
    }
  }
  // The conservative crown exclusion above the pool also rejects short
  // fronds. Use their actual low envelope here, below both overview rays.
  const crest=batch(scene,frondGeometry(),'leaf',true)
  for(let i=0;i<62;i++){
    const x=-4.85+5.9*((i*.75487766)%1)
    const z=shoreline(x)+1.2+3.46*((i*.56984029)%1)
    const site=shoreHit(x,9,z,0,-1,0)
    if(!site||site.p.y<1.38||site.p.y>3.95||site.n.y<.28)continue
    const {p}=site
    const scale=.36+.55*Math.cos(x*2+z)**2
    for(let j=0;j<10;j++){
      const l=scale*(.86+.25*Math.sin(i+3.4*j))
      crest(j%3?0x527720:0x85992e,p.x,p.y-.04,p.z,l,l,l,
        .57-.105*j,2.4*j+i,.17*Math.cos(j))
    }
  }
  // Follow the toe of the cut, keeping the stair approach clear.
  for(let i=0;i<32;i++){
    const x=-4.38+10.2*((i*.75487766)%1),z=shoreline(x)+.68+.46*Math.cos(i*3.8)
    const site=shoreHit(x,8,z,0,-1,0)
    if(!site||site.p.y<.04||site.n.y<.34)continue
    for(let j=0;j<7;j++){
      const l=(.49+.32*Math.cos(i*1.3)**2)*(.91+.24*Math.cos(i+4*j))
      crest(j%3?0x365427:0x54712f,x,site.p.y-.04,z,l,l,l,
        .21-.13*j,2.4*j+i,.28*Math.cos(j))
    }
  }
  const cover=crest.finish()
  cover.name='Pool bank ferns'
  cover.material.alphaMap=fernMask()
  cover.material.alphaTest=.42
  cover.material.alphaToCoverage=true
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
  catalogPalm(scene,1.32,2.52,-4.32,8.39,4,23,0.33,181)
  catalogPalm(scene,-7.6,4.78,-4.5,6.62,2.4,18,-0.23,182)
  catalogPalm(scene,9.6,4.52,-6.8,6.42,2.98,19,0.16,183)
  // Preserve the established scatter sequence beyond the old three crowns
  // (24 size and roll pairs and 22 RGB samples per palm).
  for(let i=0;i<3*(24*2+22*3);i++)rnd()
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
  catalogPalm(scene,10.52,5.82,-11.2,8.8,2.86,17,-0.15,184)
  for(let i=0;i<20*5;i++)rnd()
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
    fork(connected,attachedShoot,sapling,color,saplingPoint(0.38+0.56*t),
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
    const hill=forestSlope(side)
    if(side<0)gradeHill(hill)
    const slope=new T.Mesh(hill,shore.material)
    // Let rock clusters emerge in the gaps between silhouette trees.
    const shelves=batch(scene,bankShelf(),'rock')
    for(let i=0;i<46;i++){
      const x=side*(21.6+7.13*Math.sin(i*2.4)),z=23+4.4*Math.cos(i*.39)
      if(side>0&&z<26)continue
      const y=approachHeight(x,z)
      if(y<.94)continue
      const size=1.26+.73*Math.sin(i*3.76)
      shelves(0x60614c,x,y-.38*size,z,size*1.35,size*.93,size,.23,i,.13)
    }
    shelves.finish()
    scene.add(slope)
    for(let i=0;i<62;i++){
      const x=side*(24+7*rnd()),z=17*rnd()-1
      const y=approachHeight(x,z)
      if(i%4===0)tree(x,y,z,4.2+5*rnd(),0.18)
      for(let j=0;j<5;j++){
        const l=1.5+2.6*rnd()
        shoots(color(),x,y-0.18,z,l,l,l,rnd(),2.4*j,rnd()-0.5)
      }
    }
    for(let i=0;i<105;i++){
      const x=side*rnd()*31,z=20+13*rnd()
      const y=approachHeight(x,z)
      if(i%5===0)tree(x,y,z,4.6+rnd()*5.2,0.17)
      for(let k=0;k<6;k++){
        const l=1.6+2.65*rnd()
        shoots(color(),x,y-0.2,z,l,l,l,0.7*rnd(),k*2.4,rnd()-0.5)
      }
    }
  }
  highlands(scene,shoots,tree,color,rnd)
  // Back the western switchback with shorter crowns above the path.
  for(let i=0;i<9;i++){
    const d=13.2+0.38*i
    const z=pathZ(d,-1)+1.55+i*0.29
    tree(-6-d,pathY(d)-0.58,z,4.7+1.5*rnd(),0.19)
    bush(-6-d,pathY(d)+0.04,z,1.52)
  }
  // A planted shoulder keeps the skyline behind the turn continuous.
  for(let i=0;i<13;i++){
    const x=-29.3-1.15*Math.sin(i*2.4),z=-10+i*1.14
    tree(x,5.6,z,11+4*rnd(),.2+.22*rnd())
    bush(x,8.8,z,2.06,9)
  }
  // Stagger the skyline behind the pool, leaving both camera approaches open.
  for(const [x,z,h] of [[-11,16,19],[-8,19,23],[-6,16,17],[-4,20,22],[4,20,18],[6,16,24],[8,19,20],[10,16,16],[12,18,23]]){
    tree(x,shoreHeight(x,z),z,h,h*.014)
  }
  // Narrow, differently aged trunks behind the low shore. Leave the
  // two pool camera corridors and the stair opening between the groups.
  for(const [x,z,h,r] of [[-5.3,15.8,11,.16],[-4.8,16.3,13,.13],[-3.4,15.6,9,.19],
    [3.32,15.57,14,.22],[4.07,15.26,10,.12],[5.3,16.84,12,.18],[7.24,15.9,13,.15]]){
    const support=shoreHit(x,10,z,0,-1,0)
    if(support)tree(x,support.p.y,z,h,r)
  }
  // Extend exposed boles into unequal terminal forks. Emit the sockets
  // after the old canopy so its seeded leaf variants stay in place.
  for(const {attach,r,bark,tip,bent} of leaders){
    if(tip.y<14){
      youngLeader(attach,tip,r,limbs.near,closeLeaves,bent)
      continue
    }
    const phase=tip.x*5+tip.z*3
    for(let i=0;i<5;i++){
      const a=phase+i*2.4
      const base=attach(1-.047*i)
      const length=2.08*(.91+.25*Math.sin(a))
      const flush=()=>new T.Color().setHSL(.223+.032*Math.sin(a),.51,.115+.04*Math.cos(a))
      fork({sweep:()=>true,acceptSweep:limbs.near.grown},shoots,bark,flush,base,
        a,i===0?.21:.87+.32*Math.cos(a),length,r*.62)
    }
  }
  // Lower side growth between the tall west trunks, below the sky channel.
  for(const {attach,r,bark,tip} of leaders){
    if(tip.y<15||tip.z> -3||tip.z< -10)continue
    for(let i=0;i<3;i++){
      const a=tip.x+2.4*i
      const base=attach(.58+.07*i+.03*Math.sin(a))
      if(base.y<12.5)continue
      const flush=()=>new T.Color().setHSL(.223+.032*Math.sin(a),.51,.092)
      fork({sweep:()=>true,acceptSweep:limbs.near.grown},shoots,bark,flush,base,
        a,1.08+.31*Math.cos(a),1.63+.59*Math.sin(a),r*.42)
    }
  }
  // Fill the low window behind the west trunks with staggered sprays.
  for(const {attach,r,bark,tip} of leaders){
    if(tip.x> -29||tip.z> -4||tip.z< -10||tip.y<15)continue
    for(const [height,yaw] of [[12.2,.31],[13.45,2.52]]){
      const base=attach((height-attach(0).y)/(tip.y-attach(0).y))
      fork({sweep:()=>true,acceptSweep:limbs.near.grown},shoots,bark,
        ()=>new T.Color(.082,.134,.034),base,yaw+.6*Math.sin(tip.z),1.2,2.45,r*.36)
    }
  }
  const flares=plantSwitchback(scene,trails.get(-1).descent,outerBank,closeLeaves,fern,trails.get(-1).approach)
  trailDetails(scene,trails,hosts,flares)
  const stems=westStems.finish()
  stems.name='West shrub stems'
  Object.assign(shrubStems.finish().userData,{branch:true,windWood:true})
  Object.assign(stems.userData,{branch:true,windWood:true})
  climbers.finish()
  shoots.finish()
  limbs.finish()
  trunks.finish()
  for(const add of closeLeaves)add.finish()
  for(const [add,mask] of [[fern,fernMask()],[distantLeaf,leafMask('broad')]]){
    const material=add.finish().material
    material.alphaMap=mask
    material.alphaTest=0.42
    material.alphaToCoverage=true
  }
  for(const mesh of scene.children.slice(first)){
    if(mesh.isInstancedMesh)clearTrail(mesh)
  }
  crownWestStems(scene,stems,scene.children.slice(first))
  separateShoots(stems,scene.children.slice(first),blocksTrail)
}

// Trail clearance can take every blade from a surviving stem. Grow a
// compact shoot away from the tread at these exposed nodes.
function crownWestStems(scene,stems,plants){
  const nodes=[],m=new T.Matrix4(),p=new T.Vector3()
  for(const mesh of plants){
    if(!mesh.isInstancedMesh||mesh.material.customProgramCacheKey()!=='leaf')continue
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      p.setFromMatrixPosition(m)
      if(p.x>=-14&&p.x<=-4&&p.z>7&&p.z<16)nodes.push(p.clone())
    }
  }
  const buds=batch(scene,westBlade(1),'leaf',true)
  for(let i=0;i<stems.count;i++){
    stems.getMatrixAt(i,m)
    p.set(0,.5,0).applyMatrix4(m)
    const {x,y,z}=p
    if(x< -13||x> -5||z<8||z>15||y>4)continue
    const bare=!nodes.some(n=>n.distanceToSquared(p)<1e-8)
    if(!bare&&(z<11||z>14||x< -9||x> -6||y>2.2))continue
    const edge=descentMargin(x,z),yaw=Math.atan2(x-edge.x,z-edge.z)
    if(!bare){
      const size=.13+.047*Math.sin(11*x+3*z)
      buds(0x739239,x,y,z,size*.74,size,size,-.78+.26*Math.sin(i),yaw+.78*Math.cos(i),.3*Math.sin(z*7))
      continue
    }
    for(let j=-1;j<=1;j++){
      const length=.205+.052*Math.sin(13*x+7*z+4*j)
      buds(j?0x53752c:0x779638,x,y,z,length,length,length,-.93+.47*Math.abs(j),yaw+.91*j,.28*j)
    }
  }
  if(buds.count)buds.finish().name='West terminal shoots'
}

// The terrain is static and already in world space. Bucket its triangles
// once so a vertical planting ray only tests the metre under its socket.
function switchbackProbe(surfaces,wall=false){
  const axis=wall?'y':'z'
  const cells=new Map()
  for(const {geometry:g} of surfaces){
    const p=g.attributes.position,index=g.index
    const vertex=i=>new T.Vector3().fromBufferAttribute(p,index?index.getX(i):i)
    for(let i=0;i<(index??p).count;i+=3){
      const a=vertex(i),b=vertex(i+1),c=vertex(i+2)
      const x0=Math.floor(Math.min(a.x,b.x,c.x)),x1=Math.max(a.x,b.x,c.x)
      const z0=Math.floor(Math.min(a[axis],b[axis],c[axis])),z1=Math.max(a[axis],b[axis],c[axis])
      if(x0> -19||x1< -35||z0>(wall?16:3)||z1<(wall?8:-18))continue
      for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
        const key=x+','+z
        if(!cells.has(key))cells.set(key,[])
        cells.get(key).push([a,b,c])
      }
    }
  }
  const ray=new T.Ray(),point=new T.Vector3()
  ray.direction.set(0,wall?0:-1,wall?-1:0)
  return (x,z)=>{
    if(wall)ray.origin.set(x,z,-6.8)
    else ray.origin.set(x,22,z)
    let top=-Infinity
    for(const [a,b,c] of cells.get(Math.floor(x)+','+Math.floor(z))??[]){
      if(ray.intersectTriangle(a,b,c,true,point))top=Math.max(top,wall?point.z:point.y)
    }
    if(Number.isFinite(top))return wall?new T.Vector3(x,z,top):new T.Vector3(x,top,z)
  }
}

// A young stem has one dominant growing tip and sparse, unequal laterals.
// Sample each twig socket on the same spline used for its supporting wood.
function youngLeader(attach,tip,r,wood,leaves,bent){
  const turn=tip.z*2.7
  const side=new T.Vector3(-.72,0,-.69)
  const grow=(curve,radius,segments,tint=0x4a3926)=>{
    const g=woodTint(woodAxis(curve,radius,.105,turn,segments,10),tint)
    const radii=new Float32Array(g.attributes.position.count)
    for(let i=0;i<radii.length;i++){
      const row=Math.floor(i/11)
      const t=row<=segments?row/segments:row-segments-1
      radii[i]=radius*(1-.895*t)
    }
    g.setAttribute('branchRadius',new T.BufferAttribute(radii,1))
    return wood.grown(g)
  }
  const point=(p,x,y,z)=>p.clone().addScaledVector(side,x).add(new T.Vector3(-.69*z,y,.72*z))
  const crown=(p,a)=>{
    for(let i=0;i<5;i++){
      const s=.14+.18*Math.cos(a+i*4)**2
      leaves[i%3](i%2?0x698837:0x435f26,...p,s*.82,s,s,.56-.22*i,a+2.4*i,.32*Math.sin(i+a))
    }
  }
  // The exposed sapling has one continuous bark sweep from below the
  // root collar to its last leaf. Keep twig locations in arc length.
  const stem=bent?Array.from({length:13},(_,i)=>attach(.4+i*.05)):[attach(.987),tip]
  // Pass in front of the adjacent trunk at (-29.1, -5.1) before
  // turning up into the gap. Reuse this axis for the lateral sockets.
  const axis=bent
    ?[...stem,point(tip,.13,.22,-.06),point(tip,.44,.47,-.25),
      point(tip,.79,.64,-.59),point(tip,1.10,.81,-.97),point(tip,1.26,1.07,-1.34)]
    :[...stem,point(tip,.14,.21,.03),point(tip,.57,.45,.08),
      point(tip,1.04,.58,-.06),point(tip,1.52,.72,.01),point(tip,1.77,.91,.08)]
  const leader=new T.CatmullRomCurve3(axis)
  leader.arcLengthDivisions=(axis.length-1)*16
  const elbow=leader.getLengths()[(stem.length-1)*16]/leader.getLength()
  if(!grow(leader,r*(bent?.57:.31),bent?106:36,bent?0x67513a:0x4a3926))return
  crown(axis.at(-1),turn)
  for(const [t,length,sign] of [[.23,.32,-1],[.41,.56,1],[.77,.26,-1]]){
    const p=leader.getPointAt(bent?elbow+(1-elbow)*t:t),end=point(p,length*.39,length,sign*length*.68)
    const twig=new T.CatmullRomCurve3([p,point(p,.07,length*.32,sign*.08),
      point(p,.08,length*.81,sign*length*.4),end])
    if(grow(twig,.012*(1.3-t),14))crown(end,turn+t*12)
  }
}

// Locate each root collar where the leaning axis breaks the ground.
// Include the irregular highland face, which rises above the trail mesh.
function plantSwitchback(scene,surfaces,trees,leaves,fern,approach){
  const ridge=scene.children.find(m=>m.userData.caveRoof)
  const ground=switchbackProbe(ridge?[...surfaces,ridge]:surfaces)
  const roots=rootNetwork(scene)
  const flares=[]
  for(const {attach,r} of trees){
    let base=attach(.35)
    for(let i=0;i<3;i++){
      const p=ground(base.x,base.z)
      if(!p)break
      base=attach((p.y-attach(0).y)/(attach(1).y-attach(0).y))
    }
    if(base.y<8||base.y>12||base.x< -29.8||base.z< -9.5)continue
    const main=Math.hypot(base.x+27.91,base.z+6.92)<.42
    const young=Math.hypot(base.x+27.9,base.z+4.07)<.48
    for(let k=0;k<5;k++){
      const paired=main&&(k===1||k===4)
      const a=paired?(k===1?-.14:.78):k*2.4+base.x
      const l=paired?(k===1?1.52:1.75):1.12+.66*Math.sin(a*3)**2
      const axisAt=y=>attach((y-attach(0).y)/(attach(1).y-attach(0).y))
      // Each narrow vertical rib has a buried foot and a rounded edge.
      // Anchor its crest to the leaning bole, avoiding a ring around it.
      const g=new T.PlaneGeometry(1,1,16,20),{position:p,uv}=g.attributes
      let continuous=true,last=base.y
      for(let j=0;j<=20;j++){
        const t=j/20,angle=a+.13*Math.sin(6*t+a)
        const x=base.x+l*t*Math.sin(angle),z=base.z+l*t*Math.cos(angle)
        const q=ground(x,z)
        if(!q||Math.abs(q.y-last)>.18){continuous=false;break}
        last=q.y
        // A rising bank can flatten a crest traced at constant height
        // above the ground. Let the toe sink in as the soil rises.
        const near=base.z< -5.8&&base.z> -8.5
        let rise=near
          ?(1.42+.22*Math.sin(a*7))*Math.exp(-8.1*t)+.18*(1-t)
            -.54*Math.max(0,q.y-base.y)*(1-t)
          :(.97+.29*Math.sin(a*7))*(1-t)**3.1+.13*(1-t)
        if(paired){
          // Blend the exposed rib into the surveyed ground only at its toe.
          // Otherwise a hump in the bank can obscure the entire shoulder.
          const crest=base.y+.63+1.48*Math.exp(-6.5*t)+.18*(1-t)-.32*t*t
          rise=T.MathUtils.lerp(Math.max(.12,crest-q.y),.1*(1-t),T.MathUtils.smoothstep(t,.47,.91))
        }else if(young)rise*=.24+.68*Math.exp(-6*t)
        // Fade into the earth before the downhill risers, even on a
        // steep grade where the flare would project above the next step.
        const burial=z> -2.6?1-T.MathUtils.smoothstep(westMargin(x,z).distance,.74,1.18):0
        rise=T.MathUtils.lerp(rise,-.14,burial)
        for(let i=0;i<=16;i++){
          const theta=-i*Math.PI/8,v=.5+.5*Math.sin(theta)
          const width=Math.cos(theta)*r*(near||young?.32-.19*v:.49-.29*v)*(1-.88*t)
          const y=q.y-.115+v*Math.max(.025,.14+rise)-.1*t**6,axis=axisAt(y)
          const follow=1-T.MathUtils.smoothstep(t,0,.46)
          const index=j*17+i
          p.setXYZ(index,x+width*Math.cos(angle)+(axis.x-base.x)*follow,
            y,z-width*Math.sin(angle)+(axis.z-base.z)*follow)
          uv.setXY(index,i/16,l*t-rise*v)
        }
      }
      if(continuous){
        g.computeVertexNormals()
        flares.push(g)
      }
    }
  }
  // Trail vines down the actual exposed face, planting the first point
  // inside the rock. End each run at the first deep recess.
  const wall=ridge&&switchbackProbe([ridge],true)
  if(wall){
    for(let i=0;i<64;i++){
      const x=-33+i*.19+.15*Math.sin(i*12)
      const path=[]
      for(let j=0;j<33;j++){
        const y=16.5-.94*Math.sin(i*3.1)**2-j*.17
        const q=wall(x+.17*Math.sin(j*.39+i),y)
        if(!q||q.z< -21){
          if(path.length)break
          continue
        }
        q.z+=path.length?.045:-.06
        if(path.length&&q.distanceTo(path.at(-1))>.62)break
        path.push(q)
        if(path.length>6+12*Math.sin(3.47*i)**2)break
      }
      if(path.length<4)continue
      roots.branch(path,.015,true,24)
      for(const [j,p] of path.entries()){
        const a=i*2.4+j*2.8,s=.15+.22*Math.sin(3*a)**2
        leaves[(i+j)%3](j%2?0x75963e:0x455f27,...p,s*.76,s,s,.41+.27*Math.sin(a),1.24*Math.cos(a),.32*Math.sin(i))
        if(j%6===1)for(let k=0;k<5;k++){
          const l=.26+.38*Math.cos(k+a)**2
          fern(0x53752e,...p,l,l,l,.88-.24*k,1.3*Math.sin(k*2.4+a),.17)
        }
      }
    }
  }
  roots.finish(true)
  let seed=762
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  // Back the hanging foliage with staggered clusters on the upper ledges.
  if(wall){
    for(let i=0;i<285;i++){
      const q=wall(-33.5+13*rnd(),10+6.85*rnd())
      if(!q||q.z< -22)continue
      const size=(.44+.88*rnd())*(q.y>13?1.34:1)
      for(let k=0;k<8;k++){
        const s=size*(.55+.62*rnd())
        const blade=i%3?leaves[(i+k)%3]:fern
        blade(k%2?0x597523:0x426125,q.x,q.y,q.z-.03,s*.9,s,s,.84-.21*k,1.3*Math.sin(k*2.4+i),.23*Math.sin(k))
      }
    }
  }
  seed=762
  for(let i=0;i<215;i++){
    const x=-31+10*rnd(),z=-12+12*rnd()
    const p=ground(x,z)
    if(!p||p.y<7||p.y>15)continue
    const nearBole=x< -27&&z< -6&&z> -9
    const l=(.35+.95*rnd())*(nearBole?.36:1)
    for(let k=0;k<9;k++){
      const s=l*(.52+.58*rnd()),a=2.4*k+i
      const blade=i%4?leaves[(i+k)%3]:fern
      blade(k%3?0x456629:0x76943a,p.x,p.y-.045,p.z,s,s,s,.63-.151*k,a,.39*Math.cos(a))
    }
  }
  const stems=rootNetwork(scene)
  // Follow the highest of the two soil meshes at the trail seam.
  const approachHit=switchbackProbe([approach])
  for(let i=0;i<260;i++){
    const west=i>=190
    const x=west?-34+4*rnd():-26.8+6.6*rnd()
    const z=west?-9+6*rnd():-10.4+3.6*rnd()
    const margin=westMargin(x,z).distance
    if(margin<.98||Math.hypot(x+22.99,z+7.43)<.61)continue
    const p=ground(x,z),q=approachHit(x,z)
    const site=(q?.y??-Infinity)>(p?.y??-Infinity)?q:p
    if(!site||site.y<7.6)continue
    const size=Math.min(margin-.53,(west?1.52:.81)*(.26+1.01*rnd()))
    const flush=!west&&i%5===1
    if(flush){
      const top=site.clone().add(new T.Vector3(.13*Math.sin(i),size*(.52+.19*Math.sin(i)),.09))
      const stem=[site.clone().addScaledVector(new T.Vector3(0,1,0),-.08),site,site.clone().lerp(top,.57),top]
      stems.branch(stem,.017,true,12)
      for(let j=1;j<=6;j++){
        const socket=site.clone().lerp(top,j*.134)
        const span=size*(.18+.19*Math.cos(i+j)**2)
        leaves[j%3](0x587831,...socket,span*.57,span,span,.13,j*2.39+i,.24)
      }
      site.copy(top)
    }
    for(let k=0;k<8;k++){
      const l=size*(flush?.65:1)*(.52+.56*rnd()),a=k*2.4+3*rnd()
      leaves[(i+k)%3](k%3?0x48642b:0x719038,site.x,site.y-(flush?0:.037),site.z,
        l*(west?.77:.62),l,l,(flush?.16:.52)-.17*k,a,.36*Math.sin(a))
    }
  }
  stems.finish(true)
  return flares
}
