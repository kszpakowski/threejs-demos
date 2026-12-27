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
import {layers} from './surfaceMaps.js'
import {pathZ} from './layout.js'

// Seat raised, fluted buttresses on the terrain, tracing smaller forks
// from the parent root into the litter. All roots share one bark draw.
export function trailDetails(scene,trails,hosts,roots=[]){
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
    const fan=(path,radius,paint,seed,kind)=>{
      root(path,radius,paint,seed,kind)
      if(kind!=='web'||x<10||x>19)return
      // Pull the upper flare back into the leaning trunk before the fork.
      // Keep the ground footprint and twig junctions in place.
      const g=roots.at(-1),p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const h=p.getY(i)-base.y
        if(h<=.48)continue
        const t=T.MathUtils.smoothstep(h,.48,1.52),axis=trunk(h)
        p.setX(i,T.MathUtils.lerp(p.getX(i),axis.x,t))
        p.setZ(i,T.MathUtils.lerp(p.getZ(i),axis.z,t))
      }
      g.computeVertexNormals()
    }
    buttressFan(x,z,r,side,bank,trunk,ground,pathZ,stamp,fan)
    host.trunk=trunk
  }
  const landings=[]
  // One partially buried root runs alongside the post at each landing.
  for(const [side,{ground,stamp}] of trails){
    landingRoot(side,ground,stamp,(...args)=>appendRoot(landings,...args))
  }
  const bark=new T.MeshStandardMaterial({...maps('bark'),vertexColors:true,roughness:.89})
  // Match the trunk's lichen field. Project by surface orientation so
  // broad buttresses and narrow root tips retain the same grain scale.
  applyTexture(bark,'trail-root',`
    float station=smoothstep(9.,11.,worldPoint.x)*(1.-smoothstep(17.,20.,worldPoint.x));
    float bend=1.-smoothstep(-26.,-23.,worldPoint.x);
    station=max(station,bend);
    if(station>0.){
      // The old tangent map follows the narrow UV fan. Use geometric
      // normals on flares and let the world-space bark follow the slope.
      normal=normalize(mix(normal,normalize(vNormal),.9*station));
      roughnessFactor=mix(roughnessFactor,.88,station);
      vec3 w=pow(abs(inverseTransformDirection(normal,viewMatrix)),vec3(3.));
      w/=max(.001,w.x+w.y+w.z);
      vec3 p=worldPoint*1.24;
      vec3 flake=texture(stationBark,p.zy).rgb*w.x+texture(stationBark,p.xz).rgb*w.y+texture(stationBark,p.xy).rgb*w.z;
      float wet=texture(noiseVolume,worldPoint*.113).r;
      float cell=texture(noiseVolume,worldPoint*.69).r;
      float grain=texture(noiseVolume,worldPoint*2.7).r;
      float field=cell+.52*(wet-.5)+.4*(grain-.5);
      vec3 skin=mix(flake*vec3(.91,.8,.67),vec3(.052,.073,.018)*(.4+grain),.74*smoothstep(.57,.74,field));
      skin=mix(skin,vec3(.26,.29,.21)*(.47+grain),.65*smoothstep(.68,.77,field));
      if(bend>0.){
        float speck=texture(noiseVolume,worldPoint*12.).r;
        float moss=smoothstep(.48,.62,field+.54*(grain-.5)+.46*(speck-.5)+.24*w.y+.08);
        vec3 fibres=flake*vec3(.77,.86,.81)*(.69+.64*speck);
        vec3 velvet=vec3(.062,.085,.014)*(.23+.94*grain+.62*speck);
        skin=mix(skin,mix(fibres,velvet,moss*.83),bend*.9);
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,skin,station*.98);
    }
  `,'uniform sampler2D stationBark;',{stationBark:{value:layers.bark}})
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

// Develop each blade around a curved midrib. The older blades bend
// past horizontal, with the trough opening and twisting towards the tip.
function stationBlade(age){
  const g=new T.PlaneGeometry(1,1,16,32),{position:p,uv}=g.attributes
  const bend=.83+.66*age
  for(let i=0;i<p.count;i++){
    const u=2*uv.getX(i)-1,t=uv.getY(i),a=bend*t
    const width=.048*(1-t)+.115*Math.sin(Math.PI*t)**.54
    const twist=(age%2?-.72:.55)*t*t
    const across=width*u,fold=width*(.43*u*u+.14*Math.exp(-90*u*u)+
      .062*u**4*Math.sin(29*t+age+u*2))
    const depth=across*Math.sin(twist)-fold*Math.cos(twist)
    p.setXYZ(i,across*Math.cos(twist)+fold*Math.sin(twist)+.046*t*t*Math.sin(age+4*t),
      Math.sin(a)/bend-depth*Math.sin(a),(1-Math.cos(a))/bend+depth*Math.cos(a))
  }
  g.computeVertexNormals()
  return g
}

function stationRosette(x,o,yaw,blades){
  for(let i=0;i<26;i++){
    const a=2.4*i+x,age=i<5?0:i<14?1:i<22?2:3
    const turn=yaw+1.54*Math.sin(a),s=[.4,.72,.81,.55][age]*(.84+.19*Math.cos(a*4))
    const tone=[0xc4d953,i%2?0x8db631:0x729934,i%2?0x59822d:0x668632,0x92703e][age]
    blades[age](tone,o.x+.043*Math.sin(turn),o.y+.041-.025*age,o.z+.043*Math.cos(turn),
      s*(.63+.15*Math.sin(7*a)),s,s,-.37+.39*age+.19*Math.sin(3*a),turn,.34*Math.cos(a))
  }
}

// Tiers of thin fruiting bodies and small epiphytes share trunk coordinates.
function understory(scene,hosts){
  const leaf=batch(scene,strapLeaf(),null,true)
  const blades=[0,1,2,3].map(age=>batch(scene,stationBlade(age),null,true))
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
      if(x>10&&x<19){
        barkRosette(x,o,yaw,()=>{},core)
        stationRosette(x,o,yaw,blades)
      }else barkRosette(x,o,yaw,leaf,core)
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
    float epiphyte=smoothstep(9.,11.,worldPoint.x)*(1.-smoothstep(18.,21.,worldPoint.x));
    float speck=texture(noiseVolume,worldPoint*6.8).r;
    float vein=abs(fract(meshUV.x*13.+.28*sin(meshUV.y*5.))-.5);
    float edge=smoothstep(.43,.5,abs(meshUV.x-.5));
    float socket=smoothstep(.0,.48,meshUV.y);
    diffuseColor.rgb*=mix(1.,(.3+.81*socket)*(.87+.34*speck+.49*rib+.25*vein+.3*edge),epiphyte);
    roughnessFactor=.29+.26*roughnessFactor+.14*rib+epiphyte*(.14*speck-.31+.19*(1.-socket));
    float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
    diffuseColor.rgb+=epiphyte*socket*glint*vec3(.043,.061,.031);
    totalEmissiveRadiance=diffuseColor.rgb*(.067+.06*meshUV.y+.026*rib);
  `)
  tissue.customProgramCacheKey=()=> 'rosetteStrap'
  for(const blade of blades)blade.finish().material=tissue
  core.finish()
  const material=cap.finish().material
  Object.assign(material,maps('shelf'))
  applyTexture(material,'shelf',`
    diffuseColor.rgb=mix(vec3(.79,.67,.46),diffuseColor.rgb,smoothstep(.53,.61,meshUV.y));
  `)
}
