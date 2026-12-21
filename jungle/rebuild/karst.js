import { materialMap } from './materialAssets.js'
import * as T from 'three'
import base from './assets/karst.png'
import mossUrl from './assets/moss.png'
import detail from './assets/karst-detail.png'

export function karstMaps(redraw){
  let remaining=3
  const ready={value:false}
  function load(name,url){
    const map=materialMap(name,url,()=>{
      if(--remaining===0){
        ready.value=true
        redraw()
      }
    })
    map.wrapS=map.wrapT=T.MirroredRepeatWrapping
    map.anisotropy=4
    return map
  }
  const albedo=load('karst.png',base)
  albedo.colorSpace=T.SRGBColorSpace
  const moss=load('moss.png',mossUrl)
  moss.colorSpace=T.SRGBColorSpace
  return {karstMoss:{value:moss},karstColor:{value:albedo},karstDetail:{value:load('karst-detail.png',detail)},karstReady:ready}
}
