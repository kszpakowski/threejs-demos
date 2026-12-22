import {paper} from './stationPaper.js'
import {roomFinish} from './roomFinish.js'
import {stationInterior as buildRoom} from '@jungle/three-assets/stationInterior'

export function stationInterior(parent,actions,house,draw,climate){
  return buildRoom(parent,actions,house,draw,{roomFinish:(open,redraw)=>roomFinish(open,redraw,climate),paper})
}
