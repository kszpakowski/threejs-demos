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
  for(const end of ends)edge(hub,end)
  for(let j=1;j<=9;j++){
    const ring=ends.map((e,i)=>hub.clone().lerp(e,(j+0.13*Math.sin(i+j))/10))
    ring.forEach((a,i)=>{
      if(i===4&&j>4)return
      const b=ring[(i+1)%ring.length],m=a.clone().lerp(b,0.5).lerp(hub,0.063)
      m.y-=j*0.0007
      edge(a,m)
      edge(m,b)
      if((j+3*i)%4===0)drops.push(new T.Vector3(m.x,m.y-0.002,m.z))
    })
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
    const fiber=new T.CylinderGeometry(.00056,.00056,axis.length(),4,1,true)
    fiber.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
    fibers.push(fiber.translate(...a.clone().lerp(b,.5)))
  }
  const silk=new T.MeshStandardMaterial({color:0xd9dfd6,roughness:.48,side:T.DoubleSide})
  parent.add(new T.Mesh(mergeGeometries(fibers),silk))
  if(dew>0){
    const bead=new T.SphereGeometry(1,6,4).scale(...dewRadii.map(r=>r*dew))
    const color=new T.Color(dewColor)
    const rgb=new Float32Array(bead.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
    bead.setAttribute('color',new T.BufferAttribute(rgb,3))
    const geometry=mergeGeometries(drops.map(p=>bead.clone().translate(p.x,p.y+.002*(1-dew),p.z)))
    const water=new T.MeshStandardMaterial({vertexColors:true,roughness:.09,emissive:0x768585})
    parent.add(new T.Mesh(geometry,water))
  }
}
