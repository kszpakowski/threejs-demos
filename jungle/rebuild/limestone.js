import { batch } from '../instances.js'
import {limestoneGeometry} from '@jungle/three-assets/stone'

export function limestone(group,seed,pendant=false){
  return batch(group,limestoneGeometry(seed,pendant,true),'rock')
}

// X, Z and footprint radii from intersections with the water plane in shot 01.
// The last component of each row controls the height of the exposed lip.
export const shallows=[
  [-5.79,-0.97,0.96,0.84,0.18],[-5.05,-1.34,0.54,0.41,0.052],
  [-4.56,-0.79,0.61,0.46,0.036],[-3.97,-0.89,0.36,0.28,0.065],
  [-3.47,0.11,0.52,0.42,0.054],[-2.98,-0.18,0.38,0.27,0.024],
  [-3.77,0.74,0.51,0.35,0.091],[-4.85,0.38,0.33,0.28,0.011]
]
