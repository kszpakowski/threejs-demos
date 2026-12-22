import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cenoteBoulder,cenoteOutcrop,rootStones} from '@jungle/three-assets/cenoteStone'
export {rootCollar} from '@jungle/three-assets/cenoteStone'

export function rootBoulders(limestone){
  const material=new T.MeshStandardMaterial({
    map:limestone,bumpMap:limestone,bumpScale:.058,vertexColors:true,roughness:.71
  })
  const rocks=new T.Mesh(mergeGeometries(rootStones.map((_,i)=>cenoteBoulder(i))),material)
  const base=new T.Mesh(cenoteOutcrop(),material)
  base.name='Submerged limestone footing'
  rocks.add(base)
  rocks.name='Weathered root stones'
  return rocks
}
