import {lighting} from '../bounceLight.js'
import {detailMaterial} from '@jungle/three-assets/detailMaps'
import {leafDrift,bladeRows,bladeCols,stemVertices} from '@jungle/three-assets/riverWater'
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

// Absolute elapsed seconds keep the moving layers seekable for reference captures.
export function updateWater(seconds=0){
  swim(seconds)
  waterTime.value=seconds
  updateFlow(seconds*1000)
}

// Follow the perimeter of each blade. A narrow skirt darkens the
// wetted underside and catches sky light where the surface bends back.
function menisci(blades,uniforms){
  const vertices=[],uv=[],indices=[]
  const stride=bladeRows*bladeCols+stemVertices
  const p=blades.attributes.position
  for(let i=0;i<p.count;i+=stride){
    const c=new T.Vector3().fromBufferAttribute(p,i+Math.floor(bladeRows*bladeCols/2))
    for(let j=0;j<=2*bladeRows;j++){
      const row=j% (2*bladeRows)
      const k=row<bladeRows?row*bladeCols:(2*bladeRows-row)*bladeCols-1
      const x=p.getX(i+k),z=p.getZ(i+k)
      const edge=vertices.length/3
      for(const f of [.77,.99,1.07,1.31]){
        vertices.push(c.x+f*(x-c.x),.0025,c.z+f*(z-c.z))
        uv.push(f,j/(2*bladeRows)+.37*i/stride)
      }
      if(j)for(let l=edge;l<edge+3;l++)indices.push(l-4,l,l+1,l-4,l+1,l-3)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  const mat=new T.ShaderMaterial({
    uniforms:{...uniforms,skyTint:lighting.skyTint},side:T.DoubleSide,depthWrite:false,transparent:true,
    vertexShader:waves+`
      varying vec2 band;
      void main(){
        band=uv;
        vec3 p=position;
        p.y+=poolHeight(p.xz);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform vec3 skyTint;
      varying vec2 band;
      uniform float waterTime;
      void main(){
        float phase=band.y*18.85+.44*waterTime+sin(band.y*44.);
        float shine=smoothstep(.61,.99,sin(phase))*(1.-smoothstep(.0,.09,abs(band.x-1.065)));
        float shade=1.-smoothstep(.94,1.32,band.x);
        gl_FragColor=vec4(skyTint*mix(vec3(.006,.019,.015),vec3(.29,.44,.39),shine),.56*shade+.09*shine);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.userData.water=true
  return mesh
}

export function pool(group) {
  const uniforms={shore:{value:shoreMap(group)},waterTime,impactPoint:{value:outlets[0]},sideImpact:{value:outlets[1]}}
  const material=new T.MeshStandardMaterial()
  applyTexture(material,'pool',`
    if(worldPoint.x< -1. && worldPoint.z<${waterJoin.toFixed(1)}) discard;
    float inlet=(1.0-smoothstep(-2.01,-0.26,worldPoint.x))*(1.0-smoothstep(-2.0,3.8,worldPoint.z));
    float agitation=1.0-smoothstep(0.1,4.6,min(length(worldPoint.xz-impactPoint),.55+length(worldPoint.xz-sideImpact)));
    vec3 features=flowingWater(worldPoint);
    vec3 grainFlow=waterSample((worldPoint-vec3(impactPoint.x,0.0,impactPoint.y))*3.65+vec3(0.59,0.26,-0.34)*waterTime);
    features=mix(features,grainFlow,0.68*agitation);
    // Overlapping wind ripples stretch across the current. Keep the inlet calm.
    vec3 wind=worldPoint*vec3(0.45,0.0,2.32)+vec3(0.08*features.x,0.68,0.07*features.y);
    wind+=vec3(0.047,0.036,0.19)*waterTime;
    vec2 capillary=vec2(texture(noiseVolume,wind,-0.65).r,texture(noiseVolume,wind*1.41+0.37,-0.7).r);
    riverRipple=(features.yz*0.23+(capillary-0.5)*vec2(0.23,0.39))*mix(1.0,0.18,inlet);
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
    float sheltered=smoothstep(2.,6.4,worldPoint.z);
    vec2 crosswind=vec2(texture(noiseVolume,wind.zxy*.55).r,texture(noiseVolume,wind.yzx*.77).r)-.5;
    riverRipple=mix(riverRipple,riverRipple*.59+.10*crosswind,sheltered);
    // Reduce reflected ray travel next to solid contacts. The wave
    // normal still varies in open water and through the impact patch.
    rockShelter=(1.-smoothstep(.025,.55,bankDistance))*smoothstep(1.,4.,worldPoint.z);
    // Short, oblique wavelets break the reflected crown into streaks.
    // Use the surface wind clock rather than screen-space noise.
    vec2 facetSlope=vec2(texture(noiseVolume,wind*vec3(3.2,1.,2.8)).r,
      texture(noiseVolume,wind.zyx*vec3(1.7,1.,3.8)+.39).r)-.5;
    riverRipple+=sheltered*(.52*facetSlope+.27*crosswind);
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
    diffuseColor.rgb*=mix(vec3(1.),vec3(.22,.35,.29),smoothstep(2.,7.,worldPoint.z));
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
    float swirl=sin(4.2*atan(delta.y,delta.x)+8.*dist-1.6*waterTime+4.*spray);
    float fringe=(1.-smoothstep(.035,.19,abs(dist-.98+.21*swirl+.16*froth)))*lace;
    foam=max(foam,fringe*.69);
    float glint=smoothstep(0.65,0.87,flecks+0.38*(grainFlow.x-0.41));
    totalEmissiveRadiance+=vec3(0.27,0.31,0.33)*sunVisibility*glint*agitation;
    foam=max(foam,lace*(1.0-smoothstep(0.4,1.44,dist))*froth*0.93);
    // Break the contact film into streaks and isolated pockets of bubbles.
    float backwash=sin(24.0*bankDistance-5.6*waterTime+4.0*spray);
    float band=bankDistance+0.071*(spray-0.5)+0.029*backwash;
    float lip=1.0-smoothstep(0.012,0.076+agitation*0.075,band);
    float patches=smoothstep(0.37,0.68,0.47*froth+0.29*spray+0.24*flecks);
    float film=lip*(0.07+0.79*patches)*smoothstep(-5.4,-0.6,worldPoint.z);
    film+=smoothstep(0.62,0.82,0.36*flecks+0.64*froth)*(1.-smoothstep(0.05,0.34,band));
    film*=.11+.89*agitation;
    film*=mix(1.,.28*patches,sheltered);
    film*=mix(0.43,1.,smoothstep(-3.9,-1.2,worldPoint.x));
    foam=max(foam,clamp(film*(0.53+0.64*agitation),0.0,1.0));
    diffuseColor.rgb*=mix(0.56,1.,smoothstep(0.,0.24,bankDistance));
    totalEmissiveRadiance+=vec3(0.09,0.14,0.14)*film;
    totalEmissiveRadiance*=1.-.68*sheltered;
    surfaceFoam=foam;
    // The overhanging bank screens the sun across the whole inlet.
    // Avoid a narrow attenuation band that would trace the rock outline.
    shoreGlare=smoothstep(.04,.66,inlet)*mix(.82,1.,1.-smoothstep(.06,.68,bankDistance));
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
    shader.fragmentShader='float shoreGlare=0.,rockShelter=0.;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
      reflectedLight.directSpecular*=vec3(0.36,0.44,0.52)*mix(vec3(1.),vec3(.025,.051,.056),shoreGlare);
      // Diffuse the solar streak in the sheltered reach. Leave isolated
      // glints where intersecting ripples align with the sky opening.
      float lee=smoothstep(1.2,5.6,worldPoint.z);
      reflectedLight.directSpecular*=(1.-lee*.72)*(1.-.94*rockShelter);
      reflectedLight.indirectSpecular*=(1.-.79*shoreGlare)*(1.-.48*lee)*(1.-.8*rockShelter);
      #include <aomap_fragment>
    `)
  }
  const surface=new T.Mesh(waterGrid(),material)
  surface.userData.water=true
  group.add(surface)
  foamParticles(group,uniforms)
  const floating=new T.Mesh(leafDrift(),detailMaterial('drift',{vertexColors:true,side:T.DoubleSide}))
  floating.receiveShadow=true
  group.add(floating,menisci(floating.geometry,uniforms))
  floating.userData.water=true
  applyTexture(floating.material,'floatingLeaf',`
    float wet=1.-smoothstep(.002,.012,localPoint.y-poolHeight(localPoint.xz));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.69,.64,.59),wet);
    float glaze=texture(noiseVolume,localPoint*3.).r;
    float glint=smoothstep(.57,.74,glaze)*wet;
    totalEmissiveRadiance+=vec3(.09,.125,.11)*sunVisibility*glint;
    roughnessFactor=mix(.44,.16,wet)+.08*(glaze-.5);
  `,waves,uniforms)
  displace(floating.material,uniforms)
  const mirror=riverReflections(surface,true,waterJoin)
  shelter(material,true)
  return mirror
}
