import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { addSpray } from './spray.js'
import { waterfall } from './waterfall.js'
import * as T from 'three'

export function water(scene, place) {
  const river = new T.PlaneGeometry(46, 54, 68, 96)
  river.rotateX(-Math.PI/2)
  const p = river.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    p.setY(i, 0.023*Math.sin(2.8*z+x) + 0.018*Math.sin(1.7*x-3.4*z))
  }
  river.computeVertexNormals()
  const surface = place(river,0x1acbd3,0,0,-8,'river',false)
  surface.material.flatShading = false

  // Follow the lip over the rock, then accelerate down a parabolic arc.
  const sheet = new T.PlaneGeometry(1,1,48,24)
  const positions = sheet.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const u = positions.getX(i)*2
    const t = 0.5 - positions.getY(i)
    const drop = Math.max(0, (t-0.18)/0.82)
    const x = u*(1.49 + drop*0.78 + 0.08*Math.sin(23*t)) - drop*1.5
    const y = 7.31 - 7.82*drop*drop + 0.034*Math.sin(u*19) + u*0.23
    const z = Math.min(0, t-0.18)*13 + drop*2.35 + 0.09*Math.sin(u*21+t*3) + 0.045*Math.sin(u*37)
    positions.setXYZ(i,x,y,z)
  }
  sheet.computeVertexNormals()
  // Detached jets start at the lip and fan out towards the plunge pool.
  // Reserve UV.x > 1 for the foreground streams in the shared shader.
  const parts = [sheet]
  for (const [center,width,reach] of [[-0.86,0.14,0.63],[-0.51,0.19,0.96],
    [-0.12,0.15,0.61],[0.31,0.11,0.87],[0.79,0.11,0.59]]) {
    const jet = new T.PlaneGeometry(1,1,7,30)
    const {position,uv} = jet.attributes
    for (let i=0;i<position.count;i++) {
      const t = 1-uv.getY(i), lateral = uv.getX(i)*2-1
      const u = center+width*lateral*(1+0.4*t)
      const fan = 0.62*t+0.46*t*t+0.29*Math.sin(t*Math.PI+center*6)*t
      const x = u*(1.49+fan)-t*1.5+0.14*Math.sin(t*11+center*20)*t
      const y = 7.31-7.82*t*t+u*0.23+0.034*Math.sin(u*19)
      const z = 2.35*t+reach*t*(1.7-t)+0.1*Math.cos(lateral*2)+0.09*Math.sin(u*21+0.54)
      position.setXYZ(i,x,y,z)
      uv.setXY(i,2+uv.getX(i),1-t*0.82)
    }
    jet.computeVertexNormals()
    parts.push(jet)
  }
  const fall = place(mergeGeometries(parts),0x60edff,7.94,0,-5.7,'cascade')
  fall.rotation.y = -0.29
  fall.material.side = T.DoubleSide
  fall.material.flatShading = false
  fall.material.emissive.set(0x128191)

  // Animated water must not leave a stale silhouette in the static AO buffer.
  fall.userData.skipAO = true
  const spray = addSpray(scene)
  fall.material.forceSinglePass = true
  fall.renderOrder = 1
  function setWaterfall(enabled) {
    waterfall.fallsOn.value = enabled
    spray.visible = enabled
    fall.material.transparent = enabled
    fall.material.depthWrite = !enabled
    fall.material.needsUpdate = true
    // Keep the shadow cache static while the water deforms.
    fall.castShadow = !enabled
  }
  return { river: surface, setWaterfall }
}
