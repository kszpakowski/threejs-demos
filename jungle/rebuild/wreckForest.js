import {accessTrunk} from './riverRoute.js'
import {lighting} from '../bounceLight.js'
import {cordate} from '@jungle/three-assets/canopyLeaves'
import {addSpray} from '../spray.js'
import {maps} from '@jungle/three-assets/maps'
import {wingFrond,canopyBuilders,spillGeometry,spillPool,spillSpray} from '@jungle/three-assets/wreckCanopy'
import {wingPoint} from '@jungle/three-assets/wreckWing'
import {limestone} from './limestone.js'
import {waterTime} from './cascade.js'
import {applyTexture} from '../procedural.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from '../instances.js'
import {frondGeometry} from '../ferns.js'
import {textureSurface} from '../surfaces.js'
import {woodMaps} from './surfaceMaps.js'
import {cutoutLeaf,heartBlade} from './foliage.js'
import {crownSprays,branchPlan,fork} from './crowns.js'
import {grove} from './timberline.js'
import {branchBatches} from './limbs.js'
import {supports,airframe,wreckShots} from './wreckLayout.js'
import {terraceGround} from './terraceBanks.js'
import {cenoteDistance} from './cenoteLayout.js'

export function canopy(parent,rig){
  const group=new T.Group()
  group.name='Canopy forest'
  parent.add(group)
  let seed=341
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const green=()=>new T.Color().setHSL(.19+.104*rnd(),.48,.06+.143*rnd())
  const trunks=grove(group),limbs=branchBatches(group,batch)
  const foliage=crownSprays(group,batch,()=>{})
  const approach=new T.Line3(...wreckShots[0].slice(1,3).map(p=>new T.Vector3(...p)))
  const forward=new T.Line3(airframe(0,.4,-2),airframe(0,.4,-7))
  const base=new T.Vector3(),nearest=new T.Vector3()
  function shoots(color,x,y,z,size,...args){
    base.set(x,y,z)
    const free=Math.min(...[approach,forward].map(line=>
      line.closestPointToPoint(base,true,nearest).distanceTo(base)))
    // Keep the low sprays out of the three streams and the landing pool.
    const clearance=Math.hypot(x-7.44,z+39.55,Math.max(0,y-5.5))-3.12
    if(clearance<=0)return
    const width=Math.min(size,clearance*.67,Math.max(.15,(free-2.8)*.58))
    foliage(color,x,y,z,width,width,width,...args.slice(2))
  }
  // Plants are generated in world coordinates. Split only the moving
  // batches, preserving the original random stream and rest transforms.
  const batches=[]
  function plants(parent){
    const fern=batch(parent,frondGeometry(),'leaf',true)
    const leaf=batch(parent,heartBlade(),'leaf',true)
    const hanging=batch(parent,cordate(true),'leaf',true)
    const wing=batch(parent,wingFrond(),null,true)
    const builder=canopyBuilders(rnd,green,fern,leaf,shoots,hanging,wing)
    batches.push({parent,fern,leaf,hanging,wing,wood:builder.wood})
    return builder
  }
  const forest=plants(group)
  const {tuft,v,stem,vine,support,access}=forest
  const attached=new T.Group()
  attached.name='Airframe vegetation'
  group.add(attached)
  const growth=rig?plants(attached):forest
  function bearing(root,tip){
    const pivot=new T.Group(),parts=new T.Group()
    pivot.position.copy(root)
    parts.position.copy(root).negate()
    pivot.add(parts)
    group.add(pivot)
    const axis=tip.clone().sub(root).cross(v(0,-1,0)).normalize()
    rig.forks.push({pivot,axis})
    return plants(parts)
  }
  if(rig)rig.forks=[]
  const bearings=[]
  const arms=supports.map((_,i)=>support(i,rig?(root,tip)=>bearings[i]=bearing(root,tip):undefined))
  access(terraceGround(8.7,-26),accessTrunk)
  for(let i=0;i<178;i++){
    const a=2.4*i,r=8+rnd()*16
    let x=10+r*Math.cos(a)
    let z=-35+r*Math.sin(a)
    // Keep an open corridor along the ledge and expose the distant crowns.
    if(x>12&&z> -35)x+=14
    if(x>12&&x<22&&z< -37)x+=6
    if(z> -29)continue
    if(z< -38&&z> -46&&x>4&&x<13)x-=12
    if(z< -37&&z> -45&&x>13&&x<24)x+=9
    // Move the entire tree beyond the vault, allowing for low spreading crowns.
    if(cenoteDistance(x,z)<16)z-=18
    const h=14+rnd()*19,w=.11+rnd()*.42
    const bark=0x665238
    const attach=trunks(bark,x,h/2-6,z,w,h,w)
    for(const b of branchPlan(h,rnd))fork(limbs,shoots,bark,green,attach(b.t),b.a,b.tilt,b.length,w)
    for(let j=0;j<21;j++){
      const p=attach(.38+.6*rnd()),s=2+rnd()*3.6
      shoots(green(),p.x,p.y,p.z,s,s,s,rnd()*1.8,j*2.4,rnd()-.5)
    }
  }
  for(let i=0;i<220;i++){
    const x=1+rnd()*19,z=-31-rnd()*22
    const s=1.5+rnd()*3
    const bankX=cenoteDistance(x,z)<16?x+4:x
    shoots(green(),bankX,-3,z,s,s,s,rnd(),i*2.39,.3)
  }
  for(let i=0;i<108;i++){
    const x=4+10*rnd(),z=-23-5*rnd()
    if(Math.abs(x-8.8+(z+25)*.71)<1.07)continue
    tuft(v(x,terraceGround(x,z),z),.38+.66*rnd())
  }
  for(let i=0;i<17;i++){
    const p=airframe(1.34,.04,-1.94+i*.33+.18*rnd())
    if(i===11||i>13||i<3)growth.vine(p,.65+2.4*rnd())
    const x=.35+.44*Math.sin(i*1.62)
    const size=.16+.64*Math.pow(rnd(),2)
    growth.tuft(airframe(x,Math.sqrt(1.34**2-x*x),-1.87+i*.31),size,10,true)
  }
  for(const z of [-1.12,-.89,-.63,.18,.27]){
    growth.vine(airframe(...wingPoint(1,4.87,(z+1.35)/2.12,-1).toArray()),1.2+3.4*rnd(),true)
    growth.tuft(airframe(...wingPoint(1,1.35+rnd()*.7,(z+1.6)/2.55).toArray()),.38,10,false,true)
  }
  for(let i=0;i<8;i++){
    const a=1.1+.63*rnd()
    const p=airframe(1.32*Math.cos(a),1.32*Math.sin(a),2.57+rnd()*.33)
    growth.vine(p,.23+.24*rnd())
  }
  // Overhanging growth breaks the downstream sightline. Leave the low
  // channel beneath the arch free for the ascent from Upper pool.
  const arch=stem(.16,v(4.4,terraceGround(4.4,-20.4)-.16,-20.4),
    v(5.1,10.48,-20.48),v(7.63,9.98,-20.23),v(9.74,10.74,-20.3))
  for(let i=0;i<48;i++){
    const p=arch.getPointAt(.32+.68*rnd())
    const size=.82+1.32*rnd()
    foliage(green(),p.x,p.y,p.z,size,size,size,.28+rnd(),i*2.39,rnd()-.5)
  }
  for(let i=0;i<52;i++){
    const x=9.18+3.1*rnd(),z=-22.25-rnd()*.7
    const size=1.6+1.8*rnd()
    foliage(green(),x,terraceGround(x,z)-.06,z,size,size,size,rnd()*.56,i*2.39,rnd()*.4-.2)
  }
  // A fork in front of the aft windows grips the trailing edge. The main
  // arm stays below the wing, clear of the cargo entrance and propeller.
  const saddle=airframe(1.91,.02,1.13)
  const foot=v(saddle.x-.78,6.94,saddle.z+.37)
  const bole=stem(.55,v(foot.x-.8,-5,foot.z-1),foot,saddle,
    saddle.clone().add(v(.36,3.8,-.25)),saddle.clone().add(v(-.66,11,.8)))
  const brace=rig?bearing(foot,airframe(4.84,-.51,-.66)):forest
  const cradle=brace.stem(.365,foot,airframe(3.65,-1.02,.16),airframe(4.84,-.51,-.66))
  for(let i=0;i<32;i++){
    const a=2.4*i,r=.43+.075*rnd()
    const q=bole.getPointAt(.49+.32*rnd()).add(v(Math.sin(a)*r,0,Math.cos(a)*r))
    tuft(q,.42+.53*rnd(),8)
    if(i%4===0)vine(q,1.1+2.7*rnd())
  }
  for(let j=0;j<12;j++){
    const q=cradle.getPointAt(.4+j*.048)
    brace.tuft(q,.81,8)
    if(j%3===0)brace.vine(q,2.4+3.1*rnd())
  }
  for(let j=0;j<9;j++){
    const q=airframe(.42*Math.cos(j),1.346,-2.3+.28*rnd())
    growth.tuft(q,.53,7,true)
  }
  // Secondary roots follow the supporting trunk. Epiphytes spread across
  // both the bark and the leading edge, anchored at the same stations.
  for(let i=0;i<11;i++){
    const a=2.4*i
    const path=[]
    for(let j=0;j<12;j++){
      const t=.37+j*.033
      const angle=a+.48*Math.sin(t*7+a)+t*1.7,r=.54*(1-.18*t)
      path.push(bole.getPointAt(t).add(v(r*Math.cos(angle),0,r*Math.sin(angle))))
    }
    stem(.023+.036*rnd(),...path)
    for(let j=0;j<5;j++)tuft(path[3+Math.floor(8*rnd())],.35+.64*rnd(),7)
  }
  for(let i=0;i<38;i++){
    const x=1.5+3.46*rnd(),t=i%2?.07+.19*rnd():.79+.18*rnd()
    const q=airframe(...wingPoint(1,x,t).toArray())
    growth.tuft(q,.18+.29*rnd(),6,true)
    if(i%5===0)growth.vine(airframe(...wingPoint(1,x,i%2&&x>3.32?.006:.994).toArray()),.66+3.2*rnd())
  }
  for(let j=0;j<21;j++){
    const p=airframe(1.312,.04,.62+1.92*rnd())
    growth.tuft(p,.23+.39*rnd(),7)
    if(j%3===0)growth.vine(p,1.75+2.42*rnd())
  }
  // Undergrowth behind the torn fuselage and a low crown across the ravine.
  for(let i=0;i<95;i++){
    const x=3+rnd()*3,y=4+12*rnd(),z=-31-rnd()*1.8
    if(Math.hypot(x-5.9,z+32.4)<2.45&&y>7.5&&y<13)continue
    const size=.8+rnd()*1.85
    foliage(green(),x,y,z,size,size,size,rnd(),i*2.39,rnd())
  }
  for(let i=0;i<52;i++){
    const x=5+rnd()*9,z=-33-6*rnd(),s=1.6+rnd()*3
    // Keep a gap over the plunge pool without changing the seeded scatter.
    const width=Math.min(s,Math.max(.22,.62*(Math.hypot(x-7.44,z+39.55)-1.9)))
    foliage(green(),x,-.4+3*rnd(),z,width,width,width,rnd(),i*2.39,rnd())
  }
  for(let j=0;j<20;j++){
    const q=airframe(.31+.48*rnd(),1.28,-1.4+j*.23)
    growth.tuft(q,.49+.57*rnd(),11,true)
  }
  // Plant the exposed eastern side of the cenote ridge. Maintain an
  // unbroken midground between the upper terraces and the aft doorway.
  for(let i=0;i<8;i++){
    const x=1.44+.75*rnd(),z=-28.3-i*1.41
    const base=stem(.24+.23*rnd(),v(x,1,z),v(x+.5,9,z-.6),v(x-.6,18,z))
    for(let j=0;j<21;j++){
      const q=base.getPointAt(.06+.93*rnd())
      const s=Math.min(1.9+2.25*rnd(),(cenoteDistance(q.x,q.z)-10.6)*.8)
      foliage(green(),q.x,q.y,q.z,s,s,s,rnd()*1.5,j*2.39,.4-rnd())
    }
  }
  for(let i=0;i<100;i++){
    const x=2+3.4*rnd(),z=-34-8*rnd(),s=1.87+1.6*rnd()
    foliage(green(),x,1+3*rnd(),z,s,s,s,rnd()*1.7,i*2.39,rnd())
  }
  ravine(group,tuft,rnd)

  // Add small colonies after the seeded forest and ravine. Sample actual
  // bark vertices so the hanging stems start on the irregular lower face.
  const arm=arms[2]
  const {tubularSegments,radialSegments}=arm.parameters
  function socket(t,direction){
    const row=Math.round(t*tubularSegments)*(radialSegments+1)
    const p=v(),best=v()
    let score=-Infinity
    for(let i=0;i<radialSegments;i++){
      p.fromBufferAttribute(arm.attributes.position,row+i)
      if(p.dot(direction)>score){
        score=p.dot(direction)
        best.copy(p)
      }
    }
    return best
  }
  for(const [t,length] of [[.59,1.42],[.61,.71],[.68,2.38],[.76,1.13],[.79,.65]]){
    const anchor=socket(t,v(.28,-1,.37))
    const branch=bearings[2]??forest
    branch.vine(anchor,length,true)
    branch.tuft(socket(t,v(.6,.9,.57)),.31+.25*rnd(),6,false,true)
  }
  // Ferns follow the wing taper and the top of the instrument coaming.
  for(const [x,t,size] of [[2.98,.49,.32],[3.16,.52,.17],[4.36,.74,.24],[4.54,.8,.15]]){
    growth.tuft(airframe(...wingPoint(1,x,t).toArray()),size,6,true,true)
  }
  for(const [x,z,size] of [[-.85,-2.72,.15],[-.76,-2.68,.083],[.26,-2.76,.064],[.62,-2.63,.092]]){
    growth.tuft(airframe(x,.212,z),size,5,true,true)
  }
  const mat=new T.MeshStandardMaterial({color:new T.Color(.91,1.21,1.09),...woodMaps('bark')})
  textureSurface(mat,'bark')
  const barkCompile=mat.onBeforeCompile
  mat.onBeforeCompile=function(shader,renderer){
    barkCompile.call(this,shader,renderer)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float mossPatch=texture(noiseVolume,worldPoint*.28).r+.49*texture(noiseVolume,worldPoint*2.56).r;
      float mossLayer=smoothstep(.75,1.02,mossPatch);
      outgoingLight*=mix(vec3(.83,.74,.57),vec3(1.21,1.57,.31),mossLayer);
      #include <opaque_fragment>
    `)
  }
  mat.customProgramCacheKey=()=>'wreck-fork'
  trunks.finish()
  foliage.finish()
  limbs.finish()
  for(const {parent,wood,fern,leaf,hanging,wing} of batches){
    const forks=new T.Mesh(mergeGeometries(wood),mat)
    forks.name='Canopy forks and lianas'
    parent.add(forks)
    if(wing.count)Object.assign(wing.finish().material,maps('shoot'))
    if(fern.count)cutoutLeaf(fern.finish(),'fern')
    if(leaf.count)cutoutLeaf(leaf.finish(),'heart')
    if(hanging.count)cutoutLeaf(hanging.finish(),'heart')
  }
  // Low trunks in the ravine are outdoors even where they share the
  // passage's x/y range. Keep their daylight and atmospheric perspective.
  group.traverse(o=>{if(o.isMesh)o.material.userData.openAir=true})
  if(rig)rig.plane.attach(attached)
}

// Distant spill seen below the engine. A stepped lip feeds three curved
// ribbons in front of a limestone wall. Share the river's pause/reset clock.
function ravine(group,tuft,rnd){
  const stone=limestone(group,7)
  for(let i=-6;i<=6;i++){
    const x=7.44+i*1.52
    const y=4.8+.48*rnd()+Math.min(3,Math.abs(i)*.78)
    const z=-42.86+.25*rnd()
    stone(0x53624b,x,y-6,z,1.71,6,1.5,0,.15*rnd(),0)
    for(let j=0;j<7;j++){
      const p=new T.Vector3(x+rnd()-.5,y-.45-rnd()*4,z+1.23)
      if(Math.abs(p.x-7.44)<1.07)continue
      stone(0x354736,p.x,p.y-.48,p.z,.88,.72,.69)
      tuft(p,1.5,10)
    }
  }
  // Recess the upstream edge into a cleft in the rock.
  stone(0x515244,7.44,4.6,-42.9,1.3,.99,1.24)
  for(const side of [-1,1])for(let i=0;i<7;i++){
    const p=new T.Vector3(7.44+side*(.83+.26*rnd()),5.54-i*.35,-42.42+i*.31)
    stone(0x4e533d,p.x,p.y-.48,p.z,.47,.68,.74)
    tuft(p,.96,8)
  }
  for(let i=0;i<31;i++){
    const a=i*2.4,r=3+10*rnd()
    stone(0x46523a,8+r*Math.cos(a),-6-rnd(),-40+r*Math.sin(a),3,1.8,3)
  }
  // Ledges around the outlet and a splash basin catch the downstream end.
  stone(0x4c513f,7.53,4.56,-41.37,1.15,.84,.68)
  // Carry the wet shelf under the accelerating film. Stagger the two
  // shoulders so the stream narrows around the near outcrop before falling.
  stone(0x42483c,7.36,3.54,-41.15,1.58,1.68,1.04,.08,-.14)
  stone(0x373f36,7.43,4.59,-40.99,1.13,.77,.96,.16,.12)
  stone(0x505646,8.62,4.89,-41.57,.61,1.14,1.09,.23,-.27)
  stone(0x424938,6.51,4.72,-40.89,.59,.94,1.04,-.16,.22)
  stone(0x393e34,7.67,4.89,-40.61,.21,.4,.32)
  for(const sign of [-1,1]){
    for(let i=0;i<6;i++){
      const x=7.44+sign*(.78+.22*rnd()),z=-41.53+i*.26
      const y=5.28-i*.16
      stone(0x46523a,x,y-.26,z,.36,.45,.38)
      tuft(new T.Vector3(x,y+.04,z),.64,7)
    }
  }
  for(let i=0;i<15;i++){
    const a=2*Math.PI*i/15,r=3.08+.17*Math.sin(5*a)
    stone(0x53624b,7.44+r*Math.cos(a),-4.69+.17*Math.sin(7*a),-39.55+r*Math.sin(a),1,.86,1)
  }
  // Worn scree covers the straight intersections with the cliff face.
  for(let i=0;i<124;i++){
    const a=2.4*i,r=2.14+.52*Math.sin(i*7)+.21*Math.cos(3*a)
    const w=.18+.31*Math.cos(i*13)**4
    stone(i%3?0x677055:0x958669,7.44+r*Math.cos(a),-4.3-.1*Math.sin(i),
      -39.55+r*Math.sin(a),w*1.21,.82*w,w*.79,.28*Math.cos(a),a)
  }
  stone(0x515643,6.64,.52,-40.17,.73,.68,.94)
  // Partly submerged gravel reads through the shallows near the bank.
  stone(0x254338,7.44,-4.99,-39.55,3.8,.47,3.8)
  for(let i=0;i<168;i++){
    const a=2.4*i,r=1.21+.94*Math.abs(Math.sin(i*9.41))
    const w=.063+.177*Math.cos(i*13)**4
    stone(i%2?0x67755b:0x7e7353,7.44+r*Math.cos(a),-4.43+.094*Math.sin(i),
      -39.55+r*Math.sin(a),w*1.41,.84*w,w,.54*Math.cos(a),a)
  }
  stone.finish()
  const water=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.56,transparent:true,depthWrite:false})
  applyTexture(water,'ravine-spill',`
    float spray=texture(noiseVolume,vec3(localPoint.x*2.,meshUV.y*1.7+waterTime*.69,.32)).r;
    float stream=texture(noiseVolume,vec3(localPoint.x*5.,meshUV.y*.38+waterTime*.17,.7)).r;
    float fog=texture(noiseVolume,vec3(localPoint.xz*1.73,localPoint.y*.62+waterTime*2.7)).r;
    float strands=texture(noiseVolume,vec3(meshUV.x*.83,localPoint.y*.33+waterTime*1.35,.17)).r;
    float foot=1.-smoothstep(-4.26,-3.69,localPoint.y+.28*(spray-.5));
    float bubbles=smoothstep(.18,.74,.5*spray+.28*stream+.22*strands);
    diffuseColor.rgb=vec3(.69,.85,.85)*(.28+.86*bubbles);
    diffuseColor.a=mix(.37+.62*bubbles,.22+.56*strands,foot);
    float broken=smoothstep(.22,.68,.44*strands+.56*spray+.19*(stream-.5));
    float froth=smoothstep(.35,.68,.44*fog+.34*spray+.22*strands);
    float crossWind=texture(noiseVolume,vec3(localPoint.xz*1.1+fog*.12,localPoint.y*.46+waterTime*1.66)).r;
    float lace=smoothstep(.34,.63,.54*crossWind+.46*fog);
    diffuseColor.a*=mix(.12+.88*broken,.048+.83*froth*lace,smoothstep(.18,.71,1.-meshUV.y));
    diffuseColor.rgb*=.5+.79*fog;
    diffuseColor.a*=smoothstep(.0,.19,min(meshUV.x,1.-meshUV.x)+.18*(strands-.5));
    // The shallow feed catches only broken highlights between rocks.
    // Once over the lip, accelerate the texture with the falling sheet.
    float fall=smoothstep(.075,.24,1.-meshUV.y);
    float current=texture(noiseVolume,vec3(localPoint.x*3.1,meshUV.y*6.4+waterTime*2.7,localPoint.z*.8)).r;
    float film=smoothstep(.29,.72,current*.62+fog*.38);
    diffuseColor.a*=mix(.08+.76*film,.72+.66*film,fall);
    diffuseColor.rgb*=mix(.18+.41*film,.65+.63*film,fall);
    float flecks=texture(noiseVolume,localPoint*vec3(3.2,2.1,3.2)+vec3(0.,waterTime*6.,0.)).r;
    float disintegrate=1.-smoothstep(-4.3,1.8,localPoint.y);
    diffuseColor.a*=mix(1.,.04+.95*smoothstep(.34,.68,flecks),disintegrate);
    diffuseColor.a*=smoothstep(-4.3,-4.05,localPoint.y+.15*(spray-.5));
    totalEmissiveRadiance+=vec3(.07,.105,.11)*(.2+bubbles+.26*foot)*mix(.15,1.,fall);
    normal=normalize(normal+mat3(viewMatrix)*vec3(strands-.5,spray-.5,stream-.5)*.8);
  `,'uniform float waterTime;',{waterTime})
  const shadeVeil=water.onBeforeCompile
  water.onBeforeCompile=shader=>{
    shadeVeil(shader)
    shader.vertexShader='uniform float waterTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float flight=1.-uv.y;
      float spray=sin(38.*flight-7.9*waterTime+position.x*9.);
      float trail=sin(17.*flight-3.85*waterTime+position.z*5.);
      // Spread the narrow strands at the bend, anchoring both endpoints.
      float bend=smoothstep(.05,.24,flight)*(1.-smoothstep(.26,.64,flight));
      transformed.z+=bend*(.15*sin(position.x*18.+flight*8.)+.22*(uv.x-.5));
      transformed.xz+=smoothstep(.2,.94,flight)*vec2(.049*spray+.051*trail,.065*trail);
    `)
  }
  // Fit the upstream rows to this shelf. Merge back into the original
  // free fall before the first deflection so the spray origins stay fixed.
  const sheet=spillGeometry()
  const {position,uv}=sheet.attributes
  for(let i=0;i<position.count;i++){
    const t=1-uv.getY(i)
    if(t>=.46)continue
    const x=position.getX(i)
    const feed=1-T.MathUtils.smoothstep(t,.16,.46)
    const crest=Math.sin(Math.PI*t/.46)
    const ripple=.08*Math.sin(16*x+19*t)+.06*Math.sin(31*x-12*t)
    position.setXYZ(i,x+.23*crest,position.getY(i)+crest*(.37+ripple),
      position.getZ(i)+feed*(.92-3.1*t)+ripple*crest)
  }
  sheet.computeVertexNormals()
  const veil=new T.Mesh(sheet,water)
  veil.renderOrder=1
  water.forceSinglePass=true
  veil.userData.water=true
  group.add(veil)
  // Subpixel droplets use a soft point profile. Projected velocity
  // elongates each glint along the flight path and fades it at the toe.
  const droplets=new T.ShaderMaterial({
    uniforms:{skyTint:lighting.skyTint,waterTime},transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 trajectory;
      uniform float waterTime;
      varying vec2 tangent;
      varying float fade;
      void main(){
        float life=2.*trajectory.y/9.81;
        float age=fract(trajectory.w+waterTime/life);
        float t=life*age;
        vec3 p=position+trajectory.xyz*t;
        p.y-=4.905*t*t;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        vec3 velocity=mat3(modelViewMatrix)*(trajectory.xyz-vec3(0.,9.81*t,0.));
        tangent=normalize(velocity.xy-velocity.z*mv.xy/mv.z+vec2(.0001));
        float r=fract(trajectory.w*193.);
        float pixels=(2.+5.*r*r)*projectionMatrix[1][1]/max(.5,-mv.z);
        gl_PointSize=clamp(pixels,1.,7.);
        fade=.71*min(1.,pixels)*smoothstep(0.,.16,age)*(1.-smoothstep(.76,1.,age));
      }`,
    fragmentShader:`
      uniform vec3 skyTint;
      varying vec2 tangent;
      varying float fade;
      void main(){
        vec2 d=(gl_PointCoord-.5)*vec2(2.,-2.);
        vec2 local=vec2(dot(tangent,d),1.58*dot(vec2(-tangent.y,tangent.x),d));
        gl_FragColor=vec4(skyTint*vec3(.79,.94,.98),fade*(1.-smoothstep(.04,1.,length(local))));
        #include <colorspace_fragment>
      }`
  })
  const beads=new T.Points(spillSpray(),droplets)
  beads.userData.water=true
  beads.renderOrder=2
  group.add(beads)
  const deflection=addSpray(group,{center:new T.Vector2(6.65,-39.42),scale:.93,count:450,dropSize:.88,mistAlpha:.46})
  deflection.position.y=1.08
  deflection.material.uniforms.fallsTime=waterTime
  deflection.renderOrder=2
  for(const [x,width] of [[6.74,.145],[7.44,.218],[8.08,.108]]){
    const cloud=addSpray(group,{center:new T.Vector2(x,-39.45),scale:width,count:495,dropSize:1.34,mistAlpha:.51})
    cloud.position.y=-4.25
    cloud.material.uniforms.fallsTime=waterTime
    cloud.renderOrder=2
  }
  const landing=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,transparent:true,side:T.DoubleSide})
  applyTexture(landing,'ravine-pool',`
    vec2 p=localPoint.xz-vec2(7.44,-39.55);
    // Rotate and offset samples away from mirrored volume boundaries.
    vec2 flow=mat2(.8,.6,-.6,.8)*p+vec2(.72,.39);
    float eddy=texture(noiseVolume,vec3(flow*.56,.31+waterTime*.27)).r;
    float rings=sin(14.*length(p)-waterTime*6.+eddy*3.);
    vec2 wake=p+vec2(.22*(eddy-.5),.11*rings)-vec2(0.,.11);
    float foam=exp(-14.*dot(wake,wake));
    foam+=.79*exp(-19.*dot(wake+vec2(.67,0.),wake+vec2(.67,0.)));
    foam+=.58*exp(-25.*dot(wake-vec2(.57,.03),wake-vec2(.57,.03)));
    float froth=texture(noiseVolume,vec3(flow*2.7+.23*eddy,.7+waterTime*.73)).r;
    diffuseColor.rgb*=.31+.46*eddy+.12*rings+.23*froth;
    float shadow=smoothstep(1.05,2.34,length(p)+.46*(froth-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.019,.066,.049)*(.38+eddy),shadow);
    diffuseColor.a=1.-.73*smoothstep(.86,2.1,length(p)+.37*(froth-.5));
    float fizz=smoothstep(.21,.76,froth+.18*rings);
    diffuseColor.rgb+=vec3(.32,.44,.42)*fizz*foam;
    totalEmissiveRadiance+=vec3(.12,.16,.15)*foam*fizz;
    normal=normalize(normal+mat3(viewMatrix)*vec3(eddy-.5,0.,froth-.5)*(.35+foam));
  `,'uniform float waterTime;',{waterTime})
  const pool=new T.Mesh(spillPool(),landing)
  pool.material.forceSinglePass=true
  pool.userData.water=true
  group.add(pool)
}
