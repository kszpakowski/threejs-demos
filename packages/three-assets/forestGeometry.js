import {woodAxis} from './woodAxis.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'

export const shapes=[
  [1.73,0.82,0.38],[-1.28,1.66,0.54],[0.69,-1.34,-0.83],
  [-2.26,-0.46,0.31],[1.23,1.97,-0.55],[-0.48,1.53,0.82]
]
export function axis(shape,t){
  const [a,b,c]=shapes[shape]
  const bow=Math.sin(Math.PI*t),bend=Math.sin(2*Math.PI*t)
  return [a*bow+c*bend, b*bow+0.57*Math.sin(3*Math.PI*t)]
}

// Cross sections are measured relative to the radius at the branch origin.
// The two daughters together preserve roughly the parent's area at the fork.
// Sweep through the elbow into the dominant shoot, preserving the exact
// leaf sockets. The lesser limb starts inside that continuous axis.
function grownFork(base,elbow,tips,r,bark,contact){
  const parts=[]
  const across=new T.Vector3().subVectors(elbow,base).cross(new T.Vector3(0,1,0)).normalize()
  const offset=(a,b,t,x,y)=>a.clone().lerp(b,t).addScaledVector(across,x*r).addScaledVector(new T.Vector3(0,1,0),y*r)
  function grow(points,width,end,steps,sides,seed){
    const curve=new T.CatmullRomCurve3(points)
    const g=woodAxis(curve,width*r,end,seed,steps,sides)
    const {position,uv}=g.attributes
    // Flare the lower shoulder where the limb emerges from the parent.
    // Leave both end rings unchanged so the caps and sockets stay welded.
    if(contact&&width>=.175){
      const radial=new T.Vector3(),length=curve.getLength()
      for(let j=1;j<steps;j++){
        const d=j*length/steps/r
        const flare=Math.exp(-(((d-(parts.length?.28:.89))/(parts.length?.24:.58))**2))
        if(flare<.002)continue
        const axis=curve.getPointAt(j/steps)
        for(let k=j*(sides+1);k<(j+1)*(sides+1);k++){
          radial.fromBufferAttribute(position,k).sub(axis)
          const ridge=Math.exp(-((d-(parts.length?.34:1.04))**2)/.032)
          const strength=.48-.29*radial.y/(width*r)+.24*ridge
          position.setXYZ(k,...radial.multiplyScalar(1+strength*flare).add(axis))
        }
      }
      g.computeVertexNormals()
    }
    const colors=new T.BufferAttribute(new Float32Array(position.count*3),3)
    const tint=new T.Color(bark)
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      const l=1.13+.19*Math.cos(23*u+v)+.15*Math.sin(16*u-3*v)
      const c=tint.clone().multiplyScalar(l)
      if(i>=g.userData.capStart)c.lerp(new T.Color(0xab7948),.64+.16*Math.sin(u*19+v))
      colors.setXYZ(i,c.r,c.g,c.b)
    }
    if(contact){
      const radii=new Float32Array(position.count)
      for(let i=0;i<radii.length;i++){
        const ring=Math.floor(i/(sides+1))
        const t=ring<=steps?ring/steps:ring-steps-1
        radii[i]=width*r*T.MathUtils.lerp(1,end,t)
      }
      g.setAttribute('branchRadius',new T.BufferAttribute(radii,1))
    }
    parts.push(g.setAttribute('color',colors))
    return curve
  }
  const tip=tips.at(-1)
  const main=grow([base,offset(base,elbow,.28,-.19,.06),offset(base,elbow,.68,.09,-.13),
    elbow,offset(elbow,tip,.32,.14,.12),offset(elbow,tip,.73,-.08,-.13),tip],.35,.13,38,16,2)
  const scar=main.getPointAt(.32)
  const bud=contact?Math.sin(base.x*17+base.z*4):0
  if(!contact||bud>.18)grow([scar,offset(scar,elbow,.2,.39+.21*bud,.2),offset(scar,elbow,.32+.14*bud,.52+.29*bud,.45-.21*bud)],.16,contact?.28:.52,8,11,5)
  function twig(curve,t,sign){
    const start=curve.getPointAt(t),end=curve.getPointAt(.95)
    const middle=offset(start,end,.47,sign*.52,.14)
    grow([start,middle,offset(start,end,.84,sign*.68,.49),offset(start,end,.92,sign*.91,.72)],.086,.16,10,8,4)
  }
  if(!contact||bud<.69)twig(main,.76+.09*bud,bud<-.45?-1:1)
  if(tips.length>1){
    const other=tips[0]
    const lesser=grow([offset(base,elbow,.94,0,0),offset(elbow,other,.18,-.07,.06),
      offset(elbow,other,.49,-.18,.23),offset(elbow,other,.74,.03,.13),other],.175,.24,22,12,7)
    if(!contact||bud>-.26)twig(lesser,.41+.14*bud,-1)
  }
  return mergeGeometries(parts)
}

