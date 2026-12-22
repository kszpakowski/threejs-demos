import {paper} from './stationPaper.js'
import {roomFinish} from './roomFinish.js'
import {stationInterior as buildRoom} from '@jungle/three-assets/stationInterior'

export function stationInterior(parent,actions,house,draw){
  return buildRoom(parent,actions,house,draw,{roomFinish,paper})
}
