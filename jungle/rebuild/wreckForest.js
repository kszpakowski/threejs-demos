import {wingPoint} from '@jungle/three-assets/wreckWing'
import {limestone} from './limestone.js'
import {waterTime} from './cascade.js'
import {applyTexture} from '../procedural.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from '../instances.js'
import {frondGeometry} from '../ferns.js'
import {textureSurface} from '../surfaces.js'
import {woodMaps} from './surfaceMaps.js'
import {cutoutLeaf,heartBlade} from './foliage.js'
import {crownSprays,branchPlan,fork} from './crowns.js'
import {grove} from './timberline.js'
import {branchBatches} from './limbs.js'
import {supports,airframe,wreckShots} from './wreckLayout.js'
import {terraceGround} from './terraceBanks.js'
import {cenoteDistance} from './cenoteLayout.js'

export function canopy(parent){
  const group=new T.Group()
  group.name='Canopy forest'
  parent.add(group)
  let seed=341
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const green=()=>new T.Color().setHSL(.19+.104*rnd(),.48,.06+.143*rnd())
  const trunks=grove(group),limbs=branchBatches(group,batch)
  const foliage=crownSprays(group,batch,()=>{})
  const approach=new T.Line3(...wreckShots[0].slice(1,3).map(p=>new T.Vector3(...p)))
  const forward=new T.Line3(airframe(0,.4,-2),airframe(0,.4,-7))
  const base=new T.Vector3(),nearest=new T.Vector3()
  function shoots(color,x,y,z,size,...args){
    base.set(x,y,z)
    const free=Math.min(...[approach,forward].map(line=>
      line.closestPointToPoint(base,true,nearest).distanceTo(base)))
    const width=Math.min(size,Math.max(.15,(free-2.8)*.58))
    foliage(color,x,y,z,width,width,width,...args.slice(2))
  }
  const fern=batch(group,frondGeometry(),'leaf',true)
  const leaf=batch(group,heartBlade(),'leaf',true)
  function tuft(p,size,n=10,roof=false){
    for(let i=0;i<n;i++){
      const s=size*(.52+.55*rnd())
      const tint=green(),pitch=rnd()-.43,roll=rnd()-.5
      fern(tint,p.x,p.y-(roof?.005:.04),p.z,s,s,s,
        roof?-.2+pitch*.28:pitch,i*2.39,roof?roll*.24:roll)
    }
  }
  const v=(...p)=>new T.Vector3(...p)
  const wood=[]
  function stem(r,...points){
    const curve=new T.CatmullRomCurve3(points)
    const g=new T.TubeGeometry(curve,24,r,12)
    const {position,uv}=g.attributes
    for(let i=0;i<position.count;i++){
      const t=uv.getX(i),a=uv.getY(i)
      const p=v().fromBufferAttribute(position,i).lerp(curve.getPointAt(t),t*.23+.065*Math.sin(a*31+t*5))
      position.setXYZ(i,p.x,p.y,p.z)
      uv.setXY(i,a*Math.max(1,Math.round(r*6)),t*curve.getLength()*.71)
    }
    g.computeVertexNormals()
    wood.push(g)
    return curve
  }
  function vine(p,length){
    const end=p.clone().add(v(.72*rnd()-.32,-length,.68*rnd()-.45))
    const mid=p.clone().lerp(end,.52).add(v(-.24+.4*rnd(),.02,.16*rnd()))
    const path=stem(.019,p,mid,end)
    for(let j=0;j<length*6;j++){
      const q=path.getPointAt(j/(length*6)),s=.13+rnd()*.23
      leaf(green(),q.x,q.y,q.z,s,s,s,1.9+rnd(),j*2.4,.4-rnd())
    }
  }
  // The main forks cradle the underside at two stations along the belly.
  for(const [i,[x,z]] of supports.entries()){
    const trunk=stem(.78,v(x+.6,-6,z),v(x-.24,5,z),v(x,11,z),v(x+.36,22,z-.38))
    const point=trunk.getPointAt(i===2?.67:.51)
    const seat=airframe(0,-1.59,i===0?2.57:i===1?-2.25:-.3)
    // Route the long starboard fork beneath the radial engine and propeller.
    const elbow=i===2?airframe(.59,-1.79,-3.65):point.clone().lerp(seat,.5).add(v(0,.61,0))
    const arm=stem(.48,point,elbow,seat)
    for(const t of [.22,.39,.61])tuft(arm.getPointAt(t),.95)
    for(let n=0;n<12;n++){
      const p=trunk.getPointAt(.45+n*.033)
      const angle=n*2.4
      tuft(p.add(v(.61*Math.sin(angle),0,.61*Math.cos(angle))),.53+.42*rnd())
    }
    for(let k=0;k<6;k++){
      const p=trunk.getPointAt(.72+.04*k)
      const a=k*2.4
      const tip=p.clone().add(v(4*Math.sin(a),1.8,4*Math.cos(a)))
      stem(.21,p,tip)
      vine(tip,1.5+rnd()*2.2)
      for(let j=0;j<12;j++)shoots(green(),tip.x,tip.y,tip.z,3,3,3,rnd()*1.7,j*2.4,rnd())
    }
  }
  // A fallen limb reaches the cargo sill from the terrace.
  const ledge=v(8.7,terraceGround(8.7,-26),-26)
  const bridge=stem(.56,ledge,v(7.23,9.25,-28.3),airframe(0,-1.51,3.31))
  for(let i=0;i<8;i++)tuft(bridge.getPointAt(i/9),.48)
  for(let i=0;i<178;i++){
    const a=2.4*i,r=8+rnd()*16
    let x=10+r*Math.cos(a)
    let z=-35+r*Math.sin(a)
    // Keep an open corridor along the ledge and expose the distant crowns.
    if(x>12&&z> -35)x+=14
    if(x>12&&x<22&&z< -37)x+=6
    if(z> -29)continue
    if(z< -38&&z> -46&&x>4&&x<13)x-=12
    if(z< -37&&z> -45&&x>13&&x<24)x+=9
    // Move the entire tree beyond the vault, allowing for low spreading crowns.
    if(cenoteDistance(x,z)<16)z-=18
    const h=14+rnd()*19,w=.11+rnd()*.42
    const bark=0x665238
    const attach=trunks(bark,x,h/2-6,z,w,h,w)
    for(const b of branchPlan(h,rnd))fork(limbs,shoots,bark,green,attach(b.t),b.a,b.tilt,b.length,w)
    for(let j=0;j<21;j++){
      const p=attach(.38+.6*rnd()),s=2+rnd()*3.6
      shoots(green(),p.x,p.y,p.z,s,s,s,rnd()*1.8,j*2.4,rnd()-.5)
    }
  }
  for(let i=0;i<220;i++){
    const x=1+rnd()*19,z=-31-rnd()*22
    const s=1.5+rnd()*3
    const bankX=cenoteDistance(x,z)<16?x+4:x
    shoots(green(),bankX,-3,z,s,s,s,rnd(),i*2.39,.3)
  }
  for(let i=0;i<108;i++){
    const x=4+10*rnd(),z=-23-5*rnd()
    if(Math.abs(x-8.8+(z+25)*.71)<1.07)continue
    tuft(v(x,terraceGround(x,z),z),.38+.66*rnd())
  }
  for(let i=0;i<17;i++){
    const p=airframe(1.34,.04,-1.94+i*.33+.18*rnd())
    if(i===11||i>13||i<3)vine(p,.65+2.4*rnd())
    const x=.35+.44*Math.sin(i*1.62)
    const size=.16+.64*Math.pow(rnd(),2)
    tuft(airframe(x,Math.sqrt(1.34**2-x*x),-1.87+i*.31),size,10,true)
  }
  for(const z of [-1.12,-.89,-.63,.18,.27]){
    vine(airframe(...wingPoint(1,4.87,(z+1.35)/2.12,-1).toArray()),1.2+3.4*rnd())
    tuft(airframe(...wingPoint(1,1.35+rnd()*.7,(z+1.6)/2.55).toArray()),.38)
  }
  for(let i=0;i<8;i++){
    const a=1.1+.63*rnd()
    const p=airframe(1.32*Math.cos(a),1.32*Math.sin(a),2.57+rnd()*.33)
    vine(p,.23+.24*rnd())
  }
  // Overhanging growth breaks the downstream sightline. Leave the low
  // channel beneath the arch free for the ascent from Upper pool.
  const arch=stem(.16,v(4.4,terraceGround(4.4,-20.4)-.16,-20.4),
    v(5.1,10.48,-20.48),v(7.63,9.98,-20.23),v(9.74,10.74,-20.3))
  for(let i=0;i<48;i++){
    const p=arch.getPointAt(.32+.68*rnd())
    const size=.82+1.32*rnd()
    foliage(green(),p.x,p.y,p.z,size,size,size,.28+rnd(),i*2.39,rnd()-.5)
  }
  for(let i=0;i<52;i++){
    const x=9.18+3.1*rnd(),z=-22.25-rnd()*.7
    const size=1.6+1.8*rnd()
    foliage(green(),x,terraceGround(x,z)-.06,z,size,size,size,rnd()*.56,i*2.39,rnd()*.4-.2)
  }
  // A fork in front of the aft windows grips the trailing edge. The main
  // arm stays below the wing, clear of the cargo entrance and propeller.
  const saddle=airframe(1.91,.02,1.13)
  const foot=v(saddle.x-.78,6.94,saddle.z+.37)
  const bole=stem(.55,v(foot.x-.8,-5,foot.z-1),foot,saddle,
    saddle.clone().add(v(.36,3.8,-.25)),saddle.clone().add(v(-.66,11,.8)))
  const cradle=stem(.365,foot,airframe(3.65,-1.02,.16),airframe(4.84,-.51,-.66))
  for(let i=0;i<32;i++){
    const a=2.4*i,r=.43+.075*rnd()
    const q=bole.getPointAt(.49+.32*rnd()).add(v(Math.sin(a)*r,0,Math.cos(a)*r))
    tuft(q,.42+.53*rnd(),8)
    if(i%4===0)vine(q,1.1+2.7*rnd())
  }
  for(let j=0;j<12;j++){
    const q=cradle.getPointAt(.4+j*.048)
    tuft(q,.81,8)
    if(j%3===0)vine(q,2.4+3.1*rnd())
  }
  for(let j=0;j<9;j++){
    const q=airframe(.42*Math.cos(j),1.346,-2.3+.28*rnd())
    tuft(q,.53,7,true)
  }
  // Secondary roots follow the supporting trunk. Epiphytes spread across
  // both the bark and the leading edge, anchored at the same stations.
  for(let i=0;i<11;i++){
    const a=2.4*i
    const path=[]
    for(let j=0;j<12;j++){
      const t=.37+j*.033
      const angle=a+.48*Math.sin(t*7+a)+t*1.7,r=.54*(1-.18*t)
      path.push(bole.getPointAt(t).add(v(r*Math.cos(angle),0,r*Math.sin(angle))))
    }
    stem(.023+.036*rnd(),...path)
    for(let j=0;j<5;j++)tuft(path[3+Math.floor(8*rnd())],.35+.64*rnd(),7)
  }
  for(let i=0;i<38;i++){
    const x=1.5+3.46*rnd(),t=i%2?.07+.19*rnd():.79+.18*rnd()
    const q=airframe(...wingPoint(1,x,t).toArray())
    tuft(q,.18+.29*rnd(),6,true)
    if(i%5===0)vine(airframe(...wingPoint(1,x,i%2&&x>3.32?.006:.994).toArray()),.66+3.2*rnd())
  }
  for(let j=0;j<21;j++){
    const p=airframe(1.312,.04,.62+1.92*rnd())
    tuft(p,.23+.39*rnd(),7)
    if(j%3===0)vine(p,1.75+2.42*rnd())
  }
  // Undergrowth behind the torn fuselage and a low crown across the ravine.
  for(let i=0;i<95;i++){
    const x=3+rnd()*3,y=4+12*rnd(),z=-31-rnd()*1.8
    if(Math.hypot(x-5.9,z+32.4)<2.45&&y>7.5&&y<13)continue
    const size=.8+rnd()*1.85
    foliage(green(),x,y,z,size,size,size,rnd(),i*2.39,rnd())
  }
  for(let i=0;i<52;i++){
    const x=5+rnd()*9,z=-33-6*rnd(),s=1.6+rnd()*3
    foliage(green(),x,-.4+3*rnd(),z,s,s,s,rnd(),i*2.39,rnd())
  }
  for(let j=0;j<20;j++){
    const q=airframe(.31+.48*rnd(),1.28,-1.4+j*.23)
    tuft(q,.49+.57*rnd(),11,true)
  }
  // Plant the exposed eastern side of the cenote ridge. Maintain an
  // unbroken midground between the upper terraces and the aft doorway.
  for(let i=0;i<8;i++){
    const x=1.44+.75*rnd(),z=-28.3-i*1.41
    const base=stem(.24+.23*rnd(),v(x,1,z),v(x+.5,9,z-.6),v(x-.6,18,z))
    for(let j=0;j<21;j++){
      const q=base.getPointAt(.06+.93*rnd())
      const s=Math.min(1.9+2.25*rnd(),(cenoteDistance(q.x,q.z)-10.6)*.8)
      foliage(green(),q.x,q.y,q.z,s,s,s,rnd()*1.5,j*2.39,.4-rnd())
    }
  }
  for(let i=0;i<100;i++){
    const x=2+3.4*rnd(),z=-34-8*rnd(),s=1.87+1.6*rnd()
    foliage(green(),x,1+3*rnd(),z,s,s,s,rnd()*1.7,i*2.39,rnd())
  }
  ravine(group,tuft,rnd)
  const mat=new T.MeshStandardMaterial({color:new T.Color(.91,1.21,1.09),...woodMaps('bark')})
  textureSurface(mat,'bark')
  const barkCompile=mat.onBeforeCompile
  mat.onBeforeCompile=function(shader,renderer){
    barkCompile.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float mossPatch=texture(noiseVolume,worldPoint*.28).r+.49*texture(noiseVolume,worldPoint*2.56).r;
      float mossLayer=smoothstep(.75,1.02,mossPatch);
      outgoingLight*=mix(vec3(.83,.74,.57),vec3(1.21,1.57,.31),mossLayer);
      #include <opaque_fragment>
    `)
  }
  mat.customProgramCacheKey=()=>'wreck-fork'
  const forks=new T.Mesh(mergeGeometries(wood),mat)
  forks.name='Canopy forks and lianas'
  group.add(forks)
  trunks.finish()
  foliage.finish()
  limbs.finish()
  cutoutLeaf(fern.finish(),'fern')
  cutoutLeaf(leaf.finish(),'heart')
  // Low trunks in the ravine are outdoors even where they share the
  // passage's x/y range. Keep their daylight and atmospheric perspective.
  group.traverse(o=>{if(o.isMesh)o.material.userData.openAir=true})
}

// Distant spill seen below the engine. A stepped lip feeds three curved
// ribbons in front of a limestone wall. Share the river's pause/reset clock.
function ravine(group,tuft,rnd){
  const stone=limestone(group,7)
  for(let i=-6;i<=6;i++){
    const x=7.44+i*1.52
    const y=4.8+.48*rnd()+Math.min(3,Math.abs(i)*.78)
    const z=-42.86+.25*rnd()
    stone(0x53624b,x,y-6,z,1.71,6,1.5,0,.15*rnd(),0)
    for(let j=0;j<7;j++){
      const p=new T.Vector3(x+rnd()-.5,y-.45-rnd()*4,z+1.23)
      if(Math.abs(p.x-7.44)<1.07)continue
      stone(0x354736,p.x,p.y-.48,p.z,.88,.72,.69)
      tuft(p,1.5,10)
    }
  }
  // Recess the upstream edge into a cleft in the rock.
  stone(0x515244,7.44,4.6,-42.9,1.3,.99,1.24)
  for(const side of [-1,1])for(let i=0;i<7;i++){
    const p=new T.Vector3(7.44+side*(.83+.26*rnd()),5.54-i*.35,-42.42+i*.31)
    stone(0x4e533d,p.x,p.y-.48,p.z,.47,.68,.74)
    tuft(p,.96,8)
  }
  for(let i=0;i<31;i++){
    const a=i*2.4,r=3+10*rnd()
    stone(0x46523a,8+r*Math.cos(a),-6-rnd(),-40+r*Math.sin(a),3,1.8,3)
  }
  // Ledges around the outlet and a splash basin catch the downstream end.
  stone(0x4c513f,7.53,4.56,-41.37,1.15,.84,.68)
  for(const sign of [-1,1]){
    for(let i=0;i<6;i++){
      const x=7.44+sign*(.78+.22*rnd()),z=-41.53+i*.26
      const y=5.28-i*.16
      stone(0x46523a,x,y-.26,z,.36,.45,.38)
      tuft(new T.Vector3(x,y+.04,z),.64,7)
    }
  }
  stone.finish()
  const pieces=[]
  for(const [offset,width] of [[-.43,.31],[0,.54],[.39,.14]]){
    const g=new T.PlaneGeometry(1,1,16,36)
    const {position,uv}=g.attributes
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i)-.5,t=1-uv.getY(i)
      const x=7.44+offset+width*u*(1+.6*t)+.044*Math.sin(t*7+u*5)+.043*Math.sin(t*36+offset*11)
      position.setXYZ(i,x,5.53-9.87*t*t,-43.06+3.61*(1-Math.exp(-5.4*t))+.08*Math.sin(31*u+offset))
    }
    g.computeVertexNormals()
    pieces.push(g)
  }
  const water=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.36})
  applyTexture(water,'ravine-spill',`
    float spray=texture(noiseVolume,vec3(localPoint.x*2.,meshUV.y*1.7+waterTime*.69,.32)).r;
    float stream=texture(noiseVolume,vec3(localPoint.x*5.,meshUV.y*.38+waterTime*.17,.7)).r;
    diffuseColor.rgb=vec3(.89,.92,.89)*(.06+.96*smoothstep(.34,.67,spray)+.73*smoothstep(.43,.64,stream));
  `,'uniform float waterTime;',{waterTime})
  group.add(new T.Mesh(mergeGeometries(pieces),water))
}
