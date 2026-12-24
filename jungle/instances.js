import * as T from 'three'
import { textureRock } from './rockTexture.js'
import { textureSurface } from './surfaces.js'

// One draw per geometry/material pair, with a transform and tint per copy.
export function batch(scene, geometry, kind, doubleSided = false) {
  const transforms = []
  const colors = []
  const object = new T.Object3D()
  function add(color, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    object.position.set(x, y, z)
    object.scale.set(sx, sy, sz)
    object.rotation.set(rx, ry, rz, 'YXZ')
    object.updateMatrix()
    transforms.push(object.matrix.clone())
    colors.push(new T.Color(color))
  }
  Object.defineProperty(add, "count", {get: () => transforms.length})
  add.finish = () => {
    const material = new T.MeshStandardMaterial({ side: doubleSided ? T.DoubleSide : T.FrontSide })
    if (kind === "rock") textureRock(material)
    else if (kind) textureSurface(material, kind)
    const mesh = new T.InstancedMesh(geometry, material, transforms.length)
    transforms.forEach((matrix, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, colors[i])
    })
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  return add
}
