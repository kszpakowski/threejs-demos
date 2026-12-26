// Input targets for QA only. Swimming has no centerline.
import {Vector3} from 'three'
import {cenoteShots} from './cenoteLayout.js'
const water=points=>points.map(([x,z])=>new Vector3(x,-.8,z))
const [,entrance]=cenoteShots[0]
export const cave=water([[-3,5],[-3.34,-1],[-3.61,-4.55],[-4.18,-7.24],[-4.94,-10.07],
  [-6.85,-12.1],[-8.75,-14],[-9.77,-16.2],[entrance[0],entrance[2]],[-8,-24],[-7,-27]])
export const basin=water([[-4.45,7.3],[-3,5],[-.5,3.5],[1,3.4]])
