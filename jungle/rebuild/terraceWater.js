import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {applyTexture} from '../procedural.js'
import {batch} from '../instances.js'
import {addSpray} from '../spray.js'
import {channel,mainChannel,waterTime} from './cascade.js'
import {rockfall} from './rockfall.js'
import {impact,spills,lipOffset,chuteDrift} from './terraceLayout.js'
import {layers} from './surfaceMaps.js'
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
    // Gravel accumulates inside the bend below the broad western spill.
    const shoal=upper?0:(1-smooth(x,4.55,5.88))*(1-smooth(Math.abs(z+13.78),.2,1.14))
    const depth=(.12+.55*shallow)*(1-.78*smooth(Math.abs(u),.23,.46))*(1-.83*shoal)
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
export function curtain([x,y,z,w,top,start],index){
  const g=new T.PlaneGeometry(1,1,26,38)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)-.5,t=1-uv.getY(i)
    const side=2*Math.abs(u),tall=index>2
    const fall=tall?t**1.35:Math.max(0,(t-.47)/.53)**2
    // Arc forward through the lip. The toe must not curl back upstream.
    const run=tall?t:t*(1.62-.62*t)
    const ribs=.59*Math.sin(24*u+index+6*t)+.44*Math.cos(52*u-7*t)
    // Let the upper channels open over separate shoulders, then
    // converge at the original surveyed impact centers.
    const split=tall?Math.sin(Math.PI*t)*Math.tanh(14*(u+.19))*.085:0
    const fan=tall?1:(1+.28*smooth(t,.42,.71)*smooth(index,0,1))
    const lane=split+fan*w*u*(1+.14*Math.sin(9*t+index)+.18*t+.46*(1-smooth(t,0,.42)))+.043*Math.sin(8*t+index)
    const drift=tall?chuteDrift(t):(.04+.061*index)*Math.sin(Math.PI*t)
    p.setXYZ(i,x+lane+drift,top+.012-(top-y+.078)*fall+.025*ribs-.034*side**4,
      mix(start,z,run)+.032*ribs*t+(tall?0:.074*Math.sin(Math.PI*t)))
    uv.setXY(i,u+.5,(tall?2.36:1.41)*t+index*4)
  }
  g.computeVertexNormals()
  return g
}

