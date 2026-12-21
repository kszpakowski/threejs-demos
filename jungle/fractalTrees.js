import * as T from 'three'
import { batch } from './instances.js'

const up = new T.Vector3(0, 1, 0)
const goldenAngle = Math.PI * (3 - Math.sqrt(5))

export function fractalTrees(scene, blade) {
  const trees = new T.Group()
  trees.name = 'Fractal trees'
  scene.add(trees)
  const wood = batch(trees, new T.CylinderGeometry(0.65, 1, 1, 8), 'bark')
  const leaves = batch(trees, blade, 'leaf', true)
  let seed = 431
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647

  function crown(tip, size) {
    const hue = 0.21 + random()*0.09
    for (let i = 0; i < 13; i++) {
      const length = size*(0.62 + 0.65*random())
      const color = new T.Color().setHSL(hue, 0.62, 0.19 + random()*0.22)
      leaves(color, tip.x, tip.y, tip.z, length, length, length,
        random()*1.45-0.97, i*goldenAngle, random()-0.5)
    }
  }

  function segment(base, axis, length, radius) {
    const mid = base.clone().addScaledVector(axis, length/2)
    const rotation = new T.Quaternion().setFromUnitVectors(up, axis)
    const angles = new T.Euler().setFromQuaternion(rotation, 'YXZ')
    // Slight overlap closes the joints where branches diverge.
    wood(0x75452c, mid.x,mid.y,mid.z, radius,length+radius*0.68,radius,
      angles.x,angles.y,angles.z)
  }

  function grow(base, axis, length, radius, depth, phase) {
    segment(base, axis, length, radius)
    const tip = base.clone().addScaledVector(axis, length)
    const rotation = new T.Quaternion().setFromUnitVectors(up, axis)
    if (depth === 0) {
      crown(tip, length*2.35)
      return
    }

    // Fork in the parent's coordinate system, then bend toward the light.
    const count = depth === 4 ? 3 : 2
    for (let i = 0; i < count; i++) {
      const angle = phase + i*2*Math.PI/count + random()*0.46
      const spread = (i === 0 ? 0.28 : 0.77) + random()*0.36
      const direction = new T.Vector3().setFromSphericalCoords(1, spread, angle)
        .applyQuaternion(rotation).lerp(up, 0.18).normalize()
      grow(tip, direction, length*(0.6+random()*0.16), radius*(i ? 0.58 : 0.72),
        depth-1, angle + goldenAngle)
    }
  }

  // Embed each trunk in a cliff ledge. Keep the central sky opening clear.
  for (const [x,y,z,length,lean] of [
    [-12.6,7.8,-7,2.2,0.28],
    [11.7,7.8,-7.2,2.1,-0.24],
    [4.4,10.6,-15.0,2.75,-0.18],
    [-11.3,9,-14,2.3,0.14],
  ]) {
    const axis = new T.Vector3(lean,1,0.18).normalize()
    const base = new T.Vector3(x,y,z)
    const radius = length*0.127
    grow(base, axis, length, radius, 4, random()*Math.PI*2)

    // Ground foliage hides the transition between roots and stone.
    for (let i = 0; i < 21; i++) {
      const l = 0.9 + 0.6*Math.sin(i*17)
      leaves(0x548532, x,y+0.12,z, l,l,l, 0.37*Math.cos(i), i*goldenAngle, 0.25)
    }

    // Buttress roots reach back into the cliff behind each trunk.
    const start = base.clone().addScaledVector(axis, 0.58)
    for (let i = -2; i <= 2; i++) {
      const root = new T.Vector3(Math.sign(x)*(2.1 - Math.abs(i)*0.29), -1.08, i*0.65)
      const reach = root.length()
      segment(start, root.normalize(), reach, radius*(i === 0 ? 1.15 : 0.58))
    }
  }

  wood.finish()
  const material = leaves.finish().material
  return { trees, material }
}
