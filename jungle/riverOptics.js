// The bed is an analytic height field below the surface. The channel deepens
// toward the cave, with shallow shelves at the banks and in the foreground.
export const optics = /* glsl */ `
  uniform sampler2D mineralMap;
  const float waterIOR = 1.333;
  float bedDepth(vec2 p) {
    float shelf = smoothstep(1.38,8.94,p.y+abs(p.x)*0.63);
    float channel = 1.0-smoothstep(1.7,6.6,abs(p.x+0.6));
    float relief = texture(noiseVolume,vec3(p*0.095,0.3)).r;
    return 0.14 + (1.0-shelf)*(1.27+1.05*channel)+0.4*relief;
  }

  float interfaceReflection(float angle) {
    float transmitted = sqrt(1.0-(1.0-angle*angle)/(waterIOR*waterIOR));
    float s = (angle-waterIOR*transmitted)/(angle+waterIOR*transmitted);
    float p = (waterIOR*angle-transmitted)/(waterIOR*angle+transmitted);
    return 0.5*(s*s+p*p);
  }
`

export const riverShader = (caustics=2.35) => /* glsl */ `
    vec3 incoming = normalize(worldPoint-cameraPosition);
    vec3 n = inverseTransformDirection(normal,viewMatrix);
    n = normalize(n+vec3(riverRipple.x*0.32,0.0,riverRipple.y*0.44));
    normal = normalize(mat3(viewMatrix)*n);
    vec3 ray = refract(incoming,n,1.0/waterIOR);
    float slope = max(0.35,-ray.y);
    float path = bedDepth(worldPoint.xz)/slope;
    path = bedDepth(worldPoint.xz+ray.xz*path)/slope;
    vec2 bed = worldPoint.xz+ray.xz*path;
    float sand = texture(noiseVolume,vec3(bed*1.52,0.17)).r;
    float gravel = texture(noiseVolume,vec3(bed*0.37,0.61)).r;
    vec4 stone = texture2D(mineralMap,bed*vec2(0.118,0.147)+0.014*gravel);
    vec2 offset = (stone.ba-0.5)*2.28;
    float shape = length(offset)*mix(1.55,3.2,stone.g);
    float pebble = (1.0-smoothstep(0.76,1.0,shape))*smoothstep(0.02,0.16,stone.r);
    float light = clamp(0.62-0.64*offset.x-0.45*offset.y,0.16,1.0);
    vec3 stones = mix(vec3(0.05,0.078,0.065),vec3(0.5,0.43,0.29),stone.g)*light;
    vec3 bedColor = mix(vec3(0.40,0.36,0.21)*(0.54+sand),stones,pebble);
    bedColor *= 0.38+gravel;
    vec2 focus = bed*0.162+riverRipple*0.041+0.027*wave;
    float seam = texture2D(mineralMap,focus).r;
    float caustic = 1.0-smoothstep(0.0,0.104+fwidth(seam)*0.35,seam);
    bedColor *= 0.95+caustic*${caustics};
    // Beer-Lambert attenuation over the downward and returning paths.
    vec3 transmission = exp(-vec3(1.09,0.49,0.40)*(path+0.82*path*slope));
    vec3 scatter = vec3(0.002,0.289,0.32)*(0.59+0.71*wave);
    float daylight = smoothstep(-12.0,1.4,worldPoint.z+gravel*1.6);
    diffuseColor.rgb = mix(scatter,bedColor,transmission)*
      mix(vec3(0.025,0.12,0.22),vec3(1.0),daylight);
    diffuseColor.rgb += vec3(0.32,0.49,0.53)*smoothstep(0.589,0.73,wave)*daylight;
    roughnessFactor = 0.155+0.115*wave;
`
export const riverSurface = riverShader()
