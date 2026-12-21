import { materialMap } from './materialAssets.js'
import * as T from 'three'

export const layers={}

export function loadSurfaces(redraw){
  const urls=import.meta.glob('./assets/{calcite,calcite-normal,calcite-surface,trail,hemp,gravel,blade,wood,bark,wood-normal,wood-surface,bark-normal,bark-surface}.png',{eager:true,import:'default'})
  let remaining=Object.keys(urls).length
  for(const [path,url] of Object.entries(urls)){
    const name=path.slice(9,-4)
    const texture=materialMap(name+'.png',url,()=>{if(--remaining===0)redraw()})
    texture.wrapS=texture.wrapT=name.includes('-')||name==='bark'||name==='wood'||name==='calcite'?T.RepeatWrapping:T.MirroredRepeatWrapping
    texture.anisotropy=4
    if(!name.includes('-'))texture.colorSpace=T.SRGBColorSpace
    layers[name]=texture
  }
}

export function woodMaps(key){
  return {map:layers[key],normalMap:layers[key+'-normal'],roughnessMap:layers[key+'-surface']}
}
