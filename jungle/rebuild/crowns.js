import {sprayGeometry,crownPlacement} from '@jungle/three-assets/forestGeometry'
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
  const variants=[0,1,2,3].map(i=>planting(scene,sprayGeometry(i),null,true))
  const place=crownPlacement(variants)
  place.finish=()=>{
    for(const add of variants){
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
