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
  function branch(path,radius,taperEnd=false,segments=64){
    if(path.length<4)return
    const curve=new T.CatmullRomCurve3(path)
    const tube=new T.TubeGeometry(curve,segments,radius,6)
    const {position,uv}=tube.attributes
    for(let i=0;i<position.count;i++){
      const t=uv.getX(i)
      const point=new T.Vector3().fromBufferAttribute(position,i)
      const taper=taperEnd?0.86*T.MathUtils.smoothstep(t,0.82,1):0
      point.lerp(curve.getPointAt(t),taper+0.92*(1-t)**2+0.07*Math.sin(t*46))
      position.setXYZ(i,point.x,point.y,point.z)
    }
    tube.computeVertexNormals()
    vines.push(tube)
  }
  function finish(){
    const bark=new T.MeshStandardMaterial({color:0x6a5034})
    textureSurface(bark,'bark')
    if(vines.length)group.add(new T.Mesh(mergeGeometries(vines),bark))
  }
  return {branch,finish}
}
