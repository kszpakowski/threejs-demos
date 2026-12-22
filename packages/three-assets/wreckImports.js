import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {airframe,canopyBuilders,spillGeometry} from './wreckCanopy.js'
import {wingPoint} from './wreckWing.js'
import {sampleGround} from './terraceTerrain.js'
import {frondGeometry} from './botany.js'
import {heartBlade} from './leaves.js'
import {sprayGeometry,crownPlacement} from './forestGeometry.js'
import {foliage} from './forestImports.js'
import {limestoneGeometry} from './stone.js'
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
    const water=painted(spillGeometry(),0xc5e8e4)
    // The standalone crop needs a receiving surface at the foot of the ribbons.
    const pool=new T.CircleGeometry(3.1,48).rotateX(-Math.PI/2).translate(7.44,-4.25,-39.55)
    const surface=mergeGeometries([water,painted(pool,0x598d82)])
    local.add(new T.Mesh(surface,detailMaterial('silk',{...options,roughness:.36,opacity:.8,transparent:true})))
    const ledges=[
      [7.44,4.6,-42.9,1.3,.99,1.24],[7.53,4.56,-41.37,1.15,.84,.68]
    ]
    for(const sign of [-1,1])for(let i=0;i<6;i++)
      ledges.push([7.44+sign*.89,5.02-i*.16,-41.53+i*.26,.36,.45,.38])
    // Keep the central three pillars and a compact rim around the landing.
    for(let i=-1;i<=1;i++)ledges.push([7.44+i*1.52,-1.06+Math.abs(i)*.78,-42.86,1.71,6,1.5])
    for(let i=0;i<13;i++){
      const a=i*2*Math.PI/13
      ledges.push([7.44+3.1*Math.cos(a),-4.64+.16*Math.sin(5*a),-39.55+3.1*Math.sin(a),1,.8,1])
    }
    const stone=limestoneGeometry(7,false,true)
    const bed=ledges.map(([x,y,z,w,h,d])=>painted(stone.clone().scale(w,h,d).translate(x,y,z),0x6a7556))
    local.add(new T.Mesh(mergeGeometries(bed),detailMaterial('karst',options)))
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
      if(!profiles.has(kind))profiles.set(kind,foliage(kind))
      Object.assign(place.finish().material,profiles.get(kind))
    })
    return (...args)=>{used=true;place(...args)}
  }
  const fern=leaves('fern',frondGeometry()),heart=leaves('heart',heartBlade())
  const crowns=[0,1,2,3].map(i=>leaves('sprigs',sprayGeometry(i)))
  const {wood,support,access,tuft,vine}=canopyBuilders(rnd,green,fern,heart,crownPlacement(crowns))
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
    if(hanging)vine(anchor,1.2+3.4*rnd())
    else tuft(anchor,.38)
  }
  for(const finish of draws)finish()
  if(wood.length){
    const g=painted(mergeGeometries(wood),0x705238)
    local.add(new T.Mesh(g,new T.MeshStandardMaterial({...options,...finishMaps('bark')})))
  }
}
