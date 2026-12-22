import {createModel} from '@jungle/three-assets'
import {applyTexture} from '../procedural.js'

// Fixed specimen seeds, independent of planting order and forest density.
const specimens=[
  ['east-bloom',6.18,1.30,1.38,'heliconia',{seed:217,length:0.55,count:7,blooms:5}],
  ['east-fronds',6.19,-1.12,0.67,'fern',{seed:5561,length:0.62,count:15,fiddleheads:4}],
  ['west-rosette',-6.10,1.28,1.2,'nest',{seed:912,length:0.55,count:17,ripple:1.35}],
  ['west-bloom',-6.12,-1.35,-1.91,'heliconia',{seed:361,length:0.60,arch:0.33,flowers:8,blooms:3}]
]

export function catalogPlants(detail,trails){
  for(const [name,x,z,yaw,id,options] of specimens){
    const trail=trails.get(Math.sign(x))
    const plant=createModel(id,options)
    plant.name=name
    plant.position.copy(trail.ground(x,z))
    plant.position.y-=0.015
    plant.rotation.y=yaw
    trail.stamp(x,z,0.16,0.15,yaw,0.76)
    // Keep baked PBR inputs and use Jungle's world coordinates and bounce.
    for(const {material} of plant.children){
      if(material.alphaTest)applyTexture(material,'catalog-blade','')
    }
    detail.add(plant)
  }
}
