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
export async function load(id,options){
  if(current)disposeModel(current)
  const source=prepareExport(createModel(id,options))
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
  if(!i)ctx.clearRect(0,0,sheet.width,sheet.height)
  const front=['engine','wing','wreck'].includes(id)?Math.PI:0
  const views=id==='butterfly'?[[0,1.569,2.1],[.3,-1.31,2.13],[.79,.39,1.23]]:[[front+.42,.36,2.42],[front-2.6,-.19,2.45],[front-.55,.74,1.18]]
  if(id==='wreck')views[2]=[Math.PI-.42,.28,.53,[.056,.045,-.236]]
  if(id==='pencil')views[2]=[.7,.48,.54,[-.34,0,-.28]]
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

// Compare outlines and interior voids before judging surface detail.
const clay=new T.MeshStandardMaterial({color:0xaaaaaa,roughness:.92,side:T.DoubleSide})
const ink=new T.MeshBasicMaterial({color:0x192125,side:T.DoubleSide})
export function shapeRow(id,i){
  if(!i)ctx.clearRect(0,0,sheet.width,sheet.height)
  const pitch=id==='butterfly'?1.569:id==='fan'?-.94:id==='steps'?.51:.04
  const views=[[0,pitch,2.55],[Math.PI/2,.08,2.55],[.55,.59,2.55]]
  if(id==='wreck')views[2]=[Math.PI-.42,.28,.53,[.056,.045,-.236]]
  if(id==='wing')views[1]=[0,1.569,2.4]
  const originals=new Map()
  current.traverse(mesh=>{
    if(mesh.isMesh)originals.set(mesh,mesh.material)
  })
  const masks=[]
  try{
    for(const [col,view] of views.entries()){
      for(const [mesh,material] of originals){
        mesh.material=col<2?ink:clay
        if(material.alphaTest&&material.map){
          const masked=mesh.material.clone()
          masked.map=material.map
          masked.alphaTest=material.alphaTest
          masked.onBeforeCompile=shader=>{
            shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
              'diffuseColor.a *= texture2D(map, vMapUv).a;')
          }
          masks.push(masked)
          mesh.material=masked
        }
      }
      frame(...view)
      ctx.drawImage(renderer.domElement,col*400,i*400,400,400)
      ctx.fillStyle='#192e26'
      ctx.font='bold 16px sans-serif'
      ctx.fillText(id,col*400+8,i*400+19)
    }
  }finally{
    for(const [mesh,material] of originals)mesh.material=material
    for(const m of masks)m.dispose()
  }
}
