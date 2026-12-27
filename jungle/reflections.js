import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Sample the mirrored scene after lighting, before fog and color conversion.
const blend = /* glsl */ `
  if (reflectRiver) {
    // Reflector includes its -90 degree X rotation in the texture matrix.
    // Convert world XZ back to the mirror's local XY plane.
    vec4 projected = mirrorMatrix * vec4(worldPoint.x, -worldPoint.z, 0.0, 1.0);
    vec2 uv = projected.xy / projected.w;
    vec3 n = inverseTransformDirection(normal, viewMatrix);
    vec3 view = normalize(cameraPosition - worldPoint);
    float facing = clamp(dot(view, n), 0.0, 1.0);
    float fresnel = interfaceReflection(facing);

    vec2 offset = riverRipple * vec2(0.012, 0.036) + n.xz * vec2(0.064, 0.145);
    #ifdef FOREST_POOL
      float westShallows=smoothstep(3.,8.,worldPoint.z)*(1.-smoothstep(-6.,-1.,worldPoint.x));
      // Wind fronts cross the inlet diagonally. Use world coordinates so
      // the same moving crests are visible from the bridge and the trail.
      float fetch=smoothstep(1.7,6.,worldPoint.z)*(1.-smoothstep(-5.,.8,worldPoint.x))*(1.-rockShelter);
      vec2 front=vec2(worldPoint.x+worldPoint.z,worldPoint.z-worldPoint.x)*.7071;
      vec3 driftFront=vec3(front,0.)+vec3(.024,.135,.077)*waterTime;
      float swell=texture(noiseVolume,driftFront*vec3(.29,.64,1.)).r;
      float wavelet=texture(noiseVolume,driftFront*vec3(1.34,6.1,1.)+vec3(0.,.66*swell,.43)).r;
      float chop=texture(noiseVolume,driftFront.yxz*vec3(3.18,1.21,.67)+.37).r;
      float crest=clamp(1.84*(wavelet-.5)+1.23*(chop-.5),-.88,.88);
      float openBend=smoothstep(.35,4.2,worldPoint.z)*(1.-smoothstep(-3.,2.,worldPoint.x))
        *(1.-rockShelter)*(1.-shoreGlare)*(1.-surfaceFoam);
      // Two drifting wave trains cross at the bend. Offset the phase by
      // local swell so a single front cannot span the reflected canopy.
      vec2 crossing=mat2(.92,.392,-.392,.92)*front;
      float crossWave=texture(noiseVolume,vec3(crossing*vec2(.34,1.35),.52)
        +waterTime*vec3(-.027,.16,.053)).r;
      float rippleBand=texture(noiseVolume,driftFront*vec3(.242,1.16,.71)
        +vec3(.05,.135*swell+.064*crossWave,.64)).r;
      fetch*=1.-.88*smoothstep(.57,.91,facing);
      offset=mix(offset,offset*.46+vec2(.017,.091)*(crest+.74*(rippleBand-.5)),fetch);
      // Long wind faces share a reflected patch. Keep the small ripples
      // near shore, where the bed and rock contacts are still visible.
      float broad=openBend*(1.-smoothstep(.48,.89,facing));
      float roll=.61*(rippleBand-.5)+.39*(crossWave-.5)+.12*(wavelet-.5)+.17*(swell-.5);
      offset=mix(offset,offset*.143+vec2(.016,.11)*roll,broad);
      // Retain broad reflected silhouettes under short capillary ripples.
      offset*=mix(vec2(.50,.42),vec2(.47,.67),smoothstep(2.,7.,worldPoint.z))*(1.-0.64*shoreGlare)*(1.-.97*rockShelter);
    #endif
    float border = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    uv += offset * smoothstep(0.0, 0.035, border);
    vec3 reflected = texture2D(mirrorColor, uv).rgb;
    // The modeled cave ends at z = -19. Fade out before distorted samples
    // can pick up the sky beyond the clipped back wall.
    float tunnel = smoothstep(-17.0, -11.0, worldPoint.z);
    #ifdef FOREST_POOL
      // Integrate the narrow reflection footprint before nonlinear highlights.
      if(broad>.01){
        vec2 stepUV=vec2(.0022+.0018*swell,.00046*(wavelet-.5));
        vec3 pair=texture2D(mirrorColor,uv+stepUV).rgb+texture2D(mirrorColor,uv-stepUV).rgb;
        reflected=mix(reflected,.5*pair,.67*broad);
      }
      // Artistic exposure compensation for the dark canopy. Protect foam
      // and the near shelf where the camera looks through the surface.
      // The exterior mirror sees sky beyond the banks from deep inside.
      // Let the shaded river bed dominate along that grazing sightline.
      tunnel*=1.-smoothstep(4.,11.,-cameraPosition.z)*(1.-smoothstep(2.,5.,cameraPosition.y))
        *(1.-smoothstep(-2.,0.,cameraPosition.x));
      float angleFade=1.0-smoothstep(0.22,0.83,facing);
      float farPool=smoothstep(1.9,6.1,worldPoint.z);
      float mirrorWeight=mix(0.084,0.39,angleFade)+farPool*(.59-.05*angleFade);
      fresnel=mix(mirrorWeight,1.,fresnel)*(1.-0.87*surfaceFoam)*(1.-0.52*shoreGlare);
      reflected*=vec3(1.16,1.22,1.23);
      // Preserve dark water under the vertical sky opening. Above the
      // shallows the near-normal view transmits more than it reflects.
      float overhead=smoothstep(.55,.93,facing)*smoothstep(.21,.69,reflected.b);
      fresnel*=1.-.86*overhead;
      // Preserve dark breaks between the reflected crowns and the
      // vertical highlights from open sky. Avoid lifting the shadow floor.
      // Resolve bright breaks between trunks without outlining the
      // rocks. Preserve the dark contact where a mirror ray grazes land.
      float windowLight=smoothstep(.12,.48,reflected.b)*farPool;
      reflected*=mix(vec3(1.),vec3(.44,.57,.56),farPool);
      // Near-vertical facets see small openings between crowns. Their
      // illumination follows the reflected sky and fades in the lee.
      float gap=smoothstep(.006,.078,reflected.b)*smoothstep(.021,.15,reflected.g);
      float facet=smoothstep(.015,.21,riverRipple.y+.36*riverRipple.x);
      facet=mix(facet,smoothstep(.02,.23,roll),broad);
      reflected+=vec3(.16,.21,.23)*windowLight;
      reflected+=vec3(.39,.55,.69)*gap*facet*farPool*(1.-rockShelter);
      reflected*=1.-.78*rockShelter;
      vec3 olive=mix(reflected,vec3(dot(reflected,vec3(.26,.58,.16))),.42)*vec3(.89,.73,.60);
      reflected=mix(reflected,olive,westShallows);
      float glimmer=smoothstep(.27,.69,mix(crest,2.1*roll,broad))*smoothstep(.38,.67,swell);
      reflected*=1.-fetch*(.15+.28*smoothstep(.05,.56,-crest));
      reflected+=fetch*sunVisibility*glimmer*vec3(.33,.32,.21)*(.22+.78*gap);
      fresnel*=1.-.21*westShallows;
      reflected*=mix(1.,.65+.71*smoothstep(.045,.31,reflected.g),farPool);
      // The inlet receives warm canopy light and short, cooler sky
      // reflections. Lift dark foliage without blowing out the sky flecks.
      float bendDaylight=openBend*sunVisibility;
      float skyBreak=smoothstep(.43,.69,.62*rippleBand+.31*crossWave+.07*wavelet);
      float green=dot(reflected,vec3(.24,.64,.12));
      vec3 canopy=reflected*vec3(1.48,1.14,.91)+vec3(.036,.038,.016)*(.54+1.36*skyBreak);
      canopy+=vec3(.145,.166,.18)*skyBreak*(.18+.82*gap);
      vec3 soft=canopy/(1.+1.16*max(green-.11,0.));
      reflected=mix(reflected,soft,bendDaylight);
    #endif
    outgoingLight = mix(outgoingLight, reflected, min(0.84, fresnel) * tunnel);
  }
`

