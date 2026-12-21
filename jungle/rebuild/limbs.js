import * as T from 'three'
import {woodMaps} from './surfaceMaps.js'

// Cross sections are measured relative to the radius at the branch origin.
// The two daughters together preserve roughly the parent's area at the fork.
export function limbGeometry(primary){
  const sections=primary
    ?[[0,1.17],[0.07,1.14],[0.24,0.96],[0.53,0.87],[0.79,0.78],[0.94,0.79],[1,0.72]]
    :[[0,1.05],[0.12,1],[0.36,0.86],[0.64,0.75],[0.92,0.58],[1,0.48]]
  const sides=primary?9:7
  const g=new T.CylinderGeometry(1,1,1,sides,sections.length-1)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const [t,width]=sections[Math.round((p.getY(i)+0.5)*(sections.length-1))]
    const x=p.getX(i),z=p.getZ(i),theta=Math.atan2(x,z)
    const ring=width*(1+0.067*Math.sin(3*theta+2*t)+0.041*Math.sin(5*theta-3*t))
    const elbow=Math.sin(t*Math.PI)
    p.setXYZ(i,x*ring+elbow*(0.66-0.8*t),t-0.5,z*ring+0.43*elbow)
    uv.setY(i,t)
  }
  g.computeVertexNormals()
  const n=g.attributes.normal
  for(let row=0;row<sections.length;row++){
    const i=row*(sides+1)
    const avg=new T.Vector3().fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,i+sides)).normalize()
    n.setXYZ(i,avg.x,avg.y,avg.z)
    n.setXYZ(i+sides,avg.x,avg.y,avg.z)
  }
  return g
}

export function branchBatches(scene,planting){
  const branches=[false,true].map(primary=>planting(scene,limbGeometry(primary),'bark'))
  branches.finish=()=>{
    for(const batch of branches){
      const mesh=batch.finish()
      mesh.userData.windWood=true
      const m=mesh.material
      Object.assign(m,woodMaps('bark'))
      m.color.setRGB(6.2,7.3,8.2)
      const compile=m.onBeforeCompile
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer)
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec2 offset=fract(instanceMatrix[3].xz*vec2(0.713,0.261));
          vMapUv=uv*vec2(1.,length(instanceMatrix[1].xyz)*1.3)+offset;
          vNormalMapUv=vMapUv;
          vRoughnessMapUv=vMapUv;
        `)
      }
    }
  }
  return branches
}