// A pulse travels from the upper falls through both pools. The downstream
// channel seam stays pinned by the basin UV mask.
const floodShader=/* glsl */`
  uniform float surgeTime,splashAge;
  uniform vec2 splashPoint;
  float pulse(float z){
    float age=surgeTime-max(0.,z+21.9)*.54;
    return smoothstep(0.,1.65,age)*(1.-smoothstep(4.,8.,age));
  }
`
const sheetShader=/* glsl */`
  float surge=pulse(worldPoint.z);
  float v=meshUV.y;
  float travel=v-waterTime*1.46;
  float u=meshUV.x+.018*sin(6.*v+3.*meshUV.x);
  float thread=texture(noiseVolume,vec3(u*2.7,v*.15,.38)).r;
  u+=.046*(thread-.5);
  float veil=texture(noiseVolume,vec3(u*.53,travel*.19,0.29)).r;
  float fil=texture(noiseVolume,vec3(u*5.77,travel*.29,0.63)).r;
  float lace=texture(noiseVolume,vec3(u*11.3,travel*.88,.47)).r;
  float churn=texture(noiseVolume,worldPoint*1.63+vec3(0.,2.2,-1.62)*waterTime).r;
  float bead=texture(noiseVolume,vec3(u*8.6,travel*3.1,.24),-.65).r;
  float foam=smoothstep(.4,.72,veil*.19+fil*.48+lace*.24+churn*.15+.12*(bead-.5));
  float edge=abs(meshUV.x-.5)+.31*(fil-.5)+.12*(churn-.5);
  float level=worldPoint.z< -18.?6.72:6.;
  float foot=worldPoint.y-level+.085*(churn-.5)+.047*(lace-.5);
  float hit=1.-smoothstep(.035,.26,foot);
  // The feed meets a continuous surface upstream of each crest.
  float feed=smoothstep(.02,.48,mod(v,4.)+.18*(thread-.5));
  // A dry seam around the upper divider splits the main stream into
  // fine tongues. Fade back to one sheet at the receiving pool.
  float stripe=meshUV.x+.06*(churn-.5)+.028*sin(6.*v);
  float split=(1.-smoothstep(.012,.097,abs(stripe-.31)))
    *smoothstep(.17,.61,foot)*step(6.5,level);
  float border=(1.-.91*split)*feed*(1.-smoothstep(.32,.52,edge+.28*(thread-.5)))*smoothstep(-.035,.059,foot);
  foam=mix(foam*(1.-.36*smoothstep(.47,.74,foot)*(1.-step(6.5,level))),.63+.42*bead,hit);
  float gaps=smoothstep(.24,.47,thread+.29*(fil-.5));
  foam*=mix(.45,1.,gaps)*(.74+.51*churn);
  foam=mix(foam,1.,.52*surge);
  normal=normalize(normal+mat3(viewMatrix)*vec3(fil-.5,churn-.5,lace-.5)*.49);
  diffuseColor.rgb=mix(vec3(.054,.112,.12),vec3(.36,.44,.49),foam);
  diffuseColor.a=border*(.22+.81*foam);
  // Mirror the bright canopy on the horizontal feed until the film
  // rolls over the crest and separates into strands.
  float crest=smoothstep(.49,.71,foot)*(1.-step(6.5,level));
  float shine=smoothstep(.42,.72,fil+.25*(churn-.5));
  diffuseColor.a=mix(diffuseColor.a,border*.79,crest);
  roughnessFactor=.21+.29*foam;
  // Oblique rays see the rock/water boundary through the sheet well
  // above the actual impact. Keep this mask separate from the glow.
  float bubbles=1.-smoothstep(.42,.64,foot+.13*(fil-.5));
  diffuseColor.a=mix(diffuseColor.a,border*mix(.91,1.,gaps),bubbles);
  totalEmissiveRadiance=vec3(.26,.32,.38)*(foam*.73+hit*(.13+.48*churn)+crest*(.16+.43*shine));
`

