import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Each level has its own clip plane. Mirror only the local watershed,
// excluding both pools to avoid recursion and all unrelated regions.
export function terraceMirrors(group,pools,scene){
  const layer=2
  group.traverse(object=>{
    if(object!==pools && object.isMesh)object.layers.enable(layer)
  })
  scene.traverse(object=>{if(object.isLight)object.layers.enable(layer)})
  const enabled={value:false}
  const source=new T.PerspectiveCamera()
  const mirrors=[6,6.72].map(y=>{
    const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:384,textureHeight:384,multisample:0})
    mirror.position.y=y
    mirror.rotation.x=-Math.PI/2
    mirror.updateMatrixWorld()
    mirror.camera.layers.set(layer)
    return mirror
  })
  const mat=pools.material,compile=mat.onBeforeCompile
  mat.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer)
    shader.uniforms.reflectTerraces=enabled
    const [lower,upper]=mirrors.map(m=>m.material.uniforms)
    Object.assign(shader.uniforms,{
      lowMirror:lower.tDiffuse,highMirror:upper.tDiffuse,
      lowProjection:lower.textureMatrix,highProjection:upper.textureMatrix
    })
    shader.fragmentShader=`
      uniform bool reflectTerraces;
      uniform sampler2D lowMirror,highMirror;
      uniform mat4 lowProjection,highProjection;
      // Average across the reflected footprint of a ripple. A single
      // sample stretches the bright canopy edge into teeth at low angles.
      vec3 filteredSky(sampler2D source,vec2 st,vec2 radius){
        vec2 crossStep=vec2(radius.x,-radius.y);
        return .25*(texture2D(source,st+radius).rgb+texture2D(source,st-radius).rgb
          +texture2D(source,st+crossStep).rgb+texture2D(source,st-crossStep).rgb);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(reflectTerraces){
        bool high=worldPoint.y>6.36;
        vec4 q=(high?highProjection:lowProjection)*vec4(worldPoint.x,-worldPoint.z,0.,1.);
        vec3 wn=inverseTransformDirection(normal,viewMatrix);
        vec2 st=q.xy/q.w+wn.xz*vec2(.082,.154);
        vec2 radius=clamp(.45*fwidth(st),vec2(.0016),vec2(.006));
        vec3 sky=high?filteredSky(highMirror,st,radius):filteredSky(lowMirror,st,radius);
        float grazing=1.-clamp(dot(wn,normalize(cameraPosition-worldPoint)),0.,1.);
        float weight=(.067+.79*grazing*grazing)*(1.-smoothstep(.6,.95,diffuseColor.a));
        vec2 border=min(st,1.-st);
        weight*=smoothstep(.0,.034,min(border.x,border.y));
        outgoingLight=mix(outgoingLight,sky,weight);
        diffuseColor.a+=weight*(1.-diffuseColor.a);
      }
      #include <opaque_fragment>
    `)
  }
  let next=0
  return function update(renderer,camera,reflect,refresh,both,smallMirror=false){
    camera.updateMatrixWorld()
    const near=camera.position.z< -7.5 && camera.position.x<16 && camera.position.y>6
    enabled.value=near && reflect
    if(refresh && enabled.value){
      const size=smallMirror?256:384
      for(const mirror of mirrors)mirror.getRenderTarget().setSize(size,size)
      source.matrixWorld.copy(camera.matrixWorld)
      source.far=camera.far
      source.projectionMatrix.copy(camera.projectionMatrix)
      source.projectionMatrix.elements[8]*=-1
      // A paused reset must sample this pose's shadows, not the last windy frame.
      // Reflector disables automatic updates but honors a pending shadow refresh.
      // Let the first local reflection consume it before sampling either pool.
      for(let i=0;i<2;i++){
        mirrors[i].position.y=(i?6.72:6)+pools.userData.levels[i]
        mirrors[i].updateMatrixWorld()
        if((both||next===i)&&camera.position.y>mirrors[i].position.y)
          mirrors[i].onBeforeRender(renderer,scene,source)
      }
      next=1-next
    }
    return near && camera.matrixWorld.elements[10]>.45
  }
}
