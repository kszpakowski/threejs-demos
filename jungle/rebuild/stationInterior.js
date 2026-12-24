import {paper} from './stationPaper.js'
import {roomFinish} from './roomFinish.js'
import {stationInterior as buildRoom} from '@jungle/three-assets/stationInterior'

export function stationInterior(parent,actions,house,draw,climate){
  const room=buildRoom(parent,actions,house,draw,{roomFinish:(open,redraw)=>roomFinish(open,redraw,climate),paper})
  const leaves=room.getObjectByName('Sill foliage').material
  climate.onDaylight((sky,sun)=>{
    leaves.color.copy(sky).multiplyScalar(1.12+1.9*sun)
  })
  return room
}
