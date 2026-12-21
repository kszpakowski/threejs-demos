import { layers } from './surfaceMaps.js'
import { cutoutLeaf } from './foliage.js'
import { aggregateMap,trailContacts } from './trailMaps.js'
import { frondGeometry } from '../ferns.js'
import * as T from 'three'
import { batch } from '../instances.js'
import { applyTexture } from '../procedural.js'
import { textureRock } from '../rockTexture.js'
import { pathY,pathZ } from './layout.js'
import { rootNetwork } from './attachments.js'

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
  float relief=0.012*(soilTile.a-0.5)+0.024*dust+0.006*grain+0.013*loam+0.009*chips.r*stone+0.0028*fines.r;
  relief*=1.-0.62*wear;
  vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
  vec3 u=cross(b,normal),v=cross(normal,a);
  float det=dot(a,u);
  normal=normalize(normal-sign(det)*(u*dFdx(relief)+v*dFdy(relief))/max(abs(det),0.000001));
  roughnessFactor=clamp(0.78+0.18*(0.5-soilTile.a)+0.17*dust+0.1*grain-0.28*wet-0.08*stone,0.43,1.0);
`

function litterBlade(){
  const g=new T.PlaneGeometry(1,1,6,2)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*2,z=p.getY(i)*2
    p.setXYZ(i,x,0.18*x*x+0.11*Math.abs(z)+0.06*x*z,z*(1-x*x)+0.21*x*x)
  }
  g.computeVertexNormals()
  return g
}

export function banks(scene) {
  const trails=new Map()
  const aggregate=aggregateMap()
  const log=new T.CylinderGeometry(0.055,0.047,1,10,14)
  const vertices=log.attributes.position
  for(let i=0;i<vertices.count;i++){
    const t=vertices.getY(i)
    vertices.setZ(i,vertices.getZ(i)+0.012*Math.sin(t*9)+0.004*Math.cos(t*21))
    vertices.setX(i,vertices.getX(i)+0.018*Math.cos(t*8)+0.006*Math.sin(t*24))
  }
  log.computeVertexNormals()
  const steps=batch(scene,log,null)
  const pebbles=batch(scene,new T.DodecahedronGeometry(1),null)
  const fallen=batch(scene,litterBlade(),null,true)
  const {branch,finish}=rootNetwork(scene)
  const fronds=batch(scene,frondGeometry(),'leaf',true)
  const ledges=batch(scene,new T.DodecahedronGeometry(1,1),'rock')
  let seed=812
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  for(const side of [-1,1]){
    // Place a pair of rows around each timber to form a banked tread.
    const rows=Array.from({length:19},(_,j)=>({d:Math.max(0,j-8)*0.22,rise:0}))
    const posts=[]
    for(let i=0;i<23;i++){
      const d=2.395+i*0.49+(rnd()-0.5)*0.079
      const skew=0.175*(rnd()-0.5)
      posts.push({d,skew})
      rows.push({d:d-0.073,rise:-0.042,skew},{d:d+0.073,rise:0.039,skew},
        {d:d+0.24,rise:0,skew:0})
    }
    for(let d=13.7;d<=17;d+=0.22)rows.push({d,rise:0})
    const terrain=new T.PlaneGeometry(1,1,88,rows.length-1)
    const p=terrain.attributes.position
    for(const [j,row] of rows.entries()){
      for(let i=0;i<=88;i++){
        const s=(i-44)*0.21
        const border=T.MathUtils.smoothstep(Math.abs(s),0.68,1.67)
        const d=row.d+(row.skew||0)*s*(1-border)
        const height=pathY(d)+row.rise*(1-border)+border*(0.14+0.09*Math.sin(i*0.81+d)+0.046*rnd())+0.013*(rnd()-0.5)
        const drop=Math.max(0,8-j)
        const recess=side<0?1.23*T.MathUtils.smoothstep(drop,0,5):0.98*T.MathUtils.smoothstep(drop,0,3)*T.MathUtils.smoothstep(s,0.8,2.4)
        // Pull the bank back at the river bend without folding the outer grid.
        const shoulder=Math.max(0,Math.abs(s)-2.5)
        const edge=border*(0.14*Math.sin(i)+0.07*Math.sin(i*0.52+d*1.7))+Math.min(3.2,shoulder*0.65)
        const x=5.99+recess+d-drop*(side>0?0.065:0.17)+edge*Math.exp(-d/5)
        const fall=0.36*shoulder*Math.exp(-d/2.5)+0.42*T.MathUtils.smoothstep(Math.abs(s),1.85,3.55)*Math.exp(-d/1.26)
        // Return the exposed west bank into the forest floor beyond the bend.
        const end=side<0?T.MathUtils.smoothstep(-s,7.36+0.21*Math.sin(d*3),9.24):0
        p.setXYZ(j*89+i,side*(x+end*(1.46+0.21*Math.sin(j))),height-drop*0.89-fall-end*6.8,side*s+pathZ(d,side))
      }
    }
    // Rows advance along X and columns along Z. Reverse the plane's winding
    // so the normal bias pushes receivers out of the trail, not into it.
    const indices=terrain.index.array
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]
      indices[i]=indices[i+1]
      indices[i+1]=a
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
      scene.add(new T.Mesh(surface,material))
    }
    for(const {d,skew} of posts){
      const r=0.78+0.37*rnd()
      const color=rnd()<0.5?0x76604d:0x65513f
      const length=1.18+0.60*rnd(),x=side*(5.99+d),z=pathZ(d,side)
      const burial=0.052*Math.max(0,Math.sin(d*3.58+side))**3
      steps(color,x,pathY(d)+0.018-burial,z,r,length,r,Math.PI/2,skew,0.098*(rnd()-0.5))
      stamp(x,z,0.142,0.67*length,skew,0.75)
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
        fallen(color,q.x,q.y+0.004,q.z,r,r,width,tilt,angle,0)
        stamp(q.x,q.z,r+0.028,width+0.026,angle,0.79)
      }else{
        const r=0.007+rnd()**2*0.034
        stamp(q.x,q.z,r*1.52+0.01,r*1.21+0.01,i,0.9)
        pebbles(i%2?0x887968:0x665848,q.x,q.y,q.z,r,0.52*r,0.78*r,0,i)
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
  finish()
  for(const [x,y,z,r] of [[-8.46,0.44,8.27,1.04],[-9.3,0.24,9.23,1.13],[-10.5,0.08,9.94,1.05],[-8.3,0.14,9.26,0.51]]){
    ledges(0x535649,x,y,z,r*1.12,r*0.93,r,0.21,z,0.39)
  }
  // Overlap the sloped return with the receding ridge in the wide approach.
  ledges(0x474b3f,-10.07,0.84,9.52,1.68,1.51,1.29,-0.23,1.31,0.31)
  ledges(0x494e3d,-11.63,0.56,10.36,1.87,1.14,1.68,0.24,2.4,-0.24)
  for(let i=0;i<16;i++){
    const a=2.4*i,l=0.63+0.29*Math.cos(i)
    fronds(i%2?0x405e25:0x536d35,-9.71,2.02,9.36,l,l,l,0.27+0.51*Math.sin(i),a,0)
  }
  ledges.finish()
  cutoutLeaf(fronds.finish(),'fern')
  applyTexture(steps.finish().material,'step-wood',`
    float groove=texture(noiseVolume,localPoint*vec3(3.2,0.23,3.2)).r;
    float wear=texture(noiseVolume,worldPoint*1.36).r;
    float split=texture(noiseVolume,localPoint*vec3(11.0,0.58,11.0)).r;
    diffuseColor.rgb*=(0.24+groove*1.06+0.67*wear)*smoothstep(0.08,0.49,split);
    diffuseColor.rgb*=mix(1.0,0.52,smoothstep(0.22,0.5,abs(localPoint.y)));
    float crest=smoothstep(0.0,0.85,inverseTransformDirection(normal,viewMatrix).y);
    float scuff=smoothstep(8.1,10.4,abs(worldPoint.x))*crest*(0.44+wear);
    diffuseColor.rgb*=1.+0.6*scuff;
    totalEmissiveRadiance+=vec3(0.019,0.016,0.011)*scuff;
    roughnessFactor=0.73+0.19*groove;
  `)
  applyTexture(pebbles.finish().material,'trail-chip',`
    diffuseColor.rgb*=0.37+texture(noiseVolume,worldPoint*3.1).r;
  `)
  applyTexture(fallen.finish().material,'dry-blade',`
    float midrib=1.0-smoothstep(0.0,0.09+fwidth(meshUV.y),abs(meshUV.y-0.5));
    float speck=texture(noiseVolume,worldPoint*3.7).r;
    float veinPhase=meshUV.x*7.0-abs(meshUV.y-0.5)*1.25;
    float veins=(1.0-smoothstep(0.0,0.1+fwidth(veinPhase),abs(fract(veinPhase)-0.5)))
      *(1.0-smoothstep(0.12,0.63,fwidth(veinPhase)));
    float decay=smoothstep(0.34,0.65,speck+0.48*abs(meshUV.y-0.5));
    diffuseColor.rgb*=mix(vec3(1.54,1.39,1.24),vec3(0.62,0.56,0.53),decay);
    diffuseColor.rgb*=0.79+0.56*speck+0.57*midrib+0.25*veins;
    roughnessFactor=0.85;
  `)
  return trails
}
