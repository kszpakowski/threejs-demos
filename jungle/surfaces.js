import { mineralMap } from './mineralMap.js'
import { optics, riverSurface } from './riverOptics.js'
import { waterfall, fallUniforms, fallShader, fallSurface, rings, animateMesh } from './waterfall.js'
import { flow, flowShader } from './flowMap.js'
import { applyTexture } from './procedural.js'

// Orient the grain along the longest axis of each piece of timber.
const timber = /* glsl */ `
  float warp = texture(noiseVolume, wood * vec3(0.52, 0.6, 0.12)).r;
  float fibers = texture(noiseVolume, wood * vec3(4.0, 4.0, 0.16)).r;
  float rings = length(wood.xy + vec2(0.12, 0.25)) * 112.0 + warp * 7.0;
  float grain = sin(rings) / (1.0 + fwidth(rings));
  diffuseColor.rgb *= (0.32 + fibers * 0.72 + warp * 0.38 + grain * 0.19);
  float scuff = texture(noiseVolume,worldPoint*1.63).r;
  float wear = smoothstep(0.38,0.84,exposed*(0.15+scuff)+fibers*0.22);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.55,0.38,0.225)*(0.7+fibers),wear*0.45);
  roughnessFactor = 0.66 + fibers * 0.25 - 0.22*wear;
`

const rope = /* glsl */ `
  float phase = 6.283185 * (3.0 * cord.x + cord.y);
  float strand = cos(phase) / (1.0 + fwidth(phase));
  float abrasion = texture(noiseVolume,worldPoint*2.35).r;
  float outer = smoothstep(-0.2,0.41,strand+0.44*(abrasion-0.5));
  float nap = smoothstep(0.52,0.76,abrasion+0.18*outer);
  diffuseColor.rgb *= (0.46 + strand*0.49 + abrasion*0.41);
  diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.91,0.78,0.54),nap*0.47);
  roughnessFactor = 0.63+0.31*nap;
`

