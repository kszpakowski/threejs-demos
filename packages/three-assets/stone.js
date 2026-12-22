import {weldRings} from './cenoteGrid.js'
import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'

// Bake relief into each prototype so anchors, shadows and the mirror use the same surface.
export function limestoneGeometry(seed,pendant=false){
  const noise=new ImprovedNoise()
  const geo=new T.IcosahedronGeometry(1,pendant?4:6)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const warp=noise.noise(x*1.6+seed,y*2.7,z*1.8)
    const fracture=noise.noise(x*4.8,y*3.1+seed,z*4.1)
    const radius=1+0.29*warp+0.094*fracture
    const width=pendant?0.68+0.51*y:1
    const shape=a=>Math.sign(a)*Math.abs(a)**0.71*radius
    p.setXYZ(i,width*shape(x)+0.13*y,shape(y)+0.11*x,width*shape(z))
  }
  geo.computeVertexNormals()
  return geo
}

export function looseRock(){
  const stone=new T.Mesh(new T.DodecahedronGeometry(.174,1),new T.MeshStandardMaterial({color:0xb69267,flatShading:true,vertexColors:true}))
  const p=stone.geometry.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=1+.13*Math.sin(22*x+16*y)*Math.cos(31*z)
    const shade=.77+.23*Math.sin(52*x+31*z-25*y)
    colors.setXYZ(i,shade,shade,shade*.88)
    p.setXYZ(i,x*r*1.14,y*r*.83,z*r)
  }
  stone.geometry.setAttribute('color',colors)
  return stone
}

export function beachRock(erosion=.26){
  const noise=new ImprovedNoise()
  const stone=new T.IcosahedronGeometry(1,3)
  const positions=stone.attributes.position
  for(let i=0;i<positions.count;i++){
    const p=new T.Vector3().fromBufferAttribute(positions,i)
    p.multiplyScalar(1+erosion*noise.noise(p.x*3,p.y*3,p.z*3))
    positions.setXYZ(i,p.x,p.y,p.z)
  }
  stone.computeVertexNormals()
  return stone
}

export function pebble(radius=.125,scatter=false){
  const g=scatter?new T.IcosahedronGeometry(1,1):new T.SphereGeometry(1,48,28).rotateZ(1.37)
  const p=g.attributes.position
  const noise=new ImprovedNoise()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=radius*(1+.11*noise.noise(x+4,y,z)+.035*noise.noise(3*x,3*y,3*z))
    p.setXYZ(i,r*(x+.13*z+.08*y*y),r*(y*(.57+.12*x)+.07*z),r*(.77*z+.12*x*x))
  }
  if(!scatter){
    g.computeVertexNormals()
    weldRings(g,48)
  }
  return g
}
