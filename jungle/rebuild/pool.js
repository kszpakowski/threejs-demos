import {raining} from './weather.js'
import {waterJoin} from './passage.js'
import {fish,fishLayer,swim} from './shoal.js'
import { layers } from './surfaceMaps.js'
import { shoreMap,waterGrid,waves,displace,foamParticles } from './waterline.js'
import { bedField } from './bedField.js'
import { bedLayers,shallowWater } from './riverbed.js'
import { shallows } from './limestone.js'
import { shelter } from './cave.js'
import * as T from 'three'
import { applyTexture } from '../procedural.js'
import { flowShader,flow,currentMap,updateFlow } from '../flowMap.js'
import { optics,riverShader } from '../riverOptics.js'
import { riverReflections } from '../reflections.js'
import { mineralMap } from '../mineralMap.js'
import { outlets,waterTime } from './cascade.js'
import { batch } from '../instances.js'

// Absolute elapsed seconds keep the moving layers seekable for reference captures.
export function updateWater(seconds=0){
  swim(seconds)
  waterTime.value=seconds
  updateFlow(seconds*1000)
}

export function pool(group) {
  const uniforms={shore:{value:shoreMap(group)},waterTime,impactPoint:{value:outlets[0]},sideImpact:{value:outlets[1]}}
  const material=new T.MeshStandardMaterial()
  applyTexture(material,'pool',`
    if(worldPoint.x< -1. && worldPoint.z<${waterJoin.toFixed(1)}) discard;
    float inlet=(1.0-smoothstep(-2.01,-0.26,worldPoint.x))*(1.0-smoothstep(-2.0,3.8,worldPoint.z));
    float agitation=1.0-smoothstep(0.1,4.6,length(worldPoint.xz-impactPoint));
    vec3 features=flowingWater(worldPoint);
    vec3 grainFlow=waterSample((worldPoint-vec3(impactPoint.x,0.0,impactPoint.y))*3.65+vec3(0.59,0.26,-0.34)*waterTime);
    features=mix(features,grainFlow,0.68*agitation);
    // Overlapping wind ripples stretch across the current. Keep the inlet calm.
    vec3 wind=worldPoint*vec3(0.45,0.0,2.32)+vec3(0.08*features.x,0.68,0.07*features.y);
    wind+=vec3(0.047,0.036,0.19)*waterTime;
    vec2 capillary=vec2(texture(noiseVolume,wind,-0.65).r,texture(noiseVolume,wind*1.41+0.37,-0.7).r);
    riverRipple=(features.yz*0.27+(capillary-0.5)*vec2(0.23,0.39))*mix(1.0,0.18,inlet);
    if(raining && inlet<.95){
      // Stagger expanding rings within each half-metre patch of open water.
      vec2 cell=worldPoint.xz*2.;
      vec3 seed=fract(sin(dot(floor(cell),vec2(13.13,71.17)))*vec3(317.3,219.8,571.4));
      float age=fract(waterTime*2.1+seed.x*11.);
      vec2 radial=fract(cell)-.5-(seed.yz-.5)*.24;
      float radius=length(radial);
      float band=(radius-.36*age)*46.;
      riverRipple+=radial/max(radius,.01)*.14*exp(-band*band)*(1.-age)*(1.-inlet);
    }
    riverRipple+=impactWave(worldPoint.xz-impactPoint,features.x,12.0);
    riverRipple+=0.55*impactWave(worldPoint.xz-sideImpact,features.x,14.0);
    float bankDistance=toRock(worldPoint.xz);
    vec2 dx=vec2(0.026,0.);
    vec2 slopeXZ=vec2(poolHeight(worldPoint.xz+dx)-poolHeight(worldPoint.xz-dx),
                      poolHeight(worldPoint.xz+dx.yx)-poolHeight(worldPoint.xz-dx.yx))/0.052;
    normal=normalize(mat3(viewMatrix)*vec3(-slopeXZ.x,1.,-slopeXZ.y));
    riverRipple-=0.31*slopeXZ;
    float wave=features.x;
    ${riverShader(0.38)}
    float depthFade=smoothstep(-6.0,0.6,worldPoint.z);
    diffuseColor.rgb*=vec3(0.44,0.234,0.228);
    diffuseColor.rgb*=mix(0.19,1.0,smoothstep(-5.3,-1.2,worldPoint.z));
    diffuseColor.rgb+=vec3(0.008,0.023,0.024)*depthFade;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(0.3,0.46,0.24))),0.33*agitation);
    diffuseColor.rgb*=1.0-0.27*agitation;
    diffuseColor.rgb*=mix(vec3(1.0),vec3(0.52,0.41,0.23),inlet);
    diffuseColor.rgb+=vec3(0.012,0.009,0.004)*inlet*smoothstep(0.48,0.72,gravel+0.15*(sand-0.5));
    if(inlet>0.001){
      float shadow=0.0;
      for(int i=0;i<${shallows.length};i++){
        vec4 slab=shoal[i];
        vec2 st=(worldPoint.xz+riverRipple*0.87-slab.xy)/slab.zw;
        shadow=max(shadow,1.0-smoothstep(0.71,1.69,length(st)+0.29*(sand-0.5)));
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.019,0.016,0.006)*(0.55+gravel),shadow);
      diffuseColor.rgb+=vec3(0.008,0.012,0.004)*inlet*(1.0-shadow)*smoothstep(-2.2,0.4,worldPoint.z);
    }
    ${shallowWater}
    ${fishLayer}
    vec2 delta=(worldPoint.xz-impactPoint)*vec2(0.73,1.45);
    vec2 side=(worldPoint.xz-sideImpact)*vec2(1.38,1.95);
    float dist=min(length(delta),length(side)+0.21);
    // Transport the foam texture, keeping its footprint at the plunge line.
    vec2 drift=worldPoint.xz+waterTime*vec2(0.18,-0.09);
    float spray=texture(noiseVolume,vec3(drift*0.58,0.5+waterTime*0.13)).r;
    float froth=texture(noiseVolume,vec3(drift*2.6,0.34+waterTime*0.26)).r;
    vec2 wake=delta+vec2(0.53,0.05+0.17*sin(delta.x*6.0));
    dist=min(dist,length(wake*vec2(0.62,1.05))+0.32);
    float foam=1.0-smoothstep(0.13,0.78,dist+0.68*(spray-0.5)+0.46*(froth-0.5));
    float flecks=texture(noiseVolume,vec3(drift*4.82,0.77+waterTime*0.38),-0.8).r;
    float lace=smoothstep(0.56,0.8,0.43*froth+0.57*flecks+0.31*(spray-0.46));
    float glint=smoothstep(0.65,0.87,flecks+0.38*(grainFlow.x-0.41));
    totalEmissiveRadiance+=vec3(0.27,0.31,0.33)*glint*agitation;
    foam=max(foam,lace*(1.0-smoothstep(0.4,1.44,dist))*froth*0.93);
    // Break the contact film into streaks and isolated pockets of bubbles.
    float backwash=sin(24.0*bankDistance-5.6*waterTime+4.0*spray);
    float band=bankDistance+0.071*(spray-0.5)+0.029*backwash;
    float lip=1.0-smoothstep(0.012,0.076+agitation*0.075,band);
    float patches=smoothstep(0.37,0.68,0.47*froth+0.29*spray+0.24*flecks);
    float film=lip*(0.07+0.79*patches)*smoothstep(-5.4,-0.6,worldPoint.z);
    film+=smoothstep(0.62,0.82,0.36*flecks+0.64*froth)*(1.-smoothstep(0.05,0.34,band));
    film*=mix(0.43,1.,smoothstep(-3.9,-1.2,worldPoint.x));
    foam=max(foam,clamp(film*(0.53+0.64*agitation),0.0,1.0));
    diffuseColor.rgb*=mix(0.56,1.,smoothstep(0.,0.24,bankDistance));
    totalEmissiveRadiance+=vec3(0.09,0.14,0.14)*film;
    surfaceFoam=foam;
    shoreGlare=(1.-smoothstep(0.03,0.35,bankDistance))*smoothstep(0.05,0.64,inlet);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.68,0.77,0.84),foam);
    totalEmissiveRadiance+=vec3(0.19)*foam;
    roughnessFactor+=0.12;
  `,flowShader+optics+bedLayers+waves+`
    uniform bool raining;
    uniform vec4 swimmers[5];
    uniform vec4 shoal[${shallows.length}];
    vec2 impactWave(vec2 offset,float jitter,float frequency){
      float d=length(offset);
      float phase=d*frequency+2.3*jitter;
      float envelope=0.034*(1.0-smoothstep(0.38,3.8,d));
      return offset/max(0.25,d)*envelope*(sin(phase-waterTime*9.1)-sin(phase));
    }
  `,{
    ...uniforms,raining,
    swimmers:{value:fish},
    gravelScan:{value:layers.gravel},stoneField:{value:bedField()},
    shoal:{value:shallows.map(([x,z,w,d])=>new T.Vector4(x,z,w,d))},
    ...flow,flowMap:{value:currentMap(outlets[0])},mineralMap
  })
  displace(material,uniforms)
  // Compress only the broad direct sun lobe. Keep the mirrored foliage
  // and glints from the sky independent of this adjustment.
  const compilePool=material.onBeforeCompile
  material.onBeforeCompile=function(shader,renderer){
    compilePool.call(this,shader,renderer)
    shader.fragmentShader='float shoreGlare=0.;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
      reflectedLight.directSpecular*=vec3(0.36,0.44,0.52)*(1.-0.64*shoreGlare);
      #include <aomap_fragment>
    `)
  }
  const surface=new T.Mesh(waterGrid(),material)
  surface.userData.water=true
  group.add(surface)
  foamParticles(group,uniforms)
  const litter=batch(group,new T.SphereGeometry(1,7,3),null)
  for(let i=0;i<36;i++) {
    litter(i%3?0xa5742d:0x765030,4.42*Math.sin(i*9.17),0.012,4.5+5*Math.sin(i*4.92),0.079,0.008,0.039,0,i)
  }
  for(let i=0;i<10;i++){
    const x=-1.52+0.29*Math.sin(i*1.52)
    litter(0xc69b27,x,0.011,1.38+0.19*Math.sin(i*2.7),0.063,0.007,0.032,0,i)
  }
  const floating=litter.finish()
  floating.userData.water=true
  applyTexture(floating.material,'floatingLeaf','')
  displace(floating.material,uniforms,true)
  const mirror=riverReflections(surface,true,waterJoin)
  shelter(material,true)
  return mirror
}
