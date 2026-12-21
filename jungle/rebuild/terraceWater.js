import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {applyTexture} from '../procedural.js'
import {batch} from '../instances.js'
import {addSpray} from '../spray.js'
import {channel,mainChannel,waterTime} from './cascade.js'
import {spills,lipOffset,chuteDrift} from './terraceLayout.js'
import {limestone} from './limestone.js'

const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
// Parameter t increases upstream. The last downstream row is a copy of
// the displaced channel boundary, including the angled underwater apron.
export function basin(upper,bed){
  const join=upper?null:channel(mainChannel,0,bed)
  const cols=upper?56:join.parameters.widthSegments,rows=upper?54:76
  const g=new T.PlaneGeometry(1,1,cols,rows)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)-0.5,t=uv.getY(i)
    let x=7+u*7.16,y=upper?6.72:6,z=upper?mix(-15.72+lipOffset(x),-20.56,t):mix(-9.6,-15.68,t)
    const s=upper?1:smooth(t,0,.36)
    const shallow=upper?smooth(t,0,.39):smooth(t,.2,.61)
    const depth=(.12+.55*shallow)*(1-.78*smooth(Math.abs(u),.23,.46))
    const grain=.034*Math.sin(6*x+z)*Math.cos(8*z-x)+.012*Math.sin(17*x+10*z)
    if(bed)y+=grain-depth
    if(!upper){
      const k=i%(cols+1),q=join.attributes.position
      const length=t*6.08
      const ramp=1-Math.exp(-length*1.94)
      x=mix(q.getX(k)+.269*length,x,s)
      z=mix(q.getZ(k)-length,z,s)
      y=mix(q.getY(k)+.358*ramp,y,s)
    }
    p.setXYZ(i,x,y,z)
    uv.setXY(i,s,depth)
  }
  g.computeVertexNormals()
  join?.dispose()
  return g
}

// Water sheets follow the measured scoured profiles. Accelerate the vertical
// drop past each lip and let the last row penetrate the receiving surface.
function curtain([x,y,z,w,top,start],index){
  const g=new T.PlaneGeometry(1,1,26,38)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)-.5,t=1-uv.getY(i)
    const side=2*Math.abs(u),tall=index>2
    const fall=tall?t**1.35:Math.max(0,(t-.47)/.53)**2
    const run=tall?t:t*(1.55-.55*t)
    const ribs=.59*Math.sin(24*u+index+6*t)+.44*Math.cos(52*u-7*t)
    const lane=w*u*(1+.14*Math.sin(9*t+index)+.18*t+.46*(1-smooth(t,0,.42)))+.043*Math.sin(8*t+index)
    const drift=tall?chuteDrift(t):.036*Math.sin(t*4+index)
    p.setXYZ(i,x+lane+drift,top+.012-(top-y+.078)*fall+.025*ribs-.034*side**4,
      mix(start,z,run)+.042*ribs*t+(tall?0:.069*Math.sin(Math.PI*t)))
    uv.setXY(i,u+.5,(tall?2.36:1.41)*t+index*4)
  }
  g.computeVertexNormals()
  return g
}

