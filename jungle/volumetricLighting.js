import {lighting} from './bounceLight.js'
import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { noiseVolume } from './procedural.js'

const vertexShader = /* glsl */ `
  varying vec2 screenUV;
  void main() {
    screenUV = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const scatterShader = /* glsl */ `
  #include <packing>
  varying vec2 screenUV;
  uniform sampler2D sceneDepth;
  uniform sampler2D sunDepth;
  uniform highp sampler3D humidity;
  uniform mat4 inverseProjection;
  uniform mat4 cameraWorld;
  uniform mat4 sunMatrix;
  uniform vec3 toSun;
  uniform vec2 impactXZ;
  uniform float airDensity;
  uniform float forestDensity;

  // Low-frequency pockets under the canopy. Keep the river corridor and
  // nearby surfaces clear, including the first few metres on the veranda.
  float forestDepth(vec3 direction, float distanceToSurface) {
    float run = max(0.0, distanceToSurface - 3.2);
    if (run <= 0.0 || forestDensity <= 0.0) return 0.0;
    float stride = run / 8.0;
    float depth = 0.0;
    for (int i = 0; i < 8; i++) {
      vec3 p = cameraWorld[3].xyz + direction * (3.2 + (float(i)+0.5)*stride);
      float edge = max(abs(p.x)-5.8, abs(p.z+1.0)-11.0);
      float woods = smoothstep(0.0, 5.5, edge);
      float floorY = 4.0 + 7.5*smoothstep(8.0, 30.0, p.x);
      float layer = smoothstep(-2.0, 1.0, p.y-floorY)
        * (1.0-smoothstep(3.0, 12.0, p.y-floorY));
      float vapor = textureLod(humidity, p*vec3(0.019,0.042,0.019), 0.0).r;
      depth += woods * layer * mix(0.48,1.42,smoothstep(0.2,0.8,vapor));
    }
    return depth * stride * forestDensity;
  }

  float sunlight(vec3 p) {
    vec3 uvz = (sunMatrix * vec4(p, 1.0)).xyz;
    if (any(lessThan(uvz, vec3(0.0))) || any(greaterThan(uvz, vec3(1.0)))) return 0.0;
    float blocker = unpackRGBAToDepth(texture2D(sunDepth, uvz.xy));
    if (uvz.z > blocker + 0.0004) return 0.0;

    // Project gaps in the distant canopy along the sun direction.
    vec2 canopy = p.xz + toSun.xz * (14.0 - p.y) / toSun.y;
    float gap = textureLod(humidity, vec3(canopy * 0.052, 0.37), 0.0).r;
    float leaves = textureLod(humidity, vec3(canopy * 0.19, 0.75), 0.0).r;
    // Elongated openings between crowns, anchored above the gorge in world space.
    float x = canopy.x + 0.48 * (leaves - 0.5);
    float slit = exp(-pow(abs(x + 8.6) / 0.74, 2.0))
               + 0.58 * exp(-pow(abs(x + 10.1) / 0.29, 2.0))
               + 0.72 * exp(-pow(abs(x + 6.85) / 0.34, 2.0));
    float pool = exp(-pow(abs(x - 0.30 * (canopy.y - 7.0) + 1.65) / 1.32, 2.0));
    float clearing = (slit + pool) * (1.0 - smoothstep(2.0, 7.0, abs(canopy.y - 7.0)));
    float filtered = smoothstep(0.49, 0.72, gap * 0.72 + leaves * 0.28);
    return min(1.0, 0.015 + 0.29 * filtered + clearing * (0.44 + leaves));
  }

  void main() {
    float depth = texture2D(sceneDepth, screenUV).r;
    vec4 farPoint = inverseProjection * vec4(screenUV*2.0-1.0, depth*2.0-1.0, 1.0);
    vec3 ray = mat3(cameraWorld) * (farPoint.xyz / farPoint.w);
    vec3 direction = normalize(ray);
    float distanceToSurface = min(45.0, length(ray));
    // The depth prepass omits transparent water. Stop the air column at
    // the flooded passage instead of tracing past the end of its bed.
    vec3 eye = cameraWorld[3].xyz;
    if (forestDensity > 0.0 && eye.y > 0.0 && direction.y < 0.0) {
      float reach = -eye.y / direction.y;
      vec3 hit = eye + reach * direction;
      float cave = smoothstep(1.0, 3.0, -hit.x) * smoothstep(2.0, 6.0, -hit.z);
      distanceToSurface = mix(distanceToSurface, min(distanceToSurface, reach), cave);
    }
    const int steps = 56;
    float stride = distanceToSurface / float(steps);
    float jitter = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
    float transmission = 1.0;
    float light = 0.0;
    for (int i = 0; i < steps; i++) {
      vec3 p = cameraWorld[3].xyz + direction * (float(i)+jitter) * stride;
      float gorge = (1.0 - smoothstep(7.0, 14.0, abs(p.x))) *
        (1.0 - smoothstep(7.0, 13.0, abs(p.z+2.0))) *
        (1.0 - smoothstep(9.0, 15.0, p.y));
      if (gorge < 0.001) continue;
      vec3 spray = (p - vec3(impactXZ.x, 1.1, impactXZ.y)) / vec3(3.2, 2.8, 2.8);
      float density = 0.031 * gorge + 0.058 * exp(-dot(spray, spray));
      float extinction = exp(-density * stride * airDensity);
      light += transmission * (1.0 - extinction) * sunlight(p);
      transmission *= extinction;
    }
    float phase = 0.92 + 1.4 * pow(max(dot(direction, toSun), 0.0), 4.0);
    gl_FragColor = vec4(light * phase, 1.0 - transmission, min(45.0, -farPoint.z / farPoint.w), forestDepth(direction, distanceToSurface));
  }
