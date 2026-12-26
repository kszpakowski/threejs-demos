import {maps} from '@jungle/three-assets/maps'
import {batch} from '../instances.js'
import {sprayGeometry,crownShoot,crownPlacement} from '@jungle/three-assets/forestGeometry'
import { materialMap } from './materialAssets.js'
import * as T from 'three'
import { applyTexture } from '../procedural.js'
const atlas=new URL('./assets/sprigs.png',import.meta.url).href

let sharedAtlas

// Anchor each scan at the actual cut end. Keep the four variants in separate
// instance batches so the shadow and depth passes use exactly the same UVs.
export function crownSprays(scene,planting,redraw){
  const texture=sharedAtlas??=materialMap('sprigs.png',atlas,redraw)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  // Use one complete spray per nearby fork. Companion cards retain
  // open space between shoots and the original distant canopy envelope.
  const cards=[0,1,2,3].map(i=>planting(scene,sprayGeometry(i),null,true))
  const shoots=cards.map((_,i)=>crownShoot(i))
  const sprays=shoots.map(({leaves})=>planting(scene,leaves,null,true))
  const stems=shoots.map(({wood})=>batch(scene,wood,'bark'))
  const occupied=new Set()
  const variants=cards.map((card,i)=>(tint,x,y,z,...args)=>{
    const key=x+','+y+','+z
    if(z< -15||z>10||Math.abs(x)>13||y>12||occupied.has(key)||args[0]>2.5){
      card(tint,x,y,z,...args)
    }else{
      occupied.add(key)
      const placed=sprays[i](new T.Color(0xffffff).multiplyScalar(.96+tint.g),x,y,z,...args)
      if(planting===batch||placed)stems[i](0x897148,x,y,z,...args)
    }
  })
  const place=crownPlacement(variants)
  place.finish=()=>{
    for(const stem of stems)stem.finish().userData.flexible=true
    for(const add of sprays){
      const mesh=add.finish(),m=mesh.material
      mesh.userData.crownShoot=planting!==batch
      Object.assign(m,maps('shoot'),{vertexColors:true})
      applyTexture(m,'canopy',`
        diffuseColor.rgb*=.78+.38*meshUV.y;
        float wax=texture(noiseVolume,worldPoint*7.2).r;
        roughnessFactor=clamp(.59*roughnessFactor+.41*wax-.115,.19,.81);
        totalEmissiveRadiance=diffuseColor.rgb*(.038+.049*meshUV.y);
      `)
      m.customProgramCacheKey=()=> 'crownShoot'
    }
    for(const add of cards){
      const m=add.finish().material
      m.map=texture
      m.alphaTest=0.35
      m.alphaToCoverage=true
      applyTexture(m,'canopy',`
        float wax=texture(noiseVolume,worldPoint*1.2).r;
        roughnessFactor=0.51+0.25*wax;
        diffuseColor.rgb*=0.77+0.28*localPoint.y+0.16*wax;
      `)
    }
  }
  return place
}

export {branchPlan,fork} from '@jungle/three-assets/forestGeometry'