const sheetShader=/* glsl */`
  float v=meshUV.y;
  float travel=v-waterTime*1.46;
  float u=meshUV.x+.068*sin(9.*v+3.*meshUV.x);
  float veil=texture(noiseVolume,vec3(u*.53,travel*.19,0.29)).r;
  float fil=texture(noiseVolume,vec3(u*3.77,travel*.48,0.63)).r;
  float lace=texture(noiseVolume,vec3(u*9.3,travel*1.6,.47)).r;
  float churn=texture(noiseVolume,worldPoint*1.63+vec3(0.,2.2,-1.62)*waterTime).r;
  float foam=smoothstep(.28,.74,veil*.4+fil*.31+lace*.18+churn*.23);
  float edge=abs(meshUV.x-.5)+.31*(fil-.5)+.12*(churn-.5);
  float level=worldPoint.z< -18.?6.72:6.;
  float foot=worldPoint.y-level+.085*(churn-.5)+.047*(lace-.5);
  float hit=1.-smoothstep(.035,.26,foot);
  float border=(1.-smoothstep(.24,.53,edge))*smoothstep(-.035,.059,foot);
  foam=mix(foam,.82+.16*lace,hit);
  foam*=.86+.25*churn;
  normal=normalize(normal+mat3(viewMatrix)*vec3(fil-.5,churn-.5,lace-.5)*.49);
  diffuseColor.rgb=mix(vec3(.054,.112,.12),vec3(.36,.44,.49),foam);
  diffuseColor.a=border*(.17+.67*foam);
  roughnessFactor=.21+.29*foam;
  // Carry the aeration above the waterline so the submerged toe of
  // the rock cannot show as a straight dark strip through the curtain.
  diffuseColor.a=mix(diffuseColor.a,border*.95,hit);
  totalEmissiveRadiance=vec3(.26,.32,.38)*(foam*.58+lace*.13+hit*(.53+.67*churn));
`

const poolShader=/* glsl */`
  vec2 p=worldPoint.xz;
  vec2 drift=p-vec2(.024, .31)*waterTime;
  vec2 st=drift*vec2(.41,1.3);
  float wave=texture(noiseVolume,vec3(st,.07*waterTime)).r;
  float grain=texture(noiseVolume,vec3(st*2.52,.39)).r;
  float speck=texture(noiseVolume,vec3(drift*4.4,.51)).r;
  float foam=0.;
  float eddy=texture(noiseVolume,vec3(drift*1.43,.34)).r;
  vec2 slope=vec2(wave-.5,grain-.5)*vec2(.34,.55);
  for(int j=0;j<5;j++){
    vec2 delta=p-contacts[j].xy;
    float d=length(delta*vec2(.91,.8))/contacts[j].z;
    float wake=d+.56*(wave-.5)+.38*(speck-.5);
    float ring=sin(26.*wake-5.*waterTime);
    float halo=1.-smoothstep(.33,1.4,wake);
    slope+=delta*halo*ring*.52;
    float fizz=smoothstep(.47,.77,.21*grain+.48*speck+.31*eddy+.056*ring);
    float splash=length(delta*vec2(.75,1.22))/contacts[j].z+.31*(eddy-.5);
    float tongue=1.-smoothstep(.24,.62,splash);
    foam=max(foam,halo*fizz*.94+max(tongue,1.-smoothstep(.12,.57,wake))*.78);
  }
  float rapid=1.-meshUV.x;
  foam=clamp(foam+rapid*smoothstep(.36,.69,.58*wave+.42*grain),0.,1.);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  normal=mat3(viewMatrix)*n;
  vec3 eye=normalize(cameraPosition-worldPoint);
  float fresnel=.035+.69*pow(1.-max(0.,dot(n,eye)),4.);
  vec3 r=reflect(-eye,n);
  float canopy=texture(noiseVolume,r*.31+worldPoint*.017).r;
  float sky=smoothstep(.43,.64,canopy+.3*r.y);
  vec3 reflection=mix(vec3(.039,.071,.044),vec3(.44,.55,.61),sky);
  float deep=smoothstep(.09,.62,meshUV.y);
  vec3 body=mix(vec3(.071,.098,.064),vec3(.012,.065,.063),deep);
  diffuseColor.rgb=mix(body,vec3(.37,.45,.48),foam);
  diffuseColor.a=clamp(.12+.46*deep+.26*rapid+foam*.85+fresnel,.15,1.);
  totalEmissiveRadiance=reflection*(fresnel+.019)+body*.19+vec3(.26,.29,.32)*foam;
  float glitter=smoothstep(.66,.84,speck+.21*(grain-.5)+.1*(wave-.5));
  totalEmissiveRadiance+=glitter*vec3(.18,.21,.23);
  roughnessFactor=.135+.32*foam;
`

