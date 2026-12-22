import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The portable forks and Jungle share the same airframe contact points.
export const rotation=new T.Euler(.155,-.95,-.32,'YXZ')
export const origin=new T.Vector3(10,11.35,-35)
export const airframe=(x,y,z)=>new T.Vector3(x,y,z).applyEuler(rotation).add(origin)
export const supports=[[5.15,-34],[15.15,-41.28],[26.3,-39.75],[3,-39]]

export function canopyBuilders(rnd,green,fern,leaf,shoots){
  function tuft(p,size,n=10,roof=false){
    for(let i=0;i<n;i++){
      const s=size*(.52+.55*rnd())
      const tint=green(),pitch=rnd()-.43,roll=rnd()-.5
      fern(tint,p.x,p.y-(roof?.005:.04),p.z,s,s,s,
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
  function vine(p,length){
    const end=p.clone().add(v(.72*rnd()-.32,-length,.68*rnd()-.45))
    const mid=p.clone().lerp(end,.52).add(v(-.24+.4*rnd(),.02,.16*rnd()))
    const path=stem(.019,p,mid,end)
    for(let j=0;j<length*6;j++){
      const q=path.getPointAt(j/(length*6)),s=.13+rnd()*.23
      leaf(green(),q.x,q.y,q.z,s,s,s,1.9+rnd(),j*2.4,.4-rnd())
    }
  }
  function support(i){
    const [x,z]=supports[i]
    const trunk=stem(.78,v(x+.6,-6,z),v(x-.24,5,z),v(x,11,z),v(x+.36,22,z-.38))
    const point=trunk.getPointAt(i===2?.67:.51)
    const seat=airframe(0,-1.59,i===0?2.57:i===1?-2.25:-.3)
    // Route the long starboard fork beneath the radial engine and propeller.
    const elbow=i===2?airframe(.59,-1.79,-3.65):point.clone().lerp(seat,.5).add(v(0,.61,0))
    const arm=stem(.48,point,elbow,seat)
    for(const t of [.22,.39,.61])tuft(arm.getPointAt(t),.95)
    for(let n=0;n<12;n++){
      const p=trunk.getPointAt(.45+n*.033)
      const angle=n*2.4
      tuft(p.add(v(.61*Math.sin(angle),0,.61*Math.cos(angle))),.53+.42*rnd())
    }
    for(let k=0;k<6;k++){
      const p=trunk.getPointAt(.72+.04*k)
      const a=k*2.4
      const tip=p.clone().add(v(4*Math.sin(a),1.8,4*Math.cos(a)))
      stem(.21,p,tip)
      vine(tip,1.5+rnd()*2.2)
      for(let j=0;j<12;j++)shoots(green(),tip.x,tip.y,tip.z,3,3,3,rnd()*1.7,j*2.4,rnd())
    }
  }
  function access(ground){
    const ledge=v(8.7,ground,-26)
    const bridge=stem(.56,ledge,v(7.23,9.25,-28.3),airframe(0,-1.51,3.31))
    for(let i=0;i<8;i++)tuft(bridge.getPointAt(i/9),.48)
  }
  return {tuft,v,wood,stem,vine,support,access}
}

export function spillGeometry(){
  const pieces=[]
  for(const [offset,width] of [[-.43,.31],[0,.54],[.39,.14]]){
    const g=new T.PlaneGeometry(1,1,16,36)
    const {position,uv}=g.attributes
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i)-.5,t=1-uv.getY(i)
      const x=7.44+offset+width*u*(1+.6*t)+.044*Math.sin(t*7+u*5)+.043*Math.sin(t*36+offset*11)
      position.setXYZ(i,x,5.53-9.87*t*t,-43.06+3.61*(1-Math.exp(-5.4*t))+.08*Math.sin(31*u+offset))
    }
    g.computeVertexNormals()
    pieces.push(g)
  }
  return mergeGeometries(pieces)
}
