import {detailMaterial} from './detailMaps.js'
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
  // Cube-face UVs keep a similar texel density on every fracture plane.
  const g=new T.BoxGeometry(2,2,2,19,17,18)
  const stone=new T.Mesh(g,detailMaterial('limestone',{vertexColors:true}))
  const {position:p,normal,uv}=g.attributes
  const noise=new ImprovedNoise()
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  const direction=new T.Vector3()
  for(let i=0;i<p.count;i++){
    const {x,y,z}=direction.fromBufferAttribute(p,i).normalize()
    const warp=noise.noise(2*x+3,2*y,2*z),chip=noise.noise(8*x,8*y,8*z)
    const r=(1+.09*warp+.048*chip)/Math.max(.82,x-.3*y,.8*y+.54*z,-x-.4*z,
      .88*z-.6*x,-1.06*z+.24*y,-1.16*y+.31*x,1.35*y-.18*x,.48*x+.98*z+.8*y)
    const band=Math.sin((y+.34*x-.09*z+.18*warp)*19)
    const shade=.86+.36*warp+.24*chip+.1*y+.11*band
    colors.setXYZ(i,shade,shade*.86,shade*.61)
    p.setXYZ(i,.201*x*r,.139*y*r,.165*z*r)
    const face=normal.getX(i)===1?0:normal.getX(i)===-1?1:
      normal.getY(i)===1?2:normal.getY(i)===-1?3:normal.getZ(i)===1?4:5
    uv.setXY(i,(face%3*256+8+240*uv.getX(i))/768,
      (Math.floor(face/3)*256+8+240*uv.getY(i))/512)
  }
  g.setAttribute('color',colors)
  g.computeVertexNormals()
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
