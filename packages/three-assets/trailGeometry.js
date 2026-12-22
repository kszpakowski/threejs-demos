import {woodAxis} from './woodAxis.js'
import * as T from 'three'

export function appendVine(vines,path,radius,taperEnd=false,segments=64,cave=false){
  if(path.length<4)return
  // Filter probe jitter without moving buried ends or averaging across gaps.
  const guide=cave?path.map((p,i)=>{
    if(i<2||i>=path.length-2)return p
    return p.clone().lerp(path[i-1].clone().lerp(path[i+1],.5),.62)
  }):path
  const curve=new T.CatmullRomCurve3(guide)
  if(cave){
    const stem=woodAxis(curve,radius,.58,path[1].x,Math.max(segments,Math.ceil(curve.getLength()*25)),14)
    const uv=stem.attributes.uv
    for(let i=0;i<stem.userData.capStart;i++)uv.setY(i,uv.getY(i)*.45)
    vines.push(stem)
    if(radius>.04){
      // A companion root winds across exposed bark, then returns to the
      // host between the hanging fibres. Both ends are embedded.
      const cord=[]
      for(let j=0;j<=36;j++){
        const t=j/36,a=12*t+path[1].x
        const reach=radius*Math.sin(Math.PI*t)*1.48
        cord.push(curve.getPointAt(.14+.69*t).add(new T.Vector3(
          reach*Math.cos(a),reach*Math.sin(a),reach*(1+.46*Math.cos(a*2)))))
      }
      vines.push(woodAxis(new T.CatmullRomCurve3(cord),radius*.39,.42,3,54,9))
    }
    // Paired feeder roots bow away from the support and hang under gravity.
    const count=Math.floor(curve.getLength()*(radius>.04?3:1.55))
    for(let i=0;i<count;i++){
      const t=(i+1+.44*Math.sin(i*4.2+path[1].x*11))/(count+1)
      const start=curve.getPointAt(t)
      const phase=start.x*7+i*2.3
      const length=(.78+.49*Math.sin(phase))*Math.sqrt(radius*25)
      for(let j=0;j<(i%3?1:3);j++){
        const points=[]
        for(let k=0;k<=9;k++){
          const u=k/9,a=phase+j*2
          points.push(start.clone().add(new T.Vector3(
            u*.14*Math.sin(a)+.045*Math.sin(u*9+a)*Math.sqrt(u),
            -length*u*(1-.28*j),(.19+.12*Math.cos(a))*Math.sin(u*2.31)+u*.035*Math.sin(u*12+a))))
        }
        const pendant=new T.CatmullRomCurve3(points)
        vines.push(woodAxis(pendant,radius*(.36-.085*j),.14,phase,17,7))
        if(length>.57&&j===0){
          // Fine fibres split below the bend, with occasional reconnecting loops.
          const split=pendant.getPointAt(.32),tail=pendant.getPointAt(.84)
          const side=Math.sin(phase)>0?1:-1
          const fork=[split,split.clone().add(new T.Vector3(side*.072,-.13,.052)),
            tail.clone().add(new T.Vector3(side*.094,.08,.063)),
            i%2?tail:tail.clone().add(new T.Vector3(side*.16,-.21,.04))]
          vines.push(woodAxis(new T.CatmullRomCurve3(fork),radius*.155,.24,i,12,6))
        }
      }
    }
    return
  }
  const tube=new T.TubeGeometry(curve,segments,radius,6)
  const {position,uv}=tube.attributes
  for(let i=0;i<position.count;i++){
    const t=uv.getX(i)
    const point=new T.Vector3().fromBufferAttribute(position,i)
    const taper=taperEnd?0.86*T.MathUtils.smoothstep(t,0.82,1):0
    point.lerp(curve.getPointAt(t),taper+0.92*(1-t)**2+0.07*Math.sin(t*46))
    position.setXYZ(i,point.x,point.y,point.z)
  }
  tube.computeVertexNormals()
  vines.push(tube)
}

