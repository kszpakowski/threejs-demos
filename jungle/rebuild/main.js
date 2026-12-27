import {westFilm} from './westFilm.js'
import {walking} from './walk.js'
import {sceneSound} from './sound.js'
import {headCollision,waterLevel} from './headCollision.js'
import {trackingDiagnostics} from './trackingDiagnostics.js'
import {tracking} from './tracking.js'
import {headView} from './headView.js'
import {wreckSequence} from './wreckSequence.js'
import {wreck} from './wreck.js'
import {canopy} from './wreckForest.js'
import {cabinOrbit,canopyOrbit,cargoOrbit,wreckProxy} from './wreckLayout.js'
import {bridgeOrbit} from './bridgeCamera.js'
import {cenoteOrbit} from './cenoteLayout.js'
import {cenote,partitionChamber} from './cenote.js'
import {actions} from './actions.js'
import {graphicsSettings} from './graphics.js'
import {terraceMirrors} from './terraceMirrors.js'
import { terraceWater } from './terraceWater.js'
import { terraceBanks } from './terraceBanks.js'
import { terraceRock } from './terraceRock.js'
import { terraceWood } from './terraceWood.js'
import {seamZ} from './passage.js'
import {flight,caveFlight} from './travel.js'
import {frameLoop,refreshSchedule} from './frameLoop.js'
import {butterflies} from './butterflies.js'
import { waitForMaterials } from './materialAssets.js'
import { loadSurfaces } from './surfaceMaps.js'
import { framing,cameraPoints,frameRate } from './viewer.js'
import { updateWind } from './wind.js'
import { studies, cropTransform } from './studies.js'
import { forest } from './forest.js'
import { gorge } from './gorge.js'
import { pool, updateWater } from './pool.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { crossing } from './span.js'
import { banks } from './banks.js'
import { catalogPlants } from './catalogPlants.js'
import { weather } from './weather.js'
import { karstMaps } from './karst.js'
import { lightModels } from './lighting.js'
import { lighting } from '../bounceLight.js'
import { stationGround } from './stationGround.js'
import { stationForest } from './stationForest.js'
import { stationHouse } from './stationHouse.js'
import { stationProps } from './stationProps.js'
import {stationInterior} from './stationInterior.js'
import {local,interiorOrbit,site,stationOrbit,stationProxy} from './stationLayout.js'
import { terraceProxy,terraceOrbit } from './terraceLayout.js'
import { shots,shotCode,conceptPath,zones } from './cameras.js'
import { blockout } from './layout.js'

const canvas=document.querySelector('canvas'), photo=document.querySelector('img')
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})

