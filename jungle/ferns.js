import * as T from 'three'
import { batch } from './instances.js'

export const spacing = 0.78

// Mirror the vertex shader on a temporary CPU mesh so rays hit the displaced
// surface. The original UVs index one height texel per welded vertex.
function bankSurface(bank) {
  const geo = bank.geometry.clone()
  const { position, normal } = geo.attributes
  const { displacementMap, displacementScale, displacementBias } = bank.material
  const point = new T.Vector3()
  const direction = new T.Vector3()
  for (let i = 0; i < position.count; i++) {
    const height = displacementMap.image.data[i] / 255
    point.fromBufferAttribute(position, i)
    direction.fromBufferAttribute(normal, i).normalize()
    point.addScaledVector(direction, height*displacementScale + displacementBias)
    position.setXYZ(i, point.x, point.y, point.z)
  }
  bank.updateMatrixWorld()
  geo.applyMatrix4(bank.matrixWorld)
  const surface = new T.Mesh(geo, bank.material)
  surface.userData.bank = bank
  return surface
}

// Dart throwing with a shared exclusion disk across both overlapping faces.
// Store the same triangle attachment in both displacement states.
export function sampleBanks(banks, random) {
  const surfaces = banks.map(bankSurface)
  const roots = []
  const ray = new T.Raycaster()
  ray.ray.direction.set(0, -1, 0)
  for (const side of [-1, 1]) {
    for (let attempt = 0; attempt < 650; attempt++) {
      const z = random()*18 - 8.5
      const x = side*(7.14 - 0.37*z + random()*2.9 - 0.95)
      if (side > 0 && z < -2.55) continue
      if (roots.some(({point}) => (point.x-x)**2 + (point.z-z)**2 < spacing**2)) continue
      ray.ray.origin.set(x, 5, z)
      const hit = ray.intersectObjects(surfaces, false)[0]
      if (!hit || hit.point.y < 0.28 || hit.face.normal.y < 0.48) continue
      const bank = hit.object.userData.bank
      const { a,b,c } = hit.face
      const base = new T.Triangle().setFromAttributeAndIndices(bank.geometry.attributes.position, a,b,c)
      const weights = hit.barycoord
      const flat = new T.Vector3().addScaledVector(base.a, weights.x)
        .addScaledVector(base.b, weights.y).addScaledVector(base.c, weights.z)
        .applyMatrix4(bank.matrixWorld)
      if (flat.y < 0.18 || roots.some(r => (r.flat.x-flat.x)**2 + (r.flat.z-flat.z)**2 < spacing**2)) continue
      roots.push({ point: hit.point, flat })
    }
  }
  return roots
}

// Curve each frond from an upright stem to a gently drooping tip.
export function frondGeometry() {
  const geometry = new T.PlaneGeometry(1, 1, 2, 6)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const t = uv.getY(i)
    const side = uv.getX(i)*2-1
    const width = 0.18 * Math.sin(Math.PI * t) ** 0.65
    position.setXYZ(i, side*width, 1.55*t - 1.25*t*t - Math.abs(side)*width*0.34, t*t*0.45+t*0.45)
  }
  geometry.computeVertexNormals()
  return geometry
}

// Leaflets taper away from the stem and lean toward the tip.
export function fernMask() {
  const w = 256, h = 512
  const pixels = new Uint8Array(w*h*2)
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const u = (i+0.5)*2/w-1
      const t = (j+0.5)/h
      const x = Math.abs(u)
      const row = (t - x*0.052 - x*x*0.034)*14 + Math.sign(u)*0.12
      const rachis = x < 0.039 / Math.max(0.16, Math.sin(Math.PI*t))
      const halfWidth = 0.42 * Math.sqrt(1-x*x) * (1-0.44*x)
      const leaflet = row > 1.5 && Math.abs(row-Math.round(row)) < halfWidth
      if (rachis || leaflet) pixels[(j*w+i)*2+1] = 255
    }
  }
  const map = new T.DataTexture(pixels, w, h, T.RGFormat)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function scatterFerns(scene, banks) {
  let seed = 7341
  const random = () => (seed = seed*16807 % 2147483647) / 2147483647
  const roots = sampleBanks(banks, random)
  const frond = batch(scene, frondGeometry(), 'leaf', true)
  for (const { point: p } of roots) {
    const scale = 0.55 + 0.47*random()
    const heading = 2*Math.PI*random()
    const hue = 0.21 + 0.075*random()
    for (let i = 0; i < 10; i++) {
      const size = scale * (0.72+0.38*random())
      const color = new T.Color().setHSL(hue, 0.65, 0.22+random()*0.19)
      frond(color, p.x,p.y-0.045,p.z, size,size,size,
        0.31-i*0.085, heading+i*2.4, (random()-0.5)*0.55)
    }
  }
  const mesh = frond.finish()
  mesh.name = 'Riverbank ferns'
  mesh.userData.roots = roots
  const mask = fernMask()
  const matrix = new T.Matrix4()
  return {
    mesh,
    setDisplacement(enabled) {
      roots.forEach(({ point, flat }, index) => {
        const p = enabled ? point : flat
        for (let i = 0; i < 10; i++) {
          const slot = index*10+i
          mesh.getMatrixAt(slot, matrix)
          matrix.setPosition(p.x, p.y-0.045, p.z)
          mesh.setMatrixAt(slot, matrix)
        }
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    },
    setMasks(enabled) {
      mesh.material.alphaMap = enabled ? mask : null
      mesh.material.alphaTest = enabled ? 0.39 : 0
      mesh.material.alphaToCoverage = enabled
      mesh.material.needsUpdate = true
    },
  }
}
