import { shadeLight } from './bounceLight.js'
import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'

// Bake one 256 KiB noise volume for all materials in the scene.
function createNoiseVolume() {
  const size = 64
  const pixels = new Uint8Array(size ** 3)
  const noise = new ImprovedNoise()
  let index = 0
  for (let z = 0; z < size; z++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const sample = noise.noise(x / 5, y / 5, z / 5)
        pixels[index++] = T.MathUtils.clamp(128 + 155 * sample, 0, 255)
      }
    }
  }
  const volume = new T.Data3DTexture(pixels, size, size, size)
  volume.format = T.RedFormat
  volume.wrapS = volume.wrapT = volume.wrapR = T.MirroredRepeatWrapping
  volume.generateMipmaps = true
  volume.minFilter = T.LinearMipmapLinearFilter
  volume.magFilter = T.LinearFilter
  volume.needsUpdate = true
  return volume
}

export const noiseVolume = { value: createNoiseVolume() }
export const texturesEnabled = { value: true }

export function applyTexture(material, kind, surface, helpers = '', uniforms = {}) {
  material.customProgramCacheKey = () => kind
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.uniforms.noiseVolume = noiseVolume
    shader.uniforms.useTextures = texturesEnabled
    // Use the displaced position so the wet edge follows the water level.
    shader.vertexShader = 'varying vec3 worldPoint; varying vec3 localPoint; varying vec2 meshUV;\n' + shader.vertexShader.replace(
      '#include <displacementmap_vertex>',
      `#include <displacementmap_vertex>
       localPoint = transformed;
       meshUV = uv;
       vec4 point = vec4(transformed, 1.0);
       #ifdef USE_INSTANCING
         // Sample bark in its rest pose so colonies move with the wood.
         point = instanceMatrix * ${kind==='bark'?'vec4(position,1.)':'point'};
       #endif
       worldPoint = (modelMatrix * point).xyz;`
    )
    shader.fragmentShader = `
      varying vec3 worldPoint; varying vec3 localPoint; varying vec2 meshUV;
      uniform highp sampler3D noiseVolume;
      uniform bool useTextures;
      ${helpers}
    ` + shader.fragmentShader.replace('#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\n' + 'if (useTextures) {\n' + surface + '\n}')
    shadeLight(shader, ['leaf','canopy','bract','fern'].includes(kind))
  }
}

// A camera-centered sky keeps cloud directions fixed during orbit and zoom.
export function addSky(scene, horizon = null) {
  const sky = new T.Mesh(new T.SphereGeometry(85, 24, 12), new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { noiseVolume, horizon: {value:horizon} },
    defines: horizon ? { WEATHER_SKY: 1 } : {},
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
        #ifdef WEATHER_SKY
          gl_Position.z = gl_Position.w;
        #endif
      }
    `,
    fragmentShader: `
      varying vec3 direction;
      uniform highp sampler3D noiseVolume;
      uniform vec3 horizon;
      void main() {
        vec3 ray = normalize(direction);
        float altitude = smoothstep(0.08, 0.72, ray.y);
        vec3 sky = mix(vec3(0.74, 0.92, 1.0), vec3(0.06, 0.31, 0.75), altitude);
        vec3 p = ray * vec3(0.34, 0.78, 0.34);
        float clouds = texture(noiseVolume, p).r * 0.68
                     + texture(noiseVolume, p * 3.2).r * 0.22
                     + texture(noiseVolume, p * 9.0).r * 0.1;
        #ifdef WEATHER_SKY
          vec3 q = vec3(.38,.17,.81) + ray*.31/max(.32,ray.y+.17);
          clouds = .54*texture(noiseVolume,q).r + .26*texture(noiseVolume,2.4*q).r
                 + .14*texture(noiseVolume,5.7*q).r + .06*texture(noiseVolume,12.*q).r;
          vec3 zenith = horizon*vec3(.43,.64,.86);
          vec3 vapor = horizon*(.86+.26*clouds);
          sky = mix(horizon, mix(zenith,vapor,smoothstep(.39,.62,clouds)),altitude);
          gl_FragColor = vec4(sky,1.);
        #else
          gl_FragColor = vec4(mix(sky, vec3(1.0), smoothstep(0.47, 0.71, clouds)), 1.0);
        #endif
        #include <colorspace_fragment>
      }
    `,
  }))
  sky.renderOrder = 100
  sky.frustumCulled = false
  scene.add(sky)
  return sky
}
