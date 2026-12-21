import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {bedLevel,rootStones} from './cenoteLayout.js'

const field=new ImprovedNoise()
const {smoothstep}=T.MathUtils

// Keep the coarse shoreline instances separate. Only the three stones seen
// through the hanging roots need centimetre-scale displacement.
const n=144,h=92
function boulder([cx,cy,cz,rx,ry,rz],index){
  const geo=new T.SphereGeometry(1,n,h)
  const {position,uv}=geo.attributes
  const color=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const noise=(s,stretch=1)=>field.noise(x*s+17*index,y*s*stretch+4,z*s+5)
    const bulge=noise(1.63)
    const layer=noise(3.2,1.18)
    const chip=noise(9,1.3)
    const pore=noise(27)
    const vein=Math.abs(noise(3.3)+.19*chip)
    const fissure=(1-smoothstep(vein,.01,.095))*smoothstep(layer,-.23,.33)
    const pitted=smoothstep(noise(2.4),-.32,.4)
    const r=1+.185*bulge+.046*layer+.026*chip+.013*pore*pitted-.036*fissure
    const px=x*r*rx,py=y*r*ry,pz=z*r*rz
    const level=cy+py+.055*x-.036*z
    position.setXYZ(i,cx+px,level,cz+pz)
    const damp=1-smoothstep(level+.085*chip,.025,.25)
    const moss=damp*smoothstep(noise(5)+pore*.36,-.67,.22)
    const value=(1+.34*layer+.26*chip+.25*pore)*(1-.59*fissure)*(1-.32*damp)
    color.push(value*(1-.53*moss),value*(.96-.21*moss),value*(.86-.75*moss))
    uv.setXY(i,uv.getX(i)*2,uv.getY(i))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.computeVertexNormals()
  return weldSeam(geo,n,h)
}

// The UV seam duplicates each vertex. Average the two lighting normals.
function weldSeam(geo,n,h){
  const normals=geo.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
  for(let j=0;j<=h;j++){
    const i=j*(n+1)
    a.fromBufferAttribute(normals,i).add(b.fromBufferAttribute(normals,i+n)).normalize()
    normals.setXYZ(i,a.x,a.y,a.z)
    normals.setXYZ(i+n,a.x,a.y,a.z)
  }
  return geo
}

// A continuous, flared limestone footing. The top intersects all three
// stones and catches the central root bundle just above the waterline.
function outcrop(cx,cz,rx,rz,top){
  const geo=new T.SphereGeometry(1,48,32)
  const {position,uv}=geo.attributes
  const color=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const n=field.noise(4*x+cx,5*y,4*z+cz)+.37*field.noise(13*x,12*y,15*z)
    const width=1+.29*n-.31*y
    const h=bedLevel-.35+(top-bedLevel+.35+.12*n)*smoothstep(y,-.96,1)
    position.setXYZ(i,cx+rx*x*width+.09*z,h,cz+rz*z*width)
    const c=(.78+.42*n)*(.76+.24*smoothstep(h,bedLevel,0))
    color.push(c*.72,c,c*.79)
    uv.setXY(i,uv.getX(i)*4,uv.getY(i)*2)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.computeVertexNormals()
  return weldSeam(geo,48,32)
}

// Read the displaced mesh along a winding meridian, then bury the tip
// inside the rock. The upper roots remain free to move above this collar.
export function rootCollar(rocks,index,turn){
  const {position,normal}=rocks.geometry.attributes
  const path=[]
  for(let row=4;row<=52;row+=4){
    const u=turn+.036*Math.sin(row*.085+turn*11)
    const col=Math.round((u-Math.floor(u))*n)
    const k=(index*(h+1)+row)*(n+1)+col
    const p=new T.Vector3().fromBufferAttribute(position,k)
    const outward=new T.Vector3().fromBufferAttribute(normal,k)
    path.push(p.addScaledVector(outward,row<44?.008:-.006*(row-44)))
  }
  return path
}

export function rootBoulders(limestone){
  const material=new T.MeshStandardMaterial({
    map:limestone,bumpMap:limestone,bumpScale:.058,vertexColors:true,roughness:.71
  })
  const rocks=new T.Mesh(mergeGeometries(rootStones.map(boulder)),material)
  const lobes=rootStones.map(([x,,z,rx,,rz])=>outcrop(x,z,rx*1.17,rz*1.21,-.075))
  const base=new T.Mesh(mergeGeometries([outcrop(-.24,.04,.82,.87,.13),...lobes]),material)
  base.name='Submerged limestone footing'
  rocks.add(base)
  rocks.name='Weathered root stones'
  return rocks
}
