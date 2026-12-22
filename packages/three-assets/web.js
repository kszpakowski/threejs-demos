import {detailMaterial} from './detailMaps.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const dewRadii=[.0021,.003,.0021]
export const dewColor=0xd9e8dc

// A partial orb between the fixed post and its backstay.
export function webLayout(){
  const lines=[],drops=[]
  const hub=new T.Vector3(6.277,5.75,0.854)
  const ends=[[6.09,6,0.774],[6.27,5.99,0.84],[6.403,5.866,0.899],
    [6.572,5.708,0.975],[6.7,5.588,1.032],[6.097,5.44,0.77],[6.099,5.72,0.761]]
    .map(v=>new T.Vector3(...v))
  const edge=(a,b)=>lines.push(a,b)
  // The frame keeps the seven real anchors. Secondary radii attach to
  // a bowed perimeter rather than extending the orb into empty space.
  const spokes=[]
  for(const [i,start] of ends.entries()){
    const end=ends[(i+1)%ends.length]
    const count=Math.ceil(start.distanceTo(end)/.113)
    let last=start
    for(let j=0;j<count;j++){
      const t=(j+.093*Math.sin(j*17+i)*Number(j>0))/count
      const p=start.clone().lerp(end,t).lerp(hub,.16*Math.sin(Math.PI*t))
      if(j)edge(last,p)
      spokes.push(p)
      edge(hub,p)
      last=p
    }
    edge(last,end)
  }
  for(let turn=1;turn<=16;turn++){
    const ring=spokes.map((p,i)=>{
      const u=(turn+.21*Math.sin(i+turn*.7)+.33*Math.sin(i*7))/17
      return hub.clone().lerp(p,u*(.76+.18*u)*Math.min(1,.234/p.distanceTo(hub)))
    })
    for(const [i,a] of ring.entries()){
      if(turn>12&&Math.sin(i*17+turn)> .87)continue
      const b=ring[(i+1)%ring.length]
      const m=a.clone().lerp(b,.5).lerp(hub,.026+.022*Math.sin(i*4+turn*.4))
      m.y-=.004*turn/16
      // Sample a parabola through the midpoint, with fewer segments
      // at the hub where the deviation is below a millimetre.
      const bend=m.clone().sub(a.clone().lerp(b,.5))
      const arc=t=>a.clone().lerp(b,t).addScaledVector(bend,4*t*(1-t))
      const steps=turn<6?2:4
      for(let j=0;j<steps;j++)edge(arc(j/steps),arc((j+1)/steps))
      if(Math.sin(7*i+turn*3.4)>.79){
        const scale=.62+.72*Math.cos(i*13+turn)**2
        drops.push({point:m,scale})
        if(turn>5&&i%2===0){
          drops.push({point:arc(.225),scale:scale*.42})
          drops.push({point:arc(.81),scale:scale*.32})
        }
      }
    }
  }
  return {lines,drops}
}

// Retain the bridge frame for mounting. Cylinders replace screen-space
// lines in the static GLB, keeping the scene's segment endpoints in metres.
export function webModel(parent,{dew=1}={}){
  const {lines,drops}=webLayout()
  const fibers=[],up=new T.Vector3(0,1,0)
  for(let i=0;i<lines.length;i+=2){
    const a=lines[i],b=lines[i+1]
    const axis=b.clone().sub(a)
    const fiber=new T.CylinderGeometry(.00035,.00035,axis.length(),3,1,true)
    fiber.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
    fibers.push(fiber.translate(...a.clone().lerp(b,.5)))
  }
  const silk=detailMaterial('silk',{color:0x818b80,roughness:.65,side:T.DoubleSide})
  parent.add(new T.Mesh(mergeGeometries(fibers),silk))
  if(dew>0){
    const geometry=mergeGeometries(drops.map(({point,scale})=>{
      const g=(scale<.6?new T.SphereGeometry(1,4,3):new T.SphereGeometry(1,6,4)).scale(...dewRadii.map(r=>r*dew*scale))
      const rgb=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
      const color=new T.Color(dewColor)
      for(let i=0;i<rgb.count;i++){
        const light=.65+.35*g.attributes.uv.getY(i)**2
        rgb.setXYZ(i,color.r*light,color.g*light,color.b*light)
      }
      return g.setAttribute('color',rgb).translate(point.x,point.y-.0015*scale*dew,point.z)
    }))
    const water=detailMaterial('silk',{vertexColors:true,roughness:.12,emissive:0x465356})
    parent.add(new T.Mesh(geometry,water))
  }
}
