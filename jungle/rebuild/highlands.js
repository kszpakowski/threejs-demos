import {highlandRidge} from '@jungle/three-assets/riverTerrain'
import {cenoteDistance} from './cenoteLayout.js'
import * as T from 'three'

// Close the low horizon with an uneven, planted slope beyond the survey
// routes. Position every shrub on its actual terrain height.
export function highlands(scene,material,shoots,tree,color,random){
  const {ridge,terrain}=highlandRidge(cenoteDistance)
  const roof=new T.Mesh(ridge,material)
  roof.userData.caveRoof=true
  scene.add(roof)
  for(let i=0;i<345;i++){
    const angle=2*Math.PI*(i+random())/345
    const [x,y,z]=terrain(angle,0.36+random()*0.57)
    if(i%6===0)tree(x,y-0.65,z,4.2+random()*5,0.18+0.12*random())
    // A tilted spray can extend sideways past its root on the ravine wall.
    const limit=y<10?(cenoteDistance(x,z)-10.5)/1.3:Infinity
    for(let k=0;k<5;k++){
      const l=Math.min(1.6+random()*2.9,limit)
      shoots(color(0.85),x,y-0.28,z,l,l,l,0.22+random(),k*2.4+angle,random()-0.5)
    }
  }
}
