import {woodAxis} from './woodAxis.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The portable forks and Jungle share the same airframe contact points.
export const rotation=new T.Euler(.155,-.95,-.32,'YXZ')
export const origin=new T.Vector3(10,11.35,-35)
export const airframe=(x,y,z)=>new T.Vector3(x,y,z).applyEuler(rotation).add(origin)
export const supports=[[5.15,-34],[15.15,-41.28],[26.3,-39.75],[3,-39]]

export function canopyBuilders(rnd,green,fern,leaf,shoots,hangingLeaf=leaf,wing=fern){
  function tuft(p,size,n=10,roof=false,onWing=false){
    for(let i=0;i<n;i++){
      const s=size*(.52+.55*rnd())
      const tint=green(),pitch=rnd()-.43,roll=rnd()-.5
      const add=onWing?wing:fern
      if(onWing)tint.lerp(new T.Color(i%3?0x47832a:0x9ea237),.42)
      add(tint,p.x,p.y-(roof?.005:.04),p.z,s,s,s,
        roof?-.2+pitch*.28:pitch,i*2.39,roof?roll*.24:roll)
    }
  }
  const v=(...p)=>new T.Vector3(...p)
  const wood=[]
  function stem(r,...points){
    const curve=new T.CatmullRomCurve3(points)
    const g=new T.TubeGeometry(curve,24,r,12)
    const {position,uv}=g.attributes
    for(let i=0;i<position.count;i++){
      const t=uv.getX(i),a=uv.getY(i)
      const p=v().fromBufferAttribute(position,i).lerp(curve.getPointAt(t),t*.23+.065*Math.sin(a*31+t*5))
      position.setXYZ(i,p.x,p.y,p.z)
      uv.setXY(i,a*Math.max(1,Math.round(r*6)),t*curve.getLength()*.71)
    }
    g.computeVertexNormals()
    wood.push(g)
    return curve
  }
  function vine(p,length,hanging=false){
    const end=p.clone().add(v(.72*rnd()-.32,-length,.68*rnd()-.45))
    const mid=p.clone().lerp(end,.52).add(v(-.24+.4*rnd(),.02,.16*rnd()))
    let path
    if(hanging){
      // A loaded vine bends around the underside of the wing, then
      // follows gravity. Small secondary shoots leave the main axis.
      const bend=p.clone().lerp(mid,.36).add(v(.079,0,-.106))
      const tail=mid.clone().lerp(end,.66).add(v(-.093,0,.052))
      path=new T.CatmullRomCurve3([p,bend,mid,tail,end])
      wood.push(woodAxis(path,.012,.22,6,42,9))
      for(const t of [.18,.52,.79]){
        const q=path.getPointAt(t),a=t*21
        const reach=v(.13*Math.sin(a),-.13,.14*Math.cos(a))
        const shoot=new T.CatmullRomCurve3([q,q.clone().addScaledVector(reach,.72).add(v(0,.066,.032)),
          q.clone().add(reach).add(v(0,-.16,0))])
        wood.push(woodAxis(shoot,.005,.14,a,14,5))
        for(let i=1;i<=3;i++){
          const node=shoot.getPointAt(.29*i),r=.19-.029*i
          hangingLeaf(0x50712a,node.x,node.y,node.z,r,r,r,.51+.19*i,a+i*2.38,.19*Math.sin(i))
        }
      }
    }else path=stem(.019,p,mid,end)
    for(let j=0;j<length*6;j++){
      const q=path.getPointAt(j/(length*6)),s=.13+rnd()*.23
      const tint=green(),pitch=rnd(),roll=.4-rnd()
      if(hanging){
        const node=path.getPointAt((j+.2+.18*Math.sin(j*7))/(Math.ceil(length*6)+.1))
        const r=s*(1.12-.43*j/(length*6))
        hangingLeaf(tint,node.x,node.y,node.z,r,r,r,.26+pitch*.97,j*2.4+.37*Math.sin(j),roll)
      }else leaf(tint,q.x,q.y,q.z,s,s,s,1.9+pitch,j*2.4,roll)

    }
  }
  function support(i,bearing){
    const [x,z]=supports[i]
    const trunk=new T.CatmullRomCurve3([v(x+.6,-6,z),v(x-.17,-1,z+.41),
      v(x-.24,5,z),v(x,11,z),v(x-.53,16,z-.46),v(x+.74,20,z+.21),v(x+.36,22,z-.38)])
    wood.push(woodAxis(trunk,.94,.33,i,72,22))
    // Fins grow below the bearing fork and spread into the ravine floor.
    for(let j=0;j<7;j++){
      const a=j*2.39+i,r=1.92+.84*Math.cos(4*a)
      const foot=(d,y,b)=>v(x+.6+d*Math.cos(a+b),y,z+d*Math.sin(a+b))
      const root=new T.CatmullRomCurve3([trunk.getPointAt(.14+.08*Math.sin(a)**2),
        foot(.85,-2.36,.1),foot(r*.72,-4.73,-.08),foot(r,-5.61,.14),foot(r*1.52,-6.32,.22)])
      wood.push(woodAxis(root,.55,.24,a,18,11,1.32))
      const toe=root.getPointAt(.64)
      const finger=new T.CatmullRomCurve3([toe,foot(1.09*r,-5.58,-.18),foot(1.31*r,-6.14,-.38)])
      wood.push(woodAxis(finger,.19,.28,j,10,8))
    }
    const point=trunk.getPointAt(i===2?.67:.51)
    const seat=airframe(0,-1.59,i===0?2.57:i===1?-2.25:-.3)
    // Route the long starboard fork beneath the radial engine and propeller.
    const elbow=i===2?airframe(.59,-1.79,-3.65):point.clone().lerp(seat,.5).add(v(0,.61,0))
    const arm=new T.CatmullRomCurve3([point,elbow,seat])
    // Keep the loaded end in the original cradle. A short lower spur
    // and callus grow from the underside toward the fork.
    const branch=woodAxis(arm,.465,.81,4,36,16)
    const limbParts=bearing?.(point,seat)??{wood,tuft}
    limbParts.wood.push(branch)
    if(i===0||i===3){
      const start=arm.getPointAt(.21)
      const spur=new T.CatmullRomCurve3([start,start.clone().add(v(.51,-.47,.38)),
        start.clone().add(v(.97,-.51,.71)),start.clone().add(v(1.21,-.37,.96))])
      limbParts.wood.push(woodAxis(spur,.25,.49,9,13,10))
    }
    for(const t of [.22,.39,.61])limbParts.tuft(arm.getPointAt(t),.95)
    for(let n=0;n<12;n++){
      const p=trunk.getPointAt(.45+n*.033)
      const angle=n*2.4
      tuft(p.add(v(.61*Math.sin(angle),0,.61*Math.cos(angle))),.53+.42*rnd())
    }
    for(let k=0;k<6;k++){
      const p=trunk.getPointAt(.695+.052*k+.019*Math.sin(k*4))
      const a=k*2.4
      const spread=4.37+1.43*Math.sin(k*7.7+i)
      const tip=p.clone().add(v(spread*Math.sin(a),1.51+1.08*Math.cos(5*a),spread*Math.cos(a)))
      const bend=p.clone().lerp(tip,.52).add(v(.41*Math.cos(a),.78,-.46*Math.sin(a)))
      const limb=new T.CatmullRomCurve3([p,bend,tip])
      wood.push(woodAxis(limb,.31,.16,k,17,10))
      const spur=bend.clone().add(v(1.33*Math.cos(a),1.64,-1.28*Math.sin(a)))
      wood.push(woodAxis(new T.LineCurve3(bend,spur),.14,.2,k,8,7))
      vine(tip,1.5+rnd()*2.2)
      for(let j=0;j<12;j++){
        const at=j<4?spur:tip,size=2.73+1.04*Math.cos(7*k+j*.31)
        shoots(green(),at.x,at.y,at.z,size,size,size,rnd()*1.7,j*2.4,rnd())
      }
    }
    return branch
  }
  function access(ground,axis){
    const ledge=v(8.7,ground,-26)
    const bridge=axis??new T.CatmullRomCurve3([ledge,v(7.23,9.25,-28.3),airframe(0,-1.51,3.31)])
    wood.push(woodAxis(bridge,.54,.56,4,54,24))
    // Broken lateral forks diverge below the walking surface. Preserve
    // both support anchors and the original random stream for the canopy.
    for(const [t,dx,dy,dz,r] of [[.06,-.8,-1.1,.56,.27],[.12,.71,-1.19,.13,.24],
      [.31,-1.25,-.54,-1.12,.21],[.41,.84,.16,-.71,.19],[.62,-.91,-.69,-.38,.14],[.78,.53,-.42,-.49,.12]]){
      const start=bridge.getPointAt(t)
      const elbow=start.clone().add(v(dx*.59,dy*.36-.13,dz*.32))
      const end=start.clone().add(v(dx,dy,dz))
      const fork=new T.CatmullRomCurve3([start,elbow,end])
      wood.push(woodAxis(fork,r,.3+.29*Math.sin(t*18)**2,t*14,19,12))
      if(t>.5||t<.1)continue
      const twig=fork.getPointAt(.47+.25*Math.sin(t*8))
      wood.push(woodAxis(new T.CatmullRomCurve3([twig,twig.clone().add(v(dx*.16,-.19,.13)),
        twig.clone().add(v(dx*.43,-.41,.4)),twig.clone().add(v(dx*.53,-.42+.16*Math.cos(t*18),.58))]),r*.43,.08,t*17,12,8))
    }
    // Twining aerial roots follow the flank before dropping away.
    for(let i=0;i<7;i++){
      const t=.14+.083*i,points=[]
      for(let j=0;j<=12;j++){
        const f=j/12,p=bridge.getPointAt(t+.17*f)
        const a=i*3.1+f*1.72
        const radius=(.57-.24*t)*(.48+.62*Math.sin(Math.PI*f))
        p.x+=radius*Math.cos(a)
        p.y+=radius*Math.sin(a)-(i%3===0?1.26*f**4:0)
        points.push(p)
      }
      wood.push(woodAxis(new T.CatmullRomCurve3(points),.038+.014*Math.sin(i),.13,i,24,7))
    }
    for(let i=0;i<8;i++){
      const p=bridge.getPointAt(i/9)
      p.y+=.36-.018*i
      p.x+=.26*Math.sin(i*4)
      tuft(p,.53+.26*Math.cos(i*2.7))
    }
  }
  return {tuft,v,wood,stem,vine,support,access}
}

