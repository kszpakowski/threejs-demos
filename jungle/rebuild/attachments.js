import {maps} from '@jungle/three-assets/maps'
import {woodAxis,woodTint} from '@jungle/three-assets/woodAxis'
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
  function root(path,radius,seed){
    // Round the changes in grade while preserving the buried endpoints.
    const guide=path.map((p,i)=>i===0||i===path.length-1?p:
      p.clone().lerp(path[i-1].clone().lerp(path[i+1],.5),.57))
    const curve=new T.CatmullRomCurve3(guide),large=radius>.06
    const rings=large?44:28,sides=large?16:10
    const g=woodAxis(curve,radius,.06,seed,rings,sides,.8)
    if(large){
      const p=g.attributes.position
      for(let j=0;j<=rings;j++){
        const t=j/rings,center=curve.getPointAt(t)
        const flare=Math.exp(-((t-.34)**2)/.056)
        const inside=.11+.89*T.MathUtils.smoothstep(t,0,.32)
        for(let k=j*(sides+1);k<(j+1)*(sides+1);k++){
          const v=new T.Vector3().fromBufferAttribute(p,k).sub(center)
          // A high buttress at the bole spreads into a broader foot.
          const width=1+flare*(.3-.18*v.y/radius)
          v.x*=width
          v.z*=width
          v.y*=1+flare*(.78+.22*Math.cos(seed))
          v.multiplyScalar(inside*(1-.67*T.MathUtils.smoothstep(t,.56,.97)))
          v.add(center)
          p.setXYZ(k,v.x,v.y,v.z)
        }
      }
      // The end disks have separate UVs. Match their rim to the reshaped rings.
      for(const end of [0,1])for(let i=0;i<sides;i++)
        p.copyAt(g.userData.capStart+end*(sides+1)+i,p,end*rings*(sides+1)+i)
      g.computeVertexNormals()
    }
    vines.push(g)
  }
  return {branch,root,finish}
}