const scene=new T.Scene()
scene.background=new T.Color(0xe4ebe5)
scene.fog=new T.FogExp2(0x8aa9ae,0.0102)
const sun=new T.DirectionalLight(0xffe6c6,3.47)
const sky=new T.HemisphereLight(0xc0e2ff,0x728683,1.53)
scene.add(sky,sun)
const printWest=westFilm(renderer)
const camera=new T.PerspectiveCamera(48,1,0.055,135)
const orbit=new OrbitControls(camera,canvas)
const layout=blockout()
stationProxy(layout)
terraceProxy(layout)
wreckProxy(layout)
scene.add(layout)
const mode=document.querySelector('#mode')
let reflection,effects,current=0,zoomed,travel,viewCrop
const parameters=new URLSearchParams(location.search)
const graphics=graphicsSettings(parameters,applyGraphics)
const {settings}=graphics
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)")
const autoplay=!parameters.has('still')&&!reducedMotion.matches
let smallMirror
const points=cameraPoints(camera,select)
const meter=frameRate()
function resize(playing){
  points.resize()
  const resolution=graphics.resolution(playing)
  const scale=resolution.scale
  smallMirror=resolution.smallMirror
  const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale)
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  framing(camera,walk.active?null:viewCrop,innerWidth,innerHeight)
}
const frames=frameLoop(render)
let ready=false
const draw=()=>{if(ready)frames.invalidate()}
const diagnostics=trackingDiagnostics(renderer,settings)
const {position:headPosition,restore:restoreTracking,measure:measureTravel,display:trackedDisplay,parallaxStrength,fixedWindow,turn:headTurn}=tracking(draw,diagnostics)
const climate=weather(scene,sun,sky,renderer,draw)
let sizeDirty=false
window.addEventListener('resize',()=>{sizeDirty=true;draw()})
// An interrupted flight may still be far outside the destination's orbit.
let interruptedEye
const boundedOrbit=new Map([
  [zones.wreck[0],canopyOrbit],
  [zones.wreck[1],cargoOrbit],
  [zones.wreck[2],cabinOrbit],
  ...zones.bridge.map(shot=>[shot,bridgeOrbit]),
  ...zones.station.map(shot=>[shot,stationOrbit]),
  ...zones.interior.map(shot=>[shot,interiorOrbit]),
  ...zones.cenote.map(shot=>[shot,cenoteOrbit]),
  ...zones.terraces.map(shot=>[shot,terraceOrbit])
])
// A tap starts an orbit gesture but only a camera change takes over the flight.
orbit.addEventListener('change',()=>{
  // During entry the eye may be outside the destination's bounds.
  // Pivot at the interrupted position until the next selection.
  if(interruptedEye){
    if(travel&&ignition?.falling)ignition.reset()
    orbit.target.add(interruptedEye.clone().sub(camera.position))
    camera.position.copy(interruptedEye)
  }else boundedOrbit.get(shots[current])?.(camera.position,orbit.target,shots[current])
  travel=null
  draw()
})
function advance(now){
  const {window,done,at}=travel.sample(now-travel.start)
  if(at!==undefined)passage=at
  if(passage===1||passage===0){
    inside=passage===1
    passage=undefined
  }
  viewCrop=window
  framing(camera,viewCrop,innerWidth,innerHeight)
  if(interruptedEye)interruptedEye.copy(camera.position)
  if(done){
    interruptedEye=null
    travel=null
    orbit.update()
  }else draw()
}
const play=document.querySelector('#play')
const sound=sceneSound(document.querySelector('#sound'),document.querySelector('#rain'))
const interactions=actions(sound.play)
let ignition,updateDoor
let chamber,landscape
// A low camera inside the chamber can omit the landscape only if its
// entire view lies behind the join. Keep both vaults and all lights live.
const farCorner=new T.Vector3()
function behindBend(camera){
  const {x,y,z}=camera.position
  if(z>=seamZ-1||x>=-4||x<=-20||z<=-36||y>3)return false
  camera.updateMatrixWorld()
  for(const u of [-1,1])for(const v of [-1,1]){
    if(farCorner.set(u,v,1).unproject(camera).z>=seamZ)return false
  }
  return true
}
let inside=false,passage
let bridgeOffset=0,elapsed=0,schedule=refreshSchedule(Number(settings.hz))
const sweepHead=headCollision()
function limitHead(eye,paths,lens,shot){
  return sweepHead(detail.visible?detail:layout,eye,paths,lens,waterLevel(shot,eye))
}
const detail=new T.Group()
const walk=walking(camera,canvas,orbit,detail,draw,()=>{sizeDirty=true})
resize(autoplay)
const walkButton=document.querySelector('#walk')
walkButton.onclick=()=>{
  if(walk.active)return walk.stop()
  if(travel)advance(Infinity)
  overlay(false)
  if(!detail.visible)stage(true)
  ignition?.reset()
  walk.start(current===3,shots[current][4])
}
function render(now,dt,refreshView,playing){
  if(sizeDirty){
    resize(playing)
    sizeDirty=false
  }
  if(travel)advance(now)
  if(playing&&detail.visible){
    elapsed+=dt
    interactions.update(elapsed)
    if(ignition?.update(elapsed,!!travel)){
      select(shots.indexOf(zones.wreck[0]),undefined,true,true)
    }
    updateWater(elapsed)
    flutter(elapsed)
    updateWind(elapsed)
    bridge.update(elapsed+bridgeOffset,30)
  }
  if(walk.active)walk.update(now)
  updateDoor?.(local(camera.position))
  const headOffset=headPosition()
  const suspended=walk.active||!!travel||!!interruptedEye
  const display=!viewCrop&&trackedDisplay()
  if(!suspended&&(headOffset.lengthSq()||display||(!fixedWindow()&&headTurn.lengthSq()))){
    return headView(camera,headOffset,limitHead,shots[current],()=>drawScene(now,dt,refreshView,playing),(requested,actual,pan,tilt,base,projection,fraction,extent)=>{
      measureTravel(requested,actual)
      diagnostics.frame(shotCode(current),camera,requested,actual,false,pan,tilt,
        diagnostics.recording?{position:base.toArray(),projection:projection.toArray(),collisionFraction:fraction,
          windowFraction:extent,display:display||null,strength:parallaxStrength(),fixedWindow:fixedWindow(),
          turn:headTurn.toArray(),waterLevel:waterLevel(shots[current],base)}:undefined)
    },parallaxStrength(),display,fixedWindow(),headTurn)
  }
  diagnostics.frame(shotCode(current),camera,headOffset,null,suspended)
  drawScene(now,dt,refreshView,playing)
}
function drawScene(now,dt,refreshView,playing){
  if(refreshView||ignition?.falling)points.update(current,!!travel)
  if(!detail.visible){
    renderer.render(scene,camera)
    if(settings.film)printWest(camera.position,lighting.sunVisibility.value)
    climate.finish(camera,elapsed)
    return
  }
  // The ridge hides the clearing from the river. Keep the connecting ground
  // resident, but skip the far forest batches in the river and mirror passes.
  const visible=camera.position.x>10 || camera.position.y>10
  if(extension.visible!==visible){
    extension.visible=visible
    renderer.shadowMap.needsUpdate=true
  }
  // Shift the shadow volume with the route, preserving sun direction and texel density.
  const focus=T.MathUtils.smoothstep(camera.position.x,10,23)*T.MathUtils.smoothstep(camera.position.z,-22,-12)
  const upstream=T.MathUtils.smoothstep(-camera.position.z,6.6,10.5)*(1-focus)
  const canopy=upstream*T.MathUtils.smoothstep(-camera.position.z,18,28)
  const west=T.MathUtils.smoothstep(-camera.position.x,10,21)*(1-upstream)
  const targetX=31*focus+7*upstream+3*canopy-20*west
  if(sun.target.position.x!==targetX){
    sun.target.position.set(targetX,12*focus+6*upstream+5*canopy+7*west,14*focus-16*upstream-18*canopy)
    sun.target.updateMatrixWorld()
    sun.position.copy(climate.offset).add(sun.target.position)
    renderer.shadowMap.needsUpdate=true
  }
  // Sun shadows depend on moving geometry. A camera move alone only
  // invalidates screen-space lighting and the planar reflection.
  const refresh=schedule(elapsed,playing,refreshView,reflection.enabled.value)
  if(refresh.shadows)renderer.shadowMap.needsUpdate=true
  const {x,y,z}=camera.position
  // The first distant glimpse of the roots comes before the bridge.
  // Limit culling to elevated views well downstream of that sightline.
  chamber.interior.visible=z<10||y<3||y>12
  const showLandscape=!behindBend(camera)
  if(landscape.visible!==showLandscape){
    landscape.visible=showLandscape
    renderer.shadowMap.needsUpdate=true
  }
  // The exterior reflection weight reaches zero at this point in reflections.js.
  const underground=!showLandscape||(x<=-2&&z<=-11&&y<=2)
  chamber.update(elapsed,reflection.enabled.value,z< -5&&x<0)
  const facingUpstream=updateTerraces(renderer,camera,reflection.enabled.value,refresh.reflection,refreshView,smallMirror)
  if(refresh.reflection&&!facingUpstream&&!underground)reflection.update(renderer,scene,camera,smallMirror)
  const density=scene.fog.density
  scene.fog.density+=canopy*(.028-.017*T.MathUtils.smoothstep(x,13,21))
  effects.draw(refresh.lighting)
  scene.fog.density=density
  if(settings.film)printWest(camera.position,lighting.sunVisibility.value)
  climate.finish(camera,elapsed)
  if(playing)meter.frame(now)
}
function applyGraphics(){
  effects.ao.enabled=settings.ao
  effects.mist.enabled=settings.mist
  lighting.bounceEnabled.value=settings.bounce
  lighting.scatterEnabled.value=settings.scatter
  reflection.enabled.value=settings.water!=='off'
  schedule=refreshSchedule(Number(settings.hz))
  if(ready){
    sizeDirty=true
    renderer.shadowMap.needsUpdate=true
    draw()
  }
}
function playback(on,initial=false){
  if(settings.boost&&on!==frames.playing&&!initial){
    sizeDirty=true
    renderer.shadowMap.needsUpdate=true
    draw()
  }
  frames.playback(on)
  sound.playback(on)
  play.setAttribute('aria-pressed',String(on))
  play.setAttribute('aria-label',on?'Pause':'Play')
  meter.reset(on)
}
function reset(){
  playback(false)
  elapsed=0
  schedule=refreshSchedule(Number(settings.hz))
  bridgeOffset=0
  flutter(0)
  sound.reset()
  bridge.reset()
  ignition?.reset()
  interactions.reset()
  updateWind(0)
  renderer.shadowMap.needsUpdate=true
  updateWater(0)
  select(current,zoomed,false)
}
play.onclick=()=>{
  if(!detail.visible)stage(true)
  overlay(false)
  playback(!frames.playing)
}
document.addEventListener('visibilitychange',()=>{frames.resetClock();meter.reset(frames.playing)})
function overlay(on){
  if(on&&travel)advance(Infinity)
  if(on && frames.playing)playback(false)
  photo.hidden=!on
  document.querySelector('#reference').hidden=!on
  points.visible(on)
  document.querySelector('#photo').setAttribute('aria-pressed',on)
}
const picker=document.querySelector('#study')
for(const key of Object.keys(studies)){
  const study=studies[key]
  picker.add(new Option(study.label,key))
}
picker.onchange=()=>{
  const key=picker.value
  select(studies[key]?.frame??current,key||undefined)
  picker.blur()
  document.querySelector('#settings').hidePopover()
  document.querySelector('#more').blur()
}
function select(i,crop,animate=true,automatic=false){
  walk.stop()
  if(!automatic)ignition?.reset()
  zoomed=crop
  picker.value=crop??''
  const study=studies[crop]
  photo.style.transform=study?cropTransform(study):''
  photo.alt=study?study.label+' detail from restored frame':'Original GIF frame'
  const extension=shots[i][4]
  const hash=crop||extension||'view-'+(i+1)
  if(location.hash!=='#'+hash)history.replaceState(null,'','#'+hash)
  current=i
  const [name,eye,target,fov]=shots[i]
  const enter=!!extension?.startsWith('cenote-')
  const crossing=inside!==enter||passage!==undefined
  const moving=animate&&!parameters.has('still')&&!reducedMotion.matches
  interruptedEye=moving&&(crossing||boundedOrbit.has(shots[i]))?camera.position.clone():null
  if(moving){
    const sample=crossing?caveFlight(camera,orbit.target,viewCrop,shots[i],study,enter,passage)
      :flight(camera,orbit.target,viewCrop,shots[i],study)
    travel={start:performance.now(),sample}
    draw()
  }else{
    travel=null
    inside=enter
    passage=undefined
    viewCrop=study
    camera.position.set(...eye)
    orbit.target.set(...target)
    camera.fov=fov
    framing(camera,study,innerWidth,innerHeight)
    orbit.update()
    frames.select()
  }
  if(extension)photo.alt=name+' concept'
  photo.src=extension?conceptPath(extension):'../reference/study/crossing/supplied/'+(crop?'high-res/':'')+'frame-0'+(i+1)+'.png'
  overlay(false)
  document.querySelector('#shot').textContent=shotCode(i)+' · '+(study?.label??name)
}