export function traceCaveVines(hit,branch,standalone=false){
  // The paths are authored on a vertical guide plane at Z = -2 m.
  // Project them onto the rock with a downward slope, then bury tips and large steps.
  function trace(knots,radius,parent){
    const curve=new T.CatmullRomCurve3(knots.map(([x,y])=>new T.Vector3(x,y,0)))
    const samples=[]
    const steps=Math.max(16,Math.ceil(curve.getLength()*13))
    for(let i=0;i<=steps;i++){
      const {x,y}=curve.getPointAt(i/steps)
      const site=hit(x,y+1.4,3,0,-0.28,-1)
      if(!site)continue
      const p=site.p.addScaledVector(site.n,radius*0.69)
      if(standalone)p.z+=.23*Math.sin(x*3+y*2)+.09*Math.sin(y*5)
      p.z+=0.014*Math.sin(i*1.63)+0.011
      samples.push(p)
    }
    if(!samples.length)return []
    if(parent?.length){
      const end=samples.at(-1)
      const join=parent.reduce((a,b)=>a.distanceTo(end)<b.distanceTo(end)?a:b)
      if(join.distanceTo(end)<0.4)samples.push(join)
    }
    let segment=[]
    function bury(){
      if(segment.length<5)return
      const length=new T.CatmullRomCurve3(segment).getLength()
      if(length<0.31)return
      const neck=Math.min(radius,length*0.058)
      // Continue along the probe direction into both supporting surfaces.
      const sink=new T.Vector3(0,-0.073,-0.26)
      const first=segment[0].clone().add(sink)
      const last=segment.at(-1).clone().add(sink)
      branch(standalone?segment:[first,...segment,last],neck,true,64,true)
    }
    for(const point of samples){
      if(segment.length && Math.abs(point.z-segment.at(-1).z)>0.55){
        bury()
        segment=[]
      }
      segment.push(point)
    }
    bury()
    return samples
  }
  const main=trace([[-1.8,0.16],[-1.52,0.59],[-1.28,0.98],[-0.92,1.22],
    [-0.56,1.31],[-0.27,1.48],[0.12,1.54],[0.63,1.98],[1.24,2.74]],0.066)
  trace([[-1.04,-0.23],[-1.03,0.57],[-0.85,0.96],[-0.58,1.32]],0.028,main)
  trace([[-0.49,0.46],[-0.49,0.85],[-0.15,1.15],[0.24,1.63]],0.019,main)
  trace([[-1.7,0.63],[-1.29,1.11],[-1.12,1.12],[-0.81,1.21]],0.019,main)
  const vertical=trace([[-0.73,1.27],[-0.68,1.61],[-0.72,2.34],
    [-0.49,2.84],[-0.47,3.41],[-0.13,3.91]],0.054,main)
  trace([[-0.71,2.16],[-0.19,2.58],[0.19,2.74],[0.58,3.59]],0.023,vertical)
  trace([[-0.32,1.04],[-0.51,1.37],[-0.66,1.64],[-0.71,2.03]],0.016,vertical)
}

export function traceRockRoots(hit,branch){
  for(let j=0;j<8;j++){
    let path=[]
    for(let k=0;k<=32;k++){
      const t=k/32
      const x=-0.52+3.26*t+0.11*Math.sin(t*12)+0.04*Math.sin(t*33)
      const fork=(j%2?1:-1)*0.18*j*Math.max(0,0.84-t)
      const y=0.52+3.48*t+0.22*Math.sin(t*6)+fork+0.06*Math.sin(j+t*17)
      const site=hit(x,y,2,0,0,-1)
      const radius=j===0?0.054:0.012+0.009*Math.sin(j*3.4)
      if(!site){
        branch(path,radius)
        path=[]
        continue
      }
      const inset=0.29*(1-T.MathUtils.smoothstep(Math.min(t,1-t),0,0.11))
      path.push(site.p.addScaledVector(site.n,0.021-inset))
      if(k===32)branch(path,radius)
    }
  }
}