`

const compositeShader = /* glsl */ `
  #include <packing>
  varying vec2 screenUV;
  uniform sampler2D scattering;
  uniform sampler2D sceneDepth;
  uniform vec2 texel;
  uniform vec2 clipRange;
  uniform vec3 tint, skyTint;
  uniform float sunVisibility;
  void main() {
    float z = texture2D(sceneDepth, screenUV).r;
    float d = min(45.0, -perspectiveDepthToViewZ(z, clipRange.x, clipRange.y));
    vec3 sum = vec3(0.0);
    float total = 0.0;
    // Reject samples across foreground silhouettes while smoothing the ray steps.
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 delta = vec2(float(x), float(y));
        vec4 tap = texture2D(scattering, screenUV + delta * texel);
        float w = exp(-0.65 * dot(delta, delta) - 1.8 * abs(tap.b - d));
        total += w;
        sum += w * tap.rga;
      }
    }
    vec3 air = sum / max(total, 0.00001);
    float warm = air.x * 1.6 * sunVisibility;
    float cool = air.y * 0.028;
    float depth = warm + cool + air.z;
    vec3 color = (tint*warm + skyTint*(vec3(0.31,0.56,0.75)*cool + vec3(0.44,0.55,0.51)*air.z))
      / max(depth, 0.0001);
    gl_FragColor = vec4(color, 1.0-exp(-depth));
    #include <colorspace_fragment>
  }
`

export function volumetricLighting(camera, sun, depth, impact = new T.Vector2(6.1,-3.6), density = 1, forestDensity = 0) {
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType, depthBuffer: false,
    minFilter: T.NearestFilter, magFilter: T.NearestFilter,
  })
  const uniforms = {
    sceneDepth: { value: depth },
    sunDepth: { value: null },
    humidity: noiseVolume,
    impactXZ: { value: impact },
    airDensity: { value: density },
    forestDensity: { value: forestDensity },
    inverseProjection: { value: camera.projectionMatrixInverse },
    cameraWorld: { value: camera.matrixWorld },
    sunMatrix: { value: sun.shadow.matrix },
    toSun: { value: new T.Vector3() },
  }
  const scatter = new FullScreenQuad(new T.ShaderMaterial({
    vertexShader, fragmentShader: scatterShader, uniforms, depthTest: false, depthWrite: false,
  }))
  const texel = new T.Vector2()
  const composite = new FullScreenQuad(new T.ShaderMaterial({
    vertexShader, fragmentShader: compositeShader, transparent: true,
    depthTest: false, depthWrite: false,
    uniforms: {
      scattering: { value: target.texture }, sceneDepth: uniforms.sceneDepth,
      skyTint: lighting.skyTint, sunVisibility: lighting.sunVisibility,
      tint: { value: sun.color }, texel: { value: texel },
      clipRange: { value: new T.Vector2(camera.near, camera.far) },
    },
  }))
  return {
    enabled: true,
    dirty: true,
    prepare(renderer) {
      const w = Math.max(1, Math.round(depth.image.width * 2/3))
      const h = Math.max(1, Math.round(depth.image.height * 2/3))
      if (this.dirty || w !== target.width || h !== target.height) {
        target.setSize(w, h)
        texel.set(1/w, 1/h)
        uniforms.sunDepth.value = sun.shadow.map.texture
        uniforms.toSun.value.subVectors(sun.position, sun.target.position).normalize()
        renderer.setRenderTarget(target)
        scatter.render(renderer)
        renderer.setRenderTarget(null)
        this.dirty = false
      }
    },
    render(renderer) {
      this.prepare(renderer)
      const clear = renderer.autoClear
      renderer.autoClear = false
      try {
        composite.render(renderer)
      } finally {
        renderer.autoClear = clear
      }
    },
  }
}
