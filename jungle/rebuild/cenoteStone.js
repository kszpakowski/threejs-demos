import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rootStones} from './cenoteLayout.js'

const field=new ImprovedNoise()
const {smoothstep}=T.MathUtils

// Keep the coarse shoreline instances separate. Only the three stones seen
// through the hanging roots need centimetre-scale displacement.
function boulder([cx,cy,cz,rx,ry,rz],index){
  const n=144,h=92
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
  // The UV seam duplicates each vertex. Average the two lighting normals.
  const normals=geo.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
  for(let j=0;j<=h;j++){
    const i=j*(n+1)
    a.fromBufferAttribute(normals,i).add(b.fromBufferAttribute(normals,i+n)).normalize()
    normals.setXYZ(i,a.x,a.y,a.z)
    normals.setXYZ(i+n,a.x,a.y,a.z)
  }
  return geo
}

export function rootBoulders(limestone){
  const material=new T.MeshStandardMaterial({
    map:limestone,bumpMap:limestone,bumpScale:.058,vertexColors:true,roughness:.71
  })
  const rocks=new T.Mesh(mergeGeometries(rootStones.map(boulder)),material)
  rocks.name='Weathered root stones'
  return rocks
}
