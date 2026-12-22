import {terraceBank,shore,sampleGround} from '@jungle/three-assets/terraceTerrain'
import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import { batch } from '../instances.js'
import { frondGeometry } from '../ferns.js'
import { applyTexture } from '../procedural.js'
import { layers } from './surfaceMaps.js'
import { cutoutLeaf, heartBlade } from './foliage.js'
import { catalogPalm } from './catalogPlants.js'
import { grove } from './timberline.js'
import { branchBatches } from './limbs.js'
import { branchPlan, crownSprays, fork } from './crowns.js'
import { wreckShots } from './wreckLayout.js'
import { cenoteDistance } from './cenoteLayout.js'
import { terraceShots } from './terraceLayout.js'
import { limestone } from './limestone.js'

const noise=new ImprovedNoise()
export const terraceGround=(x,z)=>sampleGround(x,z,cenoteDistance)

function groundMesh(){
  const geometry=terraceBank(cenoteDistance)
  const soil=new T.MeshStandardMaterial({color:0x62563e,side:T.DoubleSide})
  soil.shadowSide=T.BackSide
  applyTexture(soil,'terrace-moss',`
    float damp=texture(noiseVolume,worldPoint*0.14).r;
    float tufts=texture(noiseVolume,worldPoint*0.73).r;
    float grit=texture(noiseVolume,worldPoint*4.1,-0.5).r;
    vec4 loam=texture(leafMold,worldPoint.xz*0.92+0.08*damp);
    float cover=smoothstep(0.39,0.61,damp*0.54+tufts*0.35+grit*0.23-0.15*loam.a);
    vec3 velvet=vec3(0.084,0.119,0.021)*(0.42+tufts);
    diffuseColor.rgb=mix(diffuseColor.rgb*(0.31+loam.rgb*vec3(4.,6.,8.)),velvet,cover)
      *(0.23+grit+0.62*loam.a);
    float bedding=smoothstep(.18,.63,1.-abs(inverseTransformDirection(normal,viewMatrix).y));
    float stone=texture(noiseVolume,worldPoint*vec3(.64,3.8,.61)).r;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.131,.094)*(.4+stone+grit*.28),bedding*(1.-cover)*.77);
    float relief=.04*stone*bedding+0.014*loam.a+0.007*grit+0.037*tufts+0.021*cover;
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 u=cross(dy,normal),v=cross(normal,dx);
    float det=dot(dx,u);
    normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),0.000001));
    roughnessFactor=0.58+0.24*cover+0.14*grit;
  `,'uniform sampler2D leafMold;',{leafMold:{value:layers.trail}})
  const mesh=new T.Mesh(geometry,soil)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}

function randomStream(seed){
  return ()=> (seed=seed*16807%2147483647)/2147483647
}