export function limbGeometry(primary){
  const sections=primary
    ?[[0,1.17],[0.07,1.14],[0.24,0.96],[0.53,0.87],[0.79,0.78],[0.94,0.79],[1,0.72]]
    :[[0,1.05],[0.12,1],[0.36,0.86],[0.64,0.75],[0.92,0.58],[1,0.48]]
  const sides=primary?9:7
  const g=new T.CylinderGeometry(1,1,1,sides,sections.length-1)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const [t,width]=sections[Math.round((p.getY(i)+0.5)*(sections.length-1))]
    const x=p.getX(i),z=p.getZ(i),theta=Math.atan2(x,z)
    const ring=width*(1+0.067*Math.sin(3*theta+2*t)+0.041*Math.sin(5*theta-3*t))
    const elbow=Math.sin(t*Math.PI)
    p.setXYZ(i,x*ring+elbow*(0.66-0.8*t),t-0.5,z*ring+0.43*elbow)
    uv.setY(i,t)
  }
  g.computeVertexNormals()
  const n=g.attributes.normal
  for(let row=0;row<sections.length;row++){
    const i=row*(sides+1)
    const avg=new T.Vector3().fromBufferAttribute(n,i).add(new T.Vector3().fromBufferAttribute(n,i+sides)).normalize()
    n.setXYZ(i,avg.x,avg.y,avg.z)
    n.setXYZ(i+sides,avg.x,avg.y,avg.z)
  }
  return g
}

// The four nearby variants have actual leaf surfaces and tapered wood.
// Coordinates are normalized to the same basal socket as the atlas.
export function crownShoot(i,broad=false){
  const blades=[],twigs=[]
  function axis(curve,r,segments){
    const g=new T.TubeGeometry(curve,segments,r,5)
    const {position:p,uv}=g.attributes
    for(let k=0;k<p.count;k++){
      const t=uv.getX(k)
      const q=new T.Vector3().fromBufferAttribute(p,k).lerp(curve.getPointAt(t),.84*t)
      p.setXYZ(k,q.x,q.y,q.z)
    }
    g.computeVertexNormals()
    twigs.push(g)
    return curve
  }
  const v=(...p)=>new T.Vector3(...p)
  const leader=axis(new T.CubicBezierCurve3(v(),v(.12,.22,.02),
    v(-.18,.5,.16),v(.08*Math.cos(i),.78,.26)),.014,12)
  for(let j=0;j<5;j++){
    const a=2.4*j+.51*i+.31*Math.cos(7*j),h=.14+.174*j+.038*Math.cos(4*j+i)
    const base=leader.getPointAt(h)
    const radial=v(Math.sin(a),0,Math.cos(a))
    const tip=base.clone().addScaledVector(radial,.37-.034*j)
    tip.y+=.13+.14*Math.cos(a*2)
    const arm=axis(new T.QuadraticBezierCurve3(base,
      base.clone().lerp(tip,.5).add(v(.035,.05,-.017)),tip),.0067,5)
    for(let k=0;k<5;k++){
      const phase=a+(k===4?0:(k%2?1:-1)*(.94+.26*Math.cos(k*5+j)))
      const dir=v(Math.sin(phase),0,Math.cos(phase)),across=v(dir.z,0,-dir.x)
      const q=arm.getPointAt(.16+.2*k+.035*Math.cos(4*j+2*k))
      const length=(.142+.178*Math.sin(phase*3+j)**2)*(broad?.95+.17*Math.sin(7*i+j):1)
      const twist=broad?.69*Math.cos(4*j+k+i):0
      const pitch=.33+.52*Math.cos(j+k*3)+.071*j
      const g=new T.PlaneGeometry(1,1,6,10)
      const {position:p,uv}=g.attributes
      for(let n=0;n<p.count;n++){
        const u=uv.getX(n)*2-1,t=uv.getY(n)
        const w=(broad?1.25+.24*Math.cos(i+k):1)*(.19+.076*Math.sin(j+k*3))*length*Math.sin(Math.PI*t)**(broad?.59:.73)*(1.15-.38*t)
        const point=q.clone().addScaledVector(dir,t*length)
          .addScaledVector(across,u*w+.012*t*t*Math.sin(a+k))
        point.y+=length*t*(pitch-.63*t)+w*(.33*u*u+.51*u*Math.cos(t*4+phase))
        if(broad){
          point.y+=w*(twist*u*t+.09*Math.sin(13*t+phase)*u*u-.09*(1-Math.abs(u)))
            +length*t*t*(twist*.7-.11)
          point.addScaledVector(across,length*.12*t*t*twist)
        }
        p.setXYZ(n,...point.toArray())
      }
      for(let n=0;n<p.count;n++){
        const t=uv.getY(n)
        uv.setY(n,t+.036*Math.sin(Math.PI*t)*Math.sin(5*t+j+phase))
      }
      g.computeVertexNormals()
      const color=new T.Color().setHSL(.212+.05*Math.sin(phase),.54+.12*Math.cos(j+k),.29+.12*Math.sin(phase+j))
      const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
      if(broad)color.setHSL(.278+.055*Math.sin(phase+i),.61,.274+.091*Math.sin(phase+j))
      for(let n=0;n<p.count;n++){
        const l=broad?(.71+.34*uv.getY(n)+(n%7===3?.03:0)):1
        rgb.setXYZ(n,color.r*l,color.g*l,color.b*l)
      }
      blades.push(g.setAttribute('color',rgb))
    }
  }
  return {leaves:mergeGeometries(blades),wood:mergeGeometries(twigs)}
}

