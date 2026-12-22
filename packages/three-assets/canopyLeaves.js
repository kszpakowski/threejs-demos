import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,abs,PI}=Math

// A curved petiole runs from the planting socket into a pair of basal
// lobes. Keep the principal vein at u=.5 for the shared leaf texture.
export function cordate(vine=false){
  const reach=vine?.24:.31
  const blade=new T.PlaneGeometry(1,1,16,24)
  const {position:p,uv}=blade.attributes
  for(let i=0;i<p.count;i++){
    const t=uv.getY(i),u=uv.getX(i)*2-1
    const lobe=sin(PI*t)**.54*(1-.64*t)
    const width=(vine?.31:.46)*lobe*(1+.038*sin(28*t+u))
    const x=u*width
    const notch=(vine?.245:.34)*sin(abs(u)*2.12)*sin(PI*t)**.39*(1-t)**4
    const z=reach+.79*t-notch+.024*sin(7*t)*u
    const fold=abs(x)*(.23+.14*sin(6*t))+.028*x*sin(25*t)
    const y=.16+.18*t-.45*t*t+fold+.039*u*t+(vine?.011:.005)*cos(46*t+3*u)*lobe
    p.setXYZ(i,x,y,z)
  }
  blade.computeVertexNormals()
  const path=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(.012,.091,.41*reach),
    new T.Vector3(0,.16,reach),new T.Vector3(0,.176,reach+.102)])
  const stalk=new T.TubeGeometry(path,11,vine?.013:.018,6)
  const st=stalk.attributes.uv
  for(let i=0;i<st.count;i++)st.setXY(i,.49+.02*st.getY(i),.03+.13*st.getX(i))
  return mergeGeometries([blade,stalk])
}

// Cenote litter is scaled independently across all three axes. Heights
// below are in units of the 9 mm vertical scale of each leaf.
export function fallenBlade(){
  const blade=new T.PlaneGeometry(1,1,14,36)
  const {position:p,uv}=blade.attributes
  function tint(g,fn){
    const c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for(let i=0;i<c.count;i++)c.setXYZ(i,...fn(i))
    g.setAttribute('color',c)
    return g
  }
  tint(blade,i=>{
    const t=uv.getY(i),u=uv.getX(i)*2-1
    const width=sin(PI*t)**.78
    const nick=abs(u)**5*(.24*Math.exp(-(((t-.36)*32)**2))+.14*Math.exp(-(((t-.73)*45)**2)))
    const side=u+.058*sin(12*t)
    const z=.47*width*side*(1+.034*sin(29*t+u+2*sin(13*t))+.021*sin(57*t+u)-nick)+.08*t*t
    const curl=.96*Math.max(0,u)**3*Math.exp(-7*(t-.63)**2)
    const y=.33*sin(5*t)-.27*width*abs(u)+curl+.85*t**7+.075*cos(34*t)*u
    p.setXYZ(i,2*t-.12*abs(u)*width,y,z)
    const edge=.54+.53*(1-abs(u)**4)
    const fleck=.97+.06*sin(52*t+12*u)+.07*cos(67*t-4*u)-.25*Math.exp(-42*((t-.69)**2+(u-.6)**2))
    const light=edge*fleck*(1-.44*nick)
    return [light,light*(.74+.28*t),light*.68]
  })
  blade.computeVertexNormals()
  const path=new T.CatmullRomCurve3([new T.Vector3(-.32,.08,-.09),new T.Vector3(-.12,-.11,-.026),new T.Vector3(),new T.Vector3(.17,.14,.012)])
  const stalk=new T.TubeGeometry(path,12,.019,6)
  const st=stalk.attributes.uv
  for(let i=0;i<st.count;i++)st.setXY(i,.5,.1*st.getX(i))
  tint(stalk,()=>[.56,.31,.16])
  return mergeGeometries([blade,stalk])
}

// Short fibrous crown. The ten petiole sockets lie inside its upper half.
export function rosetteCore(){
  const g=new T.CylinderGeometry(.048,.067,.175,14,7)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    const r=1+.088*cos(7*Math.atan2(x,z)+3*p.getY(i))
    p.setXYZ(i,x*r,p.getY(i)+.026,z*r)
    uv.setXY(i,.48+.04*uv.getX(i),.22*uv.getY(i))
  }
  g.computeVertexNormals()
  return g
}
