import {strict as assert} from 'node:assert'
import * as T from 'three'
import {rootBoulders} from './cenoteStone.js'
import {bedLevel,rootStones,cenoteShots,origin} from './cenoteLayout.js'

// Sample actual displaced triangles in chamber coordinates. A central
// overlap plus nearby bearings rules out a single point of contact.
const stones=rootBoulders(new T.Texture())
const footing=stones.getObjectByName('Submerged limestone footing')
assert(footing)
stones.updateMatrixWorld()
const ray=new T.Raycaster()
function surface(mesh,x,z,up){
  ray.set(new T.Vector3(x,up?-3:2,z),new T.Vector3(0,up?1:-1,0))
  return ray.intersectObject(mesh,false)[0]?.point.y
}
for(const [x,,z] of rootStones){
  let overlap=Infinity
  for(const [dx,dz] of [[0,0],[.09,0],[-.09,0],[0,.09],[0,-.09]]){
    const low=surface(stones,x+dx,z+dz,true)
    const top=surface(footing,x+dx,z+dz,false)
    const bottom=surface(footing,x+dx,z+dz,true)
    assert(bottom<bedLevel,'Footing must reach the floor at each bearing')
    overlap=Math.min(overlap,top-low)
  }
  assert(overlap>.035,'Unsupported stone at '+[x,z]+', overlap '+overlap)
  console.log('Minimum sampled overlap (m)',x,z,overlap)
}

// Keep the composition of the square references across future framing edits.
for(const [index,u] of [[0,.61],[2,.32]]){
  const [,eye,look,fov]=cenoteShots[index]
  const camera=new T.PerspectiveCamera(fov,1,.055,135)
  camera.position.set(...eye)
  camera.lookAt(...look)
  camera.updateMatrixWorld()
  const p=new T.Vector3(...origin).project(camera)
  assert(Math.abs((p.x+1)/2-u)<.05)
}
