import {walker,wake,twigRadius} from './plantContact.js'
import * as T from 'three'
import { mainChannel,sideChannel,trickle } from './cascade.js'

const windTime={value:0}
export function updateWind(seconds){
  windTime.value=seconds
}

// Project each stem onto the closest stream segment once, at planting time.
// The falling water pushes leaves outward and downstream at the foot of a drop.
const segments=[mainChannel,sideChannel,trickle].flatMap(path=>
  path.slice(1).map((row,i)=>{
    const start=new T.Vector3(...path[i])
    const delta=new T.Vector3(...row).sub(start)
    return {start,delta,width:(row[3]+path[i][3])*0.5}
  }))
export function sprayAt(root){
  const offset=new T.Vector3(),result=new T.Vector3()
  let strongest=0
  for(const {start,delta,width} of segments){
    offset.subVectors(root,start)
    const t=T.MathUtils.clamp(offset.dot(delta)/delta.lengthSq(),0,1)
    offset.addScaledVector(delta,-t)
    const strength=1-T.MathUtils.smoothstep(offset.length(),width*0.36,width*0.6+2.35)
    if(strength<=strongest)continue
    strongest=strength
    result.set(offset.x,0.12,offset.z+0.36).normalize().multiplyScalar(strength)
  }
  return result
}

function bend(material,kind){
  const response={
    bark:`step(length(axes[0]),${twigRadius})*smoothstep(-.5,.1,position.y)`,
    fork:`1.-smoothstep(.035,${twigRadius},branchRadius)`,
    shoot:'1.'
  }[kind]??'smoothstep(.0,.45,flex)'
  const compile=material.onBeforeCompile
  const key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+':wind:'+kind
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    shader.uniforms.windTime=windTime
    Object.assign(shader.uniforms,{walker,wake})
    shader.vertexShader=`
      ${kind==='fork'?'attribute float branchRadius;':''}
      uniform vec4 walker,wake;
      vec3 deflect(vec3 point,vec4 player){
        vec3 d=point-player.xyz;
        d.y-=clamp(d.y,-player.w,0.);
        float push=1.-smoothstep(.06,.68,length(d));
        return vec3(d.x,-.14,d.z)*push*1.48;
      }
      uniform float windTime;
      attribute vec3 sprayDrift;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mat3 axes=mat3(instanceMatrix);
      vec3 root=instanceMatrix[3].xyz;
      vec3 site=root+axes*position;
      float time=windTime;
      float phase=dot(site.xz,vec2(0.35,0.19))-site.y*0.11;
      // Identical positions share this displacement across all branch joints.
      float gust=sin(1.13*time-phase)+0.4*sin(1.97*time-phase*1.63);
      vec3 drift=vec3(0.076,0.0,0.041)*gust*smoothstep(6.1,14.0,site.y);
      ${kind==='shoot'?'drift=vec3(0.);':kind==='stem'?'drift*=smoothstep(-0.5,-0.23,position.y);':(kind==='bark'||kind==='fork')?'':`
        float flex=clamp(${kind==='canopy'?'position.y':'position.z'},0.0,1.0);
        float size=clamp(length(axes[2]),0.24,4.0);
        float seed=dot(root,vec3(2.37,1.46,3.11))+axes[2].x;
        float flutter=sin(4.3*time+seed+flex*1.6)+0.35*sin(7.7*time+phase);
        float pulse=0.56+0.38*sin(6.1*time+seed)+0.26*sin(9.3*time-phase);
        vec3 breeze=vec3(0.033,0.009,0.016)*gust+vec3(0.009,0.014,-0.01)*flutter;
        vec3 spray=0.11*sprayDrift*pulse;
        spray.y+=0.038*length(sprayDrift)*sin(8.7*time+seed+flex);
        drift+=flex*flex*size*(breeze+spray);
      `}
      ${kind==='stem'?'':`
        float pliable=${response};
        if(pliable>0. && walker.w>0.){
          vec3 point=(modelMatrix*vec4(site,1.)).xyz;
          vec3 offset=.75*deflect(point,walker)+.25*deflect(point,wake);
          drift+=pliable*(offset*mat3(modelMatrix));
        }
      `}
      // Instance transforms use orthogonal axes with nonuniform scale.
      transformed+=(drift*axes)/vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
    `)
  }
}

export function animatePlant(mesh){
  if(!mesh.isInstancedMesh)return
  const m=mesh.material
  const kind=mesh.geometry.attributes.branchRadius?'fork':m.customProgramCacheKey()
  const shoot=mesh.userData.flexible||kind==='crownShoot'
  if(!shoot&&kind!=='leaf'&&kind!=='canopy'&&!mesh.userData.windWood)return
  if(!mesh.userData.windWood)mesh.userData.flexible=true
  bend(m,shoot?'shoot':kind)
  mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  bend(mesh.customDepthMaterial,shoot?'shoot':kind)
  if(shoot)return
  const field=new Float32Array(3*mesh.count)
  const matrix=new T.Matrix4(),root=new T.Vector3()
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    root.setFromMatrixPosition(matrix)
    if(root.y<9 && root.x>-1 && root.x<10 && root.z<5 && root.z>-14)
      sprayAt(root).toArray(field,i*3)
  }
  mesh.geometry.setAttribute('sprayDrift',new T.InstancedBufferAttribute(field,3))

}

// Library fronds are already merged in palm-local space. Keep the hub
// stationary and apply the same deformation to the shadow caster.
export function palmWind(part,bend){
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,
    map:part.material.map,alphaTest:part.material.alphaTest,side:T.DoubleSide})
  part.customDepthMaterial=depth
  for(const m of [part.material,depth]){
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+':rachis'
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.uniforms.windTime=windTime
      shader.uniforms.hubX={value:bend}
      shader.vertexShader='uniform float windTime,hubX;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 site=(modelMatrix*vec4(position,1.)).xyz;
        float flex=smoothstep(0.35,3.8,length(position.xz-vec2(hubX,0.)));
        float phase=dot(site.xz,vec2(.35,.19))-.11*site.y;
        transformed+=flex*(vec3(.13,.027,.077)*sin(1.13*windTime-phase)
                          +vec3(.018,.035,-.021)*sin(4.3*windTime+3.*phase));`)
    }
  }
}
