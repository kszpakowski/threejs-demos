import { materialMap } from './materialAssets.js'
import * as T from 'three'
import { applyTexture } from '../procedural.js'
const atlas=new URL('./assets/sprigs.png',import.meta.url).href

let sharedAtlas

// Anchor each scan at the actual cut end. Keep the four variants in separate
// instance batches so the shadow and depth passes use exactly the same UVs.
export function crownSprays(scene,planting,redraw){
  const texture=sharedAtlas??=materialMap('sprigs.png',atlas,redraw)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const variants=[298,924,309,922].map((stem,i)=>{
    const g=new T.PlaneGeometry(1,1,4,4)
    const {position,uv}=g.attributes
    for(let j=0;j<position.count;j++){
      const u=uv.getX(j),v=uv.getY(j)
      const x=u+(i%2)-stem/627
      const curl=0.46*x*x+0.07*Math.sin(5*v+i)*x
      position.setXYZ(j,x,v-0.08*x*x,v*v*(0.21+0.06*i)-curl)
      uv.setXY(j,(i%2+0.012+u*0.976)/2,(1-(i>>1)+0.012+v*0.976)/2)
    }
    g.computeVertexNormals()
    return planting(scene,g,null,true)
  })
  let seed=873
  function place(tint,...args){
    seed=seed*16807%2147483647
    const light=0.54+2.6*tint.g
    const flush=(seed%311)/311
    const modulation=new T.Color().setRGB(light*(0.47+0.34*flush),light*0.86,light*(1.73-0.58*flush))
    variants[seed%4](modulation,...args)
  }
  place.finish=()=>{
    for(const add of variants){
      const m=add.finish().material
      m.map=texture
      m.alphaTest=0.35
      m.alphaToCoverage=true
      applyTexture(m,'canopy',`
        float wax=texture(noiseVolume,worldPoint*1.2).r;
        roughnessFactor=0.51+0.25*wax;
        diffuseColor.rgb*=0.77+0.28*localPoint.y+0.16*wax;
      `)
    }
  }
  return place
}

// Open-grown trees retain low limbs. Some taller stems have shed all
// branches below their crown. The caller restores the forest seed.
export function branchPlan(h,rnd){
  const count=h>10&&rnd()<0.22?0:1+Math.floor(4*rnd())
  const first=0.32+0.38*rnd()
  const step=(0.91-first)/Math.max(1,count)
  let a=2*Math.PI*rnd()
  const direction=rnd()<0.5?-1:1
  const branches=[]
  for(let j=0;j<count;j++){
    const t=first+(j+0.45*rnd())*step
    branches.push({t,a,tilt:0.46+rnd()*0.72,length:h*(0.13+0.16*rnd())})
    a+=direction*(1.38+1.35*rnd())
  }
  return branches
}

export function fork(limbs,shoots,bark,color,base,a,tilt,length,r){
  const segment=(from,azimuth,angle,len,radius,primary=false)=>{
    const delta=new T.Vector3(Math.cos(azimuth)*Math.sin(angle),Math.cos(angle),-Math.sin(azimuth)*Math.sin(angle)).multiplyScalar(len)
    const mid=from.clone().addScaledVector(delta,0.5)
    const pad=Math.min(radius*0.52,len*0.12)
    limbs[Number(primary)](bark,mid.x,mid.y,mid.z,radius,len+pad,radius,0,azimuth,-angle)
    return from.clone().add(delta)
  }
  const bend=Math.sin(base.x*4.73+base.y*2.35+a)
  const elbow=segment(base,a,tilt*(1.08+0.16*bend),length*(0.57+0.1*bend),r*0.37,true)
  const sides=Math.abs(bend)>0.81?[Math.sign(bend)]:[-1,1]
  for(const s of sides){
    const yaw=a+0.28*bend+s*(0.52+0.24*Math.sin(base.y*1.77+a))
    const tip=segment(elbow,yaw,tilt*0.76+s*0.23+0.15*Math.sin(2*a+base.y),length*(0.46+s*0.12*bend),r*(sides.length===1?0.25:0.192+0.016*s))
    for(const side of [-1,1]){
      const size=0.82+0.46*(1+Math.sin(6.6*base.x+s*2+side))
      shoots(color(),tip.x,tip.y,tip.z,size,size,size,tilt+side*0.42,yaw+side*0.93,0.35*s)
    }
  }
}