export function spillGeometry(){
  const pieces=[]
  // The channels share a crest, then fan into faster strands. Their
  // downstream rows stay below the lowest trough of the impact ripples.
  for(const [offset,width,count] of [[-.43,.31,4],[0,.54,6],[.39,.14,3]]){
    for(let j=0;j<count;j++){
      const g=new T.PlaneGeometry(1,1,5,39)
      const {position,uv}=g.attributes
      const phase=j*3.71+offset*11,lane=(j+.5)/count-.5
      for(let i=0;i<position.count;i++){
        const u=uv.getX(i)-.5,t=1-uv.getY(i)
        const spread=T.MathUtils.smoothstep(t,.18,.89)
        const flutter=Math.sin(phase+t*21)+.52*Math.cos(phase*3+t*43)
        const split=Math.sin(phase*7.1)
        const w=width/count*(1.51+spread*(2.94+1.38*flutter+1.19*split))
        const crosswind=.39*spread*Math.sin(phase*3.1+t*3.6)
        const x=7.44+offset*(1+.64*spread)+lane*width*(1+.83*spread)
        const z=-43.06+3.61*(1-Math.exp(-5.4*t))
        // The left channel hits the projecting ledge at t=.65.
        // Its outer sheets peel forward before gravity turns them down.
        const bounce=Math.max(0,t-(offset<0?.65:.48+lane*.22))
        const fan=bounce*(1.02+lane)*(offset<0?1.48:.64+.57*split)
        position.setXYZ(i,x+(w+fan)*u+crosswind+(offset<0?-.87:1.04*split)*bounce+.082*flutter*spread+.093*Math.sin(7*t+phase)+.16*split*spread,
          5.53-10.08*t*t+(5+3*split)*bounce*(1-t),z+fan+.11*flutter*spread+.095*Math.sin(phase+u*1.7)+spread*(.23*Math.sin(phase*3)+.072*flutter))
      }
      g.computeVertexNormals()
      pieces.push(g)
    }
  }
  return mergeGeometries(pieces)
}

