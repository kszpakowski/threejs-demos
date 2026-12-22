import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createModel,disposeModel} from '@jungle/three-assets'
import {prepareExport} from './export.js'

// Use the same binary export path as the catalog. Only the reloaded GLB
// reaches the review camera, so JS-only materials cannot mask omissions.
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(820,820)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.005,100)
scene.background=new T.Color(0xe4e7e5)
const key=new T.DirectionalLight(0xfff5df,2.95),rim=new T.DirectionalLight(0xeeffff,1.08)
key.position.set(-4,7,3)
rim.position.set(1,2,-4)
scene.add(new T.HemisphereLight(0xfffefa,0xc7b088,1.04),key,rim)
const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
sheet.width=1200
sheet.height=2000
let current
export async function load(id){
  if(current)disposeModel(current)
  const source=prepareExport(createModel(id))
  const data=await new GLTFExporter().parseAsync(source,{binary:true})
  disposeModel(source)
  current=(await new GLTFLoader().parseAsync(data,'')).scene
  const bounds=new T.Box3().setFromObject(current,true)
  const size=bounds.getSize(new T.Vector3())
  const scale=1/Math.max(...size.toArray())
  current.scale.setScalar(scale)
  current.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
  scene.add(current)
}
export function frame(yaw,pitch,distance,target=[0,0,0]){
  camera.position.setFromSphericalCoords(distance,Math.PI/2-pitch,yaw)
  const center=new T.Vector3(...target)
  camera.position.add(center)
  camera.lookAt(center)
  renderer.render(scene,camera)
  return renderer.domElement.toDataURL('image/jpeg',.94)
}
export function row(id,i){
  const front=['engine','wing','wreck'].includes(id)?Math.PI:0
  const views=[[front+.42,.36,2.42],[front-2.6,-.19,2.45],[front-.55,.74,1.18]]
  return views.map((view,col)=>{
    const image=frame(...view)
    ctx.drawImage(renderer.domElement,col*400,i*400,400,400)
    ctx.fillStyle='#192e26'
    ctx.fillRect(col*400,i*400,170,26)
    ctx.fillStyle='white'
    ctx.font='bold 16px sans-serif'
    ctx.fillText(id+'  '+['A','B','C'][col],col*400+8,i*400+19)
    return image
  })
}
export const contactSheet=()=>sheet.toDataURL('image/jpeg',.92)
