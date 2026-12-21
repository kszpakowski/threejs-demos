import {underClearing} from './stationGround.js'
import * as T from 'three'

// Close the low horizon with an uneven, planted slope beyond the survey
// routes. Position every shrub on its actual terrain height.
export function highlands(scene,material,shoots,tree,color,random){
  function terrain(angle,t){
    const r=19+18*t+1.6*Math.cos(5*angle)+1.2*Math.sin(11*angle+3*t)
    const x=r*Math.cos(angle),z=r*Math.sin(angle)
    const undulation=2.1*Math.sin(5*angle+1.2*t)+1.2*Math.sin(13*angle)+0.4*Math.cos(x*1.1+z)
    const height=-2+T.MathUtils.smoothstep(t,0,0.91)*(16.6+undulation)
    // Lift the terrain and its planting together over the cave and skylight.
    const distance=Math.hypot(x+11,z+27)
    const roof=11-14*T.MathUtils.smoothstep(distance,9.8,13.4)
    return [x,underClearing(x,Math.max(height,roof),z),z]
  }
  const ridge=new T.PlaneGeometry(1,1,176,16)
  const p=ridge.attributes.position
  for(let i=0;i<p.count;i++){
    p.setXYZ(i,...terrain((p.getX(i)+0.5)*Math.PI*2,p.getY(i)+0.5))
  }
  ridge.computeVertexNormals()
  const roof=new T.Mesh(ridge,material)
  roof.userData.caveRoof=true
  scene.add(roof)
  for(let i=0;i<345;i++){
    const angle=2*Math.PI*(i+random())/345
    const [x,y,z]=terrain(angle,0.36+random()*0.57)
    if(i%6===0)tree(x,y-0.65,z,4.2+random()*5,0.18+0.12*random())
    for(let k=0;k<5;k++){
      const l=1.6+random()*2.9
      shoots(color(0.85),x,y-0.28,z,l,l,l,0.22+random(),k*2.4+angle,random()-0.5)
    }
  }
}
