import {riverWalk,westMargin} from './riverRoute.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import {headCollision} from './headCollision.js'
import {banks} from './banks.js'
import {gorge} from './gorge.js'
import {forest} from './forest.js'
import {layers} from './surfaceMaps.js'

const load=T.TextureLoader.prototype.load
T.TextureLoader.prototype.load=()=>new T.Texture()
for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
const land=new T.Group(),trees=new T.Group()
const trails=banks(land)
forest(trees,()=>{},gorge(land),trails)
T.TextureLoader.prototype.load=load
land.updateMatrixWorld()
trees.updateMatrixWorld()

const scene=new T.Group()
scene.add(land,trees)
const sweep=headCollision(true),points=riverWalk.west
const pair=land.getObjectByName('Switchback shoulder stones')
assert.equal(pair.count,2,'Expected both entrance boulders')
const margins=[]
for(let i=0;i<pair.count;i++){
  const matrix=new T.Matrix4(),p=pair.geometry.attributes.position
  pair.getMatrixAt(i,matrix)
  let distance=Infinity
  for(let k=0;k<p.count;k++){
    const v=new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(matrix)
    distance=Math.min(distance,westMargin(v.x,v.z).distance)
  }
  margins.push(distance)
  assert(distance>.32,'Shoulder stone intrudes on the walking line')
}
console.log({margins})
let probes=0
for(let i=28;i<52;i++){
  const delta=points[i+1].clone().sub(points[i])
  const cross=new T.Vector3(-delta.z,0,delta.x).normalize()
  for(const shift of [-.26,0,.26]){
    const eye=points[i].clone().addScaledVector(cross,shift)
    eye.y+=1.65
    for(const direction of [1,-1]){
      const start=direction===1?eye:eye.clone().add(delta)
      const lens=new T.Box3().set(start,start).expandByScalar(.16)
      const t=sweep(scene,start,[delta.clone().multiplyScalar(direction)],lens)
      assert.equal(t,1,'Obstruction at sample '+i+' offset '+shift)
      probes++
    }
  }
}
console.log({probes,eyeMargin:.16})
const trail=land.getObjectByName('West descent')
let samples=0,worst=-Infinity,logs=0,unseated=0
for(const m of land.children){
 if(!m.isInstancedMesh||m.material.customProgramCacheKey()!=='step-wood')continue
 const {radialSegments:n,heightSegments:h}=m.geometry.parameters
 const p=m.geometry.attributes.position
 const ray=new T.Raycaster(),v=new T.Vector3(),low=new T.Vector3(),mat=new T.Matrix4()
 for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,mat)
   if(mat.elements[12]>-24||mat.elements[14]>3)continue
   logs++
   for(let j=0;j<=h;j++){
     low.y=Infinity
     for(let k=0;k<n;k++){
       v.fromBufferAttribute(p,j*(n+1)+k).applyMatrix4(mat)
       if(v.y<low.y)low.copy(v)
     }
     ray.set(new T.Vector3(low.x,16,low.z),new T.Vector3(0,-1,0))
     const hit=ray.intersectObject(trail)[0]
     if(!hit)throw Error('Missing ground')
     const gap=low.y-hit.point.y
     if(gap>0)unseated++
     worst=Math.max(worst,gap)
     samples++
   }
 }
}
console.log({logs,samples,unseated,worst})
assert(logs>=15&&unseated===0,'Unsupported upper riser')