export function sprayGeometry(i,segments=4){
  const stem=[298,924,309,922][i]
  const g=new T.PlaneGeometry(1,1,segments,segments)
  const {position,uv}=g.attributes
  for(let j=0;j<position.count;j++){
    const u=uv.getX(j),v=uv.getY(j)
    const x=u+(i%2)-stem/627
    const curl=0.46*x*x+0.07*Math.sin(5*v+i)*x
    position.setXYZ(j,x,v-0.08*x*x,v*v*(0.21+0.06*i)-curl)
    uv.setXY(j,(i%2+0.012+u*0.976)/2,(1-(i>>1)+0.012+v*0.976)/2)
  }
  g.computeVertexNormals()
  return g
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
  if(limbs.sweep?.(base,r,length)){
    // Defer leaf placement until the complete curved fork clears the path.
    const sockets=[]
    let accepted=false
    fork({contact:true,grown:g=>{accepted=limbs.acceptSweep(g)}},(...args)=>sockets.push(args),
      bark,color,base,a,tilt,length,r)
    if(accepted)for(const socket of sockets)shoots(...socket)
    return
  }
  const tips=[]
  const segment=(from,azimuth,angle,len,radius,primary=false)=>{
    const delta=new T.Vector3(Math.cos(azimuth)*Math.sin(angle),Math.cos(angle),-Math.sin(azimuth)*Math.sin(angle)).multiplyScalar(len)
    const mid=from.clone().addScaledVector(delta,0.5)
    const pad=Math.min(radius*0.52,len*0.12)
    if(!limbs.grown)limbs[Number(primary)](bark,mid.x,mid.y,mid.z,radius,len+pad,radius,0,azimuth,-angle)
    return from.clone().add(delta)
  }
  const bend=Math.sin(base.x*4.73+base.y*2.35+a)
  const elbow=segment(base,a,tilt*(1.08+0.16*bend),length*(0.57+0.1*bend),r*0.37,true)
  const sides=Math.abs(bend)>0.81?[Math.sign(bend)]:[-1,1]
  for(const s of sides){
    const yaw=a+0.28*bend+s*(0.52+0.24*Math.sin(base.y*1.77+a))
    const tip=segment(elbow,yaw,tilt*0.76+s*0.23+0.15*Math.sin(2*a+base.y),length*(0.46+s*0.12*bend),r*(sides.length===1?0.25:0.192+0.016*s))
    tips.push(tip)
    for(const side of [-1,1]){
      const size=0.82+0.46*(1+Math.sin(6.6*base.x+s*2+side))
      shoots(color(),tip.x,tip.y,tip.z,size,size,size,tilt+side*0.42,yaw+side*0.93,0.35*s)
    }
  }
  if(limbs.grown)limbs.grown(grownFork(base,elbow,tips,r,bark,limbs.contact))
}

