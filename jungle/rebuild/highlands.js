import {gradeHill} from './riverPath.js'
import {highlandRidge,ridgeRock} from '@jungle/three-assets/riverTerrain'
import {cenoteDistance} from './cenoteLayout.js'
import * as T from 'three'
import {textureRock} from '../rockTexture.js'
import {limestone} from './limestone.js'

// Close the low horizon with an uneven, planted slope beyond the survey
// routes. Position every shrub on its actual terrain height.
export function highlands(scene,shoots,tree,color,random){
  const {ridge,terrain}=highlandRidge(cenoteDistance)
  gradeHill(ridge)
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
  textureRock(finish)
  const {position,normal}=ridge.attributes
  const colors=new T.BufferAttribute(new Float32Array(position.count*3),3)
  const soil=new T.Color(0x364625),lime=new T.Color(0x8e8164)
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const exposure=ridgeRock(x,y,z)+.67*(1-Math.abs(normal.getY(i)))
    const c=soil.clone().lerp(lime,T.MathUtils.smoothstep(exposure,.45,1.61))
    colors.setXYZ(i,c.r,c.g,c.b)
  }
  ridge.setAttribute('color',colors)
  const roof=new T.Mesh(ridge,finish)
  roof.userData.caveRoof=true
  scene.add(roof)
  // Secondary breaks in the skyline follow the sloping shoulder. Use
  // an independent sequence to keep the existing canopy layout stable.
  for(let i=0;i<86;i++){
    const a=2.4*i
    const [x,y,z]=terrain(a,.72+.18*Math.sin(i*3.4))
    if(y<8||z<11||x>16)continue
    for(let j=0;j<6;j++){
      const l=2.65+1.53*Math.cos(i+j)
      shoots(new T.Color(j%2?0x55642e:0x344c29),x,y-.35,z,l,l,l,.55+j*.14,a+j*2.4,.31)
    }
  }
  // Exposed outcrops and scrub follow groups of ridgelines beyond the
  // crossing. Keep the station, ravine and cave corridors clear.
  const ledges=limestone(scene,35)
  for(let i=0;i<173;i++){
    const a=1.03+1.37*((i*.61803398875)%1)
    const t=.32+.67*(.5+.5*Math.sin(i*3.17))
    const [x,y,z]=terrain(a,t)
    if(x>12||z<13||y<1)continue
    const exposure=ridgeRock(x,y,z)
    const r=.48+1.37*exposure
    if(exposure>.44){
      ledges(i%2?0x938063:0x707052,x,y-.41*r,z,1.16*r,(.67+.55*Math.sin(i)**2)*r,.81*r,.27,-a+.53*Math.cos(i),.21)
    }
    for(let j=0;j<5;j++){
      const size=(2.18-.53*exposure)*(1.12+.55*Math.cos(i+j))
      shoots(new T.Color(j%2?0x495c21:0x637437),x,y-.12,z,size,size,size,.91+j*.13,i+j*2.4,.15)
    }
  }
  ledges.finish()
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
