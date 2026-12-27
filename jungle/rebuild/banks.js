import {riverPath} from './riverPath.js'
import {detailMaterial} from '@jungle/three-assets/detailMaps'
import {maps} from '@jungle/three-assets/maps'
import {bankShelf,trailChip,bankTrail,timberGeometry,litterBlade} from '@jungle/three-assets/riverTerrain'
import { layers,woodMaps } from './surfaceMaps.js'
import {westBlade} from './westLeaves.js'
import { cutoutLeaf } from './foliage.js'
import { aggregateMap,trailContacts } from './trailMaps.js'
import { frondGeometry } from '../ferns.js'
import * as T from 'three'
import { batch } from '../instances.js'
import { applyTexture } from '../procedural.js'
import { textureRock } from '../rockTexture.js'
import { pathY,pathZ } from './layout.js'
import { rootNetwork,surfaceProbe } from './attachments.js'

// The center is compacted earth. Damp leaf mold and moss collect along its margins.
const soil = /* glsl */ `
  float loam = texture(noiseVolume, worldPoint*0.19).r;
  float dust = texture(noiseVolume, worldPoint*1.14).r;
  float grain = texture(noiseVolume, worldPoint*4.85,-0.65).r;
  vec2 ground = worldPoint.xz*sign(worldPoint.x);
  float curve = 0.095*pow(max(ground.x-7.99,0.0),1.55);
  vec2 strip = (ground-vec2(5.8,curve-4.0))/vec2(16.0,8.0);
  vec2 edge = abs(strip-0.5);
  float contact = mix(texture(trailAO,strip).r,1.0,smoothstep(0.48,0.5,max(edge.x,edge.y)));
  float westBend=smoothstep(7.,10.,worldPoint.z)*smoothstep(-19.,-13.,worldPoint.x)*(1.-smoothstep(-7.,-4.,worldPoint.x));
  // Map steep banks along their height instead of stretching pebbles down the wall.
  vec3 bankNormal=abs(inverseTransformDirection(normal,viewMatrix));
  if(westBend>0. && bankNormal.y<.56)
    ground=bankNormal.z>bankNormal.x?worldPoint.xy:worldPoint.zy;
  vec2 tile = ground/1.2;
  vec4 chips = texture(aggregate,tile);
  vec4 fines = texture(aggregate,mat2(1.48,1.94,-1.94,1.48)*tile);
  float distanceToPath = abs(meshUV.x-0.5)*18.48 + 0.62*(loam-0.5) + 0.38*(dust-0.5);
  float verge = smoothstep(0.52,1.51,distanceToPath);
  float wet = smoothstep(0.41,0.73,0.63*loam+0.37*dust+0.19*verge);
  // Raised particles break through compacted soil. Wet humus fills low pockets.
  float burial = 0.32-0.22*verge+0.18*(dust-0.5);
  float stone = chips.g*smoothstep(burial-0.19,burial+0.09,chips.r);
  float centerWear=1.-smoothstep(0.26,0.56,distanceToPath+0.12*(dust-0.5));
  float bypass=1.-smoothstep(0.11,0.38,abs(ground.y-curve+1.01+0.09*sin(ground.x*2.7)));
  float wear=max(centerWear,bypass*smoothstep(7.7,9.,ground.x)*(1.-smoothstep(12.,15.,ground.x)));
  stone*=1.-0.84*wear;
  float humus = smoothstep(0.28,0.76,verge+0.39*(grain-0.5)-0.58*stone);
  float moss = smoothstep(0.89,1.94,distanceToPath)*wet*humus;
  vec3 clay = diffuseColor.rgb*(0.39+0.78*dust+0.42*loam);
  vec3 mulch = vec3(0.094,0.061,0.033)*(0.35+loam+dust*0.68);
  vec3 earth = mix(mix(clay,mulch,humus),vec3(0.039,0.061,0.017)*(0.3+dust),moss);
  vec3 mineral = mix(vec3(0.051,0.037,0.026),vec3(0.48,0.39,0.31),chips.b*chips.b);
  diffuseColor.rgb = mix(earth,mineral,stone);
  diffuseColor.rgb *= (0.32+0.55*grain+0.58*fines.b+0.23*chips.b)*contact;
  diffuseColor.rgb *= mix(1.0,chips.a,0.46+0.52*verge)*fines.a*(1.0-0.32*wet);
  vec4 soilTile=texture(trailScan,ground*0.91+0.037*loam);
  diffuseColor.rgb*=mix(vec3(1.),vec3(0.42)+soilTile.rgb*vec3(4.,6.,8.),0.66*(1.-stone));
  vec3 packedSoil=vec3(0.165,0.109,0.067)*(0.43+0.61*loam+0.52*dust+0.32*grain)*contact;
  diffuseColor.rgb=mix(diffuseColor.rgb,packedSoil,0.68*wear);
  float bendLight=smoothstep(8.7,12.5,abs(worldPoint.x))*(1.-smoothstep(0.28,1.31,distanceToPath));
  diffuseColor.rgb*=1.+0.34*bendLight;
  totalEmissiveRadiance+=vec3(0.009,0.008,0.006)*bendLight*contact;
  float lowerFlight=westBend*(1.-smoothstep(.72,1.42,distanceToPath));
  // Cross two scales of leaf mould so grit breaks through the compacted tread.
  vec4 duff=texture(trailScan,mat2(.8,.6,-.6,.8)*ground*1.77+.013*dust);
  vec3 trailBed=vec3(.041,.032,.022)+min(soilTile.rgb,vec3(.25))*vec3(.81,1.,1.24)+duff.rgb*.44;
  diffuseColor.rgb=mix(diffuseColor.rgb,trailBed*contact*(.42+.51*grain+.55*dust),.83*lowerFlight);
  diffuseColor.rgb=mix(diffuseColor.rgb,mineral,lowerFlight*.39*chips.g*smoothstep(.49,.74,chips.r));
  float turn=(1.-smoothstep(-24.,-20.,worldPoint.x))*(1.-smoothstep(0.,5.,worldPoint.z))
    *smoothstep(5.,8.,worldPoint.y);
  vec3 mould=(.34+.67*grain+.39*dust)*(.65+.45*fines.a)*
    (vec3(.028,.021,.015)+min(soilTile.rgb,vec3(.23))*vec3(.7,.95,1.2)+duff.rgb*.5);
  mould=mix(mould,mineral,.43*chips.g*smoothstep(.49,.74,chips.r));
  diffuseColor.rgb=mix(diffuseColor.rgb,mould,turn*(1.-smoothstep(.65,1.52,distanceToPath))*.95);
  // Damp leaf mould gathers in the shade around the shoulder stones.
  float leftFoot=length((worldPoint.xz-vec2(-22.99,-7.48))/vec2(.62,.59));
  float rightFoot=length((worldPoint.xz-vec2(-22.99,-5.43))/vec2(.43,.39));
  float stoneFoot=1.-smoothstep(.78,1.48,min(leftFoot,rightFoot)+.17*(dust-.5));
  diffuseColor.rgb*=1.-.64*stoneFoot*smoothstep(8.,9.5,worldPoint.y);
  diffuseColor.rgb*=1.-turn*(.12+.23*verge+.09*wet);
  // Three terrain rows per riser. Keep the landings clear.
  if(turn>0. && meshUV.y<.34){
    float row=meshUV.y*216.;
    float sill=3.*floor(row/3.+.5);
    float seam=abs(row-sill+.12*(grain-.5));
    float timber=step(21.,sill)*step(3.,mod(sill,29.))*(1.-smoothstep(.59,.93,distanceToPath));
    diffuseColor.rgb*=1.-turn*timber*(.77-.27*dust)*(1.-smoothstep(.33,1.08,seam));
  }
  float station=smoothstep(8.7,11.,worldPoint.x)*(1.-smoothstep(21.,23.,worldPoint.x))
    *(1.-smoothstep(1.05,1.68,distanceToPath));
  vec3 grit=vec3(.055,.042,.032)+min(soilTile.rgb,vec3(.25))*vec3(.93,1.25,1.62)+duff.rgb*.59;
  diffuseColor.rgb=mix(diffuseColor.rgb,grit*(.36+.6*dust+.57*grain)*contact*(.71+.47*fines.a),.82*station);
  diffuseColor.rgb=mix(diffuseColor.rgb,mineral,station*.49*chips.g*smoothstep(.43,.75,chips.r));
  float moisture=station*(1.-smoothstep(17.,21.,worldPoint.x));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.61,.72)*(.81+.35*duff.a),moisture);
  float damp=lowerFlight*(1.-smoothstep(.055,.31,worldPoint.y+.1*(grain-.5)+.07*(loam-.5)));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.39,.45,.48),damp);
  float cutFace=smoothstep(5.8,7.6,worldPoint.z)*(1.-smoothstep(8.7,10.,worldPoint.z))
    *smoothstep(-15.,-12.,worldPoint.x)*(1.-smoothstep(-9.,-7.,worldPoint.x));
  float lichen=smoothstep(.35,.68,.56*loam+.31*dust+.13*grain);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.058,.081,.021)*(.38+grain+fines.r*.43),cutFace*lichen);
  float relief=0.012*(soilTile.a-0.5)+0.024*dust+0.006*grain+0.013*loam+0.009*chips.r*stone+0.0028*fines.r;
  relief*=(1.-(0.62-.39*lowerFlight)*wear)*(1.-.48*lowerFlight);
  vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
  vec3 u=cross(b,normal),v=cross(normal,a);
  float det=dot(a,u);
  normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),0.000001));
  roughnessFactor=clamp(0.78+0.18*(0.5-soilTile.a)+0.17*dust+0.1*grain-0.28*wet-0.08*stone,0.43,1.0);
  roughnessFactor=mix(roughnessFactor,.32+.21*grain,damp);
`

