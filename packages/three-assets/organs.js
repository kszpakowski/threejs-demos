import * as T from 'three'
import {maps} from './maps.js'
import {variation} from './variation.js'
const {cos,sin,PI}=Math
const vec=(x,y,z)=>new T.Vector3(x,y,z)

// Curved, tapered segments share the same centreline as their attachments.
export function tube(path,r,end,rows=7,sides=6){
  const g=new T.TubeGeometry(path,rows,1,sides,false)
  const {position,normal}=g.attributes
  const v=vec()
  for(let j=0;j<=rows;j++){
    const t=j/rows,c=path.getPointAt(t)
    for(let i=0;i<=sides;i++){
      const k=j*(sides+1)+i
      v.fromBufferAttribute(normal,k).multiplyScalar(r+(end-r)*t).add(c)
      position.setXYZ(k,v.x,v.y,v.z)
    }
  }
  return g
}

export function fruit(group,mesh,origin,{height,bend,coconuts,seed}){
  for(let i=0;i<coconuts;i++){
    const angle=i*2.39996+variation(seed,0,9)*6.28
    const radius=0.235+0.046*variation(seed,i,3)
    const drop=0.29+0.037*i
    const center=origin.clone().add(vec(radius*sin(angle)+bend*((1-drop/height)**2-1),-drop,radius*cos(angle)))
    const anchor=vec(bend*(1-0.18/height)**2,height-0.18,0)
    const joint=center.clone().add(vec(0,0.12,0))
    mesh(group,tube(new T.QuadraticBezierCurve3(anchor,anchor.clone().lerp(joint,0.65).add(vec(0,0.09,0)),joint),0.018,0.009,5,4),0x89793a)
    const g=new T.SphereGeometry(1,10,8)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      const w=0.108*(1-0.12*y+0.05*cos(3*Math.atan2(x,z)))
      p.setXYZ(j,x*w,y*0.154,z*w)
    }
    g.computeVertexNormals()
    const shade=new T.Color(0x84a139).lerp(new T.Color(0xbd8826),variation(seed,i,5))
    const nut=mesh(group,g,shade,{roughness:0.54})
    nut.position.copy(center)
    nut.rotation.set(0.13,angle,0.15,'YXZ')
  }
}

export function bananas(group,mesh,origin,{height,length,bunches,hands,ripeness,seed}){
  if(!bunches)return
  const peel=maps('fruit')
  const scale=Math.min(1.25,height/1.4,length/1.2)
  for(let j=0;j<bunches;j++){
    const yaw=1.48+2*PI*j/bunches+0.31*variation(seed,j,2)
    const at=(d,h)=>origin.clone().add(vec(d*sin(yaw),h,d*cos(yaw)).multiplyScalar(scale))
    const base=at(0.46,-0.26)
    const end=at(0.46,-0.39-0.098*hands)
    const axis=new T.CatmullRomCurve3([origin,at(0.24,0.06),at(0.43,-0.04),base,end])
    mesh(group,tube(axis,0.027*scale,0.012*scale,16),0x637439)
    for(let row=0;row<hands;row++){
      const center=base.clone().lerp(end,row/(hands+1.33))
      for(let f=0;f<12;f++){
        const a=yaw+f*PI/6+0.27*row+0.096*variation(seed,row,f+40)
        const reach=scale*(1-0.031*row)*(0.92+0.15*variation(seed,f+12*row,8))
        const pt=(d,h)=>center.clone().add(vec(d*sin(a),h,d*cos(a)).multiplyScalar(reach))
        const path=new T.CatmullRomCurve3([pt(0,0),pt(0.069,-0.013),pt(0.108,0.026),pt(0.12+0.03*variation(seed,f,row+24),0.115+0.044*variation(seed,row,f+51))])
        const profile=[0.35,0.58,0.83,0.99,1,1,0.99,0.95,0.89,0.76,0.35,0.19,0]
        const g=tube(path,0.025*scale,0.023*scale,profile.length-1,8)
        const tint=new T.Color(0x83a63d).lerp(new T.Color(0xfacd36),ripeness)
        tint.multiplyScalar(0.81+0.27*variation(seed,f,row))
        const skin=new T.BufferAttribute(new Float32Array(3*g.attributes.position.count),3)
        const p=g.attributes.position
        for(let i=0;i<p.count;i++){
          const ring=Math.floor(i/9),t=ring/(profile.length-1)
          const shade=tint.clone().multiplyScalar(0.75+0.3*sin(PI*t)+0.05*cos(i%9*PI/4))
          if(ring>=11)shade.set(0x412c19)
          if(ring===10)shade.multiplyScalar(0.55)
          skin.setXYZ(i,shade.r,shade.g,shade.b)
          const c=path.getPointAt(t)
          const v=vec().fromBufferAttribute(p,i).lerp(c,1-profile[ring])
          const u=[0,0.12,0.23,0.32,0.43,0.54,0.65,0.75,0.846,0.90,0.926,0.939,0.973][ring]
          v.sub(c).add(path.getPointAt(u))
          g.attributes.uv.setXY(i,i%9/8,u)
          p.setXYZ(i,v.x,v.y,v.z)
        }
        g.computeVertexNormals()
        g.setAttribute('color',skin)
        mesh(group,g,0xffffff,{...peel,roughness:0.68,vertexColors:true})
      }
    }
    for(let i=0;i<6;i++){
      const scar=mesh(group,new T.TorusGeometry(0.014*scale,0.0028*scale,4,9),0x663e2c)
      scar.position.copy(end).y+=scale*i*0.022
      scar.rotation.x=PI/2+0.22*sin(i)
    }
    const flower=new T.SphereGeometry(1,14,12)
    const p=flower.attributes.position
    for(let k=0;k<p.count;k++){
      const y=p.getY(k),a=Math.atan2(p.getX(k),p.getZ(k))
      const w=(1+0.52*y)*(1+0.048*sin(7*a+4*y))
      p.setXYZ(k,p.getX(k)*w,y,p.getZ(k)*w)
    }
    flower.computeVertexNormals()
    const bud=mesh(group,flower,0xa33455,peel)
    bud.scale.set(0.046,0.092,0.046).multiplyScalar(scale)
    bud.position.copy(end).y-=0.075*scale
  }
}

export function fiddleheads(group,mesh,{length,fiddleheads,curl,seed}){
  for(let i=0;i<fiddleheads;i++){
    const yaw=2.4*i+variation(seed,i,2)
    const height=0.42+0.41*variation(seed,i,3)
    const point=(r,y)=>vec(r*sin(yaw),y,r*cos(yaw)).multiplyScalar(length)
    const path=[point(0,0.015),point(0.053,height*0.43),point(0.128,height*0.82)]
    for(let k=0;k<=26;k++){
      const t=k/26,a=t*curl*2*PI,r=0.064*(1-0.86*t)
      path.push(point(0.09+r*cos(a),height+r*sin(a)))
    }
    const curve=new T.CatmullRomCurve3(path)
    // Resample by arc length so the tube follows the coil.
    const g=tube(curve,0.009*length,0.006*length,48,5)
    mesh(group,g,0x88af39)
    for(let j=0;j<7;j++){
      const bud=mesh(group,new T.SphereGeometry(length*0.011,5,4),0xa2bd47)
      bud.position.copy(path[4+j*2])
      bud.scale.y=1.48
    }
  }
}
