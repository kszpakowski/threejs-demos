import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { colonize } from './riparian.js'
import * as T from 'three'
import { batch } from '../instances.js'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import { cave } from './cave.js'
import { cascade } from './cascade.js'

export function gorge(group) {
  let seed=1117872085
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const noise=new ImprovedNoise()
  const geo=new T.IcosahedronGeometry(1,2)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(p,i)
    const s=1+0.18*noise.noise(v.x*2,v.y*2,v.z*2)
    const shape=x=>Math.sign(x)*Math.abs(x)**0.78*s
    p.setXYZ(i,shape(v.x),shape(v.y),shape(v.z))
  }
  geo.computeVertexNormals()
  const rock=batch(group,geo,'rock')
  const grey=()=>new T.Color().setHSL(0.09+rnd()*0.13,0.05+rnd()*0.11,0.24+0.18*rnd())
  // Preserve the established bank and waterfall variations independently of the vault.
  for(let i=0;i<9;i++){
    rock(grey(),-8+i*1.27,5.55+rnd(),i>6?-9.8:-7.3,2.15,i>=5?1.04:2.24,2.5,0,i,0.3)
  }
  for(const s of [-1,1]){
    for(let i=0;i<23;i++){
      const z=-8+i*0.89
      const x=s*((s>0?6.86+Math.max(0,-z-5)*0.46:5.84)+0.68*rnd()+Math.max(0,z-1)**1.28*0.63)
      const size=1-T.MathUtils.smoothstep(z,0.1,5.2)*0.83
      const retreat=s<0?1.98*(1-T.MathUtils.smoothstep(z,0.1,4)):0
      rock(grey(),x-retreat,1.83*size,z,0.74+rnd()*0.47,(2.18+rnd()*0.64)*size,1.37,0,rnd(),0.13*s)
      rock(grey(),x*0.92-retreat,0.05,z,0.4+rnd(),0.18+rnd()*0.63,0.93,0,i)
    }
  }
  rock(0x545848,0.72,2.31,-5.75,1.68,3.46,2.24)
  rock(0x414739,7.3,3.14,-11.2,5.62,4.32,1.6)
  // The cascade shelf needs a solid return down to the pool. Overlap the
  // rock behind the lip so oblique rays cannot reach the forest floor.
  rock(0x51534a,0.84,2.38,-9.44,2.68,3.54,2.24,0.09,-0.13,0.06)
  rock(0x54554b,2.66,2.76,-8.19,1.72,3.14,1.58,-0.08,0.21,-0.09)
  const banks=rock.finish()
  // More subdivisions and smaller fractures on stones that frame the water.
  const stone=new T.IcosahedronGeometry(1,6)
  const pos=stone.attributes.position
  for(let i=0;i<pos.count;i++){
    const v=new T.Vector3().fromBufferAttribute(pos,i)
    const h=1+0.22*noise.noise(v.x*1.6,v.y*2.2,v.z*1.9)+0.07*noise.noise(v.x*5,v.y*6,v.z*5)
    const shape=a=>Math.sign(a)*Math.abs(a)**0.67*h
    const cut=v.y+0.22*v.x+0.07*v.z
    const seam=0.5+0.5*Math.tanh(24*(cut-0.22))
    const y=shape(v.y)-0.18*Math.max(0,cut-0.32)
    pos.setXYZ(i,shape(v.x)+0.082*seam,y,shape(v.z)*(1-0.092*seam))
  }
  // Water-polished faces share smooth normals. Retain sharp edges at larger fractures.
  const boulder=batch(group,toCreasedNormals(stone,0.62),'rock')
  const blocks=[
    [0.47,0.55,-1.74,1.27,1.02,1.53],[1.61,0.48,-1.76,0.82,1.07,0.83],
    [1.82,0.85,-3.02,0.78,0.96,1.26],[3.14,1.03,-4.77,0.98,1.23,1.34],
    [3.92,1.85,-6.15,1.12,1.57,1.08],[3.98,2.49,-7.56,0.93,1.72,1.9],
    [1.32,0.03,-0.2,0.67,0.53,0.73],[1.89,0.07,-0.92,0.48,0.61,0.71],
    [3.09,0.02,0.15,0.42,0.68,0.86],[3.46,0.08,-0.86,0.36,0.66,0.69],
    [4.03,0.82,-2.35,0.44,0.62,0.55],[4.59,0.26,-0.91,0.49,0.98,0.86],
    [4.15,0.06,0.55,0.44,0.57,0.72],[4.33,-0.04,1.73,0.78,0.43,0.89],
    [5.45,0.52,-2.81,0.62,0.93,1.14],[5.81,1.05,-4.15,0.64,0.78,0.98],
    [6.53,1.35,-5.51,0.65,1.03,1.07],[6.82,2.37,-6.75,0.86,1.38,1.81],
    [5.46,0.17,1.16,0.94,1.05,1.25],[5.96,1.06,0.21,0.83,1.44,1.36],
    [6.18,1.25,-1.34,0.78,1.54,1.54],[6.76,1.74,-2.69,0.72,1.32,1.49],
    [0.54,1.57,-3.64,1.57,1.49,1.68],[2,2.48,-5.57,1.02,1.71,1.36],
    [5.53,0.39,2.28,0.87,1.12,1.04],[5.82,1.83,1.42,0.81,1.26,1.13],
    [5.94,2.76,0.66,0.74,1.07,0.87],[5.11,0,2.97,0.87,0.49,0.91],
    [2.83,0.39,-0.69,0.44,0.37,0.45],[3.81,1.02,-2.76,0.34,0.64,0.36],
    [5.36,1.67,1.34,0.38,0.23,0.69],[5.49,2.13,0.88,0.45,0.19,0.73]
  ]
  for(const block of blocks)boulder(0x56554b,...block,0.28*rnd(),rnd()*1.7,rnd()*0.32-0.16)
  // Broken strata interrupt the larger rounded forms along the cascade.
  boulder(0x655f58,3.54,1.52,-3.96,0.71,0.18,0.47,0.07,0.45,-0.21)
  boulder(0x504e49,1.67,0.69,-0.49,0.52,0.22,0.59,-0.21,0.25,0.23)
  boulder(0x666356,5.24,3.02,-6.98,0.45,0.16,0.41,0.2,-0.16,0.22)
  // Stagger the exposed beds between the cave shoulder and the stream.
  boulder(0x59594f,2.32,3.71,-6.98,1.46,1.32,1.02,0.18,-0.34,0.17)
  boulder(0x515246,2.87,4.76,-7.59,1.44,0.81,1.31,-0.14,0.21,-0.12)
  // Overlapping wet shoulders conceal the bed margins without crossing the current.
  boulder(0x45473f,5.04,3.8,-7.53,0.55,0.86,0.86,0.29,0.17,-0.32)
  boulder(0x59574c,6.99,4.18,-7.95,0.64,1.04,0.83,0.35,-0.3,0.12)
  boulder(0x505045,6.53,3.16,-6.98,0.35,0.64,0.67,0.46,0.51,0.1)
  boulder(0x42433f,5.13,4.94,-8.71,0.69,0.63,0.76,0.37,-0.2,0.31)
  const stones=boulder.finish()
  const material=stones.material
  material.side=T.DoubleSide
  cave(group,[banks,stones])
  cascade(group)
  colonize(group,stones)
  return banks
}