export function banks(scene) {
  const trails=new Map()
  let northFace,poolFace
  const aggregate=aggregateMap()
  const log=timberGeometry()
  const steps=batch(scene,log,null)
  // Less bowed trunks on the lower flight. Retain the bark, worn
  // centre and splintered ends of the detailed library geometry.
  const lowerLog=timberGeometry(),points=lowerLog.attributes.position
  for(let i=0;i<points.count;i++){
    const t=points.getY(i)
    points.setX(i,points.getX(i)-.52*(.018*Math.cos(8*t)+.006*Math.sin(24*t)))
    points.setZ(i,points.getZ(i)-.62*(.012*Math.sin(9*t)+.004*Math.cos(21*t)))
  }
  // About 2 m of bark along a 0.4 m circumference. Keep cap UV islands separate.
  const {uv}=lowerLog.attributes,{radialSegments,heightSegments}=lowerLog.parameters
  for(let i=0;i<(radialSegments+1)*(heightSegments+1);i++){
    uv.setY(i,4.6*(points.getY(i)+.5))
  }
  lowerLog.computeVertexNormals()
  const lowerSteps=batch(scene,lowerLog,null)
  // Ease the sawn rims without pulling the cap triangles into long splinters.
  const stair=lowerLog.clone(),wood=stair.attributes.position
  const sideCount=(heightSegments+1)*(radialSegments+1)
  for(let i=0;i<wood.count;i++){
    const y=wood.getY(i)
    const t=i<sideCount?.5-Math.floor(i/(radialSegments+1))/heightSegments:.5*Math.sign(y)
    const bevel=1-.075*T.MathUtils.smoothstep(Math.abs(t),.45,.5)
    wood.setXYZ(i,wood.getX(i)*bevel,t+.075*(y-t),
      wood.getZ(i)*bevel+.006*T.MathUtils.smoothstep(Math.abs(t),.36,.5))
  }
  stair.computeVertexNormals()
  const stationSteps=batch(scene,stair,null)
  const chips=[0,1,2,3].map(type=>batch(scene,trailChip(type),null))
  function pebbles(color,x,y,z,r,h,d,tilt,turn,ground){
    const type=r<.009?3:turn%3
    chips[type](color,x,y+.17*r,z,r,h,d,tilt,turn)
    if(!ground||r<.022)return
    for(let j=0;j<4;j++){
      const a=turn+2.4*j,w=r*(.09+.11*Math.cos(a)**2)
      const reach=r*(1.12+.37*Math.sin(5*a))
      const q=ground(x+reach*Math.sin(a),z+reach*Math.cos(a))
      chips[3](j%2?color:0xb49975,q.x,q.y,q.z,w,w*.64,w,0,a)
    }
  }
  const fallen=batch(scene,litterBlade(false),null,true)
  const curled=batch(scene,litterBlade(),null,true)
  const {branch,finish}=rootNetwork(scene)
  const fronds=batch(scene,frondGeometry(),'leaf',true)
  const ledges=batch(scene,bankShelf(),'rock')
  let seed=812
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  for(const side of [-1,1]){
    const {terrain,p,rows,posts}=bankTrail(side,rnd)
    if(side>0){
      for(let j=8;j<rows.length;j++){
        const d=rows[j].d
        const rise=T.MathUtils.smoothstep(d,3,5)*(1-T.MathUtils.smoothstep(d,12,14))
        for(let i=36;i<=52;i++){
          const k=j*89+i,s=Math.abs(i-44)*.21
          const bank=T.MathUtils.smoothstep(s,.48,1.02)*(1-T.MathUtils.smoothstep(s,1.05,1.65))
          p.setY(k,p.getY(k)+rise*bank*(.054+.024*Math.sin(j*1.6+i)))
        }
      }
      // Carry the east cliff behind the wooded shore, rolling its raw edge
      // below the water along an uneven line.
      for(let j=0;j<rows.length;j++)for(let i=78;i<=88;i++){
        const k=j*89+i
        const turn=T.MathUtils.smoothstep(i,78+.86*Math.sin(j*.72),88)*(1-T.MathUtils.smoothstep(j,6,12))
        p.setXYZ(k,p.getX(k)+turn*(2.45+.32*Math.sin(j)),p.getY(k)-turn*4.4,p.getZ(k)+turn*.73)
      }
    }else{
      // Fold the old exposed end under the rock shoulder, preserving
      // the central strip where the new tread meets this exact row.
      for(let j=rows.length-8;j<rows.length;j++)for(let i=0;i<89;i++){
        const k=j*89+i
        const lip=T.MathUtils.smoothstep(j,rows.length-8,rows.length-1)
        const side=T.MathUtils.smoothstep(Math.abs(i-44),6,14)
        p.setY(k,p.getY(k)-lip*side*5.7)
      }
    }
    terrain.computeVertexNormals()
    const earth=new T.MeshStandardMaterial({color:0x8d7861,side:T.DoubleSide})
    // Only the underside casts into the shadow map to avoid self-shadow stripes.
    earth.shadowSide=T.BackSide
    const {map,stamp}=trailContacts(side)
    applyTexture(earth,'bank-soil',soil,'uniform sampler2D aggregate, trailAO, trailScan;',{
      trailScan:{value:layers.trail},aggregate:{value:aggregate},trailAO:{value:map}
    })
    for(const z of [-0.69,0.69])stamp(side*6,z,0.27,0.25,0,0.81)
    const rock=new T.MeshStandardMaterial({color:0x6a6c64,side:T.DoubleSide,flatShading:true})
    textureRock(rock)
    const split=8*88*6
    for(const [material,start,end] of [[rock,0,split],[earth,split,terrain.index.count]]){
      const surface=new T.BufferGeometry()
      for(const [key,attr] of Object.entries(terrain.attributes))surface.setAttribute(key,attr)
      surface.setIndex(new T.BufferAttribute(terrain.index.array.slice(start,end),1))
      const mesh=new T.Mesh(surface,material)
      if(side<0&&material===earth)northFace=mesh
      if(side<0&&material===rock)poolFace=mesh
      scene.add(mesh)
    }
    for(const {d,skew} of posts){
      const landing=side>0?1-T.MathUtils.smoothstep(d,3,6):0
      const r=(0.78+0.37*rnd())*(1+.34*landing)
      const color=rnd()<0.5?0xb49675:0x937b65
      const length=1.18+0.60*rnd(),x=side*(5.99+d),z=pathZ(d,side)
      const burial=0.052*Math.max(0,Math.sin(d*3.58+side))**3
      const roll=.098*(rnd()-.5)
      if(side>0&&d>3.6){
        const span=1.59+.47*(length-1.18),radius=1.52+.8*(r-.94)
        stationSteps(color,x,pathY(d)-.011-.46*burial+.006*Math.cos(d*7),z,radius,span,radius,Math.PI/2,skew,roll*.25)
        stamp(x,z,.144,.65*span,skew,.88)
      }else{
        steps(color,x,pathY(d)+0.018+.016*landing-burial,z,r,length,r,Math.PI/2,skew,roll)
        stamp(x,z,.142,.67*length,skew,.75)
      }
    }

    // Sample the same triangles that are rendered, including uneven shoulders.
    function sample(row,column){
      const j=Math.floor(row),i=Math.floor(column),x=column-i,y=row-j
      const k=j*89+i
      const at=index=>new T.Vector3().fromBufferAttribute(p,index)
      const a=at(k+1),b=at(k+89),c=at(x+y<1?k:k+90)
      const point=x+y<1?c.multiplyScalar(1-x-y).addScaledVector(a,x).addScaledVector(b,y):
        c.multiplyScalar(x+y-1).addScaledVector(a,1-y).addScaledVector(b,1-x)
      return point
    }
    // Resolve a world-space point back onto the skewed tread triangles.
    function ground(x,z){
      let d=side*x-5.99,s=side*(z-pathZ(d,side)),point
      for(let step=0;step<3;step++){
        d=T.MathUtils.clamp(d,0,rows.at(-1).d-0.001)
        const end=rows.findIndex((row,k)=>k>8&&row.d>=d)
        const t=(d-rows[end-1].d)/(rows[end].d-rows[end-1].d)
        point=sample(end-1+t,44+T.MathUtils.clamp(s/0.21,-43,43))
        d+=side*(x-point.x)
        s+=side*(z-point.z)
      }
      return point
    }
    trails.set(side,{ground,stamp,edge:Array.from({length:89},(_,i)=>new T.Vector3().fromBufferAttribute(p,p.count-89+i)),earth})
    if(side>0)stationVerge(posts,ground,stamp,fallen,fronds,chips)
    for(let i=0;i<1300;i++){
      const row=8+(i<420?rnd()*4.6:rnd()*77)
      const column=44+(rnd()<0.5?-1:1)*((i<420?i%5<2:i%6===0)?rnd()*3.5:2.45+rnd()*5.6)
      const center=Math.abs(column-44)
      const swept=center<1.91+0.33*Math.sin(row*1.35+column)&&i%13!==0
      const edge=44+Math.sign(column-44)*(2.32+0.65*Math.sin(i*2.67)+center*0.41)
      const q=sample(row,swept?edge:column)
      if(i%3){
        const r=(0.031+0.059*rnd())*(row<13?0.76:1)
        const color=new T.Color().setHSL(0.055+rnd()*0.06,0.21+rnd()*0.33,0.055+0.234*rnd())
        const width=r*(0.31+0.29*rnd()),tilt=rnd()*0.17,angle=rnd()*6
        const place=r>.071&&q.x*q.x<100?curled:fallen
        place(color,q.x,q.y+0.004,q.z,r,r,width,tilt,angle,0)
        stamp(q.x,q.z,r+0.028,width+0.026,angle,0.79)
      }else{
        const r=0.007+rnd()**2*0.034
        stamp(q.x,q.z,r*1.52+0.01,r*1.21+0.01,i,0.9)
        pebbles(i%2?0x887968:0x665848,q.x,q.y,q.z,r,0.52*r,0.78*r,0,i,ground)
      }
    }
    // Fade the litter into the tread without changing later scatter seeds.
    for(let i=0;i<210;i++){
      const d=(i*0.618034%1)**1.4*2.8
      const z=(i%2?1:-1)*(0.23+0.39*(i*0.414214%1)+0.085*Math.sin(12*d+i))
      const q=ground(side*(6+d),z)
      const r=0.005+0.016*(i*0.75488%1)**2
      stamp(q.x,q.z,r*1.56,r*1.43,i,0.71)
      if(i%4)pebbles(i%3?0x806449:0xbda387,q.x,q.y,q.z,r,0.51*r,r*0.73,0,i)
      else fallen(i%3?0x755034:0x9b7748,q.x,q.y+0.003,q.z,r*1.66,r,r*0.82,0,i)
    }
    for(let i=0;i<60;i++){
      const j=9+rnd()*67,dir=i%2?1:-1
      const points=[]
      for(let n=0;n<11;n++){
        const q=sample(j+n*0.59,44+dir*(2.88+n*0.49+0.48*Math.sin(n*0.9+i)))
        q.y+=n===10?-0.048:0.023*Math.sin(n*0.55+i)-0.002
        points.push(q)
      }
      branch(points,0.022+0.065*rnd(),true,12)
    }
    // Seat low understory on the rim, outside the footpath and the camera approaches.
    const savedSeed=seed
    const sites=[]
    for(let i=0;i<380;i++){
      const sign=i%2?1:-1
      const row=8+rnd()**1.8*18
      const column=44+sign*(6.25+rnd()*23)
      const q=sample(row,column)
      if(sites.some(a=>a.distanceToSquared(q)<0.48**2))continue
      sites.push(q)
      const size=(Math.abs(column-44)<9.5?0.55:1)*(0.44+0.52*rnd())*(side>0&&sign>0?0.68:1)
      for(let j=0;j<7;j++){
        const l=size*(0.62+0.57*rnd())
        const tint=new T.Color().setHSL(0.218+rnd()*0.084,0.44+0.21*rnd(),0.096+rnd()*0.141)
        fronds(tint,q.x,q.y-0.032,q.z,l*1.35,l,l,0.85-j*0.168,j*2.4+rnd(),rnd()*0.44-0.22)
      }
      if(i%3===0){
        const r=0.11+0.27*rnd()
        ledges(0x5a5545,q.x,q.y-0.061,q.z,r*1.42,r*0.72,r,0.13,i,0.3)
      }
    }
    for(let i=0;i<480;i++){
      const q=sample(8+rnd()*21,44+(i%2?1:-1)*(5+rnd()*20))
      const r=0.018+rnd()*0.062
      stamp(q.x,q.z,r*1.4,r*0.98,i,0.72)
      if(i%2)fallen(i%3?0x745339:0x9d7849,q.x,q.y+0.006,q.z,r,r,r*0.41,0,i)
      else pebbles(i%3?0x574737:0x978875,q.x,q.y,q.z,r,r*0.41,r*0.76,0,i)
    }
    // Continue the planting beyond the path shoulder and down exposed walls.
    for(let i=0;i<165;i++){
      const column=44+(i%2?1:-1)*(14+29*rnd())
      const q=sample(5.5+17*rnd()**1.5,column)
      if(sites.some(a=>a.distanceToSquared(q)<0.41**2))continue
      sites.push(q)
      const r=0.24+0.48*rnd()
      if(i%2)ledges(0x514f40,q.x,q.y-0.13,q.z,r,r*0.83,1.32*r,0.34,i,0.22)
      for(let j=0;j<8;j++){
        const l=(0.45+0.54*rnd())*(0.78+r*0.58)
        fronds(i%3?0x52632b:0x324922,q.x,q.y-0.03,q.z,l*1.3,l,l,j*0.16-0.46,j*2.4+i,0.14)
      }
    }
    seed=savedSeed
  }
  for(const [x,y,z,r] of [[-8.46,0.44,8.27,1.04],[-9.3,0.24,9.23,1.13],[-10.5,0.08,9.94,1.05],[-8.3,0.14,9.26,0.51]]){
    ledges(0x535649,x,y,z,r*1.12,r*0.93,r,0.21,z,0.39)
  }
  // Overlap the sloped return with the receding ridge in the wide approach.
  ledges(0x403f35,-10.45,.31,9.05,.91,.85,.77,.15,.47,.12)
  ledges(0x474b3f,-10.07,0.84,8.85,1.39,1.51,1.19,-0.23,1.31,0.31)
  ledges(0x494e3d,-11.63,0.72,9.39,1.46,1.22,1.32,0.24,2.4,-0.24)
  for(let i=0;i<16;i++){
    const a=2.4*i,l=0.63+0.29*Math.cos(i)
    fronds(i%2?0x405e25:0x536d35,-9.71,1.83,9.19,l,l,l,0.27+0.51*Math.sin(i),a,0)
  }
  // Stagger the bedding at the east return down to the shallows.
  for(const [x,y,z,w,h,d] of [
    [8.52,.46,7.36,1.34,1.02,1.46],[9.36,1.48,8.15,1.34,1.38,1.17],
    [10.47,.74,9.36,1.68,1.38,1.56],[11.68,.56,10.05,1.78,1.15,1.35],
    [10.34,2.4,9.12,1.32,1.78,1.19],[11.52,3.8,9.43,1.55,1.67,1.39],
    [12.4,2.03,10.22,1.86,1.96,1.4],[13.93,1.32,11.02,1.89,2.31,1.53],
    [9.58,3.37,8.22,1.36,1.46,1.11],[8.73,.02,8.95,1.14,.55,.92],[9.96,.04,10.4,.83,.44,.74]
  ]){
    ledges(0x56574c,x,y,z,w,h,d,.12,x,.17)
    for(let i=0;i<8;i++){
      const l=.39+.49*rnd()
      fronds(0x406027,x-.17,y+h*.47,z,l,l,l,.6-.14*i,i*2.4,.14)
    }
  }
  trails.get(-1).descent=riverPath(scene,trails.get(-1),steps,lowerSteps,ledges,fronds,chips,fallen,curled)
  trails.get(-1).approach=northFace
  finish()
  // Use the exposed face of the upper approach as the back of the outcrop.
  // Keep the rock centres behind the soil and plant only on exposed faces.
  const bankHit=surfaceProbe([northFace])
  const pockets=[]
  for(let i=0;i<78;i++){
    const x=-13.6+5.4*((i*.618034)%1),y=1.48+3.36*((i*.414214)%1)
    const site=bankHit(x,y,10.26,0,0,-1)
    if(!site||site.p.z<6.4||site.p.z>9.2)continue
    const r=.31+.55*Math.cos(i*3.79)**2
    ledges(i%2?0x616047:0x444c35,x,y,site.p.z-.14*r,r*1.14,r*.92,r,.29,i,.35*Math.sin(i))
    pockets.push([x,y+.42*r])
  }
  const outcrop=ledges.finish()
  const faceHit=surfaceProbe([outcrop,northFace])
  const climbers=[0,1,2].map(shape=>batch(scene,westBlade(shape),'leaf',true))
  for(const [i,[x,y]] of pockets.entries()){
    if(i%4===0)continue
    const hit=faceHit(x,y,10.24,0,0,-1)
    if(!hit||hit.p.z<6.4||hit.n.y<-.42)continue
    const p=hit.p.addScaledVector(hit.n,-.034)
    const fan=Math.cos(i*3.13+x*2.6)>.32
    for(let k=0;k<(fan?5:8);k++){
      const l=(.24+.36*Math.sin(i*2.7)**2)*(.85+.25*Math.cos(k+i))
      const yaw=1.67*Math.sin(i+k*2.4)+.48*Math.cos(x*7)
      if(fan)fronds(k%3?0x466628:0x748e36,p.x,p.y,p.z,l*1.2,l,l,.79-.19*k,yaw,.26*Math.sin(i*k))
      else{
        const age=.5+.5*Math.sin(2.7*i+k)
        const length=l*(.84+.37*age)
        // Older outer blades droop over the rock, young ones turn up.
        climbers[(i+k)%3]([0x395525,0x597330,0x475825,0x677a32][(k+i)%4],
          p.x,p.y,p.z,length,length,length,.35-.87*age,yaw,.5*Math.sin(i+k))
      }
    }
  }
  // Probe the exposed face of the stone divider from the stair side.
  // Only sockets above head height or clear of the walking line survive.
  const westFace=surfaceProbe([outcrop])
  for(let i=0;i<152;i++){
    const z=-3.9+6.6*((i*.618034)%1),y=7.6+3.46*((i*.414214)%1)
    const hit=westFace(-24.4,y,z,1,0,0)
    if(!hit||hit.p.x> -20.1||hit.n.y<-.46)continue
    const site=hit.p.addScaledVector(hit.n,-.014)
    for(let j=0;j<7;j++){
      const a=i+j*2.4,s=(.18+.45*Math.sin(i*1.7)**2)*(.74+.26*Math.cos(a))
      climbers[(i+j)%3](j%3?0x456127:0x779239,...site,s*.72,s,s,
        1.18-.24*j,-1.57+.97*Math.sin(a),.31*Math.sin(a*3))
    }
  }
  dressWestShelves(scene,faceHit,climbers,fronds,surfaceProbe([poolFace,outcrop]))
  for(const add of climbers)add.finish()
  cutoutLeaf(fronds.finish(),'fern')
  finishTimbers(lowerSteps,true)
  finishTimbers(stationSteps,true).name="Station risers"
  finishTimbers(steps)
  const stone=detailMaterial('gravel',{color:new T.Color(2.4,2.38,2.25)})
  applyTexture(stone,'trail-chip',`
    float chipTone=texture(noiseVolume,worldPoint*3.1).r;
    float grit=texture(noiseVolume,worldPoint*14.2).r;
    diffuseColor.rgb*=.31+.78*chipTone+.46*grit;
  `)
  for(const chip of chips){
    const mesh=chip.finish()
    mesh.material.dispose()
    mesh.material=stone
  }
  for(const blades of [fallen,curled]){
    Object.assign(blades.finish().material,maps('litter'),{alphaTest:.4,roughness:.85})
  }
  return trails
}

