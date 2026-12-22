import {cordate} from './canopyLeaves.js'
import {woodTint} from './woodAxis.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {maps} from './maps.js'
import {wingFrond,airframe,canopyBuilders,spillGeometry,spillSpray} from './wreckCanopy.js'
import {wingPoint} from './wreckWing.js'
import {sampleGround} from './terraceTerrain.js'
import {frondGeometry} from './botany.js'
import {heartBlade} from './leaves.js'
import {sprayGeometry,crownPlacement} from './forestGeometry.js'
import {foliage} from './forestImports.js'
import {buildPool} from './stillWater.js'
import {detailMaterial} from './detailMaps.js'
import {finishMaps} from './jungleFinishes.js'

function painted(g,color){
  const rgb=new Float32Array(g.attributes.position.count*3)
  const c=new T.Color(color)
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
  return g.setAttribute('color',new T.BufferAttribute(rgb,3))
}
const options={side:T.DoubleSide,vertexColors:true}

export function buildWreckLandscape(local,id,{seed,variant},batch){
  if(id==='ravineSpill'){
    buildPool(local,id)
    const water=painted(spillGeometry(),0xcdf2fa)
    const material=detailMaterial('ravineWater',{...options,roughness:.56,transparent:true,depthWrite:false})
    const veil=new T.Mesh(water,material)
    veil.name='Falling threads'
    veil.renderOrder=1
    const {position,trajectory}=spillSpray().attributes
    const drops=[]
    for(let i=0;i<position.count;i+=4){
      const v=new T.Vector3().fromBufferAttribute(trajectory,i)
      const t=trajectory.getW(i)*2*v.y/9.81
      const center=new T.Vector3().fromBufferAttribute(position,i).addScaledVector(v,t)
      center.y-=4.905*t*t
      const size=.009+.012*Math.abs(Math.sin(i*2.7))
      const drop=new T.TetrahedronGeometry(size).scale(1,1.67,1).translate(...center)
      drops.push(painted(drop,0xc0e2e8))
    }
    const droplets=new T.Mesh(mergeGeometries(drops),detailMaterial('whitewater',{...options,roughness:.36,transparent:true,opacity:.76,depthWrite:false}))
    droplets.name='Impact spray'
    droplets.renderOrder=2
    local.add(veil,droplets)
    return
  }
  let state=seed===42?341:1+seed%2147483646
  const rnd=()=> (state=state*16807%2147483647)/2147483647
  const green=()=>new T.Color().setHSL(.19+.104*rnd(),.48,.06+.143*rnd())
  const draws=[],profiles=new Map()
  function leaves(kind,geometry){
    const place=batch(local,geometry)
    let used=false
    draws.push(()=>{
      if(!used)return
      if(!profiles.has(kind))profiles.set(kind,kind==='shoot'?{...maps(kind),side:T.DoubleSide}:foliage(kind))
      Object.assign(place.finish().material,profiles.get(kind))
    })
    return (...args)=>{used=true;place(...args)}
  }
  const fern=leaves('fern',frondGeometry()),heart=leaves('heart',id==='wingLiana'?cordate(true):heartBlade())
  const crowns=[0,1,2,3].map(i=>leaves('sprigs',sprayGeometry(i)))
  const {wood,support,access,tuft,vine}=canopyBuilders(rnd,green,fern,heart,crownPlacement(crowns),heart,id==='wingTuft'?leaves('shoot',wingFrond()):fern)
  if(id==='supportTree'){
    support(variant)
    local.userData.contact=airframe(0,-1.59,variant===0?2.57:variant===1?-2.25:-.3).toArray()
  }else if(id==='accessLimb'){
    access(sampleGround(8.7,-26,(x,z)=>Math.hypot(x+11,z+27)))
    local.userData.contact=airframe(0,-1.51,3.31).toArray()
  }else{
    const hanging=id==='wingLiana'
    const anchor=airframe(...wingPoint(1,hanging?4.87:1.55,.31,hanging?-1:1).toArray())
    local.userData.contact=anchor.toArray()
    if(hanging)vine(anchor,1.2+3.4*rnd(),true)
    else tuft(anchor,.38,10,false,true)
  }
  for(const finish of draws)finish()
  if(wood.length){
    const g=id==='accessLimb'||id==='supportTree'?mergeGeometries(wood.map(part=>woodTint(part,0x936b47))):
      painted(mergeGeometries(wood),0x705238)
    local.add(new T.Mesh(g,new T.MeshStandardMaterial({...options,...finishMaps('bark')})))
  }
}
