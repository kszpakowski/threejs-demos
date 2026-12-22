import {rosetteCore} from '@jungle/three-assets/canopyLeaves'
import {woodTint} from '@jungle/three-assets/woodAxis'
import {appendRoot,buttressFan,landingRoot,trailStick,barkRosette,rosetteNest,strapLeaf} from '@jungle/three-assets/trailGeometry'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from '../instances.js'
import {applyTexture} from '../procedural.js'
import {createModel} from '@jungle/three-assets'
import {bracket} from '@jungle/three-assets/understory'
import {maps} from '@jungle/three-assets/maps'
import {pathZ} from './layout.js'

// Seat raised, fluted buttresses on the terrain, tracing smaller forks
// from the parent root into the litter. All roots share one bark draw.
export function trailDetails(scene,trails,hosts){
  const roots=[]
  const root=(...args)=>appendRoot(roots,...args)
  const selected=[]
  for(const host of hosts.sort((a,b)=>b.r-a.r)){
    const {x,z,attach,r,h,offset}=host
    const side=Math.sign(x),bank=Math.sign(offset)
    const {ground,stamp}=trails.get(side)
    if(selected.some(q=>Math.hypot(q.x-x,q.z-z)<1.36))continue
    selected.push(host)
    const base=ground(x,z)
    const trunk=t=>attach((base.y-attach(0).y+t)/(h+0.7))
    buttressFan(x,z,r,side,bank,trunk,ground,pathZ,stamp,root)
    host.trunk=trunk
  }
  const landings=[]
  // One partially buried root runs alongside the post at each landing.
  for(const [side,{ground,stamp}] of trails){
    landingRoot(side,ground,stamp,(...args)=>appendRoot(landings,...args))
  }
  const bark=new T.MeshStandardMaterial({...maps('bark'),vertexColors:true,roughness:.89})
  scene.add(new T.Mesh(mergeGeometries(landings.map(g=>woodTint(g,0x805939))),bark))
  understory(scene,selected)
  for(const [side,{ground,stamp}] of trails){
    const frond=createModel('fallen',{length:1.46,seed:side>0?42:116})
    for(const part of frond.children){
      part.updateMatrix()
      const g=part.geometry.applyMatrix4(part.matrix),p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const t=p.getZ(i)/1.46,w=p.getX(i)
        const q=ground(side*(6.37+1.46*t+w*.16),side*(.91+.29*t-w))
        p.setXYZ(i,q.x,q.y+.005+p.getY(i),q.z)
      }
      g.computeVertexNormals()
      g.computeBoundingSphere()
      const m=part.material
      applyTexture(m,'dryFan','diffuseColor.rgb*=.55+.58*texture(noiseVolume,worldPoint*1.57).r;')
      scene.add(new T.Mesh(g,m))
    }
    trailStick(side,ground,stamp,root)
  }
  scene.add(new T.Mesh(mergeGeometries(roots.map(g=>woodTint(g,0x876144))),bark))

}

// Tiers of thin fruiting bodies and small epiphytes share trunk coordinates.
function understory(scene,hosts){
  const leaf=batch(scene,strapLeaf(),null,true)
  const nest=batch(scene,rosetteNest(),null)
  const core=batch(scene,rosetteCore(),null)
  const cap=batch(scene,bracket(1,1,.61,24),null,true)
  hosts.forEach(({x,z,r,trunk,offset},i)=>{
    const yaw=Math.atan2(-Math.sign(x),-Math.sign(offset)*0.68)
    if(i%4===0){
      const plant=createModel('epiphyte',{seed:42+i})
      plant.position.copy(trunk(2.5))
      plant.rotation.order='YXZ'
      plant.rotation.x=.37
      plant.position.x+=r*1.12*Math.sin(yaw)
      plant.position.z+=r*1.12*Math.cos(yaw)
      plant.rotation.y=yaw
      scene.add(plant)
    }
    if(i%3!==1){
      const o=trunk(1.46+0.76*Math.sin(x))
      o.x+=r*.995*Math.sin(yaw)
      o.z+=r*.995*Math.cos(yaw)
      nest(0xad8041,o.x,o.y,o.z)
      barkRosette(x,o,yaw,leaf,core)
    }
    if(i%2)return
    for(let j=0;j<5;j++){
      const o=trunk(0.82+0.38*Math.cos(z)+j*0.073)
      const a=yaw+0.71*Math.sin(j*9+x)
      const s=0.061+0.067*Math.cos(j+z)**2
      cap(0xb27b43,o.x+r*0.44*Math.sin(a),o.y,o.z+r*0.44*Math.cos(a),s,s,s*1.29,0.11*Math.sin(j),a,0.14*Math.cos(j))
    }
  })
  const fibres=nest.finish().material
  Object.assign(fibres,maps('bark'))
  applyTexture(fibres,'rosetteFibre',`
    diffuseColor.rgb*=.87+.28*meshUV.y;
    totalEmissiveRadiance=diffuseColor.rgb*.045;
  `)
  const tissue=leaf.finish().material
  Object.assign(tissue,maps('strap'))
  applyTexture(tissue,'leaf',`
    float rib=exp(-1100.*pow(abs(meshUV.x-.5),2.));
    roughnessFactor=.29+.26*roughnessFactor+.14*rib;
    totalEmissiveRadiance=diffuseColor.rgb*(.067+.06*meshUV.y+.026*rib);
  `)
  tissue.customProgramCacheKey=()=> 'rosetteStrap'
  core.finish()
  const material=cap.finish().material
  Object.assign(material,maps('shelf'))
  applyTexture(material,'shelf',`
    diffuseColor.rgb=mix(vec3(.79,.67,.46),diffuseColor.rgb,smoothstep(.53,.61,meshUV.y));
  `)
}
