import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import { batch } from '../instances.js'

// Bake relief into each prototype so anchors, shadows and the mirror use the same surface.
export function limestone(group,seed,pendant=false){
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
  return batch(group,geo,'rock')
}

// X, Z and footprint radii from intersections with the water plane in shot 01.
// The last component of each row controls the height of the exposed lip.
export const shallows=[
  [-5.79,-0.97,0.96,0.84,0.18],[-5.05,-1.34,0.54,0.41,0.052],
  [-4.56,-0.79,0.61,0.46,0.036],[-3.97,-0.89,0.36,0.28,0.065],
  [-3.47,0.11,0.52,0.42,0.054],[-2.98,-0.18,0.38,0.27,0.024],
  [-3.77,0.74,0.51,0.35,0.091],[-4.85,0.38,0.33,0.28,0.011]
]