export function finishTimbers(steps,lower=false){
  const mesh=steps.finish()
  const timber=Object.assign(mesh.material,lower?woodMaps('bark'):maps('timber'))
  if(lower)timber.normalScale.set(.49,.53)
  applyTexture(timber,'step-wood',`
    float groove=texture(noiseVolume,localPoint*vec3(3.2,1.18,3.2)).r;
    float wear=texture(noiseVolume,worldPoint*1.36).r;
    float split=texture(noiseVolume,localPoint*vec3(11.0,0.58,11.0)).r;
    float soil=smoothstep(.43,.64,wear+.18*split-.12*groove);
    diffuseColor.rgb*=(0.38+groove*.83+0.51*wear)*smoothstep(.06,.43,split);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.042,.019),soil*.58);
    diffuseColor.rgb*=mix(1.0,0.91,smoothstep(0.22,0.5,abs(localPoint.y)));
    float crest=smoothstep(0.0,0.85,inverseTransformDirection(normal,viewMatrix).y);
    float scuff=smoothstep(8.1,10.4,abs(worldPoint.x))*crest*(0.44+wear);
    scuff+=smoothstep(7.,10.,worldPoint.z)*crest*(.26+.54*wear);
    diffuseColor.rgb*=1.+0.6*scuff;
    diffuseColor.rgb+=vec3(.044,.033,.016)*scuff;
    float west=smoothstep(8.,10.,worldPoint.z)*(1.-smoothstep(-7.,-4.,worldPoint.x));
    float flight=smoothstep(9.,10.,worldPoint.x)*(1.-smoothstep(19.,21.,worldPoint.x));
    west=max(max(west,flight),1.-smoothstep(-25.,-23.,worldPoint.x));
    float wetBark=texture(noiseVolume,worldPoint*vec3(3.4,6.1,3.8)).r;
    float soilLine=smoothstep(-.037,.018,localPoint.z+.034*(wetBark-.5));
    vec3 crumb=vec3(.143,.086,.041)*(.51+wetBark+.31*wear);
    diffuseColor.rgb=mix(diffuseColor.rgb,crumb,west*soilLine*(.37+.39*soil));
    diffuseColor.rgb*=1.+west*(.62*wetBark-.29-.16*scuff*soil);
    // Short, flaking wet patches interrupt the long axial grooves.
    float fleck=texture(noiseVolume,worldPoint*vec3(9.,19.,8.)).r;
    float eroded=smoothstep(.35,.68,.44*wetBark+.38*wear+.32*fleck-.09*split);
    float buried=smoothstep(-.046,.012,localPoint.z+.033*(fleck-.5));
    vec3 chips=vec3(.132,.082,.043)*(.26+.89*fleck+.58*wetBark);
    diffuseColor.rgb=mix(diffuseColor.rgb,chips,west*(.18+.48*eroded));
    float peeled=smoothstep(.43,.58,.49*wetBark+.38*wear+.22*fleck);
    vec3 patina=mix(vec3(.065,.05,.024),vec3(.203,.133,.071),peeled);
    diffuseColor.rgb=mix(diffuseColor.rgb,patina*(.4+fleck),west*(.18+.31*buried));
    vec3 scaleBark=texture(map,meshUV).rgb*vec3(1.13,.97,.74);
    diffuseColor.rgb=mix(diffuseColor.rgb,scaleBark*(.49+.4*crest+.51*fleck),west*(.79-.19*eroded));
    diffuseColor.rgb*=1.-west*buried*(.21+.28*soil);
    diffuseColor.rgb*=vec3(1.)+flight*(vec3(-.34,-.24,-.14)+.13*crest-.24*soilLine);
    diffuseColor.rgb*=1.+(1.-smoothstep(-25.,-23.,worldPoint.x))*(vec3(.17,.28,.31)*crest-.18*soilLine);
    // Follow the circumference across the grain and the log axis along it.
    // The even wraps keep checks continuous at the UV seam.
    float bendWood=(1.-smoothstep(-25.,-23.,worldPoint.x))*smoothstep(5.,8.,worldPoint.y);
    if(bendWood>0.){
      float along=localPoint.y;
      float drift=texture(noiseVolume,vec3(localPoint.xz*1.6,along*.21)).r;
      // Rotate the visible grain from one riser to the next.
      float phase=.17*sin(worldPoint.y*5.2)+.09*sin(worldPoint.z*2.35);
      float ring=meshUV.x+phase+.039*(drift-.5)+.004*(wear-.5);
      // Mirrored volume repeats every two units. Drift and noise meet at
      // the back seam. Break the splits where the raised grain wears off.
      float fibre=texture(noiseVolume,vec3(6.*ring,along*.39,worldPoint.y*.06)).r;
      float fissure=texture(noiseVolume,vec3(2.*ring,along*.145,.43)).r;
      // Follow the grain around denser patches. Only a few fibres split
      // along their length and their edges soften with viewing distance.
      float grainAxis=ring+.024*(fissure-.5)+.011*(fibre-.5);
      float strand=texture(noiseVolume,vec3(12.*grainAxis,.43*along,1.3)).r;
      float pores=texture(noiseVolume,vec3(20.*grainAxis,1.7*along,.56)).r;
      float cut=(1.-smoothstep(.24,.43,strand+.22*(pores-.5)))*smoothstep(.28,.61,fissure);
      float checks=1.-smoothstep(.22,.39,fissure+.17*(fleck-.5));
      float exposedWood=smoothstep(.2,.94,crest+.4*(wear-.5));
      vec3 heart=mix(vec3(.116,.081,.047),vec3(.225,.17,.114),exposedWood);
      heart*=max(.18,.22+1.34*fibre+.59*(fleck-.5))*(1.-.73*checks);
      diffuseColor.rgb=mix(diffuseColor.rgb,heart,bendWood*(.59-.25*eroded));
      diffuseColor.rgb*=1.-bendWood*(.31*buried+.12*soil);
      diffuseColor.rgb*=1.+bendWood*(.67*(strand-.5)+.47*(pores-.5)-.65*cut);
    }
    roughnessFactor=0.73+0.19*groove-.24*west*eroded;

  `)
  return mesh
}