const poolShader=/* glsl */`
  vec2 p=worldPoint.xz;
  float surge=pulse(p.y)*meshUV.x;
  vec2 drift=p-vec2(.024, .31)*waterTime;
  vec2 st=drift*vec2(.42,.82);
  float wave=texture(noiseVolume,vec3(st,.07*waterTime)).r;
  float grain=texture(noiseVolume,vec3(st*2.52,.39)).r;
  float speck=texture(noiseVolume,vec3(drift*4.4,.51)).r;
  float foam=0.;
  float eddy=texture(noiseVolume,vec3(drift*1.43,.34)).r;
  vec2 slope=vec2(wave-.5,grain-.5)*vec2(.26,.41);
  float bubbles=texture(noiseVolume,vec3(drift*12.,.37),-.65).r;
  for(int j=0;j<5;j++){
    vec2 delta=p-contacts[j].xy;
    float d=length(delta*vec2(.91,.8))/(contacts[j].z*(1.+.54*surge));
    float wake=d+.56*(wave-.5)+.38*(speck-.5);
    float ring=sin(26.*wake-5.*waterTime);
    float halo=1.-smoothstep(.33,1.55,wake);
    slope+=delta*halo*ring*.36;
    float fizz=smoothstep(.47,.77,.21*grain+.48*speck+.31*eddy+.056*ring);
    float splash=length(delta*vec2(.75,1.22))/contacts[j].z+.31*(eddy-.5);
    float tongue=1.-smoothstep(.24,.62,splash);
    float curl=1.-smoothstep(.018,.17,abs(wake-.93-.14*sin(delta.x*9.+waterTime)));
    foam=max(foam,halo*fizz*.58+curl*.81*smoothstep(.42,.73,.65*eddy+.35*wave+.55*(speck-.5))
      +max(tongue,1.-smoothstep(.18,.79,wake))*.91);
  }
  float arrival=surgeTime-(p.y+21.9)*.54;
  float front=1.-smoothstep(.0,.68,abs(arrival-.95-.084*(p.x-7.)*(p.x-7.)+.87*(wave-.5)+.19*sin(p.x*3.)));
  slope*=1.+.62*surge;
  slope.y+=front*.32*meshUV.x;
  foam+=.46*front*meshUV.x*smoothstep(.31,.73,.6*grain+.4*eddy);
  foam*=.26+1.08*bubbles+.38*surge;
  vec2 radius=p-splashPoint;
  float dist=length(radius);
  float delay=splashAge-dist*.69;
  float rings=smoothstep(0.,.11,delay)*(1.-smoothstep(.15,1.55,delay))
    *(1.-smoothstep(1.,3.55,splashAge))*step(worldPoint.y,6.35);
  slope+=radius/max(dist,.01)*rings*.46*sin(17.*delay);
  float crown=(1.-smoothstep(.05,.46,abs(dist-.72*splashAge)+.34*(grain-.5)+.2*(eddy-.5)))
    *smoothstep(0.,.09,splashAge)*(1.-smoothstep(.22,1.28,splashAge));
  foam=clamp(foam+crown*(.19+.78*bubbles)+.18*rings*grain,0.,1.);
  float rapid=1.-meshUV.x;
  foam=clamp(foam+rapid*smoothstep(.36,.69,.58*wave+.42*grain),0.,1.);
  // Ridges stretch across the accelerating shallows at both outlets.
  float train=sin(28.*drift.y+4.*sin(3.*p.x)+3.*wave);
  float current=1.-smoothstep(.2,.62,meshUV.y);
  slope.y+=current*train*.115;
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  normal=mat3(viewMatrix)*n;
  vec3 eye=normalize(cameraPosition-worldPoint);
  float fresnel=.023+.54*pow(1.-max(0.,dot(n,eye)),4.);
  vec3 r=reflect(-eye,n);
  float canopy=texture(noiseVolume,r*.31+worldPoint*.017).r;
  float sky=smoothstep(.43,.64,canopy+.3*r.y);
  vec3 reflection=mix(vec3(.039,.071,.044),vec3(.44,.55,.61),sky);
  float deep=smoothstep(.14,.6,meshUV.y);
  vec3 body=mix(vec3(.071,.098,.064),vec3(.005,.076,.073),deep);
  // Suspended sediment diffuses out of the gravel below the rings.
  float turbidity=smoothstep(.32,1.04,splashAge)*(1.-smoothstep(1.34,4.55,splashAge));
  float plume=length(radius-vec2(-.18,.15+.09*splashAge))+.39*(eddy-.5)+.18*(grain-.5);
  body=mix(body,vec3(.21,.16,.086),turbidity*(1.-smoothstep(.06,.38+.22*max(0.,splashAge),plume)));
  diffuseColor.rgb=mix(body,vec3(.37,.45,.48),foam);
  diffuseColor.a=clamp(.052+.57*deep+.17*rapid+foam*.85+fresnel,.15,1.);
  totalEmissiveRadiance=reflection*(fresnel*.28+.008)+body*.25+vec3(.18,.22,.25)*foam;
  float facets=texture(noiseVolume,vec3(drift*vec2(1.7,5.2),.36),-.85).r;
  float glitter=smoothstep(.68,.87,facets+.38*(grain-.5)+.29*(wave-.5));
  glitter*=smoothstep(.15,.55,meshUV.y);
  totalEmissiveRadiance+=glitter*vec3(.19,.21,.23);
  totalEmissiveRadiance+=vec3(.11,.14,.15)*current*smoothstep(.86,1.,train)*grain;
  roughnessFactor=.215+.29*foam;
`

