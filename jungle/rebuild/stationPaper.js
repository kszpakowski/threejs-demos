import * as T from 'three'

import {materialMap} from './materialAssets.js'
import {printedPaper} from '@jungle/three-assets/stationPaper'

export function paper(kind,draw){
  if(kind==='map'){
    // Reuse only the flat paper artwork printed in 05A. It is mounted
    // on a separate board with real pins and animated survey markers.
    const texture=materialMap('05-wnetrze-a.png','../reference/study/extensions/05-wnetrze-a.png',draw)
    texture.colorSpace=T.SRGBColorSpace
    texture.repeat.set(496/1254,292/1254)
    texture.offset.set(273/1254,1-554/1254)
    texture.anisotropy=4
    return texture
  }
  return printedPaper(kind)
}
