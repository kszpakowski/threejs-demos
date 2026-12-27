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
      reflected+=vec3(.16,.21,.23)*windowLight;
      reflected+=vec3(.39,.55,.69)*gap*facet*farPool*(1.-rockShelter);
      reflected*=1.-.78*rockShelter;
      reflected*=mix(1.,.65+.71*smoothstep(.045,.31,reflected.g),farPool);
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
