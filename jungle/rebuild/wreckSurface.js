import * as T from 'three'
import {applyTexture} from '../procedural.js'
import {layers} from './surfaceMaps.js'

const coating=/* glsl */`
  vec3 p=localPoint;
  vec3 wn=inverseTransformDirection(normal,viewMatrix);
  float up=max(0.,wn.y);
  int kind=int(meshUV.x+.5);
  vec2 projected=vec2(p.x+.62*p.z,p.y+.49*p.z-.25*p.x);
  float flecks=texture(noiseVolume,p*18.).r;
  float grain=texture(noiseVolume,p*64.).r;
  float island=texture(noiseVolume,p*2.35).r;
  float dirt=texture(oxideMap,projected*1.47).r;
  // Fine corrosion relief uses the same physical projection for every channel.
  vec3 patina=texture(litter,projected*.77).rgb;
  float crust=dot(patina,vec3(.31,.56,.13));
  float spall=clamp(2.7*crust+.37*(grain-.5),0.,1.);
  float rind=texture(noiseVolume,p*6.).r;
  float drip=texture(noiseVolume,worldPoint*vec3(6.,.27,6.)).r;
  float joint=abs(fract((p.z+2.5)/.84+.5)-.5)*.84;
  float seam=1.-smoothstep(.0,.062,joint);
  float chips=.33*rind+.38*flecks+.29*grain+.3*(island-.5)+.2*(dirt-.26);
  float pit=smoothstep(.64,.725,chips+.052*seam);
  float moss=0.;
  float relief=.0012*grain+.001*flecks;
  float value=clamp(.19+.58*grain+.48*flecks+.29*rind+.41*dirt,.25,1.35);
  roughnessFactor=.39+.34*grain;
  if(kind==1||kind==2){
    float border=smoothstep(2.38,3.35,p.z);
    float decay=smoothstep(.57,.74,.34*island+.42*rind+.3*flecks+.16*seam+.2*border);
    float scale=smoothstep(.45,.67,spall+.44*decay);
    pit=max(pit,scale*(.48+.52*decay));
    relief+=.003*spall-.002*scale;
    value*=.64+.81*spall+.2*grain;
    roughnessFactor=clamp(.24+.46*grain+.2*scale,.24,.92);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.14,.08),.53*decay);
    // Occlusion from the fork and the inner edge of the cowling.
    float trunk=length(p.xz-vec2(1.91,1.13));
    float nacelle=length(vec2(abs(p.x)-2.47,p.z+1.83)*vec2(1.,.51));
    value*=mix(.38,1.,smoothstep(.46,1.06,trunk));
    value*=mix(.32,1.,max(smoothstep(.49,.82,nacelle),smoothstep(.01,.12,abs(p.y+.825))))*(p.y>-.77?1.13:1.);

    float wingGrime=smoothstep(1.34,1.86,abs(p.x))*up;
    float erosion=smoothstep(.47,.67,spall+.37*flecks+.16*wingGrime);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.172,.135,.089),.65*erosion);
    float streak=smoothstep(.44,.8,drip+.22*(rind-.5)+.2*(flecks-.5));
    float pool=smoothstep(.51,.68,island+.35*(rind-.5)+.26*(flecks-.5)+.17*up-.14);
    moss=pool*up+.61*streak*(1.-up)*smoothstep(.38,1.3,p.y);
    float course=abs(fract((p.y+.15)*2.1+.5)-.5);
    float lap=1.-smoothstep(.003,.017,course);
    float run=1.-smoothstep(.003,.014,joint);
    float runoff=smoothstep(.56,.71,drip+.32*(grain-.5)+.22*(flecks-.5));
    float lichen=smoothstep(.53,.69,.45*island+.28*rind+.27*flecks+.32*(grain-.5)+.2*seam);
    moss+=wingGrime*smoothstep(.58,.8,rind+.29*spall)+lichen*(.34+.84*up)+.39*runoff;
    value*=max(.15,1.-.33*streak-.31*seam-.36*runoff);
    value*=1.-.44*max(lap,run);
    relief+=.0023*rind-.0015*max(lap,run);
    pit=max(pit,smoothstep(.72,.79,chips+.13*streak+.1*lap));
    if(kind==2){
      value*=.56+.42*smoothstep(.0,.17,joint);
      moss*=.32;
    }
  }else if(kind==3||kind==8){
    vec2 board=kind==8?vec2(p.z+p.y,p.x):vec2(p.x+p.z,p.y+.27*p.z);
    vec3 timber=texture(freightWood,board*vec2(.83,1.4)).rgb;
    float fibers=dot(timber,vec3(.3,.55,.15));
    value*=clamp(.24+fibers*4.6,.25,1.67);
    relief+=.004*fibers;
    roughnessFactor=.82;
    if(kind==8){
      float perimeter=smoothstep(.49,.97,abs(p.x));
      vec3 humus=texture(litter,p.xz*.78).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,humus,.21+.68*perimeter);
      float crate=length(max(abs(p.xz-vec2(.66,1.62))-vec2(.28,1.14),0.));
      value*=(.36+.64*smoothstep(.0,.14,crate))*(1.-.62*perimeter);
      moss=perimeter*smoothstep(.42,.64,island+.48*(flecks-.5));
    }
  }else if(kind==4||kind==5||kind==7){
    pit=0.;
    value*=.58+.76*grain+.26*island;
    roughnessFactor=kind==5?.53:.84;
  }else{
    // Rubbed edges pick up flecks of brass and bare aluminium.
    float scuff=smoothstep(.58,.71,.42*spall+grain*.39+flecks*.3+.31*(rind-.5));
    pit=max(pit,smoothstep(.52,.77,spall+.23*(island-.5)));
    value*=.65+.95*spall;
    relief+=.0018*spall;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.36,.19),scuff*.77);
    roughnessFactor=.28+.38*grain;
    metalnessFactor=.41;
    moss=.5*smoothstep(.67,.77,chips)*up;
  }
  diffuseColor.rgb*=max(.08,value);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.147,.047,.012)*(.25+grain),.9*pit);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.096,.121,.011)*(.15+1.6*grain),clamp(moss,0.,.96));
  relief+=.003*moss-.0017*pit;
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 u=cross(dy,normal),v=cross(normal,dx);
  float det=dot(dx,u);
  normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),1.e-9));
`