export function terraceBanks(group){
  group.add(groundMesh())
  const outcrop=limestone(group,31)
  const rubble=batch(group,new T.DodecahedronGeometry(1,0),'rock')
  const fern=batch(group,frondGeometry(),'leaf',true)
  const heart=batch(group,heartBlade(),'leaf',true)
  const crown=crownSprays(group,batch,()=>{})
  const ledge=new T.Line3(new T.Vector3(12.4,12.61,-26.6),new T.Vector3(...wreckShots[0][1]))
  function shoots(color,x,y,z,sx,sy,sz,...angles){
    const point=new T.Vector3(x,y,z)
    const distance=ledge.closestPointToPoint(point,true,new T.Vector3()).distanceTo(point)
    const scale=z< -22?T.MathUtils.clamp((distance-2.2)/(1.35*sy),.1,1):1
    crown(color,x,y,z,sx*scale,sy*scale,sz*scale,...angles)
  }
  const trunks=grove(group)
  const limbs=branchBatches(group,batch)
  const [,low,high]=terraceShots.map(shot=>shot[1])
  const clear=(x,z,r)=> (z> -21.9 || Math.abs(x-8)>r+1.3+(-z-22)*.48) && Math.hypot(x-8.46,z+21.4)>r+0.83 &&
    Math.hypot(x-low[0],z-low[2])>r+0.55 &&
    Math.hypot(x-high[0],z-high[2])>r+0.64 &&
    Math.hypot(x-9.45,z+14.9)>r+0.38 && Math.hypot(x-10.3,z+16.5)>r+0.68

  for(const side of [-1,1]){
    const rock=randomStream(2971+side)
    for(let i=0;i<200;i++){
      const d=10.72+rock()*11.6
      const x=7+side*(shore(side,d)+rock()**2*1.9-0.15)
      const r=i<26?0.21+0.49*rock():0.032+0.22*rock()**2
      if(!clear(x,-d,r)||Math.hypot(x-8.5,d-20)<1.32*r+0.58)continue
      const place=i<26?outcrop:rubble
      place([0x544e3f,0x47493d,0x59573f,0x62543d][i%4],x,terraceGround(x,-d)-r*0.17,-d,
        r,r*(0.52+rock()*0.61),r*(0.8+rock()*0.74),rock()*0.54,i*2.39,rock()*0.43)
    }
    const leaves=randomStream(7481+side)
    const sites=[]
    for(let i=0;i<340;i++){
      const d=10.85+leaves()*11.5
      const offset=0.11+leaves()**1.7*3.4
      const x=7+side*(shore(side,d)+offset),z=-d
      const size=(0.22+leaves()*0.67)*(offset<0.44?0.63:1)
      if(!clear(x,z,size)||sites.some(p=>Math.hypot(x-p.x,z-p.z)<0.32*(p.size+size)))continue
      const y=terraceGround(x,z)
      sites.push({x,z,size})
      const blade=i%5?fern:heart
      for(let k=0;k<8;k++){
        const s=size*(0.56+0.54*leaves())
        const tint=new T.Color().setHSL(0.19+0.103*leaves(),0.38+0.31*leaves(),0.081+leaves()*0.146)
        blade(tint,x,y-0.016,z,s*1.23,s,s,k*0.144-0.55,i+2.4*k+leaves()*0.45,leaves()*0.54-0.27)
      }
    }
  }

  // Ferns lean over the narrow outlet and the shaded edge of the sill.
  const sprout=randomStream(935)
  for(const [x,z,size] of [[8.81,-11.33,.79],[8.52,-11.06,.86],[3.82,-14.85,.67],
    [4.08,-18.45,.65],[9.63,-16.12,.52],[10.12,-14.8,.65]]){
    const y=terraceGround(x,z)
    for(let i=0;i<14;i++){
      const s=size*(.55+.58*sprout())
      fern(i%3?0x637b28:0x869537,x,y-.03,z,s*1.25,s,s,sprout()-.54,i*2.4,sprout()*.5-.25)
    }
  }

  // Offset the lower tier of woody plants from the canopy. Preserve an
  // open, asymmetric window onto the stream at the head of the ravine.
  const trees=[{x:9.58,z:-21.65}],shrubs=[]
  for(const tier of [0,1]){
    const site=randomStream(1853+tier*253)
    const rnd=randomStream(3983+tier*73)
    const green=()=>new T.Color().setHSL(0.195+rnd()*0.12,0.36+rnd()*0.36,0.053+rnd()*0.115)
    for(let i=0;i<(tier?300:640);i++){
      const x=-2+18*site(),z=-11.2-17.8*site()
      const margin=Math.max(Math.abs(x-7)-shore(Math.sign(x-7),-z),-z-22)
      if(margin<(tier?1.18:0.58))continue
      // 01B and C look across the same exposed root fan. Keep the low
      // growth on its flanks and the overhanging crowns above both lenses.
      const fan=Math.hypot((x-10.4)*0.82,z+16.3)
      if(fan<2.1||!clear(x,z,tier?1.65:0.58))continue
      const y=terraceGround(x,z)
      if(!tier){
        const patch=noise.noise(x*0.56,6.3,z*0.56)
        const scale=Math.min(0.94+0.93*rnd()+0.81*patch,0.93*margin,fan-1.42)
        if(scale<0.44||!clear(x,z,1.33*scale))continue
        if(shrubs.some(p=>Math.hypot(p.x-x,p.z-z)<0.29*(p.scale+scale)))continue
        shrubs.push({x,z,scale})
        for(let j=0;j<5;j++){
          const l=scale*(0.66+rnd()*0.53)
          shoots(green(),x,y-0.074,z,l,l,l,rnd()*1.27,j*2.4+i,rnd()-0.5)
        }
        continue
      }
      if(trees.some(p=>Math.hypot(x-p.x,z-p.z)<1.36))continue
      trees.push({x,z})
      const h=5.1+6.6*rnd(),r=0.051+0.138*rnd()**2
      const lean=(rnd()-0.5)*0.32
      const bark=new T.Color().setHSL(0.07+0.052*rnd(),0.33,0.036+rnd()*0.064)
      const attach=trunks(bark,x-h*0.5*Math.sin(lean),y+h*0.5-0.52,z,r,h,r,0,0,lean)
      for(const b of branchPlan(h,rnd))fork(limbs,shoots,bark,green,attach(b.t),b.a,b.tilt,b.length,r)
      const tip=attach(0.98)
      for(let k=0;k<9;k++){
        const l=1.43+rnd()*1.82
        shoots(green(),tip.x,tip.y,tip.z,l,l,l,0.47+1.07*rnd(),k*2.4+i,rnd()-0.5)
      }
    }
  }
  // The waterfall head is a dense pocket of shade. Cluster overhead
  // leaves behind the log and root small ferns in the wet bank margins.
  const cover=randomStream(610)
  for(let i=0;i<132;i++){
    const x=2.4+9*cover(),z=-22.25-cover()*2.9
    for(let j=0;j<4;j++){
      const s=.68+cover()*1.34
      if(clear(x,z,s*.6))shoots(new T.Color().setHSL(.23+cover()*.05,.48,.12),x,terraceGround(x,z)-.12,z,s,s,s,.22+cover(),j*2.39+i,cover()-.5)
    }
  }
  for(const [x,z] of [[9.93,-14.64],[10.15,-15.24],[9.76,-17.35],[4.09,-16.9],[4.37,-18.48],[9.64,-13.12],[4.05,-11.89]]){
    for(let j=0;j<11;j++){
      const s=.34+.31*cover()
      fern(0x649238,x,terraceGround(x,z)-.028,z,s,s,s,.17+j*.067,j*2.39,.38*cover())
    }
  }
  // The small palm above the log in A, rooted clear of the upper spill.
  const base=terraceGround(9.58,-21.65)
  catalogPalm(group,9.58,base-0.26,-21.65,3.04,1.87,13,-0.5,2081)
  trunks.finish()
  limbs.finish()
  crown.finish()
  outcrop.finish()
  rubble.finish()
  cutoutLeaf(fern.finish(),'fern')
  cutoutLeaf(heart.finish(),'heart')
}