export function bushBlades(leaf,fern,color,rnd,x,y,z,l,n,stem){
  // Three offset crowns share a buried base. Preserve the random stream
  // used by the rest of the forest, including the tint draws.
  const base=new T.Vector3(x,y-.13*l,z)
  const crowns=[0,1,2].map((k)=>{
    const a=2.4*k+x*.71+z
    const q=base.clone().add(new T.Vector3(.26*Math.sin(a),[.28,.6,.38][k],.26*Math.cos(a)).multiplyScalar(l))
    const delta=q.clone().sub(base),mid=base.clone().lerp(q,.5)
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0,1,0),delta.clone().normalize()),'YXZ')
    stem(0x5a6027,...mid,.023*l,delta.length(),.023*l,rot.x,rot.y,rot.z)
    return q
  })
  for(let i=0;i<n;i++){
    const s=l*(.61+rnd()*.54),c=color(),pitch=rnd(),roll=rnd()-.5
    const q=crowns[i%3],yaw=2.4*i
    const blade=i%3?leaf:fern
    blade(c,...q,s*(.78+.22*Math.sin(i*4.8)),s,s,pitch*1.12-.72,yaw,roll)
    if(i%2===0)leaf(c,...q,s*.64,s*.69,s*.68,.31+pitch*.28,yaw+1.23,-roll)
  }
}

export function trunkClimber(attach,r,z,leaf,branch){
  const path=[]
  for(let k=0;k<=24;k++){
    const f=k/24,t=.026+f*.38,angle=11*f+z+.22*Math.sin(13*f)
    const point=attach(t)
    const radius=r*(.91-.17*f+.07*Math.sin(19*f))*Math.min(1,8*f,9*(1-f))
    const offset=(d,y,a)=>new T.Vector3(d*Math.cos(a),y,d*Math.sin(a))
    point.add(offset(radius,0,angle))
    path.push(point)
    if(![3,4,7,10,11,13,16,19,20,22].includes(k))continue
    for(let j=0;j<(k%3?2:3);j++){
      const a=angle+(j===0?-.76:j===1?.79:.13)+.29*Math.sin(k*4)
      const l=.34+.19*Math.sin(angle*5+j)**2
      const end=point.clone().add(offset(.13+.06*j,.038+.07*Math.cos(k+j),a))
      const mid=point.clone().lerp(end,.58).add(offset(.019,.046,a))
      branch([point,point.clone().lerp(mid,.54),mid,end],.009,false,8)
      leaf(j?0x598434:0x36592b,end.x,end.y,end.z,l*1.41,l,l,
        .11+.53*Math.cos(k+j),Math.PI/2-a,.29*Math.sin(k*2+j))
    }
    const hold=attach(t+.012)
    branch([point,point.clone().add(offset(.03,.07,angle+.8)),
      hold.clone().lerp(point,.61),hold],.012,true,9)
  }
  branch(path,.029,true,64)
}

export function canopyLayers(shoots,color,rnd,x,y,z,h,lean){
  for(let j=0;j<14;j++){
    const sz=1.1+rnd()*1.75
    const angle=2.4*j
    shoots(color(),x-h*Math.sin(lean)+1.2*Math.sin(angle),y+h-1.6*rnd(),z+1.2*Math.cos(angle),
      sz,sz,sz,0.22+1.68*rnd(),angle,rnd()-0.5)
  }
}

export function crownPlacement(variants){
  let seed=873
  const advance=()=>{seed=seed*16807%2147483647}
  function place(tint,...args){
    advance()
    const light=0.54+2.6*tint.g
    const flush=(seed%311)/311
    const modulation=new T.Color().setRGB(light*(0.47+0.34*flush),light*0.86,light*(1.73-0.58*flush))
    variants[seed%4](modulation,...args)
  }
  place.skip=advance
  return place
}

// Secondary leaders share the trunk axis. Keep the scatter sequence for
// surrounding trees independent of the number of leaves on each leader.
export function canopyLeaders(attach,h,r,limbs,shoots,bark,grow=fork){
  for(let i=0;i<13;i++){
    const a=2.4*i+h
    const base=attach(.52+.035*i+.028*Math.sin(a*7))
    const length=h*(.34-.013*i+.035*Math.sin(a*3))
    let n=0
    const flush=()=>new T.Color().setHSL(.218+.041*Math.sin(a),.51,.116+.048*Math.cos(a*4+n++))
    const cluster=(color,x,y,z,size,sy,sz,pitch,yaw,roll)=>{
      for(let j=0;j<6;j++){
        const s=size*(.87+.34*Math.cos(4*j+a))
        shoots(j?flush():color,x,y,z,s,s,s,pitch*.68+.51*Math.sin(j+a),yaw+2.4*j,roll+.66*Math.cos(j*2.7))
      }
    }
    grow(limbs,cluster,bark,flush,base,a,1.12-.047*i+.16*Math.cos(a*4),length,r*(1.34-.054*i))
    if(i===2||i===6||i===10){
      grow(limbs,cluster,bark,flush,attach(.41+i*.032),a+.84,.93+.17*Math.sin(a),length*.89,r*.91)
    }
  }
}
