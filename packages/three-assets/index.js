import {jungleModels,buildJungleModel} from './jungle.js'
import {understory,grow} from './understory.js'
import {variation} from './variation.js'
import * as T from 'three'
import {plant,ceiba,batchPlant,mesh} from './plants.js'
import {wing,thorax,wingMaterial} from './butterfly.js'

const greens=['#537d34','#274f35','#94a83e','#508e73','#a57439']
const foliage=(length,count,spread)=>({
  length:[length,0.3,4,0.01],count:[count,5,45,1],spread:[spread,0.5,1.6,0.05]
})
// Numeric controls are [default, minimum, maximum, step]. Lengths are metres.
export const models={
  palm:{colors:greens,params:{height:[6,2,18,0.1],...foliage(2.8,18,1),bend:[0.6,-1.5,1.5,0.1],coconuts:[6,0,18,1],fibres:[0.75,0,1,0.05],droop:[1,0.5,1.45,0.05],dry:[0.76,0,1,0.01]}},
  fern:{colors:greens,params:{...foliage(1,21,1),fiddleheads:[3,0,10,1],curl:[1.35,0.6,2.4,0.05]}},
  broad:{colors:greens,params:{height:[1.9,1,4,0.1],...foliage(1.9,11,1),bunches:[1,0,3,1],hands:[4,2,7,1],ripeness:[0.25,0,1,0.05]}},
  heart:{colors:greens,params:{...foliage(0.45,12,1),internode:[0.19,0.12,0.38,0.01],rootlets:[4,0,7,1]}},
  ceiba:{colors:greens,params:{height:[16,8,32,1],radius:[0.83,0.4,1.5,0.01],bend:[0.24,-1,1,0.01],count:[11,6,16,1],crown:[1,0.7,1.4,0.05],buttress:[1,0.5,1.6,0.05]}},
  monstera:{colors:['#357340',...greens.slice(1)],params:{...foliage(0.85,10,1),windows:[1,0,1.5,0.1],aerial:[0.8,0,1.5,0.05]}},
  nest:{colors:['#83a936',...greens.slice(1)],params:{...foliage(0.94,23,1),ripple:[1,0,2,0.1],cup:[1,0.6,1.35,0.05]}},
  heliconia:{colors:greens,params:{...foliage(1.1,8,1),flowers:[10,5,16,1],blooms:[6,0,15,1],arch:[0.4,0.25,0.64,0.01]}},
  trunk:{colors:['#785540','#48372a','#907958','#696b49','#ada28e'],params:{height:[3,1,8,0.1],radius:[0.4,0.1,1,0.05],bend:[0.3,-1,1,0.05],buttress:[1,0.5,1.6,0.05],flutes:[5,3,8,1]}},
  butterfly:{colors:['#129dec','#ff9e22','#995dd4','#de4958','#28b599'],params:{span:[0.16,0.05,0.4,0.01],angle:[24,0,80,1],scallop:[1,0,2,0.1],spots:[0.47,0,1,0.01]}},
  ...understory,
  ...jungleModels
}

function add(group,geometry,color,options={}){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,...options}))
  group.add(mesh)
  return mesh
}

export const generatorVersion='0.26.0'
export function modelPreset(id,options={}){
  if(typeof id!=='string')throw new TypeError('Expected model ID')
  if(!Object.hasOwn(models,id))throw new RangeError('Unknown model '+id)
  const {params,colors}=models[id]
  const config={color:options.color??colors[0],seed:options.seed??42}
  if(!Number.isInteger(config.seed)||config.seed<0||config.seed>4294967295)throw new RangeError('seed')
  for(const [key,[initial,min,max,step]] of Object.entries(params)){
    const value=options[key]??initial
    if(!Number.isFinite(value)||value<min||value>max||step===1&&!Number.isInteger(value))
      throw new RangeError(key)
    config[key]=value
  }
  return {version:generatorVersion,id,options:config}
}

export function createModel(id,options={}){
  const preset=modelPreset(id,options)
  const config=preset.options
  const group=new T.Group()
  group.userData.preset=preset
  group.name=id
  if(Object.hasOwn(jungleModels,id)){
    buildJungleModel(group,id,config)
    return group
  }
  const {color,span,angle}=config
  if(id==='butterfly'){
    add(group,thorax(),0xffffff,{vertexColors:true,roughness:.65})
    const phase=variation(config.seed,0)*6.28
    const geometry=wing(config.scallop,config.spots,phase)
    const material=wingMaterial(color,config.spots,phase)
    for(const side of [-1,1]){
      const mesh=new T.Mesh(geometry,material)
      group.add(mesh)
      mesh.scale.x=side
      mesh.rotation.z=side*T.MathUtils.degToRad(angle)
    }
    group.scale.setScalar(span/2)
  }else if(Object.hasOwn(understory,id)){
    grow(group,id,config,mesh)
  }else if(id==='trunk'||id==='ceiba'){
    ceiba(group,config)
  }else{
    plant(group,id,config)
  }
  if(id!=='butterfly')batchPlant(group)
  return group
}

export function disposeModel(group){
  const resources=new Set()
  group.traverse(mesh=>{
    if(mesh.isMesh){
      resources.add(mesh.geometry).add(mesh.material)
      if(mesh.material.roughnessMap)resources.add(mesh.material.roughnessMap)
      if(mesh.material.normalMap)resources.add(mesh.material.normalMap)
      if(mesh.material.map)resources.add(mesh.material.map)
    }
  })
  group.removeFromParent()
  resources.forEach(item=>item.dispose())
}
