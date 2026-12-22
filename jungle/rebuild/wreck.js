import {mount} from './wreckLayout.js'
import {wreckSurface} from './wreckSurface.js'
import {wreck as buildWreck} from '@jungle/three-assets/wreck'

export function wreck(group,actions){
  buildWreck(mount(group),actions,wreckSurface)
}
