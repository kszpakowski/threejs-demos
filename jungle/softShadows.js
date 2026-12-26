import { ShaderChunk } from 'three'

// The sun uses an orthographic shadow camera, so depth differences are linear.
// Use a fixed disk in shadow space to keep the pattern stable during camera motion.
const filter = /* glsl */ `
  if (shadowRadius > 0.0) {
    vec2 texel = 1.0 / shadowMapSize;
    vec2 center = shadowCoord.xy;
    float receiver = shadowCoord.z;
    float gap = 0.0;
    float blockers = 0.0;
    // Rotate successive taps by the golden angle.
    mat2 turn = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
    vec2 dir = vec2(1.0, 0.0);
    for (int i = 0; i < 10; ++i) {
      vec2 offset = dir * sqrt(float(i)) * 2.5 * texel;
      float depth = unpackRGBAToDepth(texture2D(shadowMap, center + offset));
      float separation = receiver - depth;
      if (separation > 0.0) {
        gap += separation;
        blockers += 1.0;
      }
      dir = turn * dir;
    }

    // Retain Three.js filtering for contact shadows and fully lit surfaces.
    float radius = min(9.0, gap / max(blockers, 1.0) * shadowRadius * shadowMapSize.x);
    if (radius > 1.0) {
      float light = 0.0;
      for (int i = 0; i < 24; ++i) {
        vec2 tap = dir * sqrt((float(i) + 0.5) / 24.0);
        light += texture2DCompare(shadowMap, center + tap * radius * texel, receiver);
        dir = turn * dir;
      }
      return mix(1.0, light / 24.0, shadowIntensity);
    }
  }
`

export function setupSoftShadows(scene, sun, shaderFilter = filter) {
  // Extend the local material shaders without changing global Three.js chunks.
  const marker = 'if ( frustumTest ) {'
  const chunk = ShaderChunk.shadowmap_pars_fragment
  if (!chunk.includes(marker)) throw new Error('Unsupported Three.js shadow shader')
  const patched = chunk.replace(marker, marker + shaderFilter)
  const materials = new Set()
  scene.traverse(object => {
    if (object.receiveShadow && object.material?.isMeshStandardMaterial) {
      materials.add(object.material)
    }
  })
  for (const material of materials) {
    const compile = material.onBeforeCompile
    const key = material.customProgramCacheKey()
    material.customProgramCacheKey = () => key + ':sun-pcss'
    material.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer)
      shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', patched)
    }
  }

  return angle => {
    const { near, far, left, right } = sun.shadow.camera
    sun.shadow.radius = Math.tan(angle) * (far - near) / (right - left)
  }
}
