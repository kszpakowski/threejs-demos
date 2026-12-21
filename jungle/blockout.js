import { textureRock } from './rockTexture.js'
import { textureSurface } from './surfaces.js'
import * as T from 'three'
import { displaceRock } from './rockDisplacement.js'

import { batch } from './instances.js'
import { bridge } from './bridge.js'
import { scatterFerns } from './ferns.js'
import { vegetation } from './vegetation.js'
import { water } from './water.js'

export function buildBlockout(scene) {
  const materials = new Map()
  function place(geometry, color, x, y, z, kind = null, cast = true) {
    const key = color + "/" + kind
    if (!materials.has(key)) {
      const material = new T.MeshStandardMaterial({ color, flatShading: true })
      if (kind === 'bank') textureRock(material)
      else if (kind) textureSurface(material, kind)
      materials.set(key, material)
    }
    const mesh = new T.Mesh(geometry, materials.get(key))
    mesh.position.set(x, y, z)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const stone = new T.DodecahedronGeometry(1)
  function mass(color, x, y, z, w, h, d, angle = 0, kind = null) {
    const mesh = place(stone, color, x, y, z, kind)
    mesh.scale.set(w, h, d)
    mesh.rotation.set(0, angle, angle * 0.3)
    return mesh
  }

  const rocks = []
  const banks = []
  function boulder(...args) {
    const mesh = mass(...args)
    const apply = displaceRock(mesh)
    apply(true)
    rocks.push(apply)
    return mesh
  }


  // Receding arch bands give the eye a destination beyond the bridge.
  const arch = [[-1,-0.2],[-1,0.38],[-0.76,0.78],[-0.11,1],[0.24,0.89],
    [0.74,0.74],[1,0.36],[0.91,-0.2]]
  function ring(radius, z) {
    return arch.map(([x,y]) => [-7 + radius*x, radius*y, z])
  }
  let outer = ring(15, -16)
  for (const [radius, z, color] of [
    [8.25,-12,0x87837a], [6.7,-14,0x61605a], [5.6,-16,0x1b2c2d],
    [4,-18,0x071719], [0,-19,0x031212],
  ]) {
    const inner = ring(radius, z)
    const vertices = []
    for (let i = 1; i < arch.length; i++) {
      vertices.push(...outer[i-1], ...inner[i-1], ...outer[i],
        ...outer[i], ...inner[i-1], ...inner[i])
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geometry.computeVertexNormals()
    const band = place(geometry, color, 0, 0, 0)
    band.material.side = T.DoubleSide
    band.material.shadowSide = T.BackSide
    rocks.push(displaceRock(band, true))
    outer = inner
  }

  const rock = 0x8e887a
  boulder(rock, 10, 3, -14, 11, 12, 6)
  boulder(0x998e78, 8, 3, -9, 5, 6, 3)
  for (const side of [-1, 1]) {
    boulder(0x99886e, side*12, 2.8, 0, 4, 4.2, 3.4, side*0.45)
    boulder(rock, side*17, 1, -6, 6.7, 6.3, 8, side*0.4)
    boulder(0x87837a, side*14.75, 1, 0, 5.6, 6.25, 5, side*0.6)
    // Extend the two original lower cliff faces along the bend of the river.
    banks.push(boulder(rock, side*11.4, -0.35, -1.6, 4.65, 1.93, 9.6, -side*0.34))
    banks.push(boulder(0x777062, side*7.95, -0.72, 7.8, 3.65, 1.84, 6.4, -side*0.39))
  }
  boulder(0x958068, 8.6, 5.3, -8, 4.1, 2.7, 3.1, 0.3)
  // The limestone rises behind the waterfall and flanks the cave mouth.
  boulder(0x756d59, 5.3, 2.2, -8.45, 3.4, 4.9, 3.2, 0.32)
  boulder(0x8a8167, 2.58, 0.64, -8.5, 2.4, 1.68, 2.45, 0.56)
  boulder(0x716955, -11.8, 0.45, -9.85, 2.95, 1.54, 2.85, -0.2)
  boulder(0x92816a, 4.12, 0.12, -4.18, 1.29, 0.87, 1.2, 0.17)
  boulder(0x62574b, 8.18, 0.18, -3.2, 1.06, 1.19, 1.47, -0.55)
  // Foreground rock faces crop into the frame below the broad leaves.
  boulder(0x7d7462, -3.72, 0.22, 10.36, 1.36, 0.96, 1.42, 0.42)
  boulder(0x948674, -2.63, -0.1, 10.38, 1.16, 0.88, 1.15, 0.2)
  boulder(0x796c56, 3.62, 0.05, 10.4, 1.55, 0.92, 1.42, 0.54)
  // Retain only the bridge anchors above the waterline.
  const ledge = batch(scene, new T.IcosahedronGeometry(1, 2), 'rock')
  for (const side of [-1,1]) {
    ledge(0x928570, side*11.4,5.75,0, 2.84,1.81,3.28)
  }
  ledge.finish()
  const ferns = scatterFerns(scene, banks)
  const { setMasks: setLeafMasks, trees } = vegetation(scene)
  bridge(scene, place)
  const { river, setWaterfall } = water(scene, place)

  return {
    trees, river, setWaterfall, ferns: ferns.mesh,
    setMasks(enabled) {
      setLeafMasks(enabled)
      ferns.setMasks(enabled)
    },
    setDisplacement(enabled) {
      rocks.forEach(setEnabled => setEnabled(enabled))
      ferns.setDisplacement(enabled)
    },
  }
}
