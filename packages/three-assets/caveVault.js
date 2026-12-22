import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
import {carveVault} from './vaultRelief.js'

export const seamZ=-14
// Surveyed in frame 01. The first fold is visible, the bend beyond it is inferred.
export const lip=[
  [-6.25,-1.1,-2.14],[-5.94,0.27,-2.16],[-5.68,0.86,-2.61],
  [-5.64,1.36,-2.87],[-5.19,1.86,-3.04],[-4.92,2.42,-3.12],
  [-4.6,2.31,-3.34],[-4.39,2.18,-3.42],[-4.16,2.66,-3.62],
  [-3.88,2.77,-3.8],[-3.64,2.91,-4.05],[-3.21,2.79,-3.95],
  [-2.96,2.63,-3.98],[-2.58,2.25,-3.75],[-2.32,2.05,-3.53],
  [-1.89,2.14,-3.66],[-1.53,1.85,-3.44],[-1.29,1.42,-3.12],
  [-1.14,0.97,-3.14],[-1.53,0.44,-3.1],[-1.13,-1.1,-2.84]
]
// Radial width, vertical scale, depth, lateral offset, vertical offset.
const sections=[
  [2.67,2.66,-3,0,0],[2.12,2.08,-0.34,0,0],[1.56,1.61,0.42,0,0],
  [1.22,1.26,0.29,0,0],[1,1,0,0,0],[1.04,1.08,-0.75,0,0],
  [0.90,0.89,-1.42,-0.24,-0.1],[0.86,0.8,-1.9,-0.37,-0.18],
  [0.96,0.93,-2.91,-0.45,-0.04],[0.94,0.87,-3.8,-0.6,-0.24],
  [0.88,0.74,-5.22,-0.96,-0.26],[1,0.86,-6.8,-1.35,0],
  [0.91,0.77,-9,-2.08,-0.22],[0.66,0.56,-11,-3.1,-0.28],
  [0.51,0.36,-13,-4.1,-1.48]
]
export const interpolate=(rows,t)=>{
  const i=Math.min(Math.floor(t),rows.length-2)
  return rows[i].map((v,k)=>T.MathUtils.lerp(v,rows[i+1][k],t-i))
}

export function caveVault(){
  const noise=new ImprovedNoise()
  const across=240,depth=112
  const shell=new T.PlaneGeometry(1,1,across,depth)
  const pos=shell.attributes.position
  const minerals=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3)
  for(let row=0;row<=depth;row++){
    const j=row*84/depth
    const [w,h,d,shift,lift]=interpolate(sections,j/6)
    for(let i=0;i<=across;i++){
      const u=i*20/across
      const [x,y,z]=interpolate(lip,u)
      const groove=noise.noise(u*2.7,j*0.042,2.68)
      const fracture=noise.noise(u*1.12,j*0.22,1.27)
      const grain=noise.noise(i*0.41,j*0.39,0.43)
      const flute=Math.pow(Math.abs(Math.cos(u*4.18+0.29*fracture)),6)
      const shoulder=T.MathUtils.smoothstep(u,1,4)*(1-T.MathUtils.smoothstep(u,7,9))
      const entrance=Math.exp(-((j-21)**2)/130)
      const right=T.MathUtils.smoothstep(u,10,14)*(1-T.MathUtils.smoothstep(u,16,19))
      // Runnels widen at the rim. Fresh deposits brighten the raised stone.
      const channel=noise.noise(u*5.7+0.71*fracture,j*0.091,1.32)
      const relief=(flute+0.63*channel)*(shoulder+0.68*right)*entrance
      const crust=Math.max(0,0.63*groove+0.63*channel+0.32*flute)
      const band=T.MathUtils.smoothstep(u,2,5)*(1-T.MathUtils.smoothstep(u,15,18))
      const frost=band*entrance*(0.09+0.94*crust)
      const mineral=0.82+frost+0.37*grain+0.21*fracture
      const k=row*(across+1)+i
      minerals.setXYZ(k,mineral*1.03,mineral,mineral*(0.82+0.33*frost))
      const ridge=0.083*groove+0.12*fracture+0.065*grain
      // Raise the notch and narrow the upper shoulders of the opening.
      const peak=0.43*Math.exp(-((u-9.7)**2)/5.8)*Math.exp(-((j-23)**2)/96)
      const side=(x+3.56)*w
      const flicker=0.29*noise.noise(u*0.51,j*0.087,0.61)
      pos.setXYZ(k,
        -3.56+side+shift+ridge*Math.sign(side)*0.43+flicker,
        y*h+lift+peak+ridge+flicker-0.135*relief-0.16*Math.max(0,groove),
        z+d+fracture*0.41+ridge+flicker+0.26*relief)
    }
  }
  shell.setAttribute('color',minerals)
  shell.computeVertexNormals()
  carveVault(shell)
  // Preserve the surveyed mouth and first bend. Open the last four metres
  // above the flooded floor, ending on a vertical cross-section at the join.
  for(let row=88;row<=depth;row++){
    const t=(row-88)/(depth-88)
    for(let i=0;i<=across;i++){
      const k=row*(across+1)+i,a=Math.PI*i/across
      const r=1.68+.12*Math.sin(a*11+row*.34)+.18*noise.noise(i*.08,t*3,2)
      const mix=T.MathUtils.smoothstep(t,0,.62)
      const center=-4.91-3.84*t
      const arch=Math.sin(a)*r*1.54-.68
      const base=(88*(across+1)+i)
      const height=pos.getY(base)
      const width=pos.getX(base)+4.91
      const startZ=pos.getZ(base)
      pos.setXYZ(k,center+T.MathUtils.lerp(width,-r*Math.cos(a),mix),
        T.MathUtils.lerp(height,arch,mix),T.MathUtils.lerp(startZ,seamZ,t))
    }
  }
  // Break the longitudinal flutes with oblique bedding and undercuts.
  // Leave the entire surveyed passage joint untouched.
  shell.computeVertexNormals()
  const n=shell.attributes.normal
  for(let k=0;k<pos.count-241;k++){
    const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k)
    const fold=noise.noise(x*.61,y*.72,z*.63)
    const bed=noise.noise(x*.56,2.28*(y+.17*z+.19*fold),z*.63)
    const cut=Math.exp(-11*Math.abs(bed+.06))
    const grain=noise.noise(4*x,3*y,4*z)
    const strength=T.MathUtils.smoothstep(y,-.2,.92)
    const r=strength*(.26*fold+.14*Math.tanh(6*bed)-.09*cut+.083*grain)
    pos.setXYZ(k,x+n.getX(k)*r,y+n.getY(k)*r,z+n.getZ(k)*r)
    const v=(1.05+.28*fold+.16*grain-.37*cut)*minerals.getY(k)
    minerals.setXYZ(k,v*1.07,v,v*.88)
  }
  shell.computeVertexNormals()
  return shell
}