function water(group,geo,kind,fragment,order,events){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
  mat.forceSinglePass=true
  const contacts=spills.map(([x,,z,w])=>new T.Vector3(x,z,.33+w*.45))
  applyTexture(mat,kind,fragment,floodShader+'uniform float waterTime; uniform vec3 contacts[5];',{waterTime,...events,contacts:{value:contacts}})
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
    compile(shader)
    const ripple=order===1?'uv.x*.009*sin(position.x*8.+position.z*16.-waterTime*3.2)':
      '.018*sin(uv.x*3.14159)*sin(uv.y*11.-waterTime*16.+uv.x*12.)'
    const lift=order===1?
      'transformed.y+=uv.x*pulse(position.z)*(position.y>6.36?.107:.068);':
      `float rise=pulse(position.z);
       transformed.x+=rise*(uv.x-.5)*(uv.y>=12.?.50:.37);
       transformed.y+=rise*(uv.y>=12.?.107:mix(.068,.107,smoothstep(6.,6.72,position.y)));`
    shader.vertexShader=floodShader+'uniform float waterTime;\n'+shader.vertexShader.replace('#include <displacementmap_vertex>',
      lift+'transformed+=normal*('+ripple+');\n#include <displacementmap_vertex>')
  }
  const mesh=new T.Mesh(geo,mat)
  mesh.userData.water=true
  mesh.renderOrder=order
  group.add(mesh)
  return mesh
}

