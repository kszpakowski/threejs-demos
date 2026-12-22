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
    const steps=attached?144:64
    if(attached){
      curve.arcLengthDivisions=720
      // Allocate about half of the rings to the short final contact arc.
      // Keep Frenet frames and centre samples on that same parameter.
      const distance=t=>t*(1.9-.9*t)
      const point=curve.getPointAt.bind(curve),tangent=curve.getTangentAt.bind(curve)
      curve.getPointAt=(t,out)=>point(distance(t),out)
      curve.getTangentAt=(t,out)=>tangent(distance(t),out)
    }
    const tube=new T.TubeGeometry(curve,steps,radius,8,false)
    const {position,uv}=tube.attributes
    const colors=[],hue=.59+rand()*.83
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=curve.getPointAt(t)
      const width=(1+.14*sin(t*34)+.56*(1-t)**5)*(loose?1-t**3:1-.88*t**8)
      for(let i=0;i<=8;i++){
        const k=j*9+i
        const q=v().fromBufferAttribute(position,k).sub(p)
        q.multiplyScalar(width*(1+.11*sin(i*PI*.75+t*6))).add(p)
        position.setXYZ(k,q.x,q.y,q.z)
        const c=hue*(.88+.12*cos(i*PI*.75+t*6))*(1-.59*T.MathUtils.smoothstep(p.y,5.6,7.8))
        colors.push(c,c,c)
        uv.setXY(k,i*.045,t*4)
      }
    }
    tube.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    paths.push(tube)
  }
  // Several families share a supporting limb. Fine tips hang free, heavier
  // roots splay near the waterline and follow the shoulders of the boulders.
  for(let i=0;i<20+looseRoots;i++){
    const a=[.62,2.4,4.92,5.48,3.8][i%5]+rand()*.44
    const x=sin(a),z=cos(a)
    const dx=rand()-.5,dz=rand()-.5
    const loose=i>=20
    const anchor=rimPoint(a)
    const path=[anchor,v(1.63*x+.26*dz,8.48+.38*dx,1.67*z+.25*dx),
      v(.98*x+.41*dz,7.85+.5*dx,1.08*z+.36*dx),v(.68*x+.15,6.45,.71*z),
      v(.49*x+dx+.14,4.3,.52*z+dz*.66)]
    if(loose){
      path.push(v(1.09*x+dx+.18,.025+rand()**3*2.7,1.18*z+dz*.68))
    }else{
      const collar=rootCollar(rocks,i%rootStones.length,i*.382+.055*dx)
      const shoulder=collar[0].clone().multiplyScalar(.77)
      shoulder.y=collar[0].y+.22
      path.push(v(.16+dx*.53,1.25+rand()*.52,dz*.59),shoulder,...collar)
    }
    root(path,loose?.009+rand()*.012:.017+.057*rand()**2,loose)
  }
  // A central bundle continues between the three stones. Side roots fork
  // from these same curves and taper freely outside the heavier strands.
  for(let i=0;i<7;i++){
    const a=2.4*i,x=sin(a),z=cos(a)
    const spine=[rimPoint(a),v(1.77*x,8.56,1.77*z),v(1.12*x+.2*z,8.08,1.12*z),
      v(.52*x,5.9,.68*z),v(.26+.36*z,3.8,.41*x),
      v(-.12+.31*x,1.9,.24*z),v(.27*x,.74,.24*z),
      v(-.08+.16*z,.39,.23*x),v(-.19+.23*z,-.34,.34*x)]
    root(spine,.024+.021*(1+x),false)
    root([spine[2],v(1.21*x,6.1,1.32*z),v(1.32*x+.12*z,4.7,1.26*z),
      v(1.29*x,2.1+1.6*z,1.27*z),v(1.32*x,.34+.34*z,1.3*z)],.014,true)
  }
  return mergeGeometries(paths)
}
