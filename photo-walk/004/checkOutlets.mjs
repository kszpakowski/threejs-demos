import assert from 'node:assert/strict'
import * as T from 'three'
import {gorge} from '../../jungle/rebuild/gorge.js'
import {banks} from '../../jungle/rebuild/banks.js'
import {layers} from '../../jungle/rebuild/surfaceMaps.js'
import {mainChannel,sideChannel} from '@jungle/three-assets/riverWater'

const land=new T.Group()
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  banks(land)
  gorge(land)
}finally{T.TextureLoader.prototype.load=load}
land.updateMatrixWorld()
const byKey=key=>land.children.filter(m=>m.isMesh&&m.material.customProgramCacheKey()===key)
const rock=byKey('rock')
const {position,uv}=byKey('cascade-filaments')[0].geometry.attributes
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.4)
const stride=45
let last=0
for(const [branch,rows] of [mainChannel,sideChannel].entries()){
  const end=last+(rows.length*13+1)*stride
  let checked=0,minGap=Infinity,worstRise=-Infinity,minStep=Infinity
  for(let i=last+22;i<end;i+=stride){
    const z=uv.getY(i)-17*branch
    if(branch?z< -2.82||z> -1.78:z<-.4||z>.75)continue
    for(let j=i-9;j<=i+9;j+=3){
      minStep=Math.min(minStep,position.getZ(j)-position.getZ(j-stride))
      worstRise=Math.max(worstRise,position.getY(j)-position.getY(j-stride))
    }
    if(branch){
      ray.ray.origin.set(position.getX(i),2.1,position.getZ(i))
      const hit=ray.intersectObjects(rock,false)[0]
      assert(hit,'Missing feeder bed')
      minGap=Math.min(minGap,position.getY(i)-hit.point.y)
    }
    checked++
  }
  console.log({branch,checked,minStep,worstRise,bedClearance:branch?minGap:undefined})
  assert(checked>=18&&minStep>0,'Reversed or missing downstream rows')
  assert(worstRise<.008,'Water climbs at lip')
  if(branch)assert(minGap>.02,'Feeder buried')
  last=end
}
