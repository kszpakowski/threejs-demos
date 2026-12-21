import { textureRock } from './rockTexture.js'
import * as T from 'three'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

const noise = new ImprovedNoise()

// Split every edge equally, preserving the original planes and shared borders.
function subdivide(source, levels) {
  const vertices = []
  function split(a, b, c, depth) {
    if (!depth) {
      for (const p of [a, b, c]) vertices.push(p.x, p.y, p.z)
      return
    }
    const ab = a.clone().lerp(b, 0.5)
    const bc = b.clone().lerp(c, 0.5)
    const ca = c.clone().lerp(a, 0.5)
    split(a, ab, ca, depth - 1)
    split(ab, b, bc, depth - 1)
    split(ca, bc, c, depth - 1)
    split(ab, bc, ca, depth - 1)
  }

  const positions = source.attributes.position
  const point = i => new T.Vector3().fromBufferAttribute(positions, i)
  for (let i = 0; i < positions.count; i += 3) {
    split(point(i), point(i + 1), point(i + 2), levels)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  return mergeVertices(geometry)
}

function height({ x, y, z }) {
  // Stretch the noise horizontally to suggest layers of rock.
  const broad = noise.noise(x * 0.29, y * 0.48, z * 0.29)
  const detail = noise.noise(x * 0.73, y * 1.12, z * 0.73)
  return T.MathUtils.clamp(0.5 + broad * 0.72 + detail * 0.43 + noise.noise(x * 2, y * 3, z * 2) * 0.17, 0, 1)
}

export function displaceRock(mesh, cave = false) {
  // Bake scale into the vertices so displacement is measured in meters.
  const radii = mesh.scale.clone()
  const source = mesh.geometry.clone().scale(...radii.toArray())
  mesh.scale.setScalar(1)
  mesh.updateMatrix()
  const geometry = subdivide(source, cave ? 4 : 3)
  const positions = geometry.attributes.position
  const normals = new T.BufferAttribute(new Float32Array(positions.count * 3), 3)
  const uv = new T.BufferAttribute(new Float32Array(positions.count * 2), 2)
  const size = Math.ceil(Math.sqrt(positions.count))
  const pixels = new Uint8Array(size * size)
  const p = new T.Vector3()
  const direction = new T.Vector3()

  // Each welded vertex samples one texel. World-space noise and a common
  // direction field keep the separately colored cave bands joined.
  for (let i = 0; i < positions.count; i++) {
    p.fromBufferAttribute(positions, i)
    if (cave) direction.set(-7 - p.x, -p.y, 6)
    else {
      // Round the original edges while retaining the broad fractured planes.
      direction.copy(p).divide(radii).normalize().multiply(radii)
      p.lerp(direction, 0.30)
      positions.setXYZ(i, p.x, p.y, p.z)
      direction.copy(p)
    }
    direction.normalize()
    normals.setXYZ(i, direction.x, direction.y, direction.z)
    pixels[i] = Math.round(255 * height(p.applyMatrix4(mesh.matrix)))
    uv.setXY(i, (i % size + 0.5) / size, (Math.floor(i / size) + 0.5) / size)
  }
  geometry.setAttribute('normal', normals)
  geometry.setAttribute('uv', uv)
  const map = new T.DataTexture(pixels, size, size, T.RedFormat)
  map.needsUpdate = true

  geometry.computeBoundingSphere()
  const amplitude = cave ? 0.86 : Math.min(1.05, geometry.boundingSphere.radius * 0.18)
  geometry.boundingSphere.radius += amplitude
  mesh.geometry = geometry
  mesh.material = mesh.material.clone()
  mesh.material.displacementMap = map
  textureRock(mesh.material)
  return enabled => {
    mesh.material.displacementScale = enabled ? amplitude * 2 : 0
    mesh.material.displacementBias = enabled ? -amplitude : 0
  }
}
