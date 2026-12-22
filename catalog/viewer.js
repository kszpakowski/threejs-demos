import {assess} from './quality.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {createModel,disposeModel} from '@jungle/three-assets'

const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,0.01,100)
const controls=new OrbitControls(camera,canvas)
controls.screenSpacePanning=true
controls.autoRotateSpeed=1.5
const sky=new T.HemisphereLight(0xfffefa,0xc7b088,1.04)
scene.add(sky)
const sun=new T.DirectionalLight(0xfff5df,2.95)
sun.position.set(-4,7,3)
scene.add(sun)
const rim=new T.DirectionalLight(0xeeffff,1.08)
rim.position.set(1,2,-4)
scene.add(rim)
const grid=new T.GridHelper(12,120,0x778478,0x778478)
grid.material.transparent=true
grid.material.opacity=0.16
grid.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 coords;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ncoords=position.xz;')
  shader.fragmentShader='varying vec2 coords;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a*=1.-smoothstep(.15,1.65,length(coords));\n#include <opaque_fragment>')
}
const floor=new T.Mesh(new T.PlaneGeometry(10,10),new T.ShadowMaterial({opacity:0.23}))
floor.rotation.x=-Math.PI/2
floor.receiveShadow=true
floor.position.y=-0.001
const stand=new T.Group()
scene.add(stand)
let model,wire=false,elevation,centerY,facing
function place(stand,id,options){
  const model=createModel(id,options)
  model.updateMatrixWorld()
  const bounds=new T.Box3().setFromObject(model,true)
  const size=bounds.getSize(new T.Vector3())
  const center=bounds.getCenter(new T.Vector3())
  stand.scale.setScalar(1/Math.max(size.x,size.y,size.z))
  model.position.set(-center.x,-bounds.min.y,-center.z)
  stand.add(model)
  const facing=['engine','wing','wreck'].includes(id)?-1:1
  const elevation=id==='butterfly'?1.04:id==='palm'?0.18:0.43
  return {model,size,facing,elevation,centerY:size.y*stand.scale.x/2}
}
function mount(id,options){
  if(model)disposeModel(model)
  const placed=place(stand,id,options)
  model=placed.model
  facing=placed.facing
  elevation=placed.elevation
  centerY=placed.centerY
  let vertices=0,triangles=0
  model.traverse(mesh=>{
    if(!mesh.isMesh)return
    mesh.castShadow=mesh.receiveShadow=true
    mesh.material.wireframe=wire&&!outline
    vertices+=mesh.geometry.attributes.position.count
    triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3
  })
  controls.target.set(0,centerY,0)
  return {vertices,triangles,height:placed.size.y,quality:assess(model)}
}
let preset='home'
function frame(distance){
  const directions={
    home:[0.45,Math.tan(elevation)*1.1,facing],
    front:[0,0,facing],side:[facing,0,0],rear:[0,0,-facing],top:[0,1,0.00001*facing]
  }
  camera.position.set(...directions[preset]).setLength(distance).add(controls.target)
  controls.update()
}
let relativeLight
function render(){
  if(relativeLight)sun.position.copy(relativeLight).applyQuaternion(camera.quaternion)
  renderer.render(scene,camera)
}
// Keep background renders independent of the live camera, grid and wireframe.
export function thumbnailRenderer(){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.setSize(300,300,false)
  const stage=new T.Scene(),stand=new T.Group(),camera=new T.PerspectiveCamera(32,1,0.01,100)
  stage.add(stand,...scene.children.filter(child=>child.isLight).map(light=>light.clone()))
  return {
    render(id){
      const {model,centerY,elevation,facing}=place(stand,id)
      try{
        const target=new T.Vector3(0,centerY,0)
        camera.position.set(0.45,Math.tan(elevation)*1.1,facing).setLength(2.24).add(target)
        camera.lookAt(target)
        renderer.render(stage,camera)
        return {url:renderer.domElement.toDataURL(),quality:assess(model)}
      }finally{disposeModel(model)}
    },
    dispose(){renderer.dispose()}
  }
}
let distance
export function init(onOrbit){
  function orbit(){
    preset='custom'
    onOrbit()
  }
  controls.addEventListener('start',orbit)
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=0.00055
  sun.shadow.bias=-0.00015
  scene.add(grid,floor)
  controls.minDistance=0.075
  // Focus the actual surface, ignoring transparent texels in leaf masks.
  canvas.addEventListener('dblclick',event=>{
    const rect=canvas.getBoundingClientRect()
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(
      2*(event.clientX-rect.left)/rect.width-1,
      1-2*(event.clientY-rect.top)/rect.height),camera)
    const hit=ray.intersectObject(model).find(({object,uv})=>{
      const {map,alphaTest}=object.material
      if(!map||!alphaTest)return true
      const {width,height,data}=map.image
      const x=Math.min(width-1,Math.floor(uv.x*width))
      const y=Math.min(height-1,Math.floor(uv.y*height))
      return data[4*(x+y*width)+3]>=255*alphaTest
    })
    if(!hit)return
    orbit()
    const direction=camera.position.clone().sub(hit.point).normalize()
    controls.target.copy(hit.point)
    camera.position.copy(hit.point).addScaledVector(direction,Math.max(0.105,hit.distance*0.32))
    controls.update()
  })
  controls.maxDistance=8
  controls.maxPolarAngle=Math.PI*0.55
  controls.addEventListener('change',()=>{
    document.querySelector('.title').hidden=controls.getDistance()<1.7
    render()
  })
  new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    distance=Math.max(2.53,2.15/camera.aspect,1.94*h/Math.max(100,h-138))
    home()
  }).observe(canvas)
}
export function setView(view){
  preset=view
  home()
}
function home(){
  const offset=camera.position.clone().sub(controls.target)
  controls.target.set(0,centerY,0)
  if(preset==='custom'){
    camera.position.copy(offset).setLength(distance??2.6).add(controls.target)
    controls.update()
  }else frame(distance??2.6)
  render()
}

let gridEnabled=true,outline=false
export function lighting(mode){
  // The canvas alpha preserves foliage cutouts in silhouette mode.
  outline=mode==='outline'
  canvas.classList.toggle('outline',outline)
  grid.visible=gridEnabled&&!outline
  floor.visible=!outline
  model.traverse(m=>{if(m.isMesh)m.material.wireframe=wire&&!outline})
  const setups={
    studio:[1.04,2.95,1.08,-4,7,3],
    soft:[2.15,1.25,0.45,-3,6,5],
    raking:[0.75,3.8,0.45,7,2,1],
    back:[0.55,4.2,0.35,-2,3,-6]
  }
  const [ambient,key,edge,x,y,z]=setups[mode]??setups.studio
  sky.intensity=ambient
  sun.intensity=key
  rim.intensity=edge
  relativeLight=mode==='back'||mode==='raking'?new T.Vector3(x,y,z):null
  sun.position.set(x,y,z)
  render()
}
export function show(id,options,reset){
  const offset=camera.position.clone().sub(controls.target)
  const stats=mount(id,options)
  camera.position.copy(controls.target).add(offset)
  if(reset)home()
  else{
    controls.update()
    render()
  }
  return stats
}
export function toggle(key,on){
  if(key==='grid'){gridEnabled=on;grid.visible=on&&!outline}
  if(key==='wire'){
    wire=on
    model.traverse(m=>{if(m.isMesh)m.material.wireframe=wire})
  }
  if(key==='rotate'){
    if(on)preset='custom'
    controls.autoRotate=on
    renderer.setAnimationLoop(on?()=>controls.update():null)
  }
  render()
}