export function spillPool(){
  const pool=new T.RingGeometry(.001,3.1,48,13).rotateX(-Math.PI/2)
  pool.setAttribute('color',new T.BufferAttribute(new Float32Array(pool.attributes.position.count*3),3))
  const {position:q,color:tint}=pool.attributes
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),z=q.getZ(i)
    let y=0,foam=0
    for(const [center,power] of [[-.67,.62],[0,1],[.57,.42]]){
      const r=Math.hypot(x-center,z-.1)
      const crest=Math.sin(13*r+Math.sin(7*x+3*z))
      y+=power*.085*crest*Math.exp(-1.6*r)
      foam+=power*(.81+.19*crest)*Math.exp(-4*r*r)
    }
    q.setY(i,y)
    tint.setXYZ(i,.06+.42*foam,.19+.48*foam+y,.18+.48*foam+y)
  }
  pool.translate(7.44,-4.25,-39.55)
  pool.computeVertexNormals()
  return pool
}
// Fixed samples of ballistic paths. Time is in seconds and initial speed
// in metres per second. The renderer evaluates the same arcs on the GPU.
export function spillSpray(){
  const position=[],trajectory=[]
  let seed=812
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<1850;i++){
    const offset=[-.7,-.12,.18,.65][i%4]
    const phase=rnd(),angle=2*Math.PI*rnd()
    const speed=.83+3.46*rnd(),radius=.12+.31*rnd(),out=.35+.95*rnd()
    const x=Math.cos(angle),z=Math.sin(angle)
    position.push(7.44+offset+radius*x,-4.19,-39.46+radius*z)
    trajectory.push(out*x,speed,out*z,phase)
  }
  // Secondary fans erupt where the main sheet clips the projecting spurs.
  for(const [x,y,z,sign] of [[6.66,1.08,-39.43,-1],[7.98,2.44,-39.68,1],[7.69,-1.12,-39.55,1]]){
    for(let i=0;i<306;i++){
      position.push(x+.28*(rnd()-.5),y+.24*(rnd()-.5),z+.23*rnd())
      trajectory.push(sign*(rnd()-.24)*1.69,.41+1.83*rnd(),.35+1.46*rnd(),rnd())
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('trajectory',new T.Float32BufferAttribute(trajectory,4))
  geo.boundingSphere=new T.Sphere(new T.Vector3(7.44,-.7,-39.45),5.4)
  return geo
}

// Paired pinnae grow from a continuous arched rachis. The last pairs
// converge on the growing tip instead of stopping at a rectangular edge.
export function wingFrond(){
  const axis=t=>new T.Vector3(.025*Math.sin(t*5),1.69*t-1.36*t*t,.46*t+t*t*.47)
  const path=new T.CatmullRomCurve3(Array.from({length:31},(_,i)=>axis(i/30)))
  const stalk=new T.TubeGeometry(path,36,.009,5)
  const {position:p,uv}=stalk.attributes
  for(let i=0;i<p.count;i++){
    const t=uv.getX(i)
    const v=new T.Vector3().fromBufferAttribute(p,i).lerp(path.getPointAt(t),.79*t)
    p.setXYZ(i,v.x,v.y,v.z)
  }
  const parts=[stalk]
  for(let i=0;i<38;i++){
    const s=i%2?1:-1,t=.13+.022*i
    const length=.184*Math.sin(Math.PI*t)**.62*(1+.19*Math.sin(i*4.1))
    const g=new T.PlaneGeometry(1,1,2,8)
    const {position,uv}=g.attributes
    for(let k=0;k<position.count;k++){
      const u=uv.getY(k),a=2*uv.getX(k)-1
      const w=.033*(.11+.89*Math.sin(Math.PI*u**1.26)**.28)*(1+.094*Math.cos(25*u+i))
      const q=axis(t+u*(.025+.102*t**4+.019*Math.cos(i*3.6))+w*a)
      position.setXYZ(k,q.x+s*length*(u-.075*a*a*u**4),q.y+length*u*(.48-.83*u+.21*Math.cos(i))-.39*w*Math.abs(a),q.z)
    }
    g.computeVertexNormals()
    parts.push(g)
  }
  return mergeGeometries(parts)
}
