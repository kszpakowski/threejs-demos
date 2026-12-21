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
export function lightModels(scene,models,camera,sun,renderer,redraw,addInterior){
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
  bakeBounce(models,sun,bakeSkylight)
  const angle=setupSoftShadows(models,sun)
  angle(0.029)
  partitionPlants(models)
  exteriorLighting(models,models.getObjectByName('Folded limestone vault'))
  addInterior(karst.karstColor.value)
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
