import {webLayout,dewRadii,dewColor} from '@jungle/three-assets/web'
import { cutoutLeaf } from './foliage.js'
import { suspension,suspend } from './suspension.js'
import { hempMaterial } from './cordage.js'
import { woodMaps } from './surfaceMaps.js'
import { applyTexture } from '../procedural.js'
import * as T from 'three'
import { batch } from '../instances.js'
import {crossing as buildBridge} from '@jungle/three-assets/bridge'

export function crossing(scene) {
  const model=suspension()
  silk(scene)
  const timber=new T.MeshStandardMaterial({...woodMaps('wood'),roughness:1,vertexColors:true})
  // Evaluate wear in the original piece's frame even after merging the draw.
  applyTexture(timber,'crossingWood',`
    float stain=texture(noiseVolume,worldPoint*0.84).r;
    float grit=texture(noiseVolume,worldPoint*4.18).r;
    float edge=smoothstep(0.066,0.096,abs(piece.x)+0.026*(grit-0.5));
    float fringe=smoothstep(0.46,0.74,abs(piece.z)+0.16*(stain-0.5));
    float postMask=piece.w;
    float mossBase=mix(fringe,1.0-smoothstep(-0.49,0.69,piece.y),postMask);
    float growth=smoothstep(0.74,0.97,0.42*mossBase+0.68*stain+0.39*(grit-0.41));
    float wear=(1.0-postMask)*edge*smoothstep(0.23,0.69,stain+0.32*grit);
    diffuseColor.rgb*=mix(1.11,0.65,postMask)*(0.72+0.58*stain-0.24*mossBase);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.47,0.37,0.25),0.29*wear);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.072,0.095,0.033)*(0.25+grit),growth*0.85);
    float lichen=smoothstep(0.68,0.79,grit+0.13*(stain-0.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.36,0.38,0.29),lichen*postMask*0.57);
    float crust=stain+0.45*(grit-0.5);
    float colony=postMask*step(5.5,worldPoint.x)*step(0.45,worldPoint.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.32,0.36,0.23),colony*smoothstep(0.63,0.73,crust)*0.48);
    float dampEnd=fringe*(1.-postMask)*smoothstep(0.57,0.7,texture(noiseVolume,worldPoint*0.23).r);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.088,0.129,0.03)*(0.48+grit),dampEnd*smoothstep(0.34,0.61,crust));
    // The thin bevel catches light above a darker recessed seam.
    float split=abs(piece.x)+0.011*(grit-0.5)+0.009*(stain-0.5);
    float gap=smoothstep(0.074,0.091,split)*(1.0-postMask);
    float cavity=texelRoughness.r;
    diffuseColor.rgb*=1.0-0.68*gap;
    diffuseColor.rgb*=mix(0.63,1.0,cavity);
    diffuseColor.rgb*=mix(vec3(1.0),vec3(1.06,0.94,0.76),postMask);
    float cut=postMask*smoothstep(0.833,0.838,piece.y);
    vec2 endPoint=piece.xz+vec2(0.009,0.015)*(stain-0.34);
    float rings=sin(365.*length(endPoint)+1.2*grit);
    float checkLine=abs(endPoint.x+0.39*endPoint.y+0.006*(grit-0.5));
    float crack=(1.-smoothstep(0.001,0.003+fwidth(checkLine),checkLine))*smoothstep(-0.02,0.048,endPoint.y);
    diffuseColor.rgb+=vec3(0.12,0.1,0.067)*cut*grit;
    diffuseColor.rgb*=1.+cut*(0.14*rings-0.79*crack);
    float edgeMoss=fringe*(1.-postMask)*smoothstep(0.53,0.76,stain*0.76+grit*0.24);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.059,0.083,0.019)*(0.47+grit),0.73*edgeMoss);
    roughnessFactor=clamp(roughnessFactor+0.16*grit-0.12*wear-0.15*mossBase,0.32,0.98);
  `, 'varying vec4 piece;')
  const compileWood=timber.onBeforeCompile
  timber.onBeforeCompile=shader=>{
    compileWood(shader)
    shader.vertexShader='attribute vec4 timberPoint; varying vec4 piece;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiece=timberPoint;')
  }
  return buildBridge(scene,{model,suspend,batch,cutoutLeaf,timber,cables:hempMaterial()})
}

function silk(scene){
  const {lines,drops}=webLayout()
  const beads=batch(scene,new T.SphereGeometry(1,6,4),null)
  for(const {point:p,scale} of drops)beads(dewColor,p.x,p.y-.0015*scale,p.z,...dewRadii.map(r=>r*scale))
  const thread=new T.LineBasicMaterial({color:0xd9dfd6,transparent:true,opacity:0.19,depthWrite:false})
  scene.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),thread))
  beads.finish().material.emissive.setHex(0x768585)
}
