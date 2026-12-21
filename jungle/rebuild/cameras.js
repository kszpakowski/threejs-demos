// Fixed world coordinates, in metres. Cameras are estimates, not measured poses.
import {cenoteShots} from './cenoteLayout.js'
import {terraceShots} from './terraceLayout.js'
import {stationShots,interiorShots} from './stationLayout.js'
import {wreckShots} from './wreckLayout.js'
const bridgeShots = [
  ['Pool', [0,5.95,18.3], [0,3.98,0], 48],
  ['East bank', [5.65,7.65,14.8], [1.35,4.29,0], 51],
  ['East approach', [8.29,6.68,2.53], [1,5.91,-0.25], 72.4],
  ['Facing west', [8.3,6.98,-0.21], [0,5.05,0], 61],
  ['Facing east', [-8.3,6.98,-0.21], [0,5.05,0], 61],
  ['Reverse approach', [6.92,7.68,-5.43], [1,4.72,0.61], 73],
  ['Upstream', [5.38,7.68,-6.37], [0.55,4.52,-0.97], 66.5],
  ['Return', [0.42,5.87,18.62], [0,3.91,0], 48],
]
export const zones={bridge:bridgeShots,station:stationShots,terraces:terraceShots,cenote:cenoteShots,wreck:wreckShots,interior:interiorShots}
export const shots=Object.values(zones).flat()
export function shotCode(i){
  const key=shots[i][4]
  if(!key)return String(i+1).padStart(2,'0')
  return (key.startsWith('interior-')?'I':key.startsWith('wreck-')?'W':key.startsWith('terraces-')?'T':key.startsWith('cenote-')?'C':'')+key.at(-1).toUpperCase()
}
export function conceptPath(key){
  const prefix=key.startsWith('interior-')?'05-wnetrze':key.startsWith('wreck-')?'wreck':key.startsWith('terraces-')?'01-tarasy':key.startsWith('cenote-')?'02-cenota':'04-stacja'
  return '../reference/study/extensions/'+prefix+'-'+key.at(-1)+'.png'
}