export function rockRosette(plants,hearts,rnd,i,size,p,broad,count,core){
  if(broad)core(0x756531,p.x,p.y-.014,p.z,size,size,size)
  const blade=broad?hearts:plants
  for(let j=0;j<count;j++){
    const l=size*(0.6+rnd()*0.64)
    const tint=new T.Color().setHSL(0.213+rnd()*0.085,0.39+rnd()*0.26,0.077+0.15*rnd())
    const pitch=(broad?0.59:0.86)-j/(count-1)+0.27*Math.sin(i*3.1)
    const yaw=j*2.4+rnd()*.45+i,roll=.4-rnd()*.8
    if(broad){
      const tier=j/(count-1),r=.029*size
      blade(tint,p.x+r*Math.sin(yaw),p.y-.014+.083*size*tier,p.z+r*Math.cos(yaw),
        l*(.81+.16*Math.sin(j*4)),l,l*(1-.23*tier),pitch-.39*tier+.13*Math.cos(j*4.3),yaw,roll)
    }else blade(tint,p.x,p.y-.014,p.z,l*(1.32+.26*Math.sin(i)),l,l,pitch,yaw,roll)
  }
}

export function appendRoot(roots,path,radius,stamp,seed,landing=false){
  const curve=new T.CatmullRomCurve3(path)
  if(landing==='stick'){
    roots.push(woodAxis(curve,radius,.46,seed,32,14))
    for(const [t,x,y,z,w] of [[.18,-.045,.082,-.042,.016],[.71,.12,.038,.06,.012],[.84,.044,.062,-.026,.009],
      [0,-.076,.019,.016,.009],[0,-.049,-.016,.031,.011],[1,.041,.013,-.012,.006]]){
      const start=curve.getPointAt(t),delta=new T.Vector3(x,y,z)
      const mid=start.clone().addScaledVector(delta,.48)
      mid.y+=w*.69
      roots.push(woodAxis(new T.CatmullRomCurve3([start,mid,start.clone().add(delta)]),w,t===0?.19:.54,t*19,7,8))
    }
  }else if(landing==='web'){
    // A broad buried foot folds into a narrow crest. The section follows
    // terrain independently of the steep incline of the exposed ridge.
    const pos=[],uv=[],index=[],sides=16
    path.forEach((q,j)=>{
      const t=j/(path.length-1)
      const d=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)])
      d.y=0
      d.normalize()
      const h=(.69+radius*5+.42*Math.cos(seed*4))*(1-t)**3.1+.11*(1-t)
      for(let k=0;k<=sides;k++){
        const a=k*2*Math.PI/sides,v=.5+.5*Math.sin(a)
        const width=radius*(1-.91*t)*(1.23-.84*v+.13*Math.sin(3*a+9*t))
        const b=width*Math.cos(a)+v*h*.071*Math.sin(8*t+seed)
        pos.push(q.x+d.z*b,q.y-.091+v*(h+.13),q.z-d.x*b)
        uv.push(k/sides,t*3+v*h)
        const n=j*(sides+1)+k
        if(j&&k)index.push(n-sides-2,n-1,n,n-sides-2,n,n-sides-1)
      }
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index.reverse())
    g.computeVertexNormals()
    roots.push(g)
  }else if(landing){
    roots.push(woodAxis(curve,radius,.045,seed,radius>.11?40:18,radius>.11?20:10,1.31))
    for(let i=0;i<=16;i++){
      const t=i/16,q=curve.getPointAt(t),w=radius*(1-t)*1.84
      if(w>.006)stamp(q.x,q.z,w,w,0,.76)
    }
    return
  }
  else roots.push(woodAxis(curve,radius,.24,seed,16,9,1.14))
  for(let j=0;j<=24;j++){
    const t=j/24,center=curve.getPointAt(t)
    const w=radius*(1-.88*t)
    stamp(center.x,center.z,w*1.94,w*1.94,0,.78)
  }
}

