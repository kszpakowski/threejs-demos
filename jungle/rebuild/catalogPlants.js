import {palmWind} from './wind.js'
import {createModel} from '@jungle/three-assets'
import {applyTexture} from '../procedural.js'

// Fixed specimen seeds, independent of planting order and forest density.
const specimens=[
  ['east-litter',7.23,.32,0,'litter',{seed:371,radius:.35,count:19}],
  ['east-runners',6.56,.54,1.74,'groundRoot',{seed:137,length:1.04,arch:.065,forks:5}],
  ['east-cushion',6.79,.61,0,'moss',{seed:617,radius:.19,pads:7}],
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
    if(id==='groundRoot'||id==='moss'||id==='litter'){
      // Drape the contact surface over the same bank samples used by the trail.
      for(const {geometry} of plant.children){
        const p=geometry.attributes.position
        for(let i=0;i<p.count;i++){
          const dx=Math.cos(yaw)*p.getX(i)+Math.sin(yaw)*p.getZ(i)
          const dz=Math.cos(yaw)*p.getZ(i)-Math.sin(yaw)*p.getX(i)
          const dy=trail.ground(x+dx,z+dz).y-plant.position.y
          p.setY(i,p.getY(i)+dy)
        }
        geometry.computeVertexNormals()
        geometry.computeBoundingSphere()
      }
      plant.position.y-=id==='litter'?.001:.006
    }else plant.position.y-=.015
    plant.rotation.y=yaw
    trail.stamp(x,z,0.16,0.15,yaw,0.76)
    // Keep baked PBR inputs and use Jungle's world coordinates and bounce.
    for(const {material} of plant.children){
      if(material.alphaTest)applyTexture(material,'catalog-blade','')
    }
    detail.add(plant)
  }
}

// Retain the original rooting points and independent seeds. No visible
// specimen depends on draw order or consumes the forest's random stream.
export function catalogPalm(group,x,y,z,height,length,count,bend,seed){
  const palm=createModel('palm',{seed,height,length,count,bend,coconuts:0,
    fibres:0.54,spread:1.04,dry:0.86,color:'#56762f'})
  palm.name='Palm '+seed
  palm.position.set(x,y,z)
  for(const part of palm.children){
    // Curve the buried foot away from the crown on the sloping rock.
    if(seed===181){
      const p=part.geometry.attributes.position
      for(let j=0;j<p.count;j++){
        const f=Math.max(0,1-p.getY(j)/3.2)
        p.setZ(j,p.getZ(j)+0.44*f*f)
      }
      part.geometry.computeVertexNormals()
    }
    if(!part.material.alphaTest)continue
    applyTexture(part.material,'catalog-palm','')
    palmWind(part,bend)
  }
  group.add(palm)
}
