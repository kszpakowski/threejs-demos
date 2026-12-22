import {detailMaterial} from './detailMaps.js'
import {weldRings} from './cenoteGrid.js'
import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'

// Six padded tiles sample a single mineral field. Preserve duplicated UV
// edges, but average their normals so the cube layout leaves no hard seam.
export function mineralShell(steps,shape){
  const g=new T.BoxGeometry(2,2,2,steps,steps,steps)
  const {position:p,normal,uv}=g.attributes
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  const seams=new Map()
  for(let i=0;i<p.count;i++){
    const face=Math.floor(i/(steps+1)**2)
    const u=uv.getX(i),v=uv.getY(i)
    if(u===0||u===1||v===0||v===1){
      const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*steps)).join('/')
      if(!seams.has(key))seams.set(key,[])
      seams.get(key).push(i)
    }
    const d=new T.Vector3().fromBufferAttribute(p,i).normalize()
    const [x,y,z,r,g,b]=shape(d.x,d.y,d.z)
    p.setXYZ(i,x,y,z)
    colors.setXYZ(i,r,g,b)
    uv.setXY(i,(face%3*256+8+240*u)/768,(Math.floor(face/3)*256+8+240*v)/512)
  }
  g.setAttribute('color',colors)
  g.clearGroups()
  g.computeVertexNormals()
  for(const ids of seams.values()){
    const n=new T.Vector3()
    for(const i of ids)n.add(new T.Vector3().fromBufferAttribute(normal,i))
    n.normalize()
    for(const i of ids)normal.setXYZ(i,...n)
  }
  return g
}

export function limestoneGeometry(seed,pendant=false,scatter=false){
  const noise=new ImprovedNoise()
  if(!pendant)return mineralShell(scatter?9:22,(x,y,z)=>{
    const warp=noise.noise(x*1.6+seed,y*2.7,z*1.8)
    const crack=noise.noise(x*4.8,y*3.1+seed,z*4.1)
    // Two crossing joints cut the sloping bedding plane.
    const plane=Math.max(.72,x+.32*z,-x-.09*z,.93*z-.21*x,-z+.16*x,
      1.21*y-.12*x+.09*z,-1.05*y+.21*x,.72*x+.61*y-.72*z,.77*z-.81*x+.41*y)
    const cut=Math.min(Math.abs((x-.27*z)/plane-.2+.082*crack),
      Math.abs((z+.31*x)/plane+.38+.11*warp))
    const joint=Math.exp(-14*cut)
    const bed=Math.sin((y/plane+.27*x+.09*warp)*14)
    const r=(.97+.092*warp+.054*crack-.19*joint+.017*bed)/plane
    const c=.76+.15*warp+.17*crack-.48*joint+.07*y+.055*bed
    return [x*r+.13*y,y*r+.11*x,z*r,c,c*.97,c*.91]
  })
  const geo=new T.IcosahedronGeometry(1,4)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const warp=noise.noise(x*1.6+seed,y*2.7,z*1.8)
    const fracture=noise.noise(x*4.8,y*3.1+seed,z*4.1)
    const radius=1+0.29*warp+0.094*fracture
    const width=0.68+0.51*y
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

export function beachRock(erosion=.26,scatter=false){
  const noise=new ImprovedNoise()
  return mineralShell(scatter?5:18,(x,y,z)=>{
    const wear=noise.noise(x*2+1,y*2,z*2)
    const fault=Math.exp(-32*Math.abs(y+.38*x+.12*wear-.13))
    const r=1+erosion*(.32*wear+.055*noise.noise(5*x,6*y,5*z)-.22*fault)
    const seam=Math.exp(-39*Math.abs(y+.38*x+.12*wear-.21))
    const c=.75+.14*wear+.19*seam-.36*fault
    return [(x+.12*y)*r,y*r*(.73+.09*x),.87*z*r,c*.94,c*.97,c]
  })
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
