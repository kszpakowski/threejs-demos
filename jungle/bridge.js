import { trails } from './trails.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { batch } from './instances.js'

export function bridge(scene, place) {
  const plank = batch(scene, new RoundedBoxGeometry(0.309, 0.145, 1.26, 1, 0.028), 'plank')
  const post = batch(scene, new T.CylinderGeometry(0.116, 0.133, 2.16, 10), 'post')
  const tie = batch(scene, new T.CylinderGeometry(0.022,0.022,1,7,1,true), 'tie')
  const wrap = batch(scene, new T.TorusGeometry(0.146,0.033,5,12), 'tie')
  const deck = x => 6.25 + 0.014*x*x
  trails(scene,place)
  for (let i = -29; i <= 29; i++) {
    const x = i / 3
    plank(i%3 ? 0x8c7c69 : 0x766856, x,deck(x),0.032*Math.sin(i), 1,1,1+0.024*Math.sin(7*i),
      0.018*Math.cos(i), 0.014*Math.sin(i), Math.atan(0.028*x))
  }
  for (const z of [-0.54, 0.54]) {
    for (const x of [-9.25,9.25]) {
      post(0x67533e, x,deck(x)+0.23,z)
      for (let i = -1; i <= 1; i++) wrap(0xb29c80,x,deck(x)+1+i*0.085,z,1,1,1,Math.PI/2)
    }
    for (let i = -7; i <= 7; i++) {
      const x = i*1.2
      tie(0xae977a,x,deck(x)+0.44,z,1,1.12,1)
      for (const dy of [0.0,1.0]) {
        wrap(0xa38f79,x,deck(x)+dy,z,0.53,0.48,0.74,0,Math.PI/2,0.16)
        wrap(0x897761,x+0.048,deck(x)+dy,z,0.52,0.46,0.8,0,Math.PI/2,-0.25)
      }
    }
    for (const height of [-0.09,0.53,1]) {
      const points = Array.from({length:17}, (_,i) => {
        const x = (i-8)*1.2
        return new T.Vector3(x,deck(x)+height,z)
      })
      const rope = new T.TubeGeometry(new T.CatmullRomCurve3(points), 48, height===0.53 ? 0.019 : 0.036, 8)
      place(rope, height > 0 ? 0xb29d85 : 0x805132, 0,0,0,'rail')
    }
  }
  for (const group of [plank,post,tie,wrap]) group.finish()
}
