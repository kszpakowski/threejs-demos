import * as T from 'three'
import { batch } from './instances.js'

// A long, ribbed heliconia blade with a rolled margin and a narrow petiole.
function bladeGeometry() {
  const geo = new T.PlaneGeometry(1,1,10,26)
  const { position, uv } = geo.attributes
  for (let i=0; i<position.count; i++) {
    const t = uv.getY(i)
    const u = uv.getX(i)*2-1
    const width = Math.sin(t*Math.PI)**0.78 * (0.008 + 0.13*T.MathUtils.smoothstep(t,0.12,0.34))
    const fold = width*(0.46*Math.abs(u) - u*u*0.68 + u*0.14*Math.sin(t*7))
    const edge = 0.016*Math.sin(52*t+u)*u*u
    position.setXYZ(i, u*width, t*(1.17-1.09*t)+fold+edge, t)
  }
  geo.computeVertexNormals()
  return geo
}

export function foreground(scene) {
  const blades = batch(scene, bladeGeometry(), 'leaf', true)
  const base = [-4.6,0.39,9.23]
  for (const [size, tilt, azimuth, roll] of [
    [2.81,-1.03,1.52,0.26], [2.61,-0.68,1.88,-0.5],
    [1.85,-0.42,1.5,0.38], [2.24,-0.18,1.97,-0.42],
    [1.42,-0.22,0.97,0.37], [2.52,-0.85,2.52,0.54],
    [1.81,-0.05,1.58,-0.09], [2.6,-1.19,2.48,0.4],
  ]) {
    blades(0x547d19, ...base, size,size,size, tilt,azimuth,roll)
  }
  const foliage = blades.finish().material

  // Alternate red bracts along a leaning stem, with golden tips.
  const stem = batch(scene, new T.CylinderGeometry(0.019,0.028,1,7), 'stalk')
  const bud = new T.SphereGeometry(1,9,8)
  const points = bud.attributes.position
  for (let i=0; i<points.count; i++) {
    const y = points.getY(i)
    const taper = 0.83 - y*0.68
    points.setXYZ(i, points.getX(i)*taper, y, points.getZ(i)*taper + y*y*0.38)
  }
  bud.computeVertexNormals()
  const bract = batch(scene, bud, 'bract')
  const offset = new T.Vector3(-4.38,0.62,9.46)
  const axis = new T.Vector3(0.43,1,0).normalize()
  const mid = offset.clone().addScaledVector(axis,0.83)
  stem(0x778326, mid.x,mid.y,mid.z, 1,1.66,1,0,0,-Math.atan(0.43))
  for (let i=0; i<9; i++) {
    const p = offset.clone().addScaledVector(axis, 0.94+i*0.086)
    const side = i%2 ? 1 : -1
    const l = 0.17-i*0.009
    const tilt = side*(1.09-i*0.047) - 0.32
    for (const tip of [false,true]) {
      const d = l*(tip ? 1.67 : 0.8)
      bract(tip ? 0xffb308 : 0xca1807,p.x-d*Math.sin(tilt),p.y+d*Math.cos(tilt),p.z,
        tip ? 0.016 : 0.045,tip ? l*0.39 : l,tip ? 0.016 : 0.041,0,0,tilt)
    }
  }
  stem.finish()
  bract.finish()
  return foliage
}