const surfaces = {
  leaf: /* glsl */ `
    float u = abs(meshUV.x-0.5)*2.0;
    float t = meshUV.y;
    // Pair secondary veins along the midrib. Filter narrow ribs at a distance.
    float veinCoord = (t-0.085*u-0.035*u*u)*11.0;
    float width = fwidth(veinCoord);
    float rib = 1.0-smoothstep(0.01,0.055+width,abs(fract(veinCoord)-0.5));
    rib *= 1.0-smoothstep(0.12,0.48,width);
    float stem = 1.0-smoothstep(0.009,0.046+fwidth(u),u);
    float fleck = texture(noiseVolume,worldPoint*1.7).r;
    float fine = sin(veinCoord*31.416)/(1.0+width*32.0);
    float speckle=texture(noiseVolume,worldPoint*5.7).r;
    float margin=smoothstep(0.82,1.0,u)*smoothstep(0.39,0.78,fleck);
    float cells=sin(veinCoord*15.7+u*29.0+fleck*2.0)/(1.0+width*19.0);
    float veins=rib*(1.0-0.8*u)+stem*(1.0-0.6*t);
    float bruises=smoothstep(0.58,0.79,0.46*fleck+0.54*speckle+0.1*margin);
    float wax=texture(noiseVolume,worldPoint*0.58).r;
    diffuseColor.rgb*=mix(vec3(0.52,0.79,0.93),vec3(1.22,1.13,0.73),wax);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.11,0.058,0.013),bruises*0.72);
    diffuseColor.rgb *= (0.32+0.49*t+0.52*fleck+0.12*fine+0.09*cells+0.17*speckle);
    diffuseColor.rgb += vec3(0.037,0.035,0.007)*veins+vec3(0.013,0.006,0.001)*margin;
    // Perturb in the local tangent plane so highlights follow the folds.
    float h = (0.0015*rib+0.003*stem+0.00043*fine+0.0021*speckle+0.00071*cells)*smoothstep(0.04,0.32,t);
    vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition);
    vec3 s = cross(b,normal), r = cross(normal,a);
    float det = dot(a,s);
    normal = normalize(normal-sign(det)*(s*dFdx(h)+r*dFdy(h))/max(0.00001,abs(det)));
    float rim = pow(max(0.0,1.0-abs(dot(normal,normalize(vViewPosition)))),3.0);
    totalEmissiveRadiance = diffuseColor.rgb*(0.009+0.032*t+0.082*rim);
    roughnessFactor = 0.30+0.24*fleck+0.14*margin+0.18*bruises;
  `,
  bract: /* glsl */ `
    float t = meshUV.y;
    float fibre = sin(meshUV.x*100.53 + 1.7*sin(t*5.0));
    float speck = texture(noiseVolume, worldPoint*4.3).r;
    diffuseColor.rgb *= (0.32 + t*0.74 + speck*0.36 + fibre*0.065);
    diffuseColor.rgb += vec3(0.24,0.13,0.002)*smoothstep(0.53,1.0,t);
    roughnessFactor = 0.29 + speck*0.17;
    totalEmissiveRadiance = diffuseColor.rgb*0.075;
  `,
  stalk: /* glsl */ `
    float ribs = cos(62.83*meshUV.x);
    float grain = texture(noiseVolume, worldPoint*vec3(3.0,0.4,3.0)).r;
    diffuseColor.rgb *= 0.52 + grain*0.65 + ribs*0.12 + meshUV.y*0.28;
    roughnessFactor = 0.48;
  `,
  bark: /* glsl */ `
    vec3 p = worldPoint * vec3(0.68, 0.13, 0.68);
    float grain = texture(noiseVolume, p).r;
    float ridges = texture(noiseVolume, p * 3.8).r;
    float moss=texture(noiseVolume,worldPoint*0.36).r;
    float pores=texture(noiseVolume,worldPoint*2.15).r;
    float furrow=smoothstep(0.24,0.47,ridges*0.61+grain*0.39);
    float lichen=smoothstep(0.57,0.73,moss+0.34*(pores-0.5));
    diffuseColor.rgb *= (0.23+grain*0.83+ridges*0.68)*(0.4+0.72*furrow);
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.091,0.108,0.043)*(pores+0.24),lichen*0.82);
    diffuseColor.rgb += vec3(0.105,0.106,0.084)*smoothstep(0.67,0.79,pores*0.64+moss*0.36);
    float flakes=texture(noiseVolume,p*vec3(6.6,4.2,6.6),-0.5).r;
    float height=0.014*furrow+0.008*flakes+0.005*pores;
    vec3 dp=dFdx(-vViewPosition),dq=dFdy(-vViewPosition);
    vec3 tangentU=cross(dq,normal),tangentV=cross(normal,dp);
    float area=dot(dp,tangentU);
    normal=normalize(normal-sign(area)*(tangentU*dFdx(height)+tangentV*dFdy(height))/max(0.00001,abs(area)));
    diffuseColor.rgb*=vec3(1.08,0.92,0.76)*(0.43+0.97*flakes);
    #ifdef USE_ROUGHNESSMAP
      roughnessFactor = clamp(roughnessFactor + 0.13*pores - 0.16*lichen,0.36,0.98);
    #else
      roughnessFactor = 0.65+0.28*pores;
    #endif
  `,
  trail: /* glsl */ `
    float verge = smoothstep(0.095,0.23,abs(meshUV.x-0.5));
    float mud = texture(noiseVolume,worldPoint*0.49).r;
    float grit = texture(noiseVolume,worldPoint*3.7).r;
    diffuseColor.rgb *= 0.28+0.85*mud+0.62*grit;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.05,0.066,0.016)*(0.34+mud),verge);
    roughnessFactor = 0.56+0.37*grit;
  `,
  plank: /* glsl */ `
    vec3 dist = vec3(0.1545,0.0725,0.63)-abs(localPoint);
    float edgeDist = max(min(dist.x,dist.y),min(max(dist.x,dist.y),dist.z));
    float exposed = 1.0-smoothstep(0.007,0.045,edgeDist);
    vec3 wood = localPoint + vec3(floor(worldPoint.x * 3.0 + 0.5), 0., 0.);` + timber,
  post: 'float exposed = smoothstep(0.97,1.08,abs(localPoint.y)); vec3 wood = localPoint.xzy;' + timber,
  cable: 'vec2 cord = meshUV.yx;' + rope,
  rail: 'vec2 cord = vec2(meshUV.y, meshUV.x * 140.0);' + rope,
  trailRiser: `float exposed=0.;
    float angle=6.283185*meshUV.y;
    vec3 wood=vec3(cos(angle),sin(angle),meshUV.x*4.+worldPoint.x);` + timber,
  trailCord: 'vec2 cord = vec2(meshUV.y, meshUV.x * 36.0);' + rope,
  tie: 'vec2 cord = vec2(meshUV.x, meshUV.y * 16.0);' + rope,

  canopy: /* glsl */ `
    vec3 p = worldPoint * vec3(1.0, 1.6, 1.0);
    float clumps = texture(noiseVolume, p * 0.094).r;
    float leaves = texture(noiseVolume, p * 0.52).r;
    float flecks = texture(noiseVolume, p * 1.32).r;
    float lightness = clumps * 0.5 + leaves * 0.32 + flecks * 0.18;
    float edge = smoothstep(0.48, 0.54, lightness);
    diffuseColor.rgb *= mix(vec3(0.22, 0.33, 0.34), vec3(1.36, 1.23, 0.81),
                            edge * 0.32 + smoothstep(0.30, 0.72, lightness) * 0.68);
    #ifdef USE_ALPHAMAP
      vec3 sprig = texture2D(alphaMap,vAlphaMapUv).rgb;
      float shade = sprig.r / max(0.35,sprig.g);
      float fold = sprig.b / max(0.35,sprig.g) - 0.5;
      normal = normalize(normal + vec3(fold,0.46*shade,0.0));
      diffuseColor.rgb *= (0.32+1.25*shade)*(0.60+meshUV.y*0.62);
    #endif
    roughnessFactor = 0.65;
  `,

  river: /* glsl */ `
    vec3 sampleValue = flowingWater(worldPoint);
    riverRipple = sampleValue.yz;
    float wave = sampleValue.x;
    ${riverSurface}
    ${rings}
  `,

  cascade: /* glsl */ `
    ${fallSurface} else {
      vec3 p = localPoint;
      float sheet = texture(noiseVolume, p * vec3(0.37, 0.024, 0.18)).r;
      p.x += 0.12 * sheet;
      float streak = texture(noiseVolume, p * vec3(1.74, 0.09, 0.42)).r;
      float spray = texture(noiseVolume, worldPoint * 0.64).r;
      float white = smoothstep(0.32, 0.74, sheet * 0.53 + streak * 0.47);
      white += 0.28 * (1.0 - smoothstep(0.3, 2.4, worldPoint.y - spray));
      diffuseColor.rgb = mix(vec3(0.015, 0.24, 0.30), vec3(0.69, 0.88, 0.95), min(white, 1.0));
      totalEmissiveRadiance = diffuseColor.rgb * 0.28;
      roughnessFactor = 0.38;
    }
  `,


}

export function textureSurface(material, kind) {
  if (kind === 'river') {
    applyTexture(material, kind, surfaces[kind], flowShader + fallUniforms + optics, { mineralMap, ...flow, ...waterfall })
  } else if (kind === 'cascade') {
    applyTexture(material, kind, surfaces[kind], fallShader, waterfall)
    animateMesh(material)
  } else {
    applyTexture(material, kind, surfaces[kind])
  }
}
