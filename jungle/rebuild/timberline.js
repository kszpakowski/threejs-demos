import {shapes,axis} from '@jungle/three-assets/forestGeometry'
import { trunkGeometry } from './trunkGeometry.js'
import { woodMaps } from './surfaceMaps.js'
import * as T from 'three'
import { batch } from '../instances.js'


// Return an attachment function in the same frame used by the bent trunk.
export function grove(scene,blocked){
  const test=new T.Object3D()
  const maps=woodMaps('bark')
  const batches=new Map()
  function add(tint,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,axisOnly=false){
    const shape=Math.floor(Math.abs(91*x+113*z))%shapes.length
    const shade=new T.Color(tint).lerp(new T.Color(0.11,0.11,0.11),0.56)
    const near=Math.abs(x)<14&&Math.abs(z)<12&&Math.max(sx,sz)>0.105
    const key=shape+(near?shapes.length:0)
    if(!batches.has(key)){
      const geometry=trunkGeometry(shape,axis,near)
      batches.set(key,{geometry,place:batch(scene,geometry,'bark')})
    }
    const {geometry,place}=batches.get(key)
    if(blocked&&x<0){
      test.position.set(x,y,z)
      test.scale.set(sx,sy,sz)
      test.rotation.set(rx,ry,rz,'YXZ')
      test.updateMatrix()
      if(blocked(geometry,test.matrix))return null
    }
    if(!axisOnly)place(shade,x,y,z,sx,sy,sz,rx,ry,rz)
    return t=>{
      const [dx,dz]=axis(shape,t)
      return new T.Vector3(sx*dx,sy*(t-0.5),sz*dz)
        .applyEuler(new T.Euler(rx,ry,rz,'YXZ')).add(new T.Vector3(x,y,z))
    }
  }
  add.finish=()=>{
    for(const {place:entry} of batches.values()){
      const mesh=entry.finish(),m=mesh.material
      mesh.userData.windWood=true
      mesh.userData.trailChecked=!!blocked
      Object.assign(m,maps)
      m.color.setRGB(6.6,8.2,9.3)
      const compile=m.onBeforeCompile
      m.customProgramCacheKey=()=>'stem'
      m.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer)
        shader.vertexShader='varying float colonization;\n'+shader.vertexShader
        shader.fragmentShader='varying float colonization;\n'+shader.fragmentShader
        shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          if(useTextures){
            float wet=texture(noiseVolume,worldPoint*0.113).r;
            float cell=texture(noiseVolume,worldPoint*0.69).r;
            float grain=texture(noiseVolume,worldPoint*2.7).r;
            float field=cell+0.52*(wet-0.5)+0.4*(grain-0.5);
            float matting=(1.-smoothstep(-0.49,-0.33,localPoint.y))*smoothstep(0.31,0.64,field);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.061,0.094,0.022)*(grain+0.4),matting);
            float rim=1.-smoothstep(0.69,0.74,field);
            vec3 crust=mix(vec3(0.28,0.33,0.22),vec3(0.52,0.53,0.42),rim);
            diffuseColor.rgb=mix(diffuseColor.rgb,crust*(0.47+grain),(0.035+0.56*colonization)*smoothstep(0.675,0.746,field));
          }
        `)
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec2 offset=fract(instanceMatrix[3].xz*vec2(0.731,0.317));
          colonization=smoothstep(0.38,0.73,offset.y);
          float wraps=max(1.,floor(6.283*length(instanceMatrix[0].xyz)+0.5));
          vMapUv=vec2(uv.x*wraps,uv.y*length(instanceMatrix[1].xyz)*0.82+offset.y);
          vNormalMapUv=vMapUv;
          vRoughnessMapUv=vMapUv;
        `)
      }
    }
  }
  return add
}
