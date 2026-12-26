import {strict as assert} from 'node:assert'
import {Mesh,Scene,PerspectiveCamera,Vector3} from 'three'
import {riverReflections} from '../reflections.js'
import {waterJoin} from './passage.js'
import {shots} from './cameras.js'
import {studies} from './studies.js'
import {framing} from './viewer.js'

// Exercise Three's real oblique mirror projection without allocating a GPU target.
const river=new Mesh()
const reflection=riverReflections(river,true,waterJoin)
const camera=new PerspectiveCamera(48,1,0.055,135)
const scene=new Scene()
const hook=scene.onBeforeRender
let draws=0,target,cropped=0
const renderer={
  getRenderTarget(){return target},setRenderTarget(t){target=t},xr:{},shadowMap:{},
  state:{buffers:{depth:{setMask(){}}}},
  render(scene,mirror){
    assert(!river.visible)
    scene.onBeforeRender(this,scene,mirror,target)
    const fraction=target.viewport.w/target.height
    if(fraction<1){
      cropped++
      for(const x of [-23,23])for(const z of [-17,22]){
        const v=new Vector3(x,0,z).applyMatrix4(camera.matrixWorldInverse)
        if(v.z<0)assert(v.applyMatrix4(camera.projectionMatrix).y*.5+.5+.12<=fraction)
      }
    }
    for(const x of [-4,0,4])for(const z of [-3,0,3]){
      const point=new Vector3(x,0,z)
      const image=point.clone().project(camera)
      const reflected=point.project(mirror)
      assert(Math.abs(image.x+reflected.x)<1e-6,'Horizontal crop mismatch')
      assert(Math.abs(image.y+1-(reflected.y+1)*fraction)<1e-6,'Vertical crop mismatch')
    }
    draws++
  }
}
for(const [i,[,eye,target,fov]] of shots.entries()){
  camera.fov=fov
  camera.position.set(...eye)
  camera.lookAt(...target)
  for(const study of [undefined,...Object.values(studies).filter(s=>s.frame===i)]){
    for(const [w,h] of [[800,800],[1280,720],[390,844]]){
      framing(camera,study,w,h)
      const before=camera.projectionMatrix.clone()
      const count=draws
      reflection.update(renderer,scene,camera)
      if(i<8&&!study)assert.equal(draws,count+1,'Missing mirror in river view '+i)
      assert.equal(scene.onBeforeRender,hook)
      assert(river.visible)
      assert(before.equals(camera.projectionMatrix))
    }
  }
}
assert(cropped>0 && cropped<draws)
const before=draws
camera.clearViewOffset()
camera.position.set(32,12,10)
camera.lookAt(45,12,10)
reflection.update(renderer,scene,camera)
assert.equal(draws,before)
camera.lookAt(0,0,0)
reflection.update(renderer,scene,camera)
assert.equal(draws,before+1)
// The chamber faces away from the pool on entry. Reversing in the same
// spot must immediately restore a fresh reflection through the mouth.
camera.position.set(-4.8,.85,-9.6)
camera.lookAt(-5.3,.8,-12)
framing(camera,null,1280,720)
const entry=draws
reflection.update(renderer,scene,camera)
assert.equal(draws,entry)
camera.lookAt(-3.5,.9,-4)
reflection.update(renderer,scene,camera)
assert.equal(draws,entry+1)
console.log('Verified mirror alignment in all camera and crop projections at three aspect ratios.')
