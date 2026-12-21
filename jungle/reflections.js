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
      offset*=vec2(0.50,0.42)*(1.-0.64*shoreGlare);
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
      float angleFade=1.0-smoothstep(0.22,0.83,facing);
      float mirrorWeight=mix(0.084,0.39,angleFade);
      fresnel=mix(mirrorWeight,1.,fresnel)*(1.-0.87*surfaceFoam)*(1.-0.52*shoreGlare);
      reflected*=vec3(1.16,1.22,1.23);
    #endif
    outgoingLight = mix(outgoingLight, reflected, min(0.84, fresnel) * tunnel);
  }
`

export function riverReflections(river, channel=false) {
  // Use Reflector only for its mirror camera, oblique clip plane and target.
  // The actual river keeps its displaced mesh and procedural standard material.
  const mirror = new Reflector(new T.PlaneGeometry(1, 1), {
    textureWidth: 768, textureHeight: channel?768:432, multisample: 0,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.updateMatrixWorld()
  // Reflector reverses the camera right vector. Match the horizontal
  // principal point for off-axis crops without mutating the main camera.
  const source = new T.PerspectiveCamera()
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
    update(renderer, scene, camera) {
      camera.updateMatrixWorld()
      river.visible = false
      try {
        source.matrixWorld.copy(camera.matrixWorld)
        source.far=camera.far
        source.projectionMatrix.copy(camera.projectionMatrix)
        source.projectionMatrix.elements[8]*=-1
        mirror.onBeforeRender(renderer, scene, source)
      } finally {
        river.visible = true
      }
    },
  }
}
