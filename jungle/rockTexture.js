import { mineralMap } from './mineralMap.js'
import { applyTexture } from './procedural.js'

const surface = /* glsl */ `

    vec3 p = worldPoint;
    vec3 face = normalize(projectionNormal);
    vec3 axis = pow(abs(face),vec3(5.0));
    axis /= max(dot(axis,vec3(1.0)),0.0001);
    float broad = texture(noiseVolume, p * 0.035 + 0.2).r;
    float chips = texture(noiseVolume, p * 0.16).r;
    float grain = texture(noiseVolume, p * 0.65).r;
    // Bend the strata with the large features of the rock.
    vec3 layers = vec3(p.x, p.y + broad * 1.65 + p.x * 0.13, p.z);
    float strata = texture(noiseVolume, layers * vec3(0.026, 0.19, 0.035)).r;
    float tone = strata * 0.48 + broad * 0.28 + chips * 0.18 + grain * 0.06;
    // Warp three projections to avoid stretched joints on near-vertical walls.
    vec3 q = p*vec3(0.043,0.071,0.047)+vec3(0.061*broad,0.047*chips,0.031*grain);
    vec2 slab = texture2D(mineralMap,q.zy).rg*axis.x
              + texture2D(mineralMap,q.xz).rg*axis.y
              + texture2D(mineralMap,q.xy).rg*axis.z;
    float joint = (1.0-smoothstep(0.009,0.084+fwidth(slab.x),slab.x))*smoothstep(0.31,0.62,chips);
    float calcite = smoothstep(0.55,0.77,grain*0.52+chips*0.48);
    float vein = 1.0-smoothstep(0.005,0.048+fwidth(strata),abs(strata+grain*0.11-0.65));
    diffuseColor.rgb *= mix(vec3(0.26,0.32,0.42),vec3(1.53,1.58,1.66),
                            smoothstep(0.32, 0.68, tone));

    diffuseColor.rgb *= (0.68+0.57*slab.y)*(1.0-0.63*joint);
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.54,0.55,0.53),
      (0.62*calcite+0.34*vein*chips)*smoothstep(-16.0,-11.0,p.z));

    // Fine mineral flecks break up the stone at close range.
    float grit = texture(noiseVolume, p * 3.4,-0.72).r;
    float pores = texture(noiseVolume, p * 7.3,-0.65).r;
    float inclusions = texture(noiseVolume,p*1.35+0.36,-0.65).r;
    float relief = (grit-0.5)*0.82+(pores-0.5)*0.49+(inclusions-0.5)*0.53;
    float fossils = smoothstep(0.61,0.82,inclusions*0.68+grit*0.32);
    diffuseColor.rgb *= 0.89+0.84*fossils;
    diffuseColor.rgb += vec3(0.113,0.118,0.11)*fossils*smoothstep(-14.0,-10.0,p.z);
    // Recover fine slopes in view space without subdividing the gorge.
    float fissure = min(grain,slab.x*1.35+0.09);
    float ridge = smoothstep(0.05, 0.33, fissure);
    float height = chips*0.22+grain*0.072+relief*0.012+ridge*0.026-joint*0.041+strata*0.064;
    #ifdef CHANNEL_PROFILE
      // Let the filtered normal map carry small pits. Differentiating all
      // mineral flecks amplifies 2-by-2 pixel derivatives on polished stone.
      height=0.11*chips+0.026*grain+0.006*ridge-0.013*joint+0.036*strata;
    #endif
    vec3 dx = dFdx(-vViewPosition);
    vec3 dy = dFdy(-vViewPosition);
    vec3 tx = cross(dy, normal);
    vec3 ty = cross(normal, dx);
    float det = dot(dx, tx);
    vec3 gradient = sign(det) * (dFdx(height)*tx + dFdy(height)*ty);
    normal = normalize(max(abs(det), 0.000001)*normal - gradient);
    diffuseColor.rgb *= 0.58 + 0.50*ridge;
    diffuseColor.rgb *= 1.0 + relief;
    roughnessFactor = clamp(0.82 + relief, 0.55, 1.0);

    #ifdef CHANNEL_PROFILE
      // Decode XY slopes in each projected plane. Mirroring changes the
      // tangent signs at every tile boundary, including under overhangs.
      vec3 st=vec3(p.x+0.12*p.y,p.y-0.09*p.x,p.z)/2.35;
      vec3 flip=1.-2.*mod(floor(st),2.);
      vec4 mx=texture2D(karstDetail,st.zy);
      vec4 my=texture2D(karstDetail,st.xz);
      vec4 mz=texture2D(karstDetail,st.xy);
      vec4 rockData=mx*axis.x+my*axis.y+mz*axis.z;
      vec3 tint=texture2D(karstColor,st.zy).rgb*axis.x
               +texture2D(karstColor,st.xz).rgb*axis.y
               +texture2D(karstColor,st.xy).rgb*axis.z;
      vec3 slope=vec3(0.,mx.g-0.5,mx.r-0.5)*axis.x
                +vec3(my.r-0.5,0.,my.g-0.5)*axis.y
                +vec3(mz.r-0.5,mz.g-0.5,0.)*axis.z;
      slope*=flip*2.;
      slope=vec3(slope.x-0.09*slope.y,slope.y+0.12*slope.x,slope.z);
      float footprint=max(length(dx),length(dy));
      float cavity=karstReady?1.-rockData.a:0.;
      if(karstReady){
        vec3 baseRock=diffuseColor.rgb;
        vec3 mineralTint=mix(vec3(0.82),clamp(baseRock*5.2,0.26,1.38),0.66);
        diffuseColor.rgb=mix(baseRock,tint*mineralTint,0.76)*(1.-0.68*cavity);
        normal=normalize(normal+mat3(viewMatrix)*(slope-face*dot(slope,face))*mix(0.82,0.44,smoothstep(0.01,0.07,footprint)));
        roughnessFactor=rockData.b;
      }
    #endif

    // Height-aware splat weights for limestone, damp moss and sunlit tips.
    vec3 n = inverseTransformDirection(normal,viewMatrix);
    float humidity = 1.0-smoothstep(1.0,5.7,length(p.xz-vec2(6.1,-3.6)));
    #ifdef CHANNEL_PROFILE
      float distanceToFlow=channelDistance(p);
      humidity=1.0-smoothstep(0.7,2.9,distanceToFlow);
      float grotto=1.0-smoothstep(2.1,4.7,length(p.xz-vec2(-3.56,-3.04)));
      float shoulder=smoothstep(0.7,2.29,abs(p.x+3.68));
      humidity=max(humidity,grotto*(0.21+0.56*shoulder));
    #endif
    float cover = broad*0.43 + chips*0.32 + grain*0.25 + 0.17*face.y + humidity*0.09;
    float tufts = texture(noiseVolume,p*vec3(1.6,2.4,1.6)).r;
    float fuzz = texture(noiseVolume,p*5.7).r;
    float mask = smoothstep(0.524,0.676,cover+0.12*(tufts-0.5)+0.066*(1.0-ridge));
    mask *= smoothstep(-15.0,-11.0,p.z)*smoothstep(0.1,1.35,p.y);
    #ifdef CHANNEL_PROFILE
      float bank=smoothstep(4.35,5.22,p.x)*smoothstep(-3.8,-1.7,p.z);
      mask=max(mask,smoothstep(0.51,0.71,cover+0.32*cavity)*smoothstep(0.35,1.18,p.y));
      mask*=smoothstep(0.68,1.77,distanceToFlow+0.38*(chips-0.5));
      mask=max(mask,bank*smoothstep(0.36,0.69,cover+0.29*(chips-0.5))*smoothstep(0.26,1.0,p.y));
      float runnel=texture(noiseVolume,vec3(p.x-0.21*p.y,p.y*0.16,p.z)*0.46).r;
      diffuseColor.rgb*=1.0-0.29*grotto*(1.0-smoothstep(0.31,0.48,runnel));
      float calciteRidge=grotto*smoothstep(0.39,0.72,grain+0.21*(chips-0.5))*smoothstep(0.73,2.4,p.y);
      diffuseColor.rgb+=vec3(0.124,0.117,0.094)*calciteRidge*ridge*(1.0-joint);
      totalEmissiveRadiance+=vec3(0.028,0.025,0.019)*grotto*smoothstep(3.7,5.5,-p.z)*smoothstep(0.85,1.96,p.y)*ridge;
      vec3 patchUV=st*2.85+vec3(0.048*broad,0.037*chips,0.029*grain);
      vec3 mossTint=texture2D(karstMoss,patchUV.zy).rgb*axis.x
                   +texture2D(karstMoss,patchUV.xz).rgb*axis.y
                   +texture2D(karstMoss,patchUV.xy).rgb*axis.z;
      if(karstReady){
        float tuftHeight=smoothstep(0.026,0.235,mossTint.g);
        mask=clamp(mask+mask*(1.-mask)*(tuftHeight-0.42)*1.6,0.,1.);
        fuzz=mix(fuzz,tuftHeight,0.72);
      }
    #endif
    #ifdef TRAIL_BOULDERS
      // Damp cushions extend around the sides, leaving mineral flecks
      // under overhangs and a shaded, irregular fringe at the soil.
      mask=max(mask,smoothstep(.22,.51,cover+.21*(fuzz-.5)+.12*(tufts-.5)));
    #endif
    float tips = smoothstep(0.48,0.8,tufts*0.6+fuzz*0.4+0.12*n.y);
    vec3 weights = vec3(1.0-mask,mask*(1.0-tips),mask*tips);
    vec3 velvet = vec3(0.017,0.046,0.005)*(0.22+1.18*tufts);
    vec3 sprouts = vec3(0.18,0.235,0.018)*(0.5+fuzz);
    #ifdef CHANNEL_PROFILE
      if(karstReady){
        vec3 mossBase=mossTint*vec3(0.72,0.54,0.78);
        velvet=mix(velvet,mossBase,0.79);
        sprouts=mossBase*1.52+vec3(0.018,0.022,0.004);
      }
    #endif
    diffuseColor.rgb = diffuseColor.rgb*weights.x + velvet*weights.y + sprouts*weights.z;
    roughnessFactor = dot(weights,vec3(roughnessFactor,0.79,0.97));
    float pile = mask*(0.016*tufts+0.003*fuzz);
    #ifdef CHANNEL_PROFILE
      // The fine moss scan is color detail. Using its screen derivatives
      // for relief produces a checker pattern on grazing surfaces.
      pile=0.0055*tufts*smoothstep(0.47,0.76,cover);
    #endif
    vec3 tuftSlope = sign(det)*(dFdx(pile)*tx+dFdy(pile)*ty);
    normal = normalize(normal-tuftSlope/max(abs(det),0.000001));

    // Darken the splash zone and tighten its specular highlights.
    float wet = 1.0 - smoothstep(0.12, 0.32, p.y - chips * 0.4 - grain * 0.08);
    wet = max(wet,humidity*smoothstep(0.28,0.78,grain+chips*0.33)*(1.0-mask));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.40, 0.52, 0.62), wet);
    roughnessFactor = mix(roughnessFactor, 0.32, wet);
    #ifdef CHANNEL_PROFILE
      // A sloping soil pocket interrupts the continuous moss cover on the bank.
      float seam=abs(p.y+0.82*p.z-3.25+0.66*(chips-0.5)+0.25*(grain-0.5));
      float humus=bank*(1.0-smoothstep(0.12,0.64,seam))*smoothstep(0.26,0.71,grain+0.14);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.132,0.086,0.041)*(0.35+grit+0.62*relief),humus);
      diffuseColor.rgb*=1.0+bank*0.57*(fuzz-0.5);
      diffuseColor.rgb*=mix(vec3(1.0),vec3(1.32,0.96,0.68),grotto*wet);
      roughnessFactor=mix(roughnessFactor,0.38,grotto*wet);
      // Recesses retain moisture. Reflected skylight lifts the mineral
      // faces just inside the arch, then falls away around the bend.
      float breakLine=abs(p.y-0.26*p.x+0.12*p.z+0.12*(broad-0.5)+0.029*(grain-0.5));
      float fracture=abs(fract(breakLine*1.63+0.2)-0.5);
      float cleft=(1.-smoothstep(0.009,0.033+fwidth(fracture),fracture))*smoothstep(0.4,0.68,chips);
      diffuseColor.rgb*=1.-0.64*cleft;
      float seep=humidity*max(cavity,cleft)*(1.-mask);
      diffuseColor.rgb*=1.-0.58*seep;
      roughnessFactor=mix(roughnessFactor,0.32+0.15*rockData.b,seep);
      float lipLight=grotto*smoothstep(0.35,2.0,p.y)*(1.-smoothstep(4.3,6.6,-p.z));
      float exposure=max(0.,dot(face,normalize(vec3(-0.2,0.52,0.84))));
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(0.38,0.44,0.50)*lipLight*(0.34+exposure);
      float overhang=grotto*smoothstep(3.42,4.62,p.y)*(1.-smoothstep(4.72,5.75,p.y));
      float shade=(1.-0.45*overhang)*(1.-0.48*grotto*max(joint,cavity));
      diffuseColor.rgb*=shade;
      totalEmissiveRadiance*=shade;
      float slick=(1.0-smoothstep(0.67,1.86,distanceToFlow+0.38*(grain-0.5)))*(1.0-mask);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.022,0.024,0.019)*(0.55+chips+relief),slick*0.42);
      roughnessFactor=mix(roughnessFactor,0.34+0.16*rockData.b,slick);
      normal=normalize(mix(normal,normalize(mat3(viewMatrix)*face),0.31*slick));
      vec3 reflected=reflect(normalize(-vViewPosition),normal);
      float sky=smoothstep(0.23,0.89,inverseTransformDirection(reflected,viewMatrix).y);
      float margin=1.-smoothstep(0.025,0.14,abs(distanceToFlow-0.58+0.22*(chips-0.5)));
      float beads=margin*slick*smoothstep(0.39,0.63,grain+0.22*(chips-0.5));
      roughnessFactor=mix(roughnessFactor,0.22,beads);
      totalEmissiveRadiance+=vec3(0.052,0.063,0.074)*sky*beads;
      totalEmissiveRadiance+=vec3(0.028,0.038,0.047)*sky*slick*(1.-0.68*cleft);
    #endif
`

