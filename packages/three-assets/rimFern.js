import * as T from 'three'
import {woodAxis} from './woodAxis.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,PI}=Math

// Alternate pairs of pinnae follow the local tangent of each arch.
// The shorter upright fronds emerge inside the older drooping ring.
export function rimFern(variant=0,compact=false){
  const blades=[]
  function tint(g,base,shade){
    const p=g.attributes.position
    const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3)
    const c=new T.Color(base)
    for(let i=0;i<p.count;i++){
      const light=shade(i)
      rgb.setXYZ(i,c.r*light,c.g*light,c.b*light)
    }
    blades.push(g.setAttribute('color',rgb))
  }
  // Fibrous rhizome at the rim. Each strand starts inside the crown
  // and curves down the limestone instead of thickening the whole base.
  if(compact)for(let j=0;j<13;j++){
    const a=2.4*j,r=.036+.028*cos(4*j)
    const length=.072+.116*sin(j*6.73)**4
    const path=new T.CatmullRomCurve3([new T.Vector3(0,.014,0),
      new T.Vector3(r*cos(a),-.029,r*sin(a)),
      new T.Vector3(.84*r*cos(a+.5),-.68*length,r*sin(a+.5)),
      new T.Vector3(r*cos(a),-length,r*sin(a+.2))])
    const root=woodAxis(path,.016,.045,j,8,5)
    tint(root,j%2?0x432c18:0x594a26,i=>.62+.23*cos(i*2))
  }
  for(let j=0;j<(compact?10:12);j++){
    const a=2.4*j+.17*variant+(compact?.24*sin(j*7):0)
    const spread=.43+.11*cos(j*4+variant)-.028*j
    const outward=new T.Vector3(cos(a),0,sin(a))
    const across=new T.Vector3(-sin(a),0,cos(a))
    const reach=.77+.24*sin(j*2.7+variant)
    const at=t=>{
      const p=outward.clone().multiplyScalar(.011+spread*(.43*t+.57*t*t))
      p.addScaledVector(across,t*.047*sin(4*t+j))
      p.y=reach*t*(.81+.024*j-(1.14-.068*j)*t)-.025
      return p
    }
    const path=new T.CatmullRomCurve3(Array.from({length:15},(_,i)=>at(i/14)))
    const stalk=new T.TubeGeometry(path,compact?14:28,.0042,compact?3:5,false)
    const {position,uv}=stalk.attributes
    for(let i=0;i<position.count;i++){
      const t=uv.getX(i)
      const p=new T.Vector3().fromBufferAttribute(position,i).lerp(path.getPointAt(t),.82*t)
      position.setXYZ(i,...p)
    }
    stalk.computeVertexNormals()
    tint(stalk,0xacc446,i=>.39+.65*uv.getX(i))
    const count=compact?15:19
    for(let k=0;k<count;k++)for(const side of [-1,1]){
      const t=.14+.83*(k+(side===1?.37:0))/count+(compact?.006*sin(k*2+j):0)
      const origin=at(t)
      const tangent=at(t+.004).sub(origin).normalize()
      const width=.098*reach*(.62+.36*sin(PI*t))*(1-t**4)*(.93+.12*cos(j+4*k))
      const half=(compact?.013:.011)*(.35+.65*sin(PI*t))
      const rows=compact?3:6
      const g=new T.PlaneGeometry(1,1,2,rows)
      const {position:p,uv:st}=g.attributes
      for(let i=0;i<p.count;i++){
        const f=Math.floor(i/3)/rows,u=i%3-1
        const flare=sin(PI*f**.8)**.65
        const v=origin.clone().addScaledVector(across,side*width*f)
          .addScaledVector(tangent,half*u*flare*(1+.14*cos(i+j))+width*f*(.32+.54*t))
        v.y+=.16*width*sin(PI*f)-.17*width*f*f-.24*half*flare*Math.abs(u)
        p.setXYZ(i,...v)
        st.setXY(i,.5+.5*u,f)
      }
      g.computeVertexNormals()
      tint(g,j>7?0x9aba3a:j%3?0x568b24:0x38752b,i=>(.62+.46*t+.21*st.getY(i))*(i%3===1?1.24:.84))
    }
  }
  return mergeGeometries(blades)
}