// Creepers follow the exposed face, bridging small recesses between stones.
// Each leaf pair shares the same spline as the supporting runner.
function dressWestShelves(scene,hit,blades,fronds,shore){
  const vines=rootNetwork(scene)
  let seed=7361
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const tones=[0x47601f,0x597127,0x344c1c,0x729337,0x455b29]
  for(let i=0;i<36;i++){
    const x=-13.24+5.25*(i*.618034%1),top=1.28+3.76*rnd()
    const phase=6.28*rnd(),slope=.58*(rnd()-.5),path=[]
    const length=.68+1.79*rnd()
    for(let k=0;k<=14;k++){
      const t=k/14,y=top-length*t
      if(y<.09)break
      const u=x+t*slope+.12*Math.sin(6*t+phase)
      const site=hit(u,y,10.43,0,0,-1)
      if(!site||site.p.z<6.65||site.p.z>9.89){
        if(path.length)break
        continue
      }
      const p=site.p
      if(path.length&&Math.abs(p.z-path.at(-1).z)>.58)break
      p.z+=.027
      path.push(p)
    }
    if(path.length<5)continue
    for(let j=1;j<path.length-1;j++){
      const p=path[j]
      p.z=Math.max(p.z,.5*(path[j-1].z+path[j+1].z))
    }
    const base=path[0]
    base.z-=.072
    const curve=new T.CatmullRomCurve3(path)
    const n=Math.ceil(curve.getLength()/.096)
    vines.branch(path,.008+.005*rnd(),true,n*2)
    for(let j=1;j<n;j++){
      const t=(j+.2*rnd())/n,p=curve.getPointAt(t)
      const l=(.11+.13*rnd())*(1-.38*t)
      const yaw=(j%2?1:-1)*(.75+.6*rnd())
      blades[(i+j)%3](tones[j%5],p.x,p.y,p.z,l*1.27,l,l,.42+.83*rnd(),yaw,.72*(rnd()-.5))
    }
  }
  // The pool-facing rock strip is a separate mesh from the upper soil.
  // Stop runners at deep clefts rather than spanning open water.
  let state=4312
  const next=()=> (state=state*16807%2147483647)/2147483647
  for(let i=0;i<64;i++){
    const z=3.48+3.99*next(),top=.81+3.53*next(),path=[]
    for(let k=0;k<8+9*(i%3);k++){
      const y=top-.081*k
      if(y<.09)break
      const site=shore(-5,y,z+.13*Math.sin(.31*k+i),-1,0,0)
      if(!site||site.p.x< -10||site.p.x> -6.3)break
      const p=site.p
      if(k&&p.distanceTo(path.at(-1))>.32)break
      p.x+=k?.036:-.048
      path.push(p)
    }
    if(path.length<4)continue
    const curve=new T.CatmullRomCurve3(path)
    vines.branch(path,.009,true,path.length*2)
    for(let j=1;j<path.length;j++){
      const t=j/path.length,p=curve.getPointAt(t)
      const l=(.16+.25*next())*(1-.59*t)
      const leaf=i%5===0&&j<4?fronds:blades[(j+i)%3]
      leaf(tones[(j+i)%5],p.x,p.y,p.z,l,l,l,.21+.84*next(),1.57+(j%2?1:-1)*next(),next()-.5)
    }
  }
  // Wrap the growth around the east-facing side, hidden to front probes.
  for(let i=0;i<32;i++){
    const z=7.32+2.42*rnd(),y=.36+3.26*rnd()
    const site=hit(-6.25,y,z,-1,0,0)
    if(!site||site.p.x> -7.52||site.p.x< -11.2||site.n.x<.18)continue
    const p=site.p.addScaledVector(site.n,-.031)
    const length=.28+.38*rnd()
    for(let j=0;j<7;j++){
      const l=length*(.55+.6*rnd())
      const place=i%3?blades[(j+i)%3]:fronds
      place(tones[(j+i)%5],p.x,p.y,p.z,l*.77,l,l,.81-.24*j,.31+2.47*rnd(),rnd()-.5)
    }
  }
  vines.finish()
  // Low rosettes spill onto the shelf at the foot of the wall.
  for(let i=0;i<66;i++){
    const x=-12.9+5.18*rnd(),z=7.94+1.77*rnd()
    const site=hit(x,6,z,0,-1,0)
    if(!site||site.n.y<.35||site.p.y<.06||site.p.y>3.9)continue
    const p=site.p.addScaledVector(site.n,-.026)
    const size=.21+.41*rnd(),turn=6.28*rnd()
    for(let j=0;j<6;j++){
      const l=size*(.55+.58*rnd()),yaw=turn+j*2.39
      const place=i%4===0?fronds:blades[(j+i)%3]
      place(tones[(j+i)%5],p.x,p.y,p.z,l*(.72+.35*rnd()),l,l,.48-.23*j,yaw,rnd()-.5)
    }
  }
}