// Only the projection of the flat XZ water footprint feeds mirror UVs.
// Test the top edge in homogeneous coordinates, including points behind
// the eye. A linear inequality over the rectangle attains its maximum at
// a corner. Beyond z=-17 the reflection weight is zero. Allow .12 UV for
// distortion and filtering (waterline.js bounds height by .15 m, hence
// |slope| <= .30/.052 and |riverRipple.y| < 2.4 in rebuild/pool.js).
export function mirrorRows(projection,size){
  const m=projection.elements
  for(let rows=size/4;rows<size;rows+=size/8){
    const limit=2*(rows/size-.12)-1
    const x=m[1]-limit*m[3],z=m[9]-limit*m[11]
    if(23*Math.abs(x)+Math.max(-17*z,22*z)+m[13]-limit*m[15]<0)return rows
  }
  return size
}

export function riverReflections(river, channel=false, waterJoin=-18) {
  // Use Reflector only for its mirror camera, oblique clip plane and target.
  // The actual river keeps its displaced mesh and procedural standard material.
  const mirror = new Reflector(new T.PlaneGeometry(1, 1), {
    textureWidth: 768, textureHeight: channel?768:432, multisample: 0,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.updateMatrixWorld()
  // Reflector reverses the camera right vector. Match the horizontal
  // principal point for off-axis crops without mutating the main camera.
  const frustum=new T.Frustum(),projection=new T.Matrix4()
  // The pool grid ends at ±22.5 m. The shader fades out the mirror at
  // z = -17. Leave headroom for waves and test the off-axis crop as well.
  // The river shader discards the west half behind the water seam.
  // Never update its mirror when only the chamber water is in the frustum.
  const west=new T.Box3(new T.Vector3(-23,-1,waterJoin),new T.Vector3(-1,1,22))
  // The six frustum planes alone cannot always separate a wide box
  // behind the eye. Also test the water seam against the four far rays.
  const corner=new T.Vector3()
  function seesMouth(camera){
    for(const x of [-1,1])for(const y of [-1,1]){
      if(corner.set(x,y,1).unproject(camera).z>=waterJoin)return true
    }
    return false
  }
  const east=new T.Box3(new T.Vector3(-1,-1,-18),new T.Vector3(23,1,22))
  const source = new T.PerspectiveCamera()
  // Reflector has already constructed its sampling matrix and oblique
  // near plane by the time Three invokes this hook. Crop only rasterization
  // and frustum selection, keeping the original texels and depth mapping.
  const target=mirror.getRenderTarget()
  function cropMirror(renderer,scene,camera,buffer){
    previous.call(this,renderer,scene,camera,buffer)
    if(camera!==mirror.camera)return
    const scale=target.height/target.viewport.w
    const m=camera.projectionMatrix.elements
    for(let i=0;i<16;i+=4)m[i+1]=scale*m[i+1]+(scale-1)*m[i+3]
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  let previous
  const enabled = { value: true }
  const material = river.material
  const compile = material.onBeforeCompile
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer)
    if(channel){
      shader.fragmentShader='#define FOREST_POOL\nfloat surfaceFoam=0.;\n'+shader.fragmentShader
    }
    shader.uniforms.reflectRiver = enabled
    shader.uniforms.mirrorMatrix = mirror.material.uniforms.textureMatrix
    shader.uniforms.mirrorColor = mirror.material.uniforms.tDiffuse
    shader.fragmentShader = `
      uniform bool reflectRiver;
      uniform mat4 mirrorMatrix;
      uniform sampler2D mirrorColor;
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', blend + '\n#include <opaque_fragment>')
  }

  return {
    enabled,
    update(renderer, scene, camera, economy=false) {
      camera.updateMatrixWorld()
      if(channel){
        projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
        frustum.setFromProjectionMatrix(projection)
        // Below the arch the eastern bank blocks the river beyond the
        // seam. Retain the mirror on the return as soon as the mouth is in view.
        const {x,y,z}=camera.position
        const inside=x< -3&&y<2&&z<waterJoin
        if(inside&&!seesMouth(camera))return
        if(!frustum.intersectsBox(west)&&!frustum.intersectsBox(east))return
        const size=economy?448:768
        target.setSize(size,size)
        target.viewport.w=mirrorRows(projection,size)
      }
      const crop=scene?.isScene && target.viewport.w<target.height
      if(crop){
        previous=scene.onBeforeRender
        scene.onBeforeRender=cropMirror
      }
      river.visible = false
      try {
        source.matrixWorld.copy(camera.matrixWorld)
        source.far=camera.far
        source.projectionMatrix.copy(camera.projectionMatrix)
        source.projectionMatrix.elements[8]*=-1
        mirror.onBeforeRender(renderer, scene, source)
      } finally {
        if(crop)scene.onBeforeRender=previous
        river.visible = true
      }
    },
  }
}
