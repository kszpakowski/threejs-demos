import {volumetricLighting} from '../volumetricLighting.js'
import {DirectionalLight} from 'three'
import assert from 'node:assert/strict'
import {InstancedMesh,ShaderLib,Vector3,BoxGeometry,Mesh,MeshDepthMaterial,MeshStandardMaterial,PerspectiveCamera,Scene} from 'three'
import {ambientOcclusion} from '../ambientOcclusion.js'
import {leafMaterial,cutoutLeaf} from './foliage.js'
import {animatePlant} from './wind.js'
import {textureRock} from '../rockTexture.js'
import {applyTexture} from '../procedural.js'
import {poolFilter} from './shadowFilter.js'

assert.equal(poolFilter.match(/float separation =/g).length,10)
assert.equal(poolFilter.match(/light \+= step/g).length,24)
assert(!poolFilter.includes('for ('))

const scene=new Scene(),camera=new PerspectiveCamera()
camera.layers.enable(3)
const geometry=new BoxGeometry()
geometry.computeBoundingSphere()
function add(options){
  const mesh=new Mesh(geometry,new MeshStandardMaterial(options))
  scene.add(mesh)
  return mesh
}
const solid=add()
const leaf=new InstancedMesh(geometry,new MeshStandardMaterial(),1)
applyTexture(leaf.material,'leaf','')
cutoutLeaf(leaf,'fern')
animatePlant(leaf)
leafMaterial(leaf)
scene.add(leaf)
function compile(material,kind){
  const shader={...ShaderLib[kind],uniforms:{}}
  material.onBeforeCompile(shader)
  return shader
}
const color=compile(leaf.material,'standard')
assert.match(color.fragmentShader,/diffuseColor.a\*=tissue.g/)
assert(!color.fragmentShader.includes('texture2D(leafTissue'))
const rock=new MeshStandardMaterial()
textureRock(rock,[new Vector3(1,-2,3),new Vector3(4,5,-6)],{})
const wet=compile(rock,'standard')
assert.match(wet.fragmentShader,/return sqrt\(closestSq\)/)
assert.match(wet.fragmentShader,/const vec3 ab=vec3\(4,5,-6\)-a/)
assert(!wet.fragmentShader.includes('channelLine['))
add({alphaTest:.1})
add({transparent:true})
add({depthWrite:false})
add().customDepthMaterial=new MeshDepthMaterial()
add().userData.skipAO=true
add().position.z=-25
add().layers.set(3)
scene.updateMatrixWorld()
const saved=scene.children.map(o=>[o.material,o.layers.mask])
const mask=camera.layers.mask
const ao=ambientOcclusion(scene,camera)
ao.enabled=false
const renderer={
  autoClearColor:true,autoClearDepth:true,shadowMap:{needsUpdate:true},
  domElement:{width:1440,height:810},info:{render:{calls:1}},getRenderTarget:()=>null
}
function restored(){
  assert.equal(camera.layers.mask,mask)
  assert(renderer.autoClearColor&&renderer.shadowMap.needsUpdate)
  scene.children.forEach((o,i)=>{
    assert.equal(o.material,saved[i][0])
    assert.equal(o.layers.mask,saved[i][1])
  })
}
for(const fail of ['depth','color',null]){
  const passes=[]
  renderer.render=()=>{
    if(!renderer.autoClearColor){
      passes.push('depth')
      assert.equal(renderer.autoClearDepth,true)
      assert(!renderer.shadowMap.needsUpdate)
      assert.deepEqual(scene.children.filter(o=>camera.layers.test(o.layers)),[solid,leaf])
      const depth=compile(leaf.material,'depth')
      assert.equal(depth.uniforms.windTime,color.uniforms.windTime)
      assert.match(depth.fragmentShader,/vec3\( 0.0 \), diffuseColor.a/)
      assert(leaf.material.alphaToCoverage && !leaf.material.colorWrite)
      assert.equal(leaf.material.alphaMap,saved[1][0].alphaMap)
      assert.equal(leaf.material.alphaTest,saved[1][0].alphaTest)
      assert(solid.material.isMeshDepthMaterial&&!solid.material.colorWrite)
    }else{
      passes.push('color')
      restored()
      assert.equal(renderer.autoClearDepth,false)
    }
    if(fail===passes.at(-1))throw Error('Injected render error')
  }
  if(fail)assert.throws(()=>ao.render(renderer,false,true),/Injected render error/)
  else ao.render(renderer,false,true)
  restored()
  assert(renderer.autoClearDepth)
  assert.deepEqual(passes,fail==='depth'?['depth']:['depth','color'])
}
let draws=0
renderer.render=()=>{restored();assert(renderer.autoClearDepth);draws++}
ao.render(renderer,false)
assert.equal(draws,1)
// Preparing scatter before color must never duplicate a draw. The ordinary
// late path still has to work when color renders the sun map first.
const sun=new DirectionalLight()
sun.shadow.map={texture:{}}
const depth={image:{width:1080,height:608}}
const mist=volumetricLighting(camera,sun,depth)
const events=[]
let target=null
renderer.autoClear=true
renderer.setRenderTarget=value=>{target=value}
renderer.render=()=>{
  if(target)assert.deepEqual([target.width,target.height],[720,405])
  events.push(target?'scatter':renderer.autoClear?'color':'composite')
}
ao.render(renderer,false,false,r=>mist.prepare(r))
mist.render(renderer)
assert.deepEqual(events,['scatter','color','composite'])
assert(renderer.autoClear)
events.length=0
mist.dirty=true
ao.render(renderer,false)
mist.render(renderer)
assert.deepEqual(events,['color','scatter','composite'])
renderer.render=()=>{throw Error('Composite failure')}
assert.throws(()=>mist.render(renderer),/Composite failure/)
assert(renderer.autoClear)
console.log('Verified rock distance, leaf coverage, wind, Pool shadow taps, opaque depth selection, color pass, mist scheduling and failure recovery.')