// Follow the actual slope at each fragment. Keep this seed independent
// so changes in density don't move the trees or shift the other bank.
function stationVerge(posts,ground,stamp,fallen,fronds,chips){
  let seed=21337
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const up=new T.Vector3(0,1,0)
  // Continue the forest litter over the smooth transition to the clearing.
  const crest=Array.from({length:7},(_,i)=>({d:13.6+.47*i,skew:0}))
  for(const {d,skew} of [...posts,...crest]){
    if(d<3.6)continue
    for(const side of [-1,1]){
      for(let i=0;i<34;i++){
        const offset=side*(i<8?.16+.57*rnd():.48+.85*rnd())
        const run=d+skew*offset+(i<6?.1+.067*rnd():.49*rnd()-.2)
        const x=5.99+run,z=pathZ(run,1)+offset,q=ground(x,z)
        const yaw=6.28*rnd()
        const normal=ground(x,z+.012).sub(q).cross(ground(x+.012,z).sub(q)).normalize().applyAxisAngle(up,-yaw)
        const r=(.033+.06*rnd())*(i<8?.71:1)
        const tone=new T.Color([0xbb8744,0x7d653c,0x857333,0x966441,0x654231][i%5]).multiplyScalar(.45+.41*Math.sin(i*4.3+d)**2)
        fallen(tone,q.x,q.y+.003,q.z,r,r*.49,r*.51,Math.atan2(normal.z,normal.y),yaw,-Math.asin(normal.x))
        stamp(q.x,q.z,r*1.18,r*.82,yaw,.63)
        for(let k=0;k<3;k++){
          const p=ground(x+.16*(rnd()-.5),z+.23*(rnd()-.5)),w=.009+.036*rnd()**2
          chips[(i+k)%4](k?0x897562:0x544235,p.x,p.y-.002,p.z,w,w*.51,w*.81,0,yaw+k)
        }
      }
      // Small, intermittent colonies in the damp pockets between risers.
      if(Math.sin(5.3*d+side)>-.14){
        const x=d+6.17,p=ground(x,pathZ(x-5.99,1)+side*(.98+.11*Math.cos(d*4)))
        for(let i=0;i<7;i++){
          const l=.17+.17*Math.sin(d*3+i)**2
          fronds(i%3?0x486124:0x708333,p.x,p.y-.016,p.z,l*1.17,l,l,.66-.16*i,i*2.4+d,.3*Math.sin(i))
        }
      }
      if(rnd()<.42)continue
      const x=d+6.04+.23*rnd(),p=ground(x,pathZ(x-5.99,1)+side*(1.07+.49*rnd()))
      for(let i=0;i<8;i++){
        const l=.18+.36*rnd()
        fronds(i%3?0x52722b:0x779535,p.x,p.y-.024,p.z,l*1.12,l,l,.48-.14*i,i*2.4+x,rnd()-.5)
      }
    }
  }
}