// The river centerline is static. Constant endpoints let the driver fold
// segment vectors and lengths, with one square root after the reduction.
function channelDistance(profile) {
  const point=v=>'vec3('+v.toArray().map(Math.fround).join(',')+')'
  const segments=profile.slice(1).map((end,i)=>`{
    const vec3 a=${point(profile[i])};
    const vec3 ab=${point(end)}-a;
    vec3 d=p-a;
    vec3 delta=d-ab*clamp(dot(d,ab)/dot(ab,ab),0.0,1.0);
    closestSq=min(closestSq,dot(delta,delta));
  }`)
  return `float channelDistance(vec3 p){
    float closestSq=10000.0;
    ${segments.join('\n')}
    return sqrt(closestSq);
  }`
}

export function textureRock(material, profile, karst) {
  const params=profile ? karst : {}
  const declaration=profile ? '\n#define CHANNEL_PROFILE '+profile.length+'\n'+channelDistance(profile)+'\n' : ''
  const maps=profile?'uniform sampler2D karstColor,karstDetail,karstMoss; uniform bool karstReady;':''
  applyTexture(material, profile?'wet-rock':'rock', surface, declaration+maps+'uniform sampler2D mineralMap; varying vec3 projectionNormal;', { mineralMap,...params })
  // Keep the projection continuous across flat-shaded facets. The smooth
  // displacement direction is available even when lighting uses face normals.
  if(profile){
    const profileKey=profile.map(p=>p.toArray().join(',')).join('/')
    material.customProgramCacheKey=()=> 'wet-rock:'+profileKey
  }
  const compile = material.onBeforeCompile
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this,shader,renderer)
    shader.vertexShader = 'varying vec3 projectionNormal;\n'+shader.vertexShader.replace(
      '#include <defaultnormal_vertex>',
      '#include <defaultnormal_vertex>\nprojectionNormal = inverseTransformDirection(transformedNormal,viewMatrix);')
  }
}
