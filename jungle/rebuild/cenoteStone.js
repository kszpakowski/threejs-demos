import {detailMaterial} from '@jungle/three-assets/detailMaps'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cenoteBoulder,cenoteOutcrop,rootStones} from '@jungle/three-assets/cenoteStone'
export {rootCollar} from '@jungle/three-assets/cenoteStone'

export function rootBoulders(){
  const material=detailMaterial('karst',{color:0xc2bca4,vertexColors:true,roughness:.82})
  const rocks=new T.Mesh(mergeGeometries(rootStones.map((_,i)=>cenoteBoulder(i))),material)
  const bed=material.clone()
  bed.color.setHex(0x928e76)
  bed.roughness=1
  const base=new T.Mesh(cenoteOutcrop(),bed)
  base.name='Submerged limestone footing'
  rocks.add(base)
  rocks.name='Weathered root stones'
  return rocks
}
