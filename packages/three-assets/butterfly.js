import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Two lobes share a hinge at the thorax. Radial ribs and a scalloped border
// remain part of the silhouette when viewed against bright water.
export function wing(scallop=1,spots=0.47,phase=0){
  const points=[],colors=[],faces=[]
  for(const fore of [true,false]){
    const center=fore?-0.62:0.63
    const bands=[0,0.27,0.72,0.79,0.89,1]
    const first=points.length/3
    for(let i=0;i<=32;i++){
      const t=i/32,angle=center+(t-0.5)*(fore?1.49:1.28)
      const span=(fore?1:0.73)*(0.48+0.52*Math.pow(Math.sin(Math.PI*t),0.44))
      for(const [j,r] of bands.entries()){
        const length=r*span*(1+0.019*scallop*Math.cos(16*Math.PI*t+phase))
        points.push(length*Math.cos(angle),0.13*r*r+(fore?0.035:-0.035)*r,length*Math.sin(angle))
        const strength=[0.06,0.72,1.12,0.82,0.055,0.017][j]*(i%4?1:0.43)
        const spot=j===4&&i%4===2&&fore?spots*(0.8+0.2*Math.cos(i*phase)):0
        colors.push(strength+spot,strength+spot,strength+spot)
        if(i&&j){
          const k=first+i*bands.length+j
          faces.push(k-7,k-6,k,k-7,k,k-1)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

export function thorax(){
  const body=new T.SphereGeometry(1,8,7).scale(0.064,0.068,0.36)
  const head=new T.SphereGeometry(0.083,7,5).translate(0,0,-0.29)
  const feelers=[-1,1].map(s=>new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(0,0,-0.31),new T.Vector3(s*0.035,0.02,-0.68),new T.Vector3(s*0.175,0.11,-0.85)),8,0.008,4))
  const legs=[]
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const z=-0.19+i*0.105
    legs.push(new T.TubeGeometry(new T.CatmullRomCurve3([
      new T.Vector3(0,-0.025,z),new T.Vector3(s*0.09,-0.09,z-0.04),
      new T.Vector3(s*0.14,-0.148,z+0.052),new T.Vector3(s*0.127,-0.185,z+0.026)
    ]),5,0.008,3))
  }
  return mergeGeometries([body,head,...feelers,...legs])
}

