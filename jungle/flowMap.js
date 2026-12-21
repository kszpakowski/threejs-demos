import * as T from 'three'

// Velocity in meters per second, in the river's world XZ plane.
export function velocityAt(x, z, impactX = 6.1, impactZ = -3.6) {
  const bend = T.MathUtils.smoothstep(-z, -5, 12)
  const center = -7 * bend
  const speed = 0.32 + 0.51 * Math.exp(-(((x - center) / 5) ** 2))
  const cross = -0.55 * Math.sin(Math.PI * bend) - 0.17 * Math.tanh((x - center) / 3)

  // Water spreads from the impact zone and curls into the main current.
  const dx = x - impactX
  const dz = z - impactZ
  const eddy = Math.exp(-(dx*dx + dz*dz) / 7)
  return [speed * cross + eddy * (0.65*dx - 0.42*dz - 0.48),
          -speed + eddy * (0.65*dz + 0.42*dx)]
}

const size = 128
const range = 2
const period = 2.8
const bounds = new T.Vector4(-23, -35, 46, 54)
export function currentMap(impact) {
  const pixels = new Uint8Array(size * size * 2)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = bounds.x + (i + 0.5) * bounds.z / size
      const z = bounds.y + (j + 0.5) * bounds.w / size
      const velocity = velocityAt(x, z, impact?.x, impact?.y)
      for (let c = 0; c < 2; c++) {
        pixels[2*(j*size+i)+c] = Math.round(127 * T.MathUtils.clamp(velocity[c]/range, -1, 1)) + 128
      }
    }
  }
  
  const map = new T.DataTexture(pixels, size, size, T.RGFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  
  return map
}

export const flow = {
  flowEnabled: { value: true },
  flowPhase: { value: 0 },
  flowMap: { value: currentMap() },
  flowBounds: { value: bounds },
  flowDistance: { value: range * period },
}

export function updateFlow(time) {
  flow.flowPhase.value = (time / (1000 * period)) % 1
}

export const flowShader = /* glsl */ `
  uniform bool flowEnabled;
  uniform float flowPhase;
  uniform sampler2D flowMap;
  uniform vec4 flowBounds;
  uniform float flowDistance;
  vec2 riverRipple = vec2(0.0);

  // The same moving features drive wave highlights and mirror distortion.
  vec3 waterSample(vec3 point) {
    vec3 p = point + vec3(0.0, 0.37, 0.0);
    p.z += texture(noiseVolume, p * 0.042).r * 1.4;
    p.y += texture(noiseVolume, p * 0.17).r * 0.22;
    float ripple = texture(noiseVolume, p * vec3(0.24, 0.34, 0.69), -1.15).r;
    float detail = texture(noiseVolume, p * vec3(0.73, 0.44, 1.92), -1.15).r;
    float dx = texture(noiseVolume, point * vec3(0.32, 0.0, 0.86) + 0.3).r - 0.5;
    float dz = texture(noiseVolume, point * vec3(0.36, 0.0, 1.29) + 0.7).r - 0.5;
    return vec3(ripple * 0.62 + detail * 0.38, dx, dz);
  }

  vec3 flowingWater(vec3 point) {
    if (!flowEnabled) return waterSample(point);
    vec2 uv = (point.xz - flowBounds.xy) / flowBounds.zw;
    vec2 velocity = (texture2D(flowMap, uv).rg * 255.0 - 128.0) / 127.0;
    vec3 travel = vec3(velocity.x, 0.0, velocity.y) * flowDistance;
    // Stagger the resets across the river. Each layer wraps at zero weight.
    float phase = flowPhase + 0.12 * sin(point.x * 0.83 + point.z * 0.35);
    vec2 age = fract(phase + vec2(0.0, 0.5)) - 0.5;
    float weight = smoothstep(0.0, 0.5, abs(age.x));
    vec3 a = waterSample(point - travel * age.x);
    vec3 b = waterSample(point - travel * age.y);
    return mix(a, b, weight);
  }
`
