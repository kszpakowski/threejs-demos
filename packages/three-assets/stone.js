import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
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
  // Secondary deposits start inside the flared roof and descend vertically.
  const pieces=[
    [0,0,1,-1],[-.31,.08,.42,-.07],[.26,.19,.36,-.23],[.06,-.34,.49,-.41],
    [.34,-.24,.27,.25],[-.23,.33,.31,.16]
  ]
  return mergeGeometries(pieces.map(([cx,cz,size,tip],i)=>{
    const sides=i?(scatter?5:13):(scatter?10:29)
    const rows=i?(scatter?6:17):(scatter?14:35)
    const g=new T.SphereGeometry(1,sides,rows)
    const {position:p,uv}=g.attributes
    const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
    const end=tip+(i?.14*Math.sin(seed+7*i):0)
    for(let k=0;k<p.count;k++){
      const v=uv.getY(k),a=2*Math.PI*uv.getX(k)
      // Spread the ceiling cap across several rings and avoid a polar fan.
      const t=v<.84?v:.84+.16*Math.sin((v-.84)*Math.PI/.32)
      const x=-Math.cos(a),z=Math.sin(a)
      const flow=noise.noise(2*x+seed,1.3*t+i,2*z)
      const rim=noise.noise(4*x,6*t,4*z+seed)
      const flute=Math.sin(9*a+2.7*flow+.47*Math.sin(13*t))
      const neck=.048+.31*t+.47*t**3+.041*Math.sin(19*t+i+flow)*t
      const r=size*neck*(1+.37*flow+.09*flute+.12*rim)*Math.min(1,Math.sqrt(t*rows))*Math.sqrt(Math.max(0,1-t**18))
      const y=end+(1-end)*t+.12*flow*Math.sin(Math.PI*t)
      uv.setY(k,v<.84?v:.84+.16*((v-.84)/.16)**1.35)
      const shade=.84+.26*flow+.13*flute+.2*rim-.11*Math.exp(-15*t)
      p.setXYZ(k,cx+x*r+.057*Math.sin(4*t+seed+i),y,cz+z*r+.06*Math.cos(6*t+i))
      colors.setXYZ(k,shade,shade*(.94+.08*rim),shade*(.85+.11*rim))
    }
    g.setAttribute('color',colors)
    g.computeVertexNormals()
    weldRings(g,sides,rows+1)
    return g
  }))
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