export function buttressFan(x,z,r,side,bank,trunk,ground,pathZ,stamp,root){
  for(let i=0;i<6;i++){
    const a=i*1.06+x+Math.sin(z+i)*0.28
    const reach=0.93+2.7*r+0.54*Math.cos(i*5+x)
    const sink=0.5+0.5*Math.sin(i*8.15+z*2.7)
    const path=[trunk(0)]
    for(let j=1;j<=15;j++){
      const t=j/15
      const xx=x+reach*Math.sin(a)*t+0.15*Math.sin(t*6)*t
      const zz=z+reach*Math.cos(a)*t+0.088*Math.sin(10*t+a)*t
      const center=pathZ(Math.abs(xx)-6,side)
      const q=ground(xx,center+bank*Math.max(0.77,bank*(zz-center)))
      q.y+=.038*Math.sin(9*t+i)-.074*t**7-.07*sink*t**2
      path.push(q)
    }
    root(path,0.073+0.37*r,stamp,i,'web')
    if(i%2===0){
      const twig=[path[6]]
      for(let j=1;j<=7;j++){
        const q=path[6+j]
        const tip=ground(q.x+j*0.063*Math.cos(a),q.z-j*0.063*Math.sin(a))
        tip.y+=0.028-0.107*(j/7)**3-0.058*sink
        twig.push(tip)
      }
      root(twig,0.061,stamp,i+3)
    }
  }
}

export function landingRoot(side,ground,stamp,root){
  const path=[]
  for(let i=0;i<=16;i++){
    const t=i/16
    const p=ground(side*(6.56-0.43*t+0.12*Math.sin(6*t)),-1.97+1.39*t)
    p.y+=0.046+0.055*Math.sin(4.3*t)-0.17*(1-t)**8
    path.push(p)
  }
  root(path,.174,stamp,side,true)
  const main=new T.CatmullRomCurve3(path)
  for(const [t,reach,run,r] of [[.07,.66,-.16,.116],[.14,-.38,.57,.089],[.29,.62,.75,.085],
    [.42,-.24,.57,.057],[.57,.36,.38,.056],[.73,-.17,.35,.032]]){
    const from=main.getPointAt(t)
    const branch=[from]
    // Sample the trail under each fork in the original ground coordinates.
    const idx=Math.floor(t*16),u=idx/16
    const x=side*(6.56-.43*u+.12*Math.sin(6*u)),z=-1.97+1.39*u
    for(let j=1;j<=9;j++){
      const f=j/9
      const p=ground(x+side*reach*(f+.18*Math.sin((3+4*t)*f)),z+f*run+.093*Math.sin(5*f)*Math.cos(34*t))
      p.y+=r*(.73+.33*Math.sin(9*f))-.08*f**3
      branch.push(p)
    }
    root(branch,r,stamp,t*35,true)
    const count=r>.09?3:r>.05?2:1
    for(let n=0;n<count;n++){
      const i=2+2*n+Math.floor(1.7*Math.abs(Math.sin(t*31+n)))
      const tip=branch[i],toe=[tip],start=i/9
      const x0=x+side*reach*(start+.18*Math.sin((3+4*t)*start))
      const z0=z+start*run+.093*Math.sin(5*start)*Math.cos(34*t)
      const bearing=1.54*Math.sin(n*2.7+t*23)
      const length=(.24+2.6*r)*(.87+.32*Math.cos(t*17+n))
      for(let j=1;j<=9;j++){
        const f=j/9
        const a=bearing+.44*Math.sin(4*f+t*11)+.16*Math.sin(8*f+n)
        const p=ground(x0+side*f*length*Math.sin(a),z0+f*length*Math.cos(a))
        p.y+=r*.38*(1-f)+.011*Math.sin(7*f+n)-.065*f**3
        toe.push(p)
      }
      root(toe,r*(.44-.061*n),stamp,i+t,true)
    }
  }
}

export function trailStick(side,ground,stamp,root){
  const stick=[]
  for(let j=0;j<=10;j++){
    const q=ground(side*(7.21+j*0.108),-side*(0.67+0.055*j+0.05*Math.sin(j)))
    q.y+=0.026
    stick.push(q)
  }
  root(stick,0.038,stamp,2,'stick')
  root([stick[4],stick[5].clone().add(new T.Vector3(0,0.053,side*0.14)),ground(side*8,-side*0.74)],0.019,stamp,1)
}

export function barkRosette(x,o,yaw,leaf,fern){
  for(let j=0;j<10;j++){
    const s=0.25+0.19*Math.sin(7*j+x)**2
    const blade=j%3?leaf:fern
    blade(j%2?0x597c2d:0x405e21,o.x,o.y,o.z,s,s,s,-0.83+0.16*j,yaw+1.45*Math.sin(j*4),0)
  }
}
