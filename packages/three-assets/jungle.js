import {buildTerrainImport} from './terrainImports.js'
import {buildForestImport,foliage} from './forestImports.js'
import {buildChamberImport} from './chamberImports.js'
import {buildWreckLandscape} from './wreckImports.js'
import {brokenGlass} from './wreckInstruments.js'
import {maps} from './maps.js'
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
const variant=max=>({variant:[0,0,max,1]})
const imports={
  bankTrail:['terrain',item('Crossing and forest',variant(1))],
  riverBend:['terrain',item('Crossing and forest')],
  forestSlope:['terrain',item('Crossing and forest',variant(1))],
  highlandRidge:['terrain',item('Crossing and forest')],
  poolSurface:['terrain',item('Waterfall and cave')],
  poolLitter:['terrain',item('Waterfall and cave',variant(1))],
  cascadeSheet:['terrain',item('Waterfall and cave')],
  cascadeBed:['terrain',item('Waterfall and cave')],
  gorgeBlock:['terrain',item('Waterfall and cave')],
  cascadeBoulder:['terrain',item('Waterfall and cave')],
  terraceBank:['terrain',item('Terraces')],
  terraceBasin:['terrain',item('Terraces',variant(1))],
  terraceSpill:['terrain',item('Terraces',variant(1))],
  travertine:['terrain',item('Terraces')],
  terraceCobble:['terrain',item('Terraces')],
  ironStone:['terrain',item('Terraces')],
  clearing:['terrain',item('Station')],
  timberRiser:['forest',item('Crossing and forest')],
  trailGravel:['forest',item('Crossing and forest')],
  bankLedge:['forest',item('Crossing and forest')],
  dryLeaf:['forest',item('Crossing and forest')],
  trailStick:['forest',item('Crossing and forest')],
  buttressFan:['forest',item('Crossing and forest')],
  landingRoot:['forest',item('Crossing and forest')],
  groveTrunk:['forest',item('Crossing and forest')],
  canopyTree:['forest',item('Crossing and forest')],
  crownSpray:['forest',item('Crossing and forest',variant(3))],
  branchFork:['forest',item('Crossing and forest')],
  forestBush:['forest',item('Crossing and forest')],
  climber:['forest',item('Crossing and forest')],
  barkRosette:['forest',item('Crossing and forest')],
  rockFern:['forest',item('Waterfall and cave')],
  heartRosette:['forest',item('Waterfall and cave')],
  rockRoots:['forest',item('Waterfall and cave')],
  caveVines:['forest',item('Waterfall and cave')],
  caveVault:['chamber',item('Waterfall and cave')],
  passageShell:['chamber',item('Cenote')],
  chamberShell:['chamber',item('Cenote')],
  flowstone:['chamber',item('Cenote')],
  gravelBeach:['chamber',item('Cenote')],
  rimBranch:['chamber',item('Cenote',variant(1))],
  wallRosette:['chamber',item('Cenote',variant(1))],
  rimFern:['chamber',item('Cenote',variant(1))],
  floatingLeaf:['chamber',item('Cenote',variant(1))],
  cenotePool:['chamber',item('Cenote')],
  supportTree:['wreckLandscape',item('Wreck',variant(3))],
  accessLimb:['wreckLandscape',item('Wreck')],
  wingLiana:['wreckLandscape',item('Wreck')],
  wingTuft:['wreckLandscape',item('Wreck')],
  ravineSpill:['wreckLandscape',item('Wreck')],
  bridgePlank:['crossing',item('Crossing and forest',variant(1))],
  bridgePost:['crossing',item('Crossing and forest')],
  postHitch:['crossing',item('Crossing and forest',variant(1))],
  hanger:['crossing',item('Crossing and forest',variant(1))],
  deckFern:['crossing',item('Crossing and forest',variant(1))],
  shutter:['station',item('Station',{shutters:pose})],
  dishLead:['station',item('Station')],
  mastConduit:['station',item('Station')],
  roomWiring:['station',item('Station')],
  tapeReel:['station',item('Station',{pose})],
  windowPatch:['station',item('Station')],
  fuselage:['aircraft',item('Wreck')],
  windscreen:['aircraft',item('Wreck')],
  propeller:['aircraft',item('Wreck',{damaged:[1,0,1,1]})],
  flightGauge:['aircraft',item('Wreck',variant(11))],
  beacon:['aircraft',item('Wreck',{pose})]
}
export const jungleModels={
  ...Object.fromEntries(Object.entries(imports).map(([id,[,definition]])=>[id,definition])),
  fish:item('Cenote',{tail:[0,-30,30,1]},['#236357','#ffae38','#447b86']),
  bat:item('Cenote',{angle:[0,-54,54,1]}),
  station:fixture({shutters:pose,equipment:[1,0,2,1]}),
  door:fixture({pose}),chest:fixture(),dish:fixture({pose}),mast:fixture(),
  desk:room(),transmitter:room(),recorder:room({pose}),receiver:room({pose}),
  microphone:room(),lamp:room(),journal:room(),mug:room(),lockers:room(),
  cot:room(),cotPillow:room(),cotBlanket:room(),pencil:room(),sillVines:room(),fan:room({pose}),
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
      ['mastConduit','dishLead'].includes(only)?detailMaterial('rubber',{vertexColors:true}):standard({roughness:.65}),standard({metalness:.72,roughness:.22}),
      !only||only==='mast'||only==='chest'?material('atlas'):null]
    stationProps(local,actions,null,materials,only,config.loops)
  }
  function interior(only,house){
    stationInterior(local,actions,house,null,{
      roomFinish:()=>material(only==='cotPillow'?'linen':'station'),
      paper:kind=>kind==='map'?chartMap():printedPaper(kind)
    },only)
  }
  const family=imports[id]?.[0]
  const aircraft=family==='aircraft'||['wreck','cargo','pilotSeat','yoke','panel','throttle','wing','engine'].includes(id)
  if(family==='terrain')buildTerrainImport(local,id,config)
  else if(family==='forest')buildForestImport(local,id,config)
  else if(family==='chamber')buildChamberImport(local,id,config)
  else if(family==='wreckLandscape')buildWreckLandscape(local,id,config,bakedBatch)
  else if(family==='crossing'){
    crossing(local,{only:id,variant:config.variant,batch:bakedBatch,timber:material('wood'),
      cutoutLeaf:mesh=>Object.assign(mesh.material,foliage('fern')),
      cables:material('hemp',{vertexColors:false,color:0x957554})})
  }else if(id==='shutter'){
    const shell=stationHouse(local,()=>material('station'),true)
    shell.userData.open(config.shutters/100)
    shell.rotation.y=-Math.PI/2
  }else if(id==='windscreen'){
    brokenGlass(local,true)
    const glass=local.children[0]
    glass.material.dispose()
    glass.material=material('station',{vertexColors:false,color:0xa2d7d2,roughness:.16,
      transparent:true,opacity:.63,depthWrite:false})
  }else if(id==='web'){
    webModel(local,config)
  }else if(id==='steps'){
    stepsModel(local,config)
  }else if(id==='boulder'||id==='outcrop'||id==='pendant'){
    const geometry=id==='outcrop'?cenoteOutcrop():id==='boulder'?cenoteBoulder(config.variant):
      pendant(config.variant).scale(.25,.25*config.aspect,.25)
    local.add(new T.Mesh(geometry,id!=='pendant'?detailMaterial('karst',{vertexColors:true}):detailMaterial('flowstone',{vertexColors:true,side:T.DoubleSide})))
  }else if(id==='cenoteRoots'){
    const rocks=new T.Mesh(mergeGeometries(rootStones.map((_,i)=>cenoteBoulder(i,14))),detailMaterial('rootKarst',{vertexColors:true}))
    let i=0
    // A cut section of the cenote lip replaces the full chamber ceiling
    // in the portable asset. Each attachment starts inside the limestone.
    const rim=a=>new T.Vector3(1.98*Math.sin(a),9.48+.08*Math.sin(5*a),1.26*Math.cos(a))
    const lip=[]
    for(let j=0;j<5;j++){
      const slab=limestoneGeometry(18+j,false,true)
      if(j<3)slab.scale(1.63,.39,2.24+.32*Math.cos(j*2.7)).rotateY(.31*(j-1))
        .translate((j-1)*1.54,9.5+.06*Math.sin(j*5),.17*Math.sin(j*7))
      else slab.scale(.81,.38,.79).rotateY(j).translate(j===3?-1.98:.88,9.24,j===3?-.79:1.04)
      const {color,position}=slab.attributes
      for(let k=0;k<position.count;k++){
        const x=position.getX(k),y=position.getY(k),z=position.getZ(k)
        const moss=T.MathUtils.smoothstep(y+.23*Math.sin(6*x+z)+.12*Math.cos(8*z-x),9.27,9.72)
        const c=color.getX(k)
        color.setXYZ(k,c*(.86-.65*moss),c*(.82-.47*moss),c*(.71-.62*moss))
      }
      lip.push(slab)
    }
    const ledge=new T.Mesh(mergeGeometries(lip),rocks.material)
    local.add(ledge)
    // Only the standalone cutaway needs rim foliage. The scene already
    // grows plants on the full chamber, which also supplies the anchors.
    const sprays=[],ray=new T.Raycaster()
    for(let j=0;j<68;j++){
      const a=j*2.4,reach=1.98+.68*variation(config.seed,j,4)
      ray.set(new T.Vector3(reach*Math.cos(a),12,.76*reach*Math.sin(a)),new T.Vector3(0,-1,0))
      const hit=ray.intersectObject(ledge,false)[0]
      if(!hit)continue
      const w=.85+1.24*variation(config.seed,j,1)
      const patch=new T.PlaneGeometry(w,w*.78,4,4)
      const pos=patch.attributes.position
      for(let k=0;k<pos.count;k++){
        const x=pos.getX(k),y=pos.getY(k)
        pos.setZ(k,-(.77*x*x+1.04*y*y)/w)
      }
      patch.computeVertexNormals()
      patch.rotateX(-1.42+.92*Math.sin(a*3)).rotateY(a)
      patch.translate(...hit.point)
      sprays.push(patch)
    }
    const leaves=new T.MeshStandardMaterial({...maps('sprig'),alphaTest:.4,color:0x709445,side:T.DoubleSide})
    local.add(new T.Mesh(mergeGeometries(sprays),leaves))
    const roots=cenoteRoots(()=>variation(config.seed,i++),rocks,rim,config.looseRoots)
    local.add(rocks,new T.Mesh(cenoteOutcrop(8),rocks.material),new T.Mesh(roots,material('bark',{color:0x997857,roughness:.98})))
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
    wreck(local,actions,()=>material('station'),id,config.damaged,config.variant)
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
  }else if(['door','dish','mast','chest','coil','dishLead','mastConduit'].includes(id)){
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
      if(id==='cotPillow'){
        const {uv}=mesh.geometry.attributes
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*4,uv.getY(i)*3)
      }else projectAtlas(mesh.geometry,aircraft)
    }
    // Retain a uniform tint as vertex colors on standalone parts as well.
    if(family&&!mesh.geometry.attributes.color){
      const attr=new T.BufferAttribute(new Float32Array(mesh.geometry.attributes.position.count*3).fill(1),3)
      mesh.geometry.setAttribute('color',attr)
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
