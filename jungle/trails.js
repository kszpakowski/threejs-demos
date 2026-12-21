import * as T from 'three'
import { batch } from './instances.js'

// Distances are measured outwards from the center of the span.
export const trailHeight = t => 7.674 + Math.max(0,t-1.6)*0.245
export const trailCenter = (t,side) => -side*0.145*Math.max(0,t-1.8)**1.35

export function trails(scene,place) {
  const steps = batch(scene,new T.CylinderGeometry(0.081,0.094,1,9),'bark')
  const stones = batch(scene,new T.DodecahedronGeometry(1),'rock')
  const start = 9.48
  const height = trailHeight
  for (const side of [-1,1]) {
    const center = t => trailCenter(t,side)
    const rows = 54, cols = 24
    const geometry = new T.PlaneGeometry(1,1,cols,rows)
    const p = geometry.attributes.position
    for (let j=0;j<=rows;j++) {
      const t = j*0.23
      for (let i=0;i<=cols;i++) {
        const lateral = side*(i-cols/2)*0.26
        const edge = T.MathUtils.smoothstep(Math.abs(lateral),0.78,3.08)
        const variation = 0.19*Math.sin(i*3.1+j)+0.26*Math.sin(t*1.6+i)
        const lip = Math.max(0,1-t/0.46)
        const y = height(t)-edge*(0.62+variation)-lip*0.2
        p.setXYZ(j*(cols+1)+i,side*(start+t),y,center(t)+lateral)
      }
    }
    geometry.computeVertexNormals()
    const path = place(geometry,0x92745a,0,0,0,'trail')
    path.material.side = T.DoubleSide
    path.material.flatShading = false
    // Continue the shoulder into a full hillside and turn its river edge
    // down below the waterline. The outer rows rise into the forest.
    const slope = new T.PlaneGeometry(1,1,44,32)
    const v = slope.attributes.position
    for (let j=0;j<=32;j++) {
      const t = Math.max(0,j-4)*0.71
      for (let i=0;i<=44;i++) {
        const z = (i-22)*0.86
        const rise = T.MathUtils.smoothstep(Math.abs(side*z-center(t)),1.0,6)
        const rough = 0.32*Math.sin(i*2+j)+0.38*Math.cos(1.7*i-j*0.8)
        const wall = Math.max(0,4-j)
        const x = start+t+Math.max(0,Math.abs(z)-3)*0.37-wall*(0.39+0.3*rough)
        const y = height(t)-0.58+rise*(1.16+rough)+Math.max(0,t-12)*0.5-wall*2.83
        v.setXYZ(j*45+i,side*x,y,side*z)
      }
    }
    slope.computeVertexNormals()
    const bank = place(slope,0x645c49,0,0,0,'bank')
    bank.material.side = T.DoubleSide
    for (let i=0;i<20;i++) {
      const t = 1.94+i*0.51
      steps(0x5d4934,side*(start+t),height(t)+0.009,center(t),1,1.58+0.12*Math.sin(i),1,
        Math.PI/2,0.07*Math.sin(i),0)
    }
    for (let i=0;i<58;i++) {
      const t = 0.45+i*0.2
      const radius = 0.095+0.054*Math.sin(i*14.15)
      stones(0x786651,side*(start+t),height(t)-0.055,center(t)+(i%2?1:-1)*(0.88+0.17*Math.sin(i)),
        radius*1.4,radius,radius,0,i,0)
    }
  }
  steps.finish()
  stones.finish()
}
