import {exteriorLighting} from './localLighting.js'
import { partitionPlants } from './cells.js'
import { leafMaterial } from './foliage.js'
import { karstMaps } from './karst.js'
import { animatePlant } from './wind.js'
import { bakeSkylight,forestLight } from './skylight.js'
import { shelter } from './cave.js'
import * as T from 'three'
import { bakeBounce } from '../bounceLight.js'
import { ambientOcclusion } from '../ambientOcclusion.js'
import { setupSoftShadows } from '../softShadows.js'
import { volumetricLighting } from '../volumetricLighting.js'
import { applyTexture } from '../procedural.js'
import { textureRock } from '../rockTexture.js'
import { outlets,mainChannel } from './cascade.js'

// Register all models after construction, before the first compile and bounce bake.
export function lightModels(scene,models,camera,sun,renderer,redraw,climate,addInterior){
  const karst=karstMaps(redraw)
  const profile=mainChannel.filter((row,i)=>i%3===0||i===mainChannel.length-1).map(([x,y,z])=>new T.Vector3(x,y,z))
  const prepared=new Set()
  models.traverse(mesh=>{
    if(!mesh.isMesh)return
    const solid=!mesh.userData.backdrop && !mesh.userData.water
    mesh.castShadow=solid
    mesh.receiveShadow=solid
    mesh.userData.skipAO=!solid||mesh.userData.mobile
    const m=mesh.material
    if(!solid||!m.isMeshStandardMaterial||prepared.has(m))return
    prepared.add(m)
    const foliage=mesh.isInstancedMesh&&m.customProgramCacheKey()==='leaf'
    animatePlant(mesh)
    if(foliage)leafMaterial(mesh)
    if(m.customProgramCacheKey()==='rock')textureRock(m,profile,karst)
    // Plain PBR accents also receive the baked diffuse bounce.
    if(m.onBeforeCompile===T.Material.prototype.onBeforeCompile)applyTexture(m,'accent','')
    forestLight(m,sun)
    if(!m.userData.openAir)shelter(m)
  })
  // The cache stores a reference response. Baking with the startup sun
  // would retain that hour's shadows and tint after the user changed time.
  const reference=new T.DirectionalLight(0xffe6c6,3.47)
  reference.position.set(-9.8,17,6.6)
  bakeBounce(models,reference,bakeSkylight)
  const angle=setupSoftShadows(models,sun)
  angle(0.029)
  partitionPlants(models)
  exteriorLighting(models,models.getObjectByName('Folded limestone vault'))
  addInterior(karst.karstColor.value)
  // Dew, web strands, splash droplets, gauge faces and the low-cost
  // Lambert canopy use unlit or emissive channels for reflected daylight.
  // Leave the powered beacon and the separately lit cave opening alone.
  const tints=new Map()
  models.traverse(({material:m})=>{
    if(!m)return
    if(m.isLineBasicMaterial||m.isMeshBasicMaterial&&(m.map||m.transparent))
      tints.set(m.color,m.color.clone())
    if(m.emissive && m.emissive.getHex()!==0)tints.set(m.emissive,m.emissive.clone())
  })
  climate.onDaylight(ambient=>{
    for(const [color,base] of tints)color.copy(base).multiply(ambient)
  })
  const ao=ambientOcclusion(scene,camera)
  const mist=volumetricLighting(camera,sun,ao.depth,outlets[0],0.36,0.009)
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  return {
    ao,mist,angle,
    draw(refresh=true){
      if(refresh)ao.dirty=true
      ao.render(renderer,mist.enabled)
      if(mist.enabled){
        if(refresh)mist.dirty=true
        mist.render(renderer)
      }
    }
  }
}
