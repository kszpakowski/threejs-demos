import * as T from 'three'
import {maps} from './maps.js'
import {variation} from './variation.js'
import {bladeGeometry,pinnate} from './fronds.js'
import {tube} from './organs.js'

const {sin,cos,PI}=Math
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const radial=(a,r,y)=>vec(r*sin(a),y,r*cos(a))
const size=[1,0.3,3,0.05]
const greens=['#598536','#406733','#839e41','#345841','#978844']
const brown=['#91643c','#584231','#845633','#74583e','#bd8a55']
const entry=(params,colors=greens)=>({params,colors})
export const understory={
  shrub:entry({height:size,branches:[6,3,12,1],blades:[7,4,12,1],spikes:[3,0,10,1]}),
  forest:entry({height:[11,3,24,0.5],branches:[10,5,16,1],width:[1,0.5,1.5,0.05],lean:[0.3,-1,1,0.05]}),
  vine:entry({length:[2,0.5,5,0.05],count:[14,5,35,1],sway:[0.13,0,0.5,0.01]}),
  roots:entry({length:[2.3,0.5,6,0.05],strands:[13,3,35,1],tangle:[1,0,2,0.05]},brown),
  groundRoot:entry({length:[1.9,0.4,5,0.05],forks:[5,1,10,1],arch:[0.12,0.02,0.35,0.01]},brown),
  epiphyte:entry({length:[0.48,0.1,1.6,0.01],count:[27,10,50,1],spike:[0.7,0,1.5,0.05]}),
  moss:entry({radius:[0.21,0.05,0.8,0.01],pads:[9,2,22,1],fuzz:[1,0,2,0.05]}),
  shelf:entry({radius:[0.14,0.03,0.4,0.01],tiers:[6,1,15,1],fan:[1,0.6,1.4,0.05]},brown),
  litter:entry({radius:[0.64,0.2,2,0.02],count:[24,3,80,1],crinkle:[1,0,2,0.05]},brown),
  fallen:entry({length:[1.65,0.5,4,0.05],curl:[0.9,0.6,2.4,0.05],wear:[0.65,0,1,0.05]},brown)
}

