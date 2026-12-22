import {maps} from '@jungle/three-assets/maps'
import {woodTint} from '@jungle/three-assets/woodAxis'
import {appendVine} from '@jungle/three-assets/trailGeometry'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { textureSurface } from '../surfaces.js'

// For static CPU-displaced surfaces. Use the same geometry for sampling and rendering.
export function surfaceProbe(surfaces){
  surfaces.forEach(mesh=>mesh.updateWorldMatrix(true,false))
  const ray=new T.Raycaster()
  const transform=new T.Matrix4()
  const normalMatrix=new T.Matrix3()
  return function hit(x,y,z,dx,dy,dz){
    ray.ray.origin.set(x,y,z)
    ray.ray.direction.set(dx,dy,dz).normalize()
    const result=ray.intersectObjects(surfaces,false)[0]
    if(!result)return
    const mesh=result.object
    if(mesh.isInstancedMesh){
      mesh.getMatrixAt(result.instanceId,transform)
      transform.premultiply(mesh.matrixWorld)
    }else transform.copy(mesh.matrixWorld)
    const normal=result.face.normal.clone().applyNormalMatrix(normalMatrix.getNormalMatrix(transform))
    return {p:result.point,n:normal}
  }
}

export function rootNetwork(group){
  const vines=[]
  const branch=(...args)=>appendVine(vines,...args)
  function finish(tinted=false){
    const bark=new T.MeshStandardMaterial({color:0x6a5034})
    if(tinted){
      for(const g of vines)woodTint(g,0xa77b54)
      Object.assign(bark,maps('bark'))
      bark.vertexColors=true
      bark.color.setHex(0xffffff)
    }else textureSurface(bark,'bark')
    if(vines.length)group.add(new T.Mesh(mergeGeometries(vines),bark))
  }
  return {branch,finish}
}