export function terraceWater(group,actions){
  const surgeTime={value:-1},levels=[0,0]
  const events={surgeTime,splashAge:rockfall(group,actions,levels),splashPoint:{value:new T.Vector2(...impact)}}
  const pair=bed=>mergeGeometries([basin(false,bed),basin(true,bed)])
  const bed=pair(true)
  const sediment={...events,gravelTile:{value:layers.gravel}}
  const gravel=new T.MeshStandardMaterial({color:0x938265,side:T.DoubleSide})
  applyTexture(gravel,'terrace-gravel',`
    float silt=texture(noiseVolume,worldPoint*.87).r;
    float grit=texture(noiseVolume,worldPoint*6.28).r;
    vec4 gravel=texture(gravelTile,worldPoint.xz*1.24+.055*silt);
    diffuseColor.rgb=mix(diffuseColor.rgb,gravel.rgb,.74)*(.24+.62*silt+.53*grit)*(.42+.7*gravel.a);
    float age=splashAge-.24;
    vec2 delta=worldPoint.xz-splashPoint-vec2(-.18,.18+age*.068);
    float cloud=1.-smoothstep(.04,.26+.29*max(0.,age),length(delta)+.27*(silt-.5));
    float density=cloud*smoothstep(0.,.43,age)*(1.-smoothstep(1.,4.35,age));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.266,.128)*(.55+grit),density);
    totalEmissiveRadiance+=vec3(.105,.066,.029)*density;
  `,floodShader+'uniform sampler2D gravelTile;',sediment)
  group.add(new T.Mesh(bed,gravel))
  let seed=814
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const cobble=new T.IcosahedronGeometry(1,2)
  const vertex=cobble.attributes.position
  for(let i=0;i<vertex.count;i++){
    const x=vertex.getX(i),y=vertex.getY(i),z=vertex.getZ(i)
    const s=1+.14*Math.sin(x*5+y*3)+.08*Math.sin(z*7+x)
    vertex.setXYZ(i,x*s+y*.21,y*s,z*s)
    // Keep a continuous rounded normal across duplicated UV vertices.
    cobble.attributes.normal.setXYZ(i,x,y-.21*x,z)
  }
  cobble.normalizeNormals()
  // The sediment shader uses world coordinates. Weld the unused UV seam
  // so instancing thousands of pebbles does not repeat the vertex work.
  cobble.deleteAttribute('uv')
  const stones=batch(group,mergeVertices(cobble),null)
  cobble.dispose()

  const {position:p}=bed.attributes
  for(let i=0;i<1870;i++){
    const k=Math.floor(rnd()*p.count),x=p.getX(k),z=p.getZ(k)
    const r=(.046+.185*rnd()**2)*(z > -11.8 ? .97 : .85)
    const tint=new T.Color().setHSL(.071+.086*rnd(),.14+.26*rnd(),.12+.26*rnd())
    stones(tint,x,p.getY(k)-.01,z,r*(.8+.65*rnd()),(.43+.48*rnd())*r,.76*r,.39*rnd(),i*2.39,.27*rnd())
  }
  // Sample the bed triangles directly for smaller gravel in the shallows.
  // Keep the new stream separate from the outlet rocks below.
  let gravelSeed=3023
  const scatter=()=> (gravelSeed=gravelSeed*16807%2147483647)/2147483647
  const indices=bed.index.array
  for(let i=0;i<3200;i++){
    const k=3*Math.floor(scatter()*indices.length/3)
    const a=indices[k],b=indices[k+1],c=indices[k+2]
    const u=Math.sqrt(scatter()),v=scatter()
    const sample=attr=>(1-u)*attr(a)+u*((1-v)*attr(b)+v*attr(c))
    const x=sample(j=>p.getX(j)),y=sample(j=>p.getY(j)),z=sample(j=>p.getZ(j))
    const level=z < -15.68 ? 6.72 : 6
    if(z> -10.7 || y<level-.32 || y>level-.048)continue
    const r=.024+.061*scatter()**2
    const tint=new T.Color().setHSL(.07+.062*scatter(),.23+.26*scatter(),.14+.27*scatter())
    stones(tint,x,y,z,r*1.35,r*.52,r*.86,.19*scatter(),i*2.39,.19*scatter())
  }
  applyTexture(stones.finish().material,'wet-cobbles',`
    float strata=texture(noiseVolume,worldPoint*1.83).r;
    float sand=texture(noiseVolume,worldPoint*6.4).r;
    vec4 fleck=texture(gravelTile,worldPoint.xz*2.35+worldPoint.y*.62);
    float up=inverseTransformDirection(normal,viewMatrix).y;
    diffuseColor.rgb*=vec3(1.,.96,.81)*(.13+.73*strata+.83*sand)*(.51+.87*fleck.a);
    diffuseColor.rgb+=fleck.rgb*.09;
    diffuseColor.rgb*=.57+.43*max(up,0.);
    roughnessFactor=.28+.38*strata;
  `,'uniform sampler2D gravelTile;',sediment)
  const bank=limestone(group,84)
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const t=i/8
    bank(0x73684e,6.45+.53*t+side*(1.72+2.03*smooth(t,0,.83)),4.36,-9.62-t*2.73,
      1.14,1.77+.53*rnd(),.93,.16,rnd(),side*.21)
  }
  // Partially submerged stones break the outline of the outlet.
  for(const side of [-1,1])for(let i=0;i<24;i++){
    const t=i/23,r=.13+.35*rnd()
    const x=6.75+side*(1.12+1.77*t+.25*Math.sin(t*9+side))
    bank(i%3?0x756549:0x544d34,x,5.93-r*.45,-10.65-2.65*t,
      r*1.25,r*.65,r,.13,rnd()*3,.15)
  }
  bank.finish()
  const pools=water(group,pair(false),'terrace-pools',poolShader,1,events)
  water(group,mergeGeometries(spills.map(curtain)),'terrace-spills',sheetShader,2,events)
  const sprays=[]
  for(const [x,y,z,w] of spills){
    const cloud=addSpray(group,{center:new T.Vector2(x,z),scale:w*.18,count:120,dropSize:.88,opacity:.73,mistAlpha:.46})
    cloud.position.y=y
    cloud.material.uniforms.fallsTime=waterTime
    cloud.renderOrder=3
    sprays.push(cloud)
  }
  pools.userData.levels=levels
  actions?.add('surge',15,t=>{
    surgeTime.value=t||-1
    sprays.forEach((cloud,i)=>{
      const [,y,z]=spills[i]
      const age=t-(z+21.9)*.54
      const strength=smooth(age,0,1.65)*(1-smooth(age,4,8))
      const lift=(y>6?.107:.068)*strength
      levels[Number(y>6)]=lift
      cloud.position.y=y+lift
      cloud.material.uniforms.strength.value=.73+.64*strength
      cloud.material.uniforms.dropSize.value=.88+.48*strength
    })
  })
  return pools
}
