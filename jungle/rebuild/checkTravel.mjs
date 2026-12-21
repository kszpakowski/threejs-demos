import {strict as assert} from 'node:assert'
import {PerspectiveCamera,Vector3} from 'three'
import {shots,zones} from './cameras.js'
import {studies,resolution} from './studies.js'
import {flight,caveFlight} from './travel.js'
import {framing} from './viewer.js'
const views=[...shots.map(s=>[s]),...Object.values(studies).map(s=>[shots[s.frame],s])]
for(const [start,a] of views)for(const [shot,b] of views){
  const [,eye,look,fov]=start
  const camera=new PerspectiveCamera(fov,1,0.055,135)
  const target=new Vector3(...look)
  camera.position.set(...eye)
  const enter=zones.cenote.includes(shot)
  const inside=zones.cenote.includes(start)
  const move=inside===enter?flight(camera,target,a,shot,b):caveFlight(camera,target,a,shot,b,enter)
  let previous
  for(let ms=0;ms<=16000;ms+=10){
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
    assert(ms<16000)
  }
}
// Reverse under the vault, then skip the remaining stages in a single frame.
for(const enter of [true,false]){
  const [a,b,c]=enter?[shots[0],zones.cenote[0],zones.station[0]]:[zones.cenote[0],shots[0],zones.cenote[2]]
  const camera=new PerspectiveCamera(a[3])
  camera.position.set(...a[1])
  const target=new Vector3(...a[2])
  const {at}=caveFlight(camera,target,null,b,null,enter)(enter?3300:2300)
  assert(at>0&&at<1)
  const eye=camera.position.clone(),orientation=camera.quaternion.clone()
  const back=caveFlight(camera,target,null,c,null,!enter,at)
  back(0)
  assert(camera.position.distanceTo(eye)<1e-6&&orientation.angleTo(camera.quaternion)<1e-6)
  const end=back(Infinity)
  assert(end.done&&end.at===Number(!enter))
  assert.deepEqual(camera.position.toArray(),c[1])
  assert.deepEqual(target.toArray(),c[2])
}
console.log('Verified all camera and crop transitions.')