// All branches, vines and adventitious roots sample their own parent curve.
export function grow(group,id,c,mesh){
  const {height:h,length:l,count,radius:r,branches,color,seed}=c
  const rand=(i,k=0)=>variation(seed,i,k)
  const tint=(i,base=color)=>new T.Color(base).multiplyScalar(0.65+0.63*rand(i,3))
  const surfaces=new Map()
  function surface(kind){
    if(!surfaces.has(kind))surfaces.set(kind,{...maps(kind),side:T.DoubleSide})
    return surfaces.get(kind)
  }
  function stem(points,radius,end,shade,rows=9,kind='bark'){
    const path=new T.CatmullRomCurve3(points)
    mesh(group,tube(path,radius,end,rows,6),shade,surface(kind))
    return path
  }
  function blade(base,yaw,size,start,curve,i,kind='broad',width=1,shade=tint(i)){
    const g=bladeGeometry(kind,size,start,curve,rand(i,4)*PI*2,c.crinkle)
    g.scale(width,1,1)
    g.computeVertexNormals()
    const m=mesh(group,g,shade,{...surface(kind),alphaTest:0.43,roughness:0.66})
    m.rotation.y=yaw
    m.position.copy(base)
    return m
  }
  if(id==='forest'||id==='shrub'){
    const tree=id==='forest'
    const axis=stem([vec(),vec((c.lean||0)*0.26,h*0.52,0),vec(c.lean||0,h,0)],h*(tree?0.022:0.013),h*0.003,0xa68764,14)
    for(let i=0;i<branches;i++){
      const a=i*2.4+rand(i)*0.45,t=i/(branches-1)
      const base=axis.getPointAt((tree?0.58:0.13)*(1-t)+t)
      const reach=h*(tree?0.32*c.width:0.42)*(1.07-0.42*t)*(0.8+0.35*rand(i,1))
      const tip=base.clone().add(radial(a,reach,h*(0.1+(1-t)*(tree?0.13:0.56))))
      const branch=stem([base,base.clone().lerp(tip,0.5).add(radial(a+1.4,h*0.031,-0.05*h)),tip],h*0.009,h*0.002,0x927c43)
      if(tree){
        for(let j=0;j<4;j++){
          const angle=a+1.54*(j-1.5)
          const joint=branch.getPointAt(0.43+0.15*j)
          const end=joint.clone().add(radial(angle,h*0.11,h*(0.05+0.065*rand(i,j+5))))
          stem([joint,joint.clone().lerp(end,0.6),end],h*0.003,h*0.001,0x9a7354,4)
          for(let k=0;k<3;k++){
            const g=new T.PlaneGeometry(h*0.38,h*0.33,4,3)
            const p=g.attributes.position
            for(let u=0;u<p.count;u++)p.setZ(u,-1.7*(p.getX(u)**2+p.getY(u)**2)/h)
            g.computeVertexNormals()
            const m=mesh(group,g,tint(13*i+j*3+k),{...surface('sprig'),alphaTest:0.42})
            m.position.copy(end)
            m.rotation.set(-1.35+0.8*sin(k*2+i),angle+2.18*k,0.29*cos(i+j),'YXZ')
          }
        }
      }else{
        for(let j=0;j<c.blades;j++){
          const n=i*15+j
          blade(branch.getPointAt(0.25+0.74*j/c.blades),a+(j%2?1:-1)*(0.7+rand(n)),h*(0.22+0.16*rand(n,8)),0.34+0.53*rand(n,7),1.46,n)
        }
      }
    }
    for(let i=0;i<(c.spikes??0);i++){
      const a=2.4*i,b=axis.getPointAt(1-0.035*i)
      stem([b,b.clone().add(radial(a,h*0.06,h*0.18)),b.clone().add(radial(a,h*0.17,h*0.12))],h*0.008,h*0.003,0xd4c57b,9,'sheath')
    }
  }else if(id==='roots'||id==='vine'){
    const vine=id==='vine'
    for(let i=0;i<(vine?1:c.strands);i++){
      const a=2.4*i+rand(i),scale=vine?1:0.49+0.51*rand(i,1)
      const points=Array.from({length:15},(_,j)=>{
        const t=j/14
        return radial(a+5*t,l*(vine?c.sway*0.4:0.025*c.tangle)*sin(t*5),
          -t*l*scale).add(vec(vine?0:l*0.42*(rand(i,2)-0.5),0,0))
      })
      const axis=stem(points,l*(vine?0.007:0.003+0.009*rand(i,5)),l*0.001,vine?0x859343:tint(i),22)
      if(vine)for(let j=0;j<count;j++){
        const yaw=(j%2?1:-1)*(0.72+rand(j,5))
        const b=axis.getPointAt((j+0.15)/count)
        const tip=b.clone().add(radial(yaw,0.069*l,-0.044*l))
        stem([b,b.clone().lerp(tip,0.45),tip],0.003*l,0.001*l,0x88aa46,3)
        blade(tip,yaw,l*(0.125+0.12*rand(j)),-0.64,0.9,j,'heart')
      }
      else for(let j=0;j<4;j++){
        const b=axis.getPointAt(0.29+0.16*j)
        stem([b,b.clone().add(radial(a+j,l*0.019,-0.064*l)),b.clone().add(radial(a+j,l*0.032,-0.155*l))],0.0025*l,0.00015*l,tint(i+j),5)
      }
    }
  }else if(id==='groundRoot'){
    const axis=stem(Array.from({length:12},(_,i)=>vec(0.057*l*sin(i+rand(i)),l*c.arch*sin(PI*i/11)**2,l*i/11)),0.069*l,0.005*l,color,28)
    for(let i=0;i<c.forks;i++){
      const b=axis.getPointAt(0.1+0.72*i/c.forks),sign=i%2?1:-1
      stem([b,vec(b.x+sign*l*0.114,b.y*0.27,b.z+0.124*l),vec(b.x+sign*l*(0.18+0.15*rand(i)),0,b.z+0.29*l)],0.033*l,0.001*l,tint(i))
    }
    for(const part of group.children){
      const p=part.geometry.attributes.position
      for(let j=0;j<p.count;j++)p.setY(j,Math.max(0,p.getY(j)))
      part.geometry.computeVertexNormals()
    }
  }else if(id==='epiphyte'){
    for(let i=0;i<count;i++){
      const t=i/count
      blade(vec(),2.4*i+rand(i)*0.25,l*(0.62+0.49*rand(i)),1.54-t*0.89,0.24+t*1.54,i,'nest',0.46)
    }
    if(c.spike){
      const size=l*c.spike
      const axis=stem([vec(),vec(0,size*0.63,0),vec(size*0.31,size,0)],0.019*l,0.007*l,0xbd5030,10,'sheath')
      for(let j=0;j<15;j++)blade(axis.getPointAt(0.42+0.038*j),2.4*j,l*0.29,1.06,0.18,j,'broad',0.63,tint(j,0xee4424))
    }
  }else if(id==='shelf'||id==='moss'){
    const moss=id==='moss'
    for(let i=0;i<(moss?c.pads:c.tiers);i++){
      const size=r*(0.61+0.45*rand(i))*(moss?0.49:1)
      const g=moss?new T.SphereGeometry(size,14,9,0,2*PI,0,PI/2):new T.SphereGeometry(size,32,14,0,PI)
      const {position:p,uv}=g.attributes
      const rim=moss?null:new T.BufferAttribute(new Float32Array(p.count*3),3)
      const pigment=tint(i,i%3?color:0x877363)
      for(let j=0;j<p.count;j++){
        const x=p.getX(j)/size,y=p.getY(j)/size,z=p.getZ(j)/size
        const wave=sin(9*x+2*i)*cos(8*z)+0.4*cos(19*x-9*z+i)
        if(moss){
          // Project in XZ to keep the fine texture continuous over the pole.
          uv.setXY(j,0.5+x*0.49,0.5+z*0.49)
          p.setY(j,size*y*(0.62+0.041*wave+0.023*c.fuzz*sin(39*x+29*z)))
        }
        else{
          const d=Math.hypot(x,z)
          p.setXYZ(j,size*x*c.fan,size*(0.086*y+0.051*wave-0.13*z),size*z*(1+0.079*wave))
          uv.setY(j,d**1.8)
          const light=T.MathUtils.smoothstep(d+0.008*wave,0.948,1)
          const shade=pigment.clone().lerp(new T.Color(0xffedc3),light)
          rim.setXYZ(j,shade.r,shade.g,shade.b)
        }
      }
      g.computeVertexNormals()
      if(rim)g.setAttribute('color',rim)
      const m=mesh(group,g,moss?tint(i):0xffffff,{...surface(id),vertexColors:!moss})
      m.position.copy(moss?radial(i*2.4,r*0.72*Math.sqrt(i/c.pads),0):vec(0.38*r*sin(i*2.9),0.15*r*i,0))
      if(!moss){
        m.rotation.set(0.12*cos(i*14),0.71*sin(2.4*i),0.096*sin(9*i))
      }else if(c.fuzz){
        // Short tapered shoots project above the cushion at grazing angles.
        const n=Math.max(1,Math.floor(108*c.fuzz))
        const tips=new T.PlaneGeometry(1,1,1,n*2-1)
        const v=tips.attributes.position
        const indices=[]
        for(let j=0;j<n;j++){
          const a=j*2.4,b=rand(j,11+i)*1.48
          const x=sin(a)*sin(b),z=cos(a)*sin(b)
          const wave=sin(9*x+2*i)*cos(8*z)+0.4*cos(19*x-9*z+i)
          const y=cos(b)*(0.62+0.041*wave)
          const base=vec(x,y,z).multiplyScalar(size*0.91)
          const tip=vec(x,y,z).multiplyScalar(size*(1.045+0.065*rand(i,j)))
          const offset=radial(a+1.57,size*0.094,0)
          for(let k=0;k<4;k++){
            const q=(k<2?base:tip).clone().addScaledVector(offset,(k%2?1:-1)*(k<2?1:0.88))
            v.setXYZ(j*4+k,q.x,q.y,q.z)
            tips.attributes.uv.setXY(j*4+k,k%2,k<2?0:1)
          }
          const k=4*j
          indices.push(k,k+1,k+2,k+2,k+1,k+3)
        }
        tips.setIndex(indices)
        tips.computeVertexNormals()
        mesh(group,tips,tint(i,0x94b84d),{...surface('tuft'),alphaTest:0.42}).position.copy(m.position)
      }
    }
  }else if(id==='litter'){
    for(let i=0;i<count;i++){
      const m=blade(radial(2.4*i,r*Math.sqrt(rand(i)),0),rand(i,9)*6.28,r*(0.22+0.36*rand(i,4)),0.06,0.08,i,'broad',1.22)
      const p=m.geometry.attributes.position
      for(let j=0;j<p.count;j++)p.setY(j,r*(0.0006*i+0.014*c.crinkle*sin(18*p.getZ(j)/r+i)+0.016*Math.abs(sin(j*2.5))))
      m.geometry.computeVertexNormals()
    }
  }else if(id==='fallen'){
    const g=pinnate(true,l,0.23,0.41,rand(1)*75,1,c.wear)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++)p.setY(j,0.25*p.getY(j)+0.026*l*c.curl*sin(p.getZ(j)*8/l))
    for(let j=0;j<p.count;j++)p.setY(j,Math.max(-0.02*l,p.getY(j)))
    g.computeVertexNormals()
    mesh(group,g,color,{...surface('dry'),alphaTest:0.4})
  }
  // Trailing plants keep their upper anchor, floor specimens sit on y=0.
  if(id!=='vine'&&id!=='roots'){
    const bottom=new T.Box3().setFromObject(group,true).min.y
    for(const part of group.children)part.position.y-=bottom
  }
}
