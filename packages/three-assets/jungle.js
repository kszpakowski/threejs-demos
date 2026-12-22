import {detailMaterial} from './detailMaps.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {stationHouse} from './stationHouse.js'
import {stationInterior} from './stationInterior.js'
import {printedPaper} from './stationPaper.js'
import {stationProps} from './stationProps.js'
import {wreck} from './wreck.js'
import {crossing} from './bridge.js'
import {bat,fish,flap} from './wildlife.js'
import {terraceTimber} from './terraceWood.js'
import {limestoneGeometry,looseRock,beachRock,pebble} from './stone.js'
import {variation} from './variation.js'

import {webModel} from './web.js'
import {stepsModel} from './steps.js'
import {cenoteBoulder,cenoteOutcrop,rootStones} from './cenoteStone.js'
import {cenoteRoots} from './cenoteRoots.js'
import {pendant} from './cenoteGrid.js'
import {finishMaps,projectAtlas,fernCutout,chartMap} from './jungleFinishes.js'

const palette=['#ffffff','#efcc99','#b8c6a5','#c6d6ee','#cea994']
const pose=[0,0,100,1]
const item=(category,params={},colors=palette)=>({category,colors,params:{scale:[1,.25,3,.05],...params}})
const room=(params)=>item('Station interior',params)
const fixture=(params)=>item('Station',params)
export const jungleModels={
  fish:item('Cenote',{tail:[0,-30,30,1]},['#236357','#ffae38','#447b86']),
  bat:item('Cenote',{angle:[0,-54,54,1]}),
  station:fixture({shutters:pose,equipment:[1,0,2,1]}),
  door:fixture({pose}),chest:fixture(),dish:fixture({pose}),mast:fixture(),
  desk:room(),transmitter:room(),recorder:room({pose}),receiver:room({pose}),
  microphone:room(),lamp:room(),journal:room(),mug:room(),lockers:room(),
  cot:room(),sillVines:room(),fan:room({pose}),
  wreck:item('Aircraft wreck',{pose}),cargo:item('Cargo bay'),bridge:item('Crossing'),
  limestone:item('Rocks',{aspect:[1,.3,2,.05]}),stalactite:item('Cave',{aspect:[1.6,.5,4,.05]}),
  chair:room(),toolbox:room(),chart:room({pose:[40,0,100,1]}),
  coil:fixture({loops:[12,1,20,1]}),steps:fixture({count:[4,2,12,1]}),
  web:item('Crossing',{dew:[1,0,2,.05]}),
  pilotSeat:item('Cockpit'),yoke:item('Cockpit'),panel:item('Cockpit',{pose}),throttle:item('Cockpit'),
  engine:item('Aircraft wreck',{damaged:[0,0,1,1]}),wing:item('Aircraft wreck',{damaged:[0,0,1,1]}),
  beachRock:item('Cenote',{erosion:[.26,0,.5,.01]}),pebble:item('Cenote',{radius:[.125,.025,.5,.005]}),
  boulder:item('Cenote',{variant:[0,0,2,1]}),outcrop:item('Cenote'),
  pendant:item('Cenote',{variant:[0,0,2,1],aspect:[2,.5,5,.05]}),
  cenoteRoots:item('Cenote',{looseRoots:[14,0,30,1]}),
  looseRock:item('Terraces'),bankTree:item('Terraces'),log:item('Terraces')
}

const standard=(options={})=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...options})

// Bake repeated bridge fittings for readers without GPU instancing support.
function bakedBatch(parent,geometry){
  const parts=[]
  function add(color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
    const g=geometry.clone().scale(sx,sy,sz).applyQuaternion(
      new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z)
    const rgb=new Float32Array(g.attributes.position.count*3),tint=new T.Color(color)
    for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i)
    parts.push(g.setAttribute('color',new T.BufferAttribute(rgb,3)))
  }
  add.finish=()=>{
    const mesh=new T.Mesh(mergeGeometries(parts),standard())
    parent.add(mesh)
    return mesh
  }
  return add
}

