// World-space refracted relief for the foreground and left bank. The deeper
// channel behind the shelf obscures most of the bed in the reverse views.
export const bedLayers = /* glsl */ `
  uniform sampler2D stoneField,gravelScan;
  vec2 bedUV(vec2 p){
    return (p+vec2(8.,2.))/16.;
  }
  float floorDepth(vec2 p){
    float channel=1.0-smoothstep(0.65,5.6,abs(p.x+0.38));
    float shallow=smoothstep(0.6,6.1,p.y+0.52*abs(p.x));
    float rear=smoothstep(7.85,11.8,p.y);
    return 0.79+0.13*channel+(0.53+1.24*channel)*(1.0-shallow)+rear*(1.03+0.92*channel);
  }
  // Start just above the highest possible point and march down in short
  // steps. Interpolate the first crossing to avoid popping between levels.
  float shelfHit(vec2 surface,vec2 run){
    float depth=floorDepth(surface);
    // Converge on the sloping channel before bracketing the local relief.
    // A single correction misses the bed on oblique views of the far bank.
    for(int i=0;i<5;i++)depth=floorDepth(surface+run*depth);
    float start=max(0.25,depth-0.58);
    float result=depth,previous=0.1;
    for(int i=0;i<8;i++){
      float t=start+float(i)*0.102;
      vec2 p=surface+run*t;
      float clearance=floorDepth(p)-0.5*textureLod(stoneField,bedUV(p),0.0).r-t;
      if(clearance<=0.0){
        result=t-0.102*(-clearance)/max(0.0001,previous-clearance);
        break;
      }
      previous=clearance;
    }
    return result;
  }

  vec3 shelfColor(vec2 p,vec4 rock,float depth,vec2 surface){
    float mottling=texture(noiseVolume,vec3(p*0.49,0.28)).r;
    // Estimate detail footprints at the undisturbed surface. Animated
    // refraction otherwise forces coarse mips even on nearby large stones.
    float footprint=max(length(dFdx(surface)),length(dFdy(surface)));
    float lod=clamp(log2(max(1.,footprint*52.0)),0.,5.);
    float grit=textureLod(noiseVolume,vec3(p*1.52,0.61),lod).r;
    float grain=textureLod(noiseVolume,vec3(p*3.25,0.31),lod+0.38).r;
    float wash=texture(noiseVolume,vec3(p*vec2(0.37,0.14),0.44)).r;
    float sand=1.0-smoothstep(0.012,0.052+0.093*wash,rock.r);
    float flakes=smoothstep(0.56,0.74,0.57*grit+0.43*grain+0.19*(mottling-0.5));
    vec3 mineral=mix(vec3(0.047,0.059,0.053),vec3(0.32,0.239,0.137),rock.g);
    mineral*=0.11+0.69*mottling+0.66*grit+0.69*grain;
    float speckles=smoothstep(0.57,0.72,0.58*grain+0.42*wash);
    mineral+=vec3(0.13,0.081,0.024)*speckles;
    mineral+=vec3(0.24,0.22,0.16)*flakes;
    // Olive biofilm clings to rough exposed stones. Fine silt gathers in
    // low areas and obscures the smaller pebbles in sheltered pockets.
    float growth=smoothstep(0.49,0.73,0.47*mottling+0.31*wash+0.22*grit);
    growth*=smoothstep(0.02,0.15,rock.r)*(1.0-smoothstep(1.0,2.4,depth));
    mineral=mix(mineral,vec3(0.076,0.095,0.035)*(0.48+grain),0.73*growth);
    vec3 sediment=mix(vec3(0.033,0.043,0.027),vec3(0.139,0.112,0.071),wash);
    vec4 gravelTile=textureLod(gravelScan,p*1.35,clamp(log2(max(1.,footprint*690.)),0.,8.));
    sediment=mix(sediment,gravelTile.rgb*vec3(0.36,0.42,0.45),0.66);
    sediment*=0.61+0.78*gravelTile.a;
    sediment*=0.41+0.51*grain+0.48*grit;
    float shade=(0.16+1.17*rock.a)*(0.17+0.83*rock.b);
    return mix(mineral,sediment,sand)*shade;
  }
`

export const shallowWater = /* glsl */ `
    float shelfWeight=smoothstep(0.49,2.85,worldPoint.z)*(1.0-inlet);
    vec2 run=ray.xz/slope;
    float shelfDepth=shelfHit(worldPoint.xz,run);
    vec2 shelfPoint=worldPoint.xz+run*shelfDepth;
    vec4 bedSample=texture2D(stoneField,bedUV(shelfPoint),-0.48);
    vec3 bottom=shelfColor(shelfPoint,bedSample,shelfDepth,worldPoint.xz);
    float distanceInWater=shelfDepth*(1.0/slope+0.72);
    // Reduce suspended sediment on the shallow shelf. Keep the deeper
    // channel strongly absorbing even on near-vertical sightlines.
    float turbidity=mix(0.54,1.04,smoothstep(1.05,3.8,distanceInWater));
    vec3 clarity=exp(-vec3(0.77,0.54,0.5)*distanceInWater*turbidity);
    vec3 haze=vec3(0.012,0.069,0.078)*(0.82+0.32*gravel);
    clarity=mix(clarity,sqrt(clarity),0.34*smoothstep(0.16,0.67,bedSample.r));
    vec3 floorLight=bottom*vec3(0.70,0.76,0.67)*(0.91+0.28*sunVisibility*caustic);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(haze,floorLight,clarity),shelfWeight);

    // Silvery glints from a gap in the canopy above the outlet. Follow the
    // reflected direction so the sheen moves with the inspection camera.
    vec3 reflectedRay=reflect(incoming,n);
    float opening=1.0-smoothstep(0.059,0.214,abs(reflectedRay.x-0.209));
    float glitter=smoothstep(0.008,0.104,riverRipple.y+0.10*(capillary.x-0.5));
    float sky=opening*(1.0-inlet)*smoothstep(0.0,1.64,worldPoint.z);
    float facets=texture(noiseVolume,wind*vec3(0.47,1.,1.31),-0.45).r;
    // Short horizontal glints follow capillary crests within the reflected opening.
    float crest=sin(32.*worldPoint.z+3.4*waterTime+9.1*facets+3.6*worldPoint.x+11.*features.x);
    sky*=.28+.72*smoothstep(.35,.76,facets+.45*(capillary.x-.5));
    glitter=0.52*glitter+0.49*smoothstep(0.63,0.98,crest)*smoothstep(0.39,0.65,facets);
    totalEmissiveRadiance+=vec3(0.16,0.2,0.24)*sky*sunVisibility*glitter;
`
