import { trailCenter, trailHeight } from './trails.js'
import { woodland, understory } from './plantVarieties.js'
import { foreground } from './foreground.js'
import * as T from 'three'
import { leafMask } from './leafMask.js'
import { fractalTrees } from './fractalTrees.js'
import { batch } from './instances.js'

// A folded leaf grows along +Z. Split pinnae leave gaps in the palm silhouettes.
export function leafGeometry(palm, heart = false) {
  const vertices = []
  const uv = []
  const steps = palm ? 15 : 4
  function point(t, side) {
    const w = Math.sin(Math.PI * t) ** 0.72
    if (heart) {
      const width = w*(0.45-0.29*t)
      return [side*width,0.25*t-0.39*t*t+Math.abs(side)*width*0.24,
        t-Math.abs(side)*width*(0.68-t)]
    }
    return [side * w * (palm ? 0.16 : 0.21),
      0.87*t - 1.16*t*t - Math.abs(side)*w*(palm ? 0.17 : 0.065),
      t + Math.abs(side)*w*(palm ? 0.13 : 0.04)]
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      const end = (i + 1) / steps
      const a = point(t, 0), b = point(end, 0)
      const c = point(t, side), d = point(palm ? end - 0.012 : end, side)
      const edge = (side + 1) / 2
      if (i > 0) {
        vertices.push(...a, ...b, ...c)
        uv.push(0.5,t, 0.5,end, edge,t)
      }
      if (palm || i < steps-1) {
        vertices.push(...c, ...b, ...d)
        uv.push(edge,t, 0.5,end, edge,end)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}

export function vegetation(scene) {
  let seed = 127
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const blade = leafGeometry(false)
  const leaf = batch(scene, blade, 'leaf', true)
  const creeper = batch(scene,leafGeometry(false,true),'leaf',true)
  const tendril = batch(scene,new T.CylinderGeometry(0.78,1,1,4,1,true),'stalk')
  const frond = batch(scene, leafGeometry(true), 'leaf', true)
  const trunk = batch(scene, new T.CylinderGeometry(0.7, 1, 1, 9), 'post')
  const woods = woodland(scene)
  const green = () => new T.Color().setHSL(0.205 + random()*0.11, 0.55 + random()*0.34, 0.12 + random()*0.18)

  function bush(x, y, z, length, count) {
    for (let i = 0; i < count; i++) {
      const l = length * (0.55 + random()*0.65)
      leaf(green(), x,y,z, l,l,l, 0.4-random()*1.7, i*2.4, random()-0.5)
    }
  }

  function palm(x,y,z,h,lean) {
    const r = h * 0.036
    trunk(0x937656, x-0.5*h*Math.sin(lean), y+0.5*h*Math.cos(lean), z, r,h,r, 0,0,lean)
    for (let i = 0; i < 19; i++) {
      const l = h * (0.49 + random()*0.33)
      frond(green(), x-h*Math.sin(lean), y+h*Math.cos(lean), z, l,l,l, -0.64+i*0.073, i*2.4, random()*0.5-0.25)
    }
  }

  for (let i = -4; i <= 4; i++) {
    const x = i * 4
    const y = 11.45 + Math.sin(i*1.3)*1.25
    woods.crown(x,y,-15, 4.7,2.25,4.2)
    for (let j = 0; j < 17; j++) {
      bush(x+random()*4-2, y+0.7+random()*1.2, -13+random()*1.5, 1.24, 9)
    }
  }
  for (const side of [-1,1]) {
    woods.crown(side*14,10.25,-5, 4.3,1.65,4)
    for (let j = 0; j < 24; j++) {
      bush(side*(9+random()*3), 8+random()*1.7, -3.4-j*0.43, 1.66, 14)
    }
    bush(side*8.15,0.85,-1, 1.32, 18)
    palm(side*10.4,7.85,-3.3,5.25,side*0.55)
    palm(side*12.6,7.7,-2.4,6.1,-side*0.17)
  }
  palm(-5.95,10.3,-11.8,4.04,-0.22)
  palm(5.55,10.55,-10.8,5.59,0.27)
  palm(-9.45,8.0,-3.15,4.55,-0.52)
  bush(4.5,7.3,-8,1.64,28)
  bush(-10.2,1.3,-9,1.8,24)
  bush(2.4,1.62,-7.8,1.55,18)
  bush(5.18,0.46,8.52,1.78,18)
  bush(4.53,0.22,9.73,1.27,9)
  const flower = foreground(scene)
  const ears = understory(scene)

  // Curtains of small leaves follow sheltered cracks above the cave.
  for (const [cx,h,z,span,drop] of [
    [-12.5,10.3,-8.7,2.4,5.3], [-9.9,10.35,-9.6,2.25,6.6],
    [-1.04,10.64,-10.5,3.65,6.38], [3.37,7.44,-5.62,2.35,3.65],
    [10.8,9.3,-3.6,1.72,4.4], [-10.05,8.1,-3.4,1.25,3.2],
  ]) {
    bush(cx, h-0.18, z-0.26, 1.45, 28)
    for (let strand=0; strand<17; strand++) {
      const x = cx + (random()-0.5)*span
      const length = drop*(0.29+0.75*random())
      const depth = z+random()*0.72
      const bend = (random()-0.5)*0.82
      const phase = random()*6.28
      const segments = Math.ceil(length/0.61)
      const reach = length/segments
      const stemX = t => x+bend*t+0.13*Math.sin(phase+t*length*2.14)
      const hue = 0.20+random()*0.103
      for (let j=0;j<segments;j++) {
        const a = stemX(j/segments), b = stemX((j+1)/segments)
        const r = 0.017-0.008*j/segments
        tendril(0x655124,(a+b)/2,h-(j+0.5)*reach,depth,r,Math.hypot(reach,b-a),r,
          0,0,Math.atan2(b-a,reach))
        const count = j<segments*0.58 ? 5 : 3
        for (let i=0;i<count;i++) {
          const f = (i+random()*0.63)/count
          const t = (j+f)/segments
          const l = (0.29+0.42*random())*(1.0-0.61*t)
          const tint = new T.Color().setHSL(hue+0.026*random(),0.54+random()*0.33,0.12+0.18*random()+0.065*t)
          creeper(tint,a+(b-a)*f,h-reach*(j+f),depth,l,l,l,
            0.51+0.88*random(),phase+(i+5*j)*2.4,random()-0.5)
        }
      }
    }
  }
  tendril.finish()
  const trailing = creeper.finish().material
  // Keep the rolling trail clear and give each approach a forest backdrop.
  for (const side of [-1,1]) {
    for (let i=0;i<36;i++) {
      const t = 0.5+i*0.42
      const x = side*(9.48+t)
      const z = trailCenter(t,side)+(i%2?1:-1)*(2.25+random()*1.25)
      const h = trailHeight(t)-0.42
      const length = 4+random()*6
      const r = 0.09+0.19*random()
      trunk(0x65563e,x,h+length/2-0.42,z,r,length,r,0,0,0.12*Math.sin(i))
      bush(x,h+0.44,z,1.44,12)
      bush(x,h+length-1,z,2.4,11)
    }
    for (const z of [-8,0,8]) {
      woods.crown(side*23,14,z,4,3.8,5.4)
      woods.crown(side*13,12,z+11,3.4,3.6,4)
    }
  }
  trunk.finish()
  const [branches, branchMask] = woods.finish()
  const { trees, material: treeLeaves } = fractalTrees(scene, blade)
  const leaves = [leaf.finish().material, frond.finish().material, treeLeaves, flower, ears, branches, trailing]
  const broad = leafMask('broad')
  const masks = [broad, leafMask('palm'), broad, broad, leafMask('split'), branchMask, leafMask('heart')]
  function setMasks(enabled) {
    leaves.forEach((material, i) => {
      material.alphaMap = enabled ? masks[i] : null
      material.alphaTest = enabled ? 0.45 : 0
      material.alphaToCoverage = enabled
      material.needsUpdate = true
    })
  }
  return { setMasks, trees }
}
