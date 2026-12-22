import * as T from 'three'
import {maps} from './maps.js'
import {variation} from './variation.js'
import {bladeGeometry} from './fronds.js'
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
  if(id==='forest'){
    // A fluted base supports low scaffold limbs, then finer forks reach
    // separate islands of foliage. The crown broadens below the apex.
    const axis=new T.CatmullRomCurve3([vec(),vec(.018*h,.19*h,-.014*h),
      vec(c.lean*.38,.41*h,.013*h),vec(c.lean,.64*h,0)])
    const trunk=tube(axis,h*.045,h*.014,18,24)
    const p=trunk.attributes.position
    for(let i=0;i<p.count;i++){
      const t=Math.floor(i/25)/18,a=i%25*PI/12
      const flare=(1-t)**10*(.21+(1.35+.48*sin(3*a))*Math.max(0,cos(5*a+.6*sin(3*a)+1.4*t))**3)
      const center=axis.getPointAt(t)
      const v=vec().fromBufferAttribute(p,i).sub(center).multiplyScalar(1+flare+.053*cos(7*a+4*t)).add(center)
      p.setXYZ(i,v.x,t?v.y:0,v.z)
    }
    // Tile bark along the growth direction rather than around the tube.
    for(let i=0;i<p.count;i++)trunk.attributes.uv.setXY(i,i%25/24,Math.floor(i/25)/6)
    trunk.computeVertexNormals()
    mesh(group,trunk,0x92755a,surface('bark'))
    for(let i=0;i<branches;i++){
      const t=i/(branches-1),a=i*2.4+.68*rand(i)
      const start=axis.getPointAt(.37+.63*t)
      const reach=h*c.width*(.72-.57*t*t)*(.75+.4*rand(i,1))
      const tip=radial(a,reach,h*(.66+.26*t+.108*rand(i,2))).add(vec(c.lean,0,0))
      const limb=stem([start,start.clone().lerp(tip,.29).add(radial(a+1.3,h*.045,h*.065)),
        start.clone().lerp(tip,.69).add(radial(a-.9,h*.04,h*.014)),tip],h*(.022-.012*t),.003*h,0x92755a,10)
      for(let j=0;j<6;j++){
        const k=i*7+j,side=j%2?1:-1
        const base=limb.getPointAt(.44+.1*j+.05*rand(k,24))
        const yaw=a+side*(.66+rand(k,6))
        const end=base.clone().add(radial(yaw,h*c.width*(.13+.1*rand(k,7)),h*(.073+.102*rand(k,9))))
        stem([base,base.clone().lerp(end,.51).add(radial(a+.4,h*.036,h*.026)),end],
          .008*h,.0013*h,0x907354,5)
        // Vary secondary fans while keeping each spray on a real twig.
        const fans=rand(k,26)>.72?2:3
        for(let m=0;m<fans;m++){
          const size=h*(.165+.21*rand(k,m+12))
          const g=new T.PlaneGeometry(size,size*.86,3,3)
          const q=g.attributes.position
          for(let u=0;u<q.count;u++)q.setZ(u,-.91*(q.getX(u)**2+q.getY(u)**2)/size)
          g.computeVertexNormals()
          const spray=mesh(group,g,tint(k*3+m),{...surface('sprig'),alphaTest:.42})
          if(m===2&&j%2){
            const offset=end.clone().add(radial(yaw+1.6,h*.086,h*(rand(k,32)-.36)*.09))
            stem([end,end.clone().lerp(offset,.51).add(vec(0,.01*h,0)),offset],h*.002,h*.00041,0x92755a,3)
            spray.position.copy(offset)
          }else spray.position.copy(end)
          spray.rotation.set(-1.27+.54*sin(m*2+i),yaw+2.18*m,.31*cos(k),'YXZ')
        }
      }
    }
  }else if(id==='shrub'){
    // Pepper shrub. Alternating leaves and pale flower spikes share nodes.
    const axis=stem([vec(),vec(.035*h,h*.42,-.038*h),vec(-.067*h,h*.93,0)],h*.014,h*.003,0x80683a,13)
    for(let i=0;i<branches;i++){
      const a=i*2.4+rand(i)*.67,t=i/(branches-1)
      const base=axis.getPointAt(.12+.78*t+.077*rand(i,18))
      const reach=h*(.39+.22*rand(i,1))*(1-.46*t)
      const tip=base.clone().add(radial(a,reach,h*(.095+(1-t)*(.23+.35*rand(i,2)))))
      const branch=stem([base,base.clone().lerp(tip,.53).add(radial(a+1.4,h*.063,h*(.04+.081*rand(i,16)))),tip],h*.008,h*.0017,0x819047,8)
      for(let j=0;j<c.blades;j++){
        const n=i*15+j,u=.12+.88*(j+.86*rand(n,17))/c.blades
        const joint=branch.getPointAt(u)
        const yaw=a+(j%2?1:-1)*(.49+rand(n)*1.23)
        const length=h*(.26+.17*rand(n,8))*(1-.32*u)
        const base=joint.clone().add(radial(yaw,length*.105,length*.076))
        stem([joint,base],h*.0025,h*.0017,0x94a04a,1)
        // The narrow tip follows the midrib. Contract the cross section
        // before bending to prevent folds at the end of the blade.
        const g=new T.PlaneGeometry(1,1,6,14)
        const {position,uv}=g.attributes
        const rise=.02+.59*rand(n,7),drop=1.07+.73*rand(n,4)
        const center=vec(),twist=rand(n,14)-.5
        for(let row=0;row<=14;row++){
          const v=row/14,pitch=rise-drop*v
          if(row)center.add(vec(.035*twist,sin(pitch),cos(pitch)).multiplyScalar(length/14))
          const edge=.004+Math.sin(PI*v)**.87*(1.59-1.11*v)
          for(let col=0;col<=6;col++){
            const k=row*7+col,u=col/3-1
            const width=length*(.162+.047*rand(n,18))*edge*(1+.085*u+.025*sin(16*v+n))
            const fold=width*(u*twist*v-.26*Math.abs(u)+.14*u*u)
            position.setXYZ(k,center.x+width*u,center.y+fold*cos(pitch),center.z-fold*sin(pitch))
            uv.setXY(k,col/6,v)
          }
        }
        g.computeVertexNormals()
        const leaf=mesh(group,g,tint(n),{...surface('pepper'),roughness:.72})
        leaf.position.copy(base)
        leaf.rotation.set(0,yaw,.86*(rand(n,20)-.5),'YXZ')
      }
      for(let j=branches-1-i;j<c.spikes;j+=branches){
        const node=branch.getPointAt(.91-.55*j/c.spikes),yaw=a+.68*cos(j*5)
        const spike=new T.CatmullRomCurve3([node,node.clone().add(radial(yaw,h*.05,h*.093)),
          node.clone().add(radial(yaw,h*.14,h*.125)),node.clone().add(radial(yaw,h*.205,h*.022))])
        const ear=tube(spike,h*.0061,h*.0039,21,8)
        mesh(group,ear,0xeee1a2,surface('catkin'))
      }
    }
  }else if(id==='roots'){
    // A few thick leaders and their finer companions share emergence sites.
    const clusters=Math.ceil(c.strands/3),leaders=[]
    // A woody parent arches into the mounting plane at both ends.
    // Sample its centreline for all primary junctions, including low knots.
    const host=new T.CatmullRomCurve3([
      vec(-.247*l,0,-.058*l),vec(-.191*l,-.043*l,-.06*l),
      vec(-.06*l,-.08*l,.022*l),vec(.071*l,-.054*l,.047*l),
      vec(.21*l,-.034*l,-.026*l),vec(.245*l,0,-.05*l)])
    const wood=tube(host,.033*l,.019*l,30,10)
    const hostPoints=wood.attributes.position
    for(let i=0;i<hostPoints.count;i++){
      const row=Math.floor(i/11),u=i%11/10,center=host.getPointAt(row/30)
      const v=vec().fromBufferAttribute(hostPoints,i).sub(center)
        .multiplyScalar(1+.12*sin(6*PI*u+row*.27)+.085*cos(row*1.78)).add(center)
      hostPoints.setXYZ(i,v.x,row===0||row===30?0:Math.min(v.y,-.002*l),v.z)
      wood.attributes.uv.setXY(i,u,row/10)
    }
    wood.computeVertexNormals()
    mesh(group,wood,tint(15),surface('bark'))
    for(let i=0;i<c.strands;i++){
      const k=i%clusters,rank=Math.floor(i/clusters)
      const a=k*2.4+rand(k),phase=rank*2.13+a
      const anchor=host.getPointAt(.125+.76*(k+.3+.38*rand(k,2))/clusters)
      const length=l*(rank?.29+.49*rand(i,1):.64+.29*rand(i,1))
      const radius=l*(rank?.002+.004*rand(i,5):.009+.01*rand(i,5))
      // Curved emergence from a common knot, with satellites branching
      // lower on the leader rather than terminating on a horizontal cut.
      const origin=rank?leaders[k].getPointAt(.035+.23*rand(i,41)):anchor
      const points=Array.from({length:14},(_,j)=>{
        const t=j/13
        const drift=radial(a,l*.066*c.tangle*t,-t*length)
        const curl=radial(phase+c.tangle*t*6,l*(.012+rank*.006)*(.74+.26*cos(7*t)),0)
        const spread=c.tangle*(1-Math.exp(-13*t))
        const bow=radial(phase+.54,l*(.035+.034*rand(i,28))*spread*(1-t),0)
        return origin.clone().add(drift).addScaledVector(curl,spread).add(bow)
          .add(radial(phase+2*j,l*.0042*spread,0))
      })
      const axis=new T.CatmullRomCurve3(points)
      if(!rank)leaders.push(axis)
      const root=tube(axis,radius,radius*.045,24,7)
      const {position,uv}=root.attributes
      for(let j=0;j<=24;j++){
        const t=j/24,center=axis.getPointAt(t)
        for(let side=0;side<=7;side++){
          const n=j*8+side
          const ripple=1+.096*sin(6*PI*side/7+8*t)+.06*cos(31*t+a)
          const v=vec().fromBufferAttribute(position,n).sub(center)
            .multiplyScalar(ripple*(1+.37*(1-t)**9)).add(center)
          position.setXYZ(n,v.x,Math.min(v.y,0),v.z)
          uv.setXY(n,side/7*.19,t*3.5)
        }
      }
      root.computeVertexNormals()
      mesh(group,root,tint(i),surface('bark'))
      for(let j=0;j<(rank?3:7);j++){
        const n=i*11+j,t=.05+.69*rand(n,17)
        const b=axis.getPointAt(t),yaw=a+j*2.4
        const end=b.clone().add(radial(yaw,l*(.009+.038*rand(n,18)),-length*(.08+.31*rand(n,11))))
        stem([b,b.clone().lerp(end,.31).add(radial(yaw+.8,l*.012,0)),
          b.clone().lerp(end,.72).add(radial(yaw-1,l*.009,0)),end],
          radius*(.15+.18*rand(n,13)),l*.00023,tint(i+j),7)
      }
    }
  }else if(id==='vine'){
    const points=Array.from({length:15},(_,j)=>{
      const t=j/14
      return radial(rand(0)+5*t,l*c.sway*.4*sin(t*5),-t*l)
    })
    const axis=stem(points,l*.007,l*.001,0x859343,22)
    for(let j=0;j<count;j++){
      const t=(j+.08+.68*rand(j,6))/count
      const yaw=2.4*j+.85*rand(j,5)
      const b=axis.getPointAt(t)
      const reach=l*(.029+.061*rand(j,8))
      const tip=b.clone().add(radial(yaw,reach,l*(.018-.071*rand(j,9))))
      const elbow=b.clone().lerp(tip,.5).add(radial(yaw+.8,.012*l,.014*l))
      stem([b,elbow,tip],.0037*l,.0016*l,0x88aa46,5)
      const node=l*(.008-.005*t)
      stem([b,b.clone().addScaledVector(axis.getTangentAt(t),.012*l)],node,node*.79,0x728137,2)
      const size=l*(.143+.102*rand(j))*(1-.46*t**4)
      const leaf=blade(tip,yaw,size,.13-.99*rand(j,10),.54+.81*rand(j,11),j,'heart',.87+.34*rand(j,12))
      leaf.rotateZ(.96*(rand(j,13)-.5))
    }
  }else if(id==='groundRoot'){
    // Sample all forks on their parent curve, including the low feeder roots.
    function strand(points,width,rows,sides,phase,shade){
      const path=new T.CatmullRomCurve3(points)
      const g=new T.TubeGeometry(path,rows,1,sides,false)
      const {position:p,normal,uv}=g.attributes
      const length=path.getLength()
      for(let j=0;j<=rows;j++){
        const t=j/rows,center=path.getPointAt(t)
        const taper=(1-t)**.92*(.86+.36*Math.exp(-14*t))+.035
        for(let i=0;i<=sides;i++){
          const k=j*(sides+1)+i,a=2*PI*i/sides
          const ridge=1+.088*sin(5*a+phase+t*8)+.065*cos(3*a-t*11)+.046*sin(28*t+a)
          const q=vec().fromBufferAttribute(normal,k).multiplyScalar(width*ridge*taper*(1+.07*sin(8*t+phase))).add(center)
          const soil=T.MathUtils.smoothstep(t,0,.115)*T.MathUtils.smoothstep(1-t,0,.2)
          p.setXYZ(k,q.x,Math.max(0,q.y)*(rows===46?soil:T.MathUtils.smoothstep(1-t,0,.18)),q.z)
          uv.setXY(k,i/sides,t*length/(6*width)+phase)
        }
      }
      g.computeVertexNormals()
      mesh(group,g,shade,surface('bark'))
      return path
    }
    const axis=strand(Array.from({length:13},(_,i)=>{
      const t=i/12
      return vec(l*(.04*sin(8*t)+.018*cos(18*t)+.019*rand(i)),l*(c.arch*sin(PI*t)**2+.019*(1-t)-.042*Math.exp(-22*t)),l*t)
    }),.069*l,46,16,rand(3),color)
    for(let i=0;i<c.forks;i++){
      const t=.1+.76*(i+.22*rand(i))/c.forks
      const b=axis.getPointAt(t),sign=i%2?1:-1
      const reach=l*(.16+.2*rand(i,2))
      const branch=strand(Array.from({length:8},(_,j)=>{
        const u=j/7
        return b.clone().add(vec(sign*reach*(u+.062*sin(9*u+i)*sin(PI*u)),
          -b.y*(1-(1-u)**2)+l*(.012*sin(9*u+i)*sin(PI*u)-.015*u**5),
          reach*(.85*u+.13*sin(8*u+i)*sin(PI*u))))
      }),l*.037*(1-.65*t),23,10,i,tint(i))
      for(let j=0;j<3;j++){
        const base=branch.getPointAt(.29+.195*j),d=reach*(.32+.25*rand(i,j)),side=j%2?1:-1
        strand(Array.from({length:6},(_,k)=>{
          const u=k/5
          return base.clone().add(vec(sign*d*(u*(.42+.45*rand(i,j))+.11*sin((5+rand(i,j)*7)*u)),u*(-base.y-.009*l)+.025*d*sin(PI*u),side*d*u*(.64+.65*rand(j,i))))
        }),l*(.008-.0018*j),10,6,i+j,tint(i+j))
      }
    }
  }else if(id==='epiphyte'){
    function cup(base,yaw,size,width,start,bend,i,shade,bract=false){
      const g=new T.PlaneGeometry(1,1,10,bract?13:18)
      const {uv,position:p}=g.attributes
      const pigment=new T.BufferAttribute(new Float32Array(p.count*3),3)
      for(let j=0;j<p.count;j++){
        const t=uv.getY(j),a=uv.getX(j)*2-1
        const hue=new T.Color(shade)
        const rim=Math.abs(a)**5
        if(bract)hue.lerp(new T.Color(0xff9f45),(.38*rim+.17*t*t)*t)
        else{
          hue.lerp(new T.Color(0xc0df69),.23*rim+.14*Math.exp(-96*a*a))
          const mottling=sin(21*a+19*t+i)+cos(45*t+4*a+i*i)
          const age=T.MathUtils.smoothstep(i/count,.46,1)
          hue.lerp(new T.Color(0xb27634),age*T.MathUtils.smoothstep(t+.084*mottling,.86,1.08))
          hue.multiplyScalar(.98+.086*mottling)
        }
        hue.multiplyScalar((bract?2.16:1.69)*(.37+.72*Math.sqrt(t))*(1+.11*sin(23*a+3*t)))
        pigment.setXYZ(j,hue.r,hue.g,hue.b)
        const arc=start-bend*t*.5
        const reach=2*size*sin(bend*t*.5)/bend
        const w=width*(bract?.46+.66*sin(PI*t):.82+.19*sin(PI*t))*(1-.97*t**(bract?4.7:7))
        const fold=w*a*a*(bract?.83:.65-.42*t)+w*a*t*(.46*sin(i+5*t)+.09*sin(22*t+i))
        const angle=start-bend*t+.25*sin(i*3)*t
        p.setXYZ(j,a*w+.14*size*t*t*sin(i+t*3),reach*sin(arc)+fold*cos(angle),
          reach*cos(arc)-fold*sin(angle)+.035*l)
      }
      g.computeVertexNormals()
      g.setAttribute('color',pigment)
      const m=mesh(group,g,0xffffff,{...surface('shoot'),vertexColors:true,roughness:bract?.58:.76})
      m.rotation.y=yaw
      m.position.copy(base)
    }
    for(let i=0;i<count;i++){
      const t=i/count
      cup(vec(),2.4*i+rand(i)*.27,l*(.55+.38*t+.24*rand(i)),l*(.064+.026*rand(i,2)),
        1.53-.48*t,.44+t*1.94,i,tint(i).lerp(new T.Color(0x9ca433),.34*(1-t)))
    }
    for(let j=0;j<12;j++){
      const a=2.4*j,reach=l*(.11+.13*rand(j,6))
      const end=radial(a+.47,reach,-l*(.04+.19*rand(j,4)))
      end.z-=reach*.74
      if(j%3===0){
        const root=vec(.09*l*cos(a),-.13*l,-.23*l)
        stem([vec(),radial(a,.067*l,-.04*l),root,vec(.16*l*cos(a),-.24*l,-.58*l)],
          .035*l,.009*l,0x885327,10,'sheath')
      }
      stem([vec(),radial(a,.075*l,.016*l),radial(a+.2,.107*l,-.036*l),end],.023*l,.002*l,0x96602a,8,'sheath')
    }
    if(c.spike){
      const size=l*c.spike
      const axis=stem([vec(),vec(.03*size,.73*size,0),vec(.16*size,1.19*size,0)],.046*l,.018*l,0xb54418,14,'sheath')
      for(let j=0;j<24;j++){
        const t=j/24
        cup(axis.getPointAt(.46+.51*t+.022*rand(j,5)),2.4*j+.46*rand(j),l*(.36+.19*rand(j,2)-.28*t),l*(.136-.066*t),
          .61+.97*t+.34*rand(j,7),.56-.39*t+.45*rand(j,8),j,new T.Color(0xff2717).lerp(new T.Color(0xff7932),t*rand(j)),true)
      }
      for(let j=0;j<7;j++)cup(axis.getPointAt(.99),2.4*j,l*(.17+.12*rand(j)),.025*l,1.37,.28,j,0xffd758,true)
    }
  }else if(id==='shelf'){
    for(let i=0;i<c.tiers;i++){
      const size=r*(i===0?1:i%4===0?.78:.27+.36*rand(i))
      const g=bracket(size,c.fan,i+rand(i,2))
      const tint=new T.Color(i%4===0?color:0xb79469)
      const {uv}=g.attributes
      const pigment=new T.BufferAttribute(new Float32Array(uv.count*3),3)
      for(let j=0;j<uv.count;j++){
        const c=tint.clone().lerp(new T.Color(0xffefd1),1-T.MathUtils.smoothstep(uv.getY(j),.53,.61))
        pigment.setXYZ(j,c.r,c.g,c.b)
      }
      g.setAttribute('color',pigment)
      const m=mesh(group,g,0xffffff,{...surface('shelf'),vertexColors:true})
      m.position.set(i%4===0?0:.78*r*sin(i*4.4),.15*r*i,0)
      m.rotation.set(.08*cos(i*14),.54*sin(2.4*i),.08*sin(9*i))
    }
  }else if(id==='moss'){
    for(let i=0;i<c.pads;i++){
      const size=r*(.61+.45*rand(i))*.49
      const g=new T.SphereGeometry(size,20,12)
      const {position:p,uv}=g.attributes
      for(let j=0;j<p.count;j++){
        const x=p.getX(j)/size,y=p.getY(j)/size,z=p.getZ(j)/size
        const wave=sin(9*x+2*i)*cos(8*z)+0.4*cos(19*x-9*z+i)
        uv.setXY(j,.5+x*.49,.5+z*.49)
        p.setX(j,size*x*(1+.055*wave))
        p.setZ(j,size*z*(1+.045*wave))
        p.setY(j,size*Math.max(0,y)*(.53+.062*wave+.025*c.fuzz*sin(39*x+29*z)))
      }
      g.computeVertexNormals()
      const m=mesh(group,g,tint(i),surface(id))
      m.position.copy(radial(i*2.4,r*.72*Math.sqrt(i/c.pads),0))
      if(c.fuzz){
        for(let j=0;j<5;j++){
          const a=rand(i,j)*PI*2,d=size*(.08+.39*rand(i,j+14))
          const base=m.position.clone().add(radial(a,d,.22*size))
          const end=base.clone().add(radial(a,(.1+.19*rand(j,i))*size,size*(.46+.37*rand(i,j+7))*c.fuzz))
          stem([base,base.clone().lerp(end,.64).add(radial(a,-.045*size,0)),end],.008*size,.005*size,0x985e24,3)
          mesh(group,new T.SphereGeometry(1,6,4).scale(.018*size,.051*size,.018*size),0xe0a642,surface('bark')).position.copy(end)
        }
        // Short tapered shoots project above the cushion at grazing angles.
        const n=Math.max(1,Math.floor(182*c.fuzz))
        const tips=new T.PlaneGeometry(1,1,1,n*2-1)
        const v=tips.attributes.position
        const indices=[]
        for(let j=0;j<n;j++){
          const a=j*2.4+rand(j,21+i),b=Math.acos(.04+.96*rand(j,11+i))
          const x=sin(a)*sin(b),z=cos(a)*sin(b)
          const wave=sin(9*x+2*i)*cos(8*z)+0.4*cos(19*x-9*z+i)
          const y=cos(b)*(.53+.062*wave)
          const base=vec(x*(1+.055*wave),y,z*(1+.045*wave)).multiplyScalar(size*.95)
          const tip=base.clone().addScaledVector(vec(x,.8+y,z),size*(.08+.105*rand(i,j)))
          const offset=radial(a+3.14*rand(i,j),size*.063,0)
          for(let k=0;k<4;k++){
            const q=(k<2?base:tip).clone().addScaledVector(offset,(k%2?1:-1)*(k<2?1:0.88))
            v.setXYZ(j*4+k,q.x,q.y,q.z)
            tips.attributes.uv.setXY(j*4+k,k%2,k<2?0:1)
          }
          const k=4*j
          // Face both ways with the same upward tuft normals. Back-side
          // normal inversion on two-sided cards creates dark combs.
          indices.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+1,k,k+3,k+1,k+2)
        }
        tips.setIndex(indices)
        // Shade as a continuous canopy of tiny shoots at grazing angles.
        const normals=tips.attributes.normal
        for(let k=0;k<v.count;k++){
          const normal=vec().fromBufferAttribute(v,k)
          normal.y+=size*.6
          normal.normalize()
          normals.setXYZ(k,...normal)
        }
        mesh(group,tips,tint(i,0xa7c850),{...surface('tuft'),side:T.FrontSide,alphaTest:0.42}).position.copy(m.position)
      }
    }
  }else if(id==='litter'){
    const pigment=[0xc58942,0x765030,0x996536,0x817534,0xc0a465,0x583926]
    for(let i=0;i<count;i++){
      const fragment=rand(i,7)<.21
      const length=r*(fragment?.17:.29+.37*rand(i,4)),width=length*(.103+.23*rand(i,5))
      const yaw=rand(i,9)*2*PI,base=radial(2.4*i,r*Math.sqrt(rand(i))*.88,0)
      const g=new T.PlaneGeometry(1,1,6,14)
      const {position:p,uv}=g.attributes
      const curl=length*c.crinkle*(.067+.13*rand(i,12)),phase=rand(i,11)*6.28
      let min=Infinity
      for(let j=0;j<p.count;j++){
        const t=uv.getY(j),u=uv.getX(j)*2-1
        const w=fragment?.76+.23*sin(9*t+phase):sin(PI*t)**(.31+.95*rand(i,6))
        const chip=Math.abs(u)>.85&&rand(j,i)>.87?.49:1
        const x=width*(w*u*chip+.16*sin(5*t+phase))
        const h=curl*(.4*u*u*w+.19*sin(t*5+phase)*u+rand(i,14)*t**4+.09*sin((8+6*rand(i,15))*t+u+phase))
        min=Math.min(min,h)
        p.setXYZ(j,x,h,length*(t-.5+(fragment?.13*rand(j,i):0)))
      }
      g.translate(0,-min,0)
      g.computeVertexNormals()
      const shade=new T.Color(pigment[i%pigment.length]).lerp(new T.Color(color),.32)
      const leaf=mesh(group,g,shade,{...surface('litter'),alphaTest:.47})
      leaf.rotation.y=yaw
      leaf.position.copy(base)
      leaf.position.y=r*.001*i
      if(fragment)continue
      const petiole=new T.Vector3().fromBufferAttribute(p,p.count-4).applyEuler(leaf.rotation).add(leaf.position)
      stem([petiole,petiole.clone().add(radial(yaw,-length*.08,.006*r)),petiole.clone().add(radial(yaw,-length*.16,0))],.006*length,.003*length,shade,3)
    }
    for(let i=0;i<Math.floor(count/6);i++){
      const start=radial(2.4*i,r*rand(i,18),.011*r),a=rand(i,19)*PI*2
      const fork=start.clone().add(radial(a,r*.19,.027*r))
      stem([start,fork,fork.clone().add(radial(a+.24,r*.23,-.025*r))],r*.009,r*.005,0x563824,4)
      stem([fork,fork.clone().add(radial(a-.58,r*.14,.009*r))],r*.004,r*.002,0x735033,3)
    }
  }else if(id==='fallen'){
    // One opaque rachis, separate folded and torn pinnae on either side.
    const axis=t=>vec(l*.021*sin(5*t),l*(.038+.016*c.curl*sin(8*t)),l*t)
    const spine=new T.CatmullRomCurve3(Array.from({length:25},(_,j)=>axis(j/24)))
    mesh(group,tube(spine,l*.009,l*.0014,42,6),0xc09050,surface('bark'))
    for(let i=0;i<82;i++){
      const t=.08+.904*(i+.79*rand(i,9))/82,side=i%2?1:-1,start=axis(t)
      const length=l*(.1+.156*sin(PI*t)**.63)*(1-c.wear*.56*rand(i,4)**4)
      const blade=new T.PlaneGeometry(1,1,2,7)
      const {position:p,uv}=blade.attributes
      const skew=.09+.51*t+.46*rand(i,5)
      const phase=rand(i,1)*6.28
      for(let k=0;k<p.count;k++){
        const u=uv.getX(k)*2-1,v=uv.getY(k)
        const bend=(.034+.126*rand(i,8))*c.curl*sin(v*6+phase)*v
        const width=.014*l*(1-.41*v)*(.64+.46*rand(i,6))
        const x=side*length*(v*(1-.28*t)+bend)
        const h=length*(.19*sin(v*PI)-.29*v+bend)+width*(u*sin(6*v+phase)+.47*Math.abs(u))
        p.setXYZ(k,start.x+x,Math.max(.001*l,start.y+h),start.z+length*v*skew+u*width)
      }
      blade.computeVertexNormals()
      mesh(group,blade,tint(i,i%3?color:0xcf9546),{...surface('dry'),alphaTest:.4})
    }
  }
  // Trailing plants keep their upper anchor, floor specimens sit on y=0.
  if(id!=='vine'&&id!=='roots'){
    const bottom=new T.Box3().setFromObject(group,true).min.y
    for(const part of group.children)part.position.y-=bottom
  }
}

// A cut cap rooted along the back edge. UV rows traverse the pore
// surface, cream lip and banded upper skin in one continuous strip.
export function bracket(size,fan,phase,segments=40){
  const g=new T.SphereGeometry(1,segments+14,16)
  const {position:p,uv}=g.attributes
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j),y=p.getY(j),d=Math.hypot(x,z)
    const wave=sin(10*x+phase)*cos(7*z)+.48*cos(21*x-11*z+phase)
    const r=1+.057*wave+.044*sin(phase+3*x)
    // Compress the buried back into a rounded, closed attachment pad.
    const depth=z<0?.16*z:z
    p.setXYZ(j,size*x*r*fan,size*(.094*y+.041*wave*d-.13*z),size*(depth*r+.14*d-.12))
    uv.setY(j,z<0?.27+.07*y:y<0?.46*d:1-.46*d)
  }
  g.computeVertexNormals()
  return g
}
