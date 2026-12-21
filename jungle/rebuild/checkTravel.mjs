import {strict as assert} from 'node:assert'
import {PerspectiveCamera,Vector3} from 'three'
import {shots} from './cameras.js'
import {studies,resolution} from './studies.js'
import {flight} from './travel.js'
import {framing} from './viewer.js'
const views=[...shots.map(s=>[s]),...Object.values(studies).map(s=>[shots[s.frame],s])]
for(const [[,eye,look,fov],a] of views)for(const [shot,b] of views){
  const camera=new PerspectiveCamera(fov,1,0.055,135)
  const target=new Vector3(...look)
  camera.position.set(...eye)
  const move=flight(camera,target,a,shot,b)
  let previous
  for(let ms=0;ms<=1900;ms+=10){
    const {window,done}=move(ms)
    framing(camera,window,1280,720)
    assert(camera.position.distanceTo(target)>4)
    if(previous)assert(previous.angleTo(camera.quaternion)<0.12)
    previous=camera.quaternion.clone()
    assert(camera.projectionMatrix.elements.every(Number.isFinite))
    if(done){
      assert.deepEqual(camera.position.toArray(),shot[1])
      assert.deepEqual(target.toArray(),shot[2])
      assert.equal(camera.fov,shot[3])
      assert.equal(window.size,b?.size??resolution)
      break
    }
    assert(ms<1900)
  }
}
console.log('Verified all 256 camera and crop transitions.')