// Jungle assembles these builders in site coordinates. A standalone asset
// keeps its local hinges, but sits on a centered base and uses portable PBR.
export function buildJungleModel(root,id,config){
  const local=new T.Group()
  const actions={add(name,duration,apply){apply(duration*(config.pose??0)/100)}}
  const tint=new T.Color(config.color)
  const textures=new Map()
  function material(kind,options={}){
    if(!textures.has(kind))textures.set(kind,finishMaps(kind))
    return standard({...textures.get(kind),...options})
  }
  function fixtures(only){
    const materials=[material('fixtures'),only&&only!=='door'?null:material('door'),
      standard({roughness:.65}),standard({metalness:.72,roughness:.22}),
      !only||only==='mast'||only==='chest'?material('atlas'):null]
    stationProps(local,actions,null,materials,only,config.loops)
  }
  function interior(only,house){
    stationInterior(local,actions,house,null,{
      roomFinish:()=>material('station'),
      paper:kind=>kind==='map'?chartMap():printedPaper(kind)
    },only)
  }
  const aircraft=['wreck','cargo','pilotSeat','yoke','panel','throttle','wing','engine'].includes(id)
  if(id==='web'){
    webModel(local,config)
  }else if(id==='steps'){
    stepsModel(local,config)
  }else if(id==='boulder'||id==='outcrop'||id==='pendant'){
    const geometry=id==='outcrop'?cenoteOutcrop():id==='boulder'?cenoteBoulder(config.variant):
      pendant(config.variant).scale(.25,.25*config.aspect,.25)
    local.add(new T.Mesh(geometry,id==='outcrop'?detailMaterial('karst',{vertexColors:true}):id==='pendant'?detailMaterial('flowstone',{vertexColors:true,side:T.DoubleSide}):material('calcite')))
  }else if(id==='cenoteRoots'){
    const rocks=new T.Mesh(mergeGeometries(rootStones.map((_,i)=>cenoteBoulder(i))),material('calcite'))
    let i=0
    const rim=a=>new T.Vector3(2.4*Math.sin(a),9.2,2.4*Math.cos(a))
    const roots=cenoteRoots(()=>variation(config.seed,i++),rocks,rim,config.looseRoots)
    local.add(rocks,new T.Mesh(cenoteOutcrop(),detailMaterial('karst',{vertexColors:true})),new T.Mesh(roots,material('bark',{color:0xb98455})))
  }else if(id==='fish'){
    const body=fish(local,tint)
    body.children[0].rotation.y=T.MathUtils.degToRad(config.tail)
    tint.set(0xffffff)
  }else if(id==='bat'){
    flap(bat(local),T.MathUtils.degToRad(config.angle))
  }else if(id==='station'){
    const shell=stationHouse(local,()=>material('station'))
    if(config.equipment>0)fixtures()
    if(config.equipment>1)interior(undefined,shell)
    shell.userData.open(config.shutters/100)
  }else if(aircraft){
    wreck(local,actions,()=>material('station'),id,config.damaged)
  }else if(id==='limestone'||id==='stalactite'){
    const geometry=limestoneGeometry(config.seed,id==='stalactite')
    geometry.scale(1,config.aspect,1)
    local.add(new T.Mesh(geometry,id==='limestone'?detailMaterial('karst',{vertexColors:true}):detailMaterial('dripstone',{vertexColors:true})))
  }else if(id==='beachRock'||id==='pebble'){
    const geometry=id==='beachRock'?beachRock(config.erosion):pebble(config.radius)
    local.add(new T.Mesh(geometry,id==='pebble'?detailMaterial('gravel'):detailMaterial('limestone',{vertexColors:true})))
  }else if(id==='looseRock'){
    const stone=looseRock()
    local.add(stone)
  }else if(id==='bankTree'||id==='log'){
    const seed=config.seed===42?8736:1+config.seed%2147483646
    local.add(new T.Mesh(terraceTimber({only:id,seed,crown:local}),material('bark')))
  }else if(id==='bridge'){
    crossing(local,{batch:bakedBatch,timber:material('wood'),cutoutLeaf:fernCutout,
      cables:material('hemp',{vertexColors:false,color:0x957554})})
    webModel(local)
  }else if(['door','dish','mast','chest','coil'].includes(id)){
    fixtures(id)
  }else{
    interior(id)
  }
  const materials=new Set()
  local.traverse(mesh=>{
    if(!mesh.isMesh)return
    if(!mesh.material.isMeshStandardMaterial){
      const {color,map,side,transparent,opacity,depthWrite}=mesh.material
      mesh.material.dispose()
      mesh.material=new T.MeshStandardMaterial({color,map,side,transparent,opacity,depthWrite})
    }
    const m=mesh.material
    if(mesh.userData.finish)Object.assign(m,finishMaps(mesh.userData.finish))
    if(mesh.geometry.attributes.finish||mesh.geometry.attributes.surface||aircraft&&m.vertexColors){
      projectAtlas(mesh.geometry,aircraft)
    }
    if(materials.has(m))return
    materials.add(m)
    m.color.multiply(tint)
    // Keep manufactured dimensions fixed across seeds.
    m.roughness*=.8+.2*variation(config.seed,materials.size)
  })
  const bounds=new T.Box3().setFromObject(local,true)
  bounds.getCenter(local.position).negate()
  local.position.y=-bounds.min.y
  root.scale.setScalar(config.scale)
  root.add(local)
}
