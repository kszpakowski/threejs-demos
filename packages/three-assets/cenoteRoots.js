import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rootCollar,rootStones} from './cenoteStone.js'

const {sin,cos,PI}=Math
const v=(...p)=>new T.Vector3(...p)

export function cenoteRoots(rand,rocks,rimPoint,looseRoots=14){
  const paths=[]
  function root(points,radius,loose){
    const curve=new T.CatmullRomCurve3(points)
    // Concentrate rings along the curved contact where the root turns.
    const attached=points.length>10
    const steps=attached?121:loose?44:68
    if(attached){
      curve.arcLengthDivisions=720
      // Allocate about half of the rings to the short final contact arc.
      // Keep Frenet frames and centre samples on that same parameter.
      const distance=t=>t*(1.9-.9*t)
      const point=curve.getPointAt.bind(curve),tangent=curve.getTangentAt.bind(curve)
      curve.getPointAt=(t,out)=>point(distance(t),out)
      curve.getTangentAt=(t,out)=>tangent(distance(t),out)
    }
    const sides=loose?4:6
    const tube=new T.TubeGeometry(curve,steps,radius,sides,false)
    const {position,uv}=tube.attributes
    const colors=[],hue=.59+rand()*.83
    // Keep fine branch starts on the same meandering centreline.
    const centerAt=curve.getPointAt.bind(curve)
    curve.getPointAt=(t,out)=>{
      const p=centerAt(t,out)
      const wander=(loose?.012:.03)*sin(29*t+17*hue)*sin(13*t)*sin(PI*t)*T.MathUtils.smoothstep(p.y,1.3,2.4)
      p.x+=wander
      p.z+=wander*cos(23*t+hue)
      return p
    }
    // Space the bark along the actual curve, including the dense stone contact.
    let distance=0,previous
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=curve.getPointAt(t)
      if(previous)distance+=previous.distanceTo(p)
      previous=p
      const ridge=sin(49*t+13*hue)*cos(34*t+4*hue)+.48*sin(t*steps*2.35+hue*24)
      const width=(1+.14*sin(t*31+hue*12)+.13*ridge+.78*(1-t)**5)*(loose?1-t**3:1-.88*t**8)
      for(let i=0;i<=sides;i++){
        const k=j*(sides+1)+i
        const q=v().fromBufferAttribute(position,k).sub(centerAt(t))
        const angle=2*PI*i/sides
        const flute=sin(2*angle+t*6+hue*9+.58*ridge)
        q.multiplyScalar(width*(1+.21*flute+.08*ridge*cos(angle))).add(p)
        position.setXYZ(k,q.x,q.y,q.z)
        const wet=1-T.MathUtils.smoothstep(p.y,.1,1.4)
        const shade=1-.68*T.MathUtils.smoothstep(p.y,5.1,8.35)
        const c=hue*(.72+.18*flute+.23*ridge)*shade
        colors.push(c*(1-.48*wet),c*(1-.19*wet),c*(1-.6*wet))
        uv.setXY(k,i*2*PI*radius*2/sides,distance*2+hue)
      }
    }
    tube.computeVertexNormals()
    tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    paths.push(tube)
    return curve
  }
  // Several families share a supporting limb. Fine tips hang free, heavier
  // roots splay near the waterline and follow the shoulders of the boulders.
  for(let i=0;i<20+looseRoots;i++){
    const a=[.62,2.4,4.92,5.48,3.8][i%5]+rand()*.44
    const x=sin(a),z=cos(a)
    const dx=rand()-.5,dz=rand()-.5
    const loose=i>=20
    const anchor=rimPoint(a)
    const family=1.56+.21*cos(i*4.12)
    const drop=v(x*family+dx*.55,0,z*family+dz*.67)
    const path=[anchor,anchor.clone().add(v(-.074*x,-.39,-.06*z))]
    if(loose){
      // Suspended tips fall under their own weight, separate from the
      // strands that continue down to the three rock shoulders.
      for(const y of [8.14,6.53,4.52])path.push(drop.clone().add(v(.067*sin(y+i),y,.081*cos(i+2*y))))
      path.push(drop.clone().add(v(.071*dx,.025+rand()**1.4*3.65,.083*dz)))
    }else{
      const k=i%rootStones.length
      const collar=rootCollar(rocks,k,i*.382+.055*dx)
      const shoulder=collar[0].clone().add(v(.12*dx,.19,.15*dz))
      const [cx,,cz]=rootStones[k]
      const middle=v(cx+.66*dx,4.51+.74*dz,cz+.54*dz)
      path.push(v(1.41*x+.23*dx,8.16+.42*dz,1.19*z+.19*dz),
        v(.57*x+.44*cx+.21*dz,6.93+dx,.62*z+.52*cz),middle,
        v(cx+.28*dz,2.9+.38*dx,cz+.41*dx),
        v(cx+.11*dx,1.34+rand()*.63,cz+.14*dz),shoulder,...collar)
    }
    const main=root(path,loose?.006+rand()*.008:.014+.044*rand()**2,loose)
    // Use fixed strand indices for the feeders so the caller's random
    // stream and the downstream wildlife stay in exactly the same order.
    for(let j=0;j<(i<20?3:1);j++){
      const site=main.getPointAt(.053+.077*j+.043*sin(i*3.2+j))
      const length=1.76+1.53*cos(7*i+j*4.12),d=j%2?-.89:1
      const fork=new T.CatmullRomCurve3([site,site.clone().add(v(d*.13*z,-.24*length,-d*.12*x)),
        site.clone().add(v(d*.23*z,-.66*length,-d*.19*x)),site.clone().add(v(d*.18*z,-length,-d*.25*x))])
      const g=new T.TubeGeometry(fork,10,.014,4),p=g.attributes.position
      for(let k=0;k<p.count;k++){
        const t=Math.floor(k/5)/10
        const point=v().fromBufferAttribute(p,k).lerp(fork.getPointAt(t),t*.96)
        p.setXYZ(k,...point)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(p.count*3).fill(.66),3))
      paths.push(g)
      if(!j){
        // Hair roots form unequal pendant fans near the rim.
        for(let k=0;k<4;k++){
          const start=fork.getPointAt(.12+.14*k)
          const drop=.26+.76*(1+sin(7.62*i+5.22*k))
          const dir=(k%2?1:-1)*(.08+.05*cos(i+k))*Math.min(1,drop)
          const fiber=new T.CatmullRomCurve3([start,start.clone().add(v(dir,-.26*drop,.06*cos(k+i))),
            start.clone().add(v(.83*dir,-.57*drop,.08*sin(i))),start.clone().add(v(dir,-drop,.026*k))])
          const thread=new T.TubeGeometry(fiber,9,.005,3)
          const pos=thread.attributes.position
          for(let u=0;u<pos.count;u++){
            const t=Math.floor(u/4)/9
            pos.setXYZ(u,...v().fromBufferAttribute(pos,u).lerp(fiber.getPointAt(t),.86*t))
          }
          thread.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(pos.count*3).fill(.52+.14*k),3))
          paths.push(thread)
        }
      }
    }
  }
  // A central bundle continues between the three stones. Side roots fork
  // from these same curves and taper freely outside the heavier strands.
  for(let i=0;i<7;i++){
    const a=2.4*i,x=sin(a),z=cos(a)
    const spine=[rimPoint(a),v(1.58*x,8.68,1.39*z),v(1.17*x+.12*z,7.92,1.12*z),
      v(.52*x,5.9,.68*z),v(.26+.36*z,3.8,.41*x),
      v(-.12+.31*x,1.9,.24*z),v(.27*x,.74,.24*z),
      v(-.08+.16*z,.39,.23*x),v(-.19+.23*z,-.34,.34*x)]
    root(spine,.024+.021*(1+x),false)
    root([spine[2],v(1.26*x,6.1,1.15*z),v(1.26*x+.12*z,4.7,1.13*z),
      v(1.21*x,1.88+1.53*z,1.09*z)],.01,true)
  }
  return mergeGeometries(paths)
}