// A broken canopy projects pools of light. Model the shadow of each window
// post on the deck in aircraft space, independently of the shadow-map texel size.
const sunflecks=/* glsl */`
  #if NUM_DIR_LIGHTS > 0
    vec3 local=localPoint;
    vec2 patchUV=worldPoint.xz-forestSun.xz*worldPoint.y/max(.28,forestSun.y);
    float lightGap=.51*texture(noiseVolume,vec3(patchUV*.39,.73)).r
                  +.31*texture(noiseVolume,vec3(patchUV*1.4,.42)).r
                  +.18*texture(noiseVolume,vec3(patchUV*4.1,.29)).r;
    float fleck=smoothstep(.54,.67,lightGap);
    float spill=smoothstep(.38,.57,lightGap);
    float interior=(1.-smoothstep(1.19,1.34,length(local.xy)))*smoothstep(-2.86,-2.36,local.z);
    float roof=step(.73,local.y);
    float jamb=abs(fract((local.z+2.5-.29*local.x)/.84+.5)-.5);
    float through=mix(.11,1.,smoothstep(.06,.17,jamb))*(1.-roof);
    float wash=mix(1.,through,interior);
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    float incidence=max(.0,dot(n,forestSun));
    float pin=smoothstep(.52,.69,lightGap+.28*(texture(noiseVolume,worldPoint*1.3).r-.5));
    float key=(.09*spill+mix(.85,2.52,interior)*pin)*wash*incidence;
    vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float sheen=smoothstep(.38,.93,reflected.y)*(.24+.76*fleck);
    outgoingLight+=skyTint*vec3(.37,.45,.48)*sheen*pow(1.-roughnessFactor,2.);
    // Mute the evenly lit inner lining through the window apertures.
    float insideCabin=1.-smoothstep(1.22,1.33,length(local.xy));
    float viewerOutside=smoothstep(7.,11.,length(vViewPosition));
    float shell=1.-step(.4,abs(meshUV.x-1.));
    float lining=1.-step(.4,abs(meshUV.x-2.));
    outgoingLight*=vec3(.78,.74,.66)*(.46+.62*spill)*(1.-.36*lining-.22*shell);
    outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(1.,.86,.64)
      *(.024+sunVisibility*(.09*spill+key))*smoothstep(.02,.4,forestSun.y);
    // Diffuse sky reflected by the exposed wing and cowling. The broken
    // spars catch more grazing light than the recesses between the ribs.
    float span=abs(local.x);
    float wing=smoothstep(1.34,1.85,span)*(1.-smoothstep(.48,.75,local.z));
    float lowLight=1.-smoothstep(.34,.87,skyTint.g);
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
    float exposed=.24+.76*max(n.y,0.);
    outgoingLight+=wing*lowLight*skyTint*(diffuseColor.rgb*(.18+.45*exposed)
      +(.024+.13*edge)*(.3+.7*exposed)*(1.-.6*roughnessFactor));

    // Light entering the windscreen wraps onto the panel and control rims.
    // Keep the roof in shade and leave the separate radio lamp untouched.
    float flightDeck=(1.-smoothstep(-2.35,-1.47,local.z))*(1.-smoothstep(1.06,1.29,span));
    float panel=flightDeck*smoothstep(-.73,-.28,local.y)*(1.-smoothstep(.13,.25,local.y));
    float reveal=smoothstep(-2.89,-2.52,local.z);
    outgoingLight*=1.-.38*flightDeck*smoothstep(.57,1.04,local.y);
    outgoingLight+=skyTint*panel*reveal*(diffuseColor.rgb*(.21+.28*max(n.y,0.))
      +(.012+.085*edge)*(1.-roughnessFactor));
    outgoingLight=outgoingLight/(1.+.61*outgoingLight);
    outgoingLight*=1.-viewerOutside*.84*max(insideCabin,lining);
    outgoingLight*=1.+viewerOutside*.18*shell;
  #endif
`

export function wreckSurface(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.1})
  applyTexture(m,'weathered-freighter',coating,
    'uniform sampler2D oxideMap,freightWood,litter;',{
      oxideMap:{value:layers.calcite},freightWood:{value:layers.wood},litter:{value:layers.trail}
    })
  const compile=m.onBeforeCompile
  m.onBeforeCompile=shader=>{
    compile(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',sunflecks+'\n#include <opaque_fragment>')
  }
  return m
}