scene.add(detail)
const extension=new T.Group()
let bridge,flutter,updateTerraces
export async function start(report,reveal){
  // The six warm-up views took about a third of a measured interactive
  // startup. Still captures skip them, so use the full range for setup.
  const still=parameters.has('still')
  const weight=value=>still?Math.round(value*100/70):value
  const phase=(percent,message,limit=percent+1)=>report(weight(percent),message,weight(limit))
  await phase(5,'Loading surface textures')
  loadSurfaces(draw)
  await phase(6,'Building bridge and banks',9)
  bridge=crossing(detail)
  const trails=banks(detail)
  await phase(9,'Growing the forest',20)
  const cliff=gorge(detail)
  forest(detail,()=>{renderer.shadowMap.needsUpdate=true;draw()},cliff,trails)
  await phase(20,'Preparing river and wildlife',24)
  flutter=butterflies(detail)
  reflection=pool(detail)
  await phase(24,'Building the station',34)
  extension.name='Station 04'
  detail.add(extension)
  const clearing=stationGround(detail,trails.get(1))
  layout.add(new T.Mesh(clearing.geometry,new T.MeshLambertMaterial({color:0x735e43})))
  const building=site(extension)
  const house=stationHouse(building)
  const karst=karstMaps(draw)
  stationInterior(building,interactions,house,draw,climate,karst.karstMoss)
  updateDoor=stationProps(building,interactions,house.userData.rattle)
  stationForest(extension,draw,clearing.material)
  await phase(34,'Building upstream terraces',47)
  const terraces=new T.Group()
  terraces.name='Upstream terraces 01'
  detail.add(terraces)
  const aircraft=wreck(terraces,interactions)
  canopy(terraces,aircraft)
  points.trackWreck(aircraft.plane)
  ignition=wreckSequence(aircraft,document.querySelector('#ignition'),
    ()=>reducedMotion.matches,()=>{renderer.shadowMap.needsUpdate=true;draw()})
  terraceBanks(terraces)
  terraceWood(terraces)
  terraceRock(terraces)
  updateTerraces=terraceMirrors(terraces,terraceWater(terraces,interactions),scene)

  await phase(47,'Baking forest lighting',54)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-17,right:17,bottom:-17,top:17,near:0.1,far:48})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=0.018
  sun.shadow.bias=-0.0003
  const vault=detail.getObjectByName('Folded limestone vault')
  vault.layers.enable(3)
  const shell=vault.geometry
  layout.add(new T.Mesh(shell,new T.MeshLambertMaterial({color:0x706959,side:T.DoubleSide})))
  catalogPlants(detail,trails)
  await phase(54,'Lighting the cave',62)
  effects=lightModels(scene,detail,camera,sun,renderer,climate,karst,limestone=>{
    chamber=cenote(interactions,shell,limestone,climate)
    detail.add(chamber.group)
    layout.add(chamber.simple)
    camera.layers.enable(3)
  })
  chamber.interior=partitionChamber(chamber.group)
  landscape=new T.Group()
  landscape.name='Exterior beyond the cave'
  for(const child of [...detail.children]){
    if(child!==vault&&child!==chamber.group&&!child.userData.caveRoof)landscape.add(child)
  }
  detail.add(landscape)
  interactions.reset()
  flutter(0)
  updateWind(0)
  updateWater(0)
  await waitForMaterials(phase)
  await phase(68,'Compiling shaders')
  // Hold the environment at time zero for matched bridge load captures.
  if(still && parameters.has('load')){
    const seconds=Number(parameters.get('load'))
    if(Number.isFinite(seconds)&&seconds>0){
      bridge.cross()
      bridgeOffset=Math.min(20,seconds)
      bridge.update(bridgeOffset)
    }
  }
  applyGraphics()
  if(!still)await prepareRoutes(report)
  ready=true
  openStudy(false)
  // Still mode skips route warm-up. Resolve the water reflection once
  // with the initial shadow and lighting buffers populated, as on reset.
  if(still){
    renderer.shadowMap.needsUpdate=true
    frames.select()
  }
  // Crossfade over the first complete frame before starting continuous rendering.
  await reveal()
  restoreTracking()
  playback(autoplay,true)
}
// Exercise the real shadow, depth and mirror paths under the loading screen.
// These passes use different light sets and programs from the main camera.
// Do not change the selected view, animation clock or interaction state.
async function prepareRoutes(phase){
  const poses=[
    [zones.station[0],69,'Preparing the station'],
    [['Trail',[10.9,9.1,.47],[25,4,-1],90],78,'Preparing the trail'],
    [zones.terraces[0],86,'Preparing the terraces'],
    [zones.cenote[0],90,'Preparing the chamber'],
    [['Arch',[-4,.93,-6.5],[-5,.82,-10],90],93,'Preparing the arch'],
    [['Passage',[-5.7,.81,-10.9],[-3.4,1,-4],94],96,'Preparing the passage']
  ]
  for(const [i,[[,eye,look,fov],percent,label]] of poses.entries()){
    await phase(percent,label,poses[i+1]?.[1]??100)
    camera.position.set(...eye)
    camera.lookAt(...look)
    camera.fov=fov
    framing(camera,null,innerWidth,innerHeight)
    render(0,0,true,false)
  }
  renderer.shadowMap.needsUpdate=true
  schedule=refreshSchedule(Number(settings.hz))
}
function stage(detailed){
  if(!detailed){ignition?.reset();playback(false)}
  detail.visible=detailed
  layout.visible=!detailed
  mode.setAttribute('aria-pressed',!detailed)
  overlay(false)
  frames.select()
}
function toggleDetail(key){select(studies[key].frame,zoomed===key?undefined:key)}
function trigger(id){
  if(!detail.visible)stage(true)
  overlay(false)
  if(id==='ignition')ignition.advance(elapsed)
  else if(id==='load'){bridge.cross();sound.play(id)}
  else interactions.start(id,elapsed)
  if(!frames.playing)playback(true)
}
for(const button of document.querySelectorAll('nav [data-action]')){
  button.onclick=()=>trigger(button.id)
}
function testBridge(){
  trigger('load')
}
mode.onclick=()=>stage(!detail.visible)
layout.visible=false
document.querySelector('#photo').onclick=()=>overlay(photo.hidden)
document.querySelector('#reset').onclick=reset
window.addEventListener('keydown',e=>{
  if(!ready||document.querySelector('#calibration').open||e.target.closest?.('#graphics,#weather,#tracking-panel')||e.target===picker||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='KeyP')return walkButton.click()
  if(walk.active&&e.code!=='KeyR')return walk.key(e)
  if(e.code==='Space'){
    if(e.target.closest('button,a,input,select,textarea,[contenteditable]'))return
    e.preventDefault()
    overlay(photo.hidden)
  }
  graphics.shortcut(e.code)
  if(e.code==='KeyR')reset()
  if(e.code==='KeyF')testBridge()
  if(e.code==='KeyM')play.click()
  if(e.code==='KeyC')toggleDetail('cascade')
  if(e.code==='KeyG')toggleDetail('cave')
  if(e.code==='KeyV')document.querySelector('#points').click()
  if(e.code==='KeyB')mode.click()
  if(/^[1-8]$/.test(e.key))select(+e.key-1)
})
function openStudy(animate=true){
  const key=location.hash.slice(1)
  if(Object.hasOwn(studies,key))select(studies[key].frame,key,animate)
  else if(shots.some(s=>s[4]===key))select(shots.findIndex(s=>s[4]===key),undefined,animate)
  else select(/^view-[1-8]$/.test(key)?Number(key.at(-1))-1:0,undefined,animate)
}
window.addEventListener('hashchange',()=>{if(ready)openStudy()})