function water(group,geo,kind,fragment,order){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
  mat.forceSinglePass=true
  const contacts=spills.map(([x,,z,w])=>new T.Vector3(x,z,.33+w*.45))
  applyTexture(mat,kind,fragment,'uniform float waterTime; uniform vec3 contacts[5];',{waterTime,contacts:{value:contacts}})
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    compile(shader)
    const ripple=order===1?'uv.x*.009*sin(position.x*8.+position.z*16.-waterTime*3.2)':
      '.018*sin(uv.x*3.14159)*sin(uv.y*11.-waterTime*16.+uv.x*12.)'
    shader.vertexShader='uniform float waterTime;\n'+shader.vertexShader.replace('#include <displacementmap_vertex>',
      'transformed+=normal*('+ripple+');\n#include <displacementmap_vertex>')
  }
  const mesh=new T.Mesh(geo,mat)
  mesh.userData.water=true
  mesh.renderOrder=order
  group.add(mesh)
  return mesh
}

export function terraceWater(group){
  const pair=bed=>mergeGeometries([basin(false,bed),basin(true,bed)])
  const bed=pair(true)
  const gravel=new T.MeshStandardMaterial({color:0x938265,side:T.DoubleSide})
  applyTexture(gravel,'terrace-gravel',`
    float silt=texture(noiseVolume,worldPoint*.87).r;
    float grit=texture(noiseVolume,worldPoint*6.28).r;
    diffuseColor.rgb*=vec3(1.,.98,.83)*(.23+.6*silt+.66*grit);
  `)
  group.add(new T.Mesh(bed,gravel))
  let seed=814
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const cobble=new T.DodecahedronGeometry(1,1)
  const vertex=cobble.attributes.position
  for(let i=0;i<vertex.count;i++){
    const x=vertex.getX(i),y=vertex.getY(i),z=vertex.getZ(i)
    const s=1+.14*Math.sin(x*5+y*3)+.08*Math.sin(z*7+x)
    vertex.setXYZ(i,x*s+y*.21,y*s,z*s)
  }
  cobble.computeVertexNormals()
  const stones=batch(group,cobble,null)

  const {position:p}=bed.attributes
  for(let i=0;i<1870;i++){
    const k=Math.floor(rnd()*p.count),x=p.getX(k),z=p.getZ(k)
    const r=(.055+.221*rnd()**2)*(z> -11.8?1.12:.85)
    const tint=new T.Color().setHSL(.071+.086*rnd(),.14+.26*rnd(),.15+.32*rnd())
    stones(tint,x,p.getY(k)-.01,z,r*(.8+.65*rnd()),(.43+.48*rnd())*r,.76*r,.39*rnd(),i*2.39,.27*rnd())
  }
  applyTexture(stones.finish().material,'wet-cobbles',`
    float strata=texture(noiseVolume,worldPoint*1.83).r;
    float sand=texture(noiseVolume,worldPoint*6.4).r;
    diffuseColor.rgb*=vec3(1.,.96,.81)*(.14+.61*strata+.84*sand);
    roughnessFactor=.34+.32*strata;
  `)
  const bank=limestone(group,84)
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const t=i/8
    bank(0x73684e,6.45+.53*t+side*(1.72+2.03*smooth(t,0,.83)),4.36,-9.62-t*2.73,
      1.14,1.77+.53*rnd(),.93,.16,rnd(),side*.21)
  }
  bank.finish()
  const pools=water(group,pair(false),'terrace-pools',poolShader,1)
  water(group,mergeGeometries(spills.map(curtain)),'terrace-spills',sheetShader,2)
  for(const [x,y,z,w] of spills){
    const cloud=addSpray(group,{center:new T.Vector2(x,z),scale:w*.18,count:120,dropSize:.88,opacity:.73,mistAlpha:.46})
    cloud.position.y=y
    cloud.material.uniforms.fallsTime=waterTime
    cloud.renderOrder=3
  }
  return pools
}
