import * as T from 'three'

// UV.y decreases down the sheet. Encode lateral drift and vertical speed.
function makeFallMap() {
  const size = 128
  const pixels = new Uint8Array(size*size*2)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5)/size
      const drop = 1 - (j + 0.5)/size
      const curl = Math.sin(24*x + 5*drop) + 0.5*Math.sin(53*x - 7*drop)
      const k = 2*(j*size+i)
      pixels[k] = 128 + 65*(curl*0.65 + (x-0.5)*drop)
      pixels[k+1] = 155 + 65*drop + 25*Math.sin(29*x)
    }
  }
  const map = new T.DataTexture(pixels, size, size, T.RGFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export const waterfall = {
  fallsOn: { value: true },
  fallsTime: { value: 0 },
  fallsMap: { value: makeFallMap() },
  impact: { value: new T.Vector2(6.1, -3.6) },
}

export const fallUniforms = /* glsl */ `
  uniform bool fallsOn;
  uniform float fallsTime;
  uniform sampler2D fallsMap;
  uniform vec2 impact;
`

// Two scrolling layers reset at zero weight to avoid stretching the flow field.
export const fallShader = fallUniforms + /* glsl */ `
  vec3 streams(vec2 coord) {
    vec3 p = vec3(coord.x, coord.y, 0.13);
    float broad = texture(noiseVolume, p * vec3(1.3, 0.64, 1.0)).r;
    p.x += 0.036 * (broad - 0.5);
    float streak = texture(noiseVolume, p * vec3(5.4, 1.2, 1.0)).r;
    float fine = texture(noiseVolume, p * vec3(12.0, 3.2, 1.0)).r;
    return vec3(broad, streak, fine);
  }

  vec3 fallingWater(vec2 coord) {
    vec2 flow = texture2D(fallsMap, coord).rg;
    vec2 velocity = vec2((flow.x - 0.5) * 0.115, -flow.y * 0.83);
    float phase = fallsTime * 0.93 + 0.09 * sin(13.0*coord.x);
    vec2 age = fract(phase + vec2(0.0, 0.5)) - 0.5;
    return mix(streams(coord - velocity*age.x), streams(coord - velocity*age.y),
               smoothstep(0.0, 0.5, abs(age.x)));
  }
`

export const fallSurface = /* glsl */ `
  if (fallsOn) {
    bool jet = meshUV.x > 1.5;
    float u = jet ? meshUV.x-2.0 : meshUV.x;
    vec2 coord = vec2(jet ? 0.4+0.14*u : u,meshUV.y);
    // Fold three octaves of advected noise into a turbulent flow field.
    vec3 q = vec3(worldPoint.x*0.32,coord.y*0.93+fallsTime*0.64,worldPoint.z*0.22);
    float eddies = abs(texture(noiseVolume,q).r-0.5)
      + 0.51*abs(texture(noiseVolume,q*2.17).r-0.5)
      + 0.24*abs(texture(noiseVolume,q*4.43).r-0.5);
    coord.x += (eddies-0.21)*(0.034+0.086*(1.0-coord.y));
    vec3 bands = fallingWater(coord);
    float density = dot(bands, vec3(0.38, 0.44, 0.18));
    float droplets = texture(noiseVolume, vec3(meshUV.x*4.8, meshUV.y*5.3, fallsTime*0.46)).r;
    density += 0.43 * (droplets - 0.5) + 0.005 - abs(u-0.42)*0.17 + 0.53*(eddies-0.18);
    float spray = smoothstep(0.58, 1.0, 1.0 - meshUV.y);
    float white = smoothstep(0.40, 0.72, density + spray * 0.049);
    // Keep a dense white core separated by darker translucent channels.
    float ribbon = sin(17.0*coord.x+0.96*bands.x+2.2*eddies);
    white = clamp(white+0.21*ribbon+0.08,0.0,1.0);
    float edge = min(u,1.0-u);
    float mask = smoothstep(0.0, 0.104, edge + (density-0.57)*0.27);
    float breakup = smoothstep(0.48,1.0,spray)*smoothstep(0.15,0.51,abs(u-0.5));
    mask *= 1.0-breakup*(1.0-smoothstep(0.4,0.72,density));
    diffuseColor.a = mask * (jet ? smoothstep(0.41,0.74,density)*0.89 : 0.48+0.49*white);
    normal = normalize(normal+vec3((bands.y-0.5)*0.64,(eddies-0.24)*0.93,0.0));
    if (diffuseColor.a < 0.015) discard;
    diffuseColor.rgb = mix(vec3(0.023, 0.107, 0.155), vec3(0.64, 0.81, 0.88), white);
    diffuseColor.rgb *= jet ? 1.44 : 0.58+0.27*white;
    totalEmissiveRadiance = diffuseColor.rgb * (0.22 + 0.18*spray);
    roughnessFactor = 0.32;
  }
`

export const rings = /* glsl */ `
  if (fallsOn) {
    vec2 delta = worldPoint.xz - impact;
    float r = length(delta);
    float fade = smoothstep(0.25, 0.9, r) * (1.0 - smoothstep(2.1, 5.6, r));
    float phase = 6.5*r - 8.6*fallsTime + 1.5*wave;
    float ring = sin(phase) * fade;
    riverRipple += delta / max(0.01, r) * ring * 0.43;
    float crestLight = pow(max(ring, 0.0), 4.0);
    diffuseColor.rgb += vec3(0.072, 0.11, 0.13) * crestLight;
    totalEmissiveRadiance += vec3(0.065, 0.095, 0.11) * crestLight;
    roughnessFactor -= 0.08*ring;
    // Stretch the impact along the waterfall lip and advect lace outwards.
    vec2 pool = vec2(delta.x, delta.y - 0.3*delta.x);
    float radius = length(pool * vec2(0.318, 0.66));
    if (radius < 2.2) {
      vec2 drift = pool / max(length(pool), 0.2);
      vec3 foamCoord = vec3(pool - drift*0.19*sin(phase) + riverRipple*0.13, fallsTime*0.34);
      float churn = texture(noiseVolume, foamCoord*0.38).r;
      float bubbles = texture(noiseVolume, foamCoord*1.35).r;
      float rim = abs(churn + 0.22*bubbles - 0.63);
      float lace = 1.0 - smoothstep(0.015, 0.085, rim);
      float spread = radius + 0.66*(churn-0.5) + 0.37*(bubbles-0.5);
      float froth = max(1.0-smoothstep(0.48,1.13,spread),
                        lace*(1.0-smoothstep(0.7,1.96,spread)));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.49,0.68,0.77), froth);
      totalEmissiveRadiance += vec3(0.21,0.26,0.3)*froth;
      roughnessFactor += 0.42*froth;
    }
  }
`

// The parabolic sheet is parameterized by travel time, so equal UV steps
// cover more vertical distance near the bottom. Keep the upstream lip pinned.
export function animateMesh(material) {
  const compile = material.onBeforeCompile
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer)
    Object.assign(shader.uniforms, waterfall)
    const motion = /* glsl */ `
      float drop = 1.0 - uv.y;
      float wave = sin(34.0*uv.x + 14.0*drop - 9.0*fallsTime);
      float chop = sin(61.0*uv.x - 25.0*drop + 17.0*fallsTime);
      float amount = smoothstep(0.04, 0.35, drop) * (0.055 + 0.095*drop);
      transformed.z += amount*(wave + 0.54*chop);
      transformed.x += amount*(0.39*wave - 0.25*chop);
    `
    shader.vertexShader = fallUniforms + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nif (fallsOn) {\n' + motion + '\n}')
  }
}
