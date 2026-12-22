import {mergeGeometries as mergePlants} from 'three/addons/utils/BufferGeometryUtils.js'
import {fallenBlade} from '@jungle/three-assets/canopyLeaves'
import {maps} from '@jungle/three-assets/maps'
import {shingle,passageDeposits,mineralUV} from '@jungle/three-assets/caveSections'
import {rimFern} from '@jungle/three-assets/rimFern'
import {detailMaterial} from '@jungle/three-assets/detailMaps'
import {beachRock,pebble} from '@jungle/three-assets/stone'
import {pendant} from '@jungle/three-assets/cenoteGrid'
import {
  chamberShell,passageShell,flowstone,beach,gravelBeach,foldedLeaf,rimSample,rimBranch,
  wallSockets,crownPose,wallPlant,litterPose,fringePose
} from '@jungle/three-assets/chamberGeometry'
import {layers} from './surfaceMaps.js'
import {waterAndWildlife} from './cenoteLife.js'
import * as T from 'three'
import {rootBoulders} from './cenoteStone.js'
import {origin} from './cenoteLayout.js'

export function proxy(){
  const group=new T.Group()
  group.position.set(...origin)

  function shape(geo,color,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
    group.add(m)
    m.position.set(x,y,z)
    return m
  }

  const roof=shape(new T.RingGeometry(1.7,9,40),0x635b51,0,8,0)
  roof.rotation.x=Math.PI/2
  shape(new T.CylinderGeometry(.3,.15,9),0x875531,.3,4,0)
  shape(new T.CylinderGeometry(1.34,1.64,5.8),0xa66236,-6.15,2.9,0)
  shape(new T.PlaneGeometry(26,26),0x196658,0,0,0).rotation.x=-Math.PI/2
  shape(new T.SphereGeometry(1),0xab9987,4.8,-.52,-5.1).scale.set(4.5,1.36,4.7)
  return group
}

const {sin,cos,PI}=Math
const tau=2*PI
const v=(...p)=>new T.Vector3(...p)

export function cenote(actions,edge,limestone,climate){
  const daylight=climate?.daylight??{value:new T.Color()}
  const group=new T.Group(),simple=proxy()
  group.name='Cenote 02'
  group.position.set(...origin)

  const opening=new T.Mesh(new T.CircleGeometry(7,48),new T.MeshBasicMaterial({color:0xcce3d3,side:T.DoubleSide}))
  opening.rotation.x=PI/2
  opening.position.y=10.4
  group.add(opening)
  const sky=new T.PointLight(0xfff4da,49,14,1.8)
  sky.position.set(.3,6.65,-.3)
  const bounce=new T.PointLight(0xadffed,18,13,1.65)
  bounce.position.set(-1,1.7,1)
  const fill=new T.PointLight(0xffdfae,9,5,1.65)
  fill.position.set(-5.41,1.61,3.55)
  const skylight=new T.SpotLight(0xfffce5,182,12,.44,.74,1.68)
  skylight.position.set(-.3,7.63,1.14)
  skylight.target.position.set(.18,0,.03)
  const shoreLight=new T.PointLight(0xfff9e9,49,9,1.7)
  shoreLight.position.set(5.13,3,-.48)
  group.add(sky,bounce,fill,skylight,skylight.target,shoreLight)

  let seed=712
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function mineral(color,map=layers.gravel,roughness=.77){
    return new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.14,roughness,vertexColors:true,side:T.DoubleSide})
  }
  const rock=mineral(0xeee5ce,limestone)
  const shell=chamberShell(),wall=shell.attributes.position
  const passage=new T.Mesh(passageShell(shell,edge),rock)
  passage.name='Cenote passage'
  const deposits=new T.Mesh(passageDeposits(passage.geometry),rock)
  // Split texture islands only after sampling the original grid.
  const grid=passage.geometry
  passage.geometry=mineralUV(grid)
  grid.dispose()
  deposits.name='Passage deposits'
  group.add(deposits)
  group.add(new T.Mesh(shell,rock),passage)
  const neutral=new T.MeshStandardMaterial({color:0x72695e,side:T.DoubleSide})
  for(const part of group.children.filter(m=>m.isMesh&&m!==opening))simple.add(new T.Mesh(part.geometry,neutral))
  const glow=new T.PointLight(0x9fe5d6,2.7,6,1.6)
  glow.position.set(1.46,1.15,10.72)
  group.add(glow)
  // The vault has no independent sun. Scale each local approximation
  // from its original value, so time scrubbing never accumulates a tint.
  const lights=[sky,bounce,fill,skylight,shoreLight,glow].map(light=>({
    light,color:light.color.clone(),power:light.intensity
  }))
  const skyColor=opening.material.color.clone()
  climate?.onDaylight((ambient,direct)=>{
    opening.material.color.copy(skyColor).multiply(ambient)
    for(const {light,color,power} of lights){
      light.color.copy(color).multiply(ambient)
      light.intensity=power*(light===skylight?direct:1)
    }
  })
  const curtain=flowstone()
  const calcite=new T.MeshPhysicalMaterial({
    map:layers.calcite,normalMap:layers['calcite-normal'],
    roughnessMap:layers['calcite-surface'],aoMap:layers['calcite-surface'],
    clearcoat:.93,clearcoatRoughness:.39,
    clearcoatRoughnessMap:layers['calcite-surface'],clearcoatNormalMap:layers['calcite-normal'],
    vertexColors:true,side:T.DoubleSide
  })
  // Use the wet mask for coverage. A finer sample breaks the reflected
  // skylight up into small highlights on the water film between runnels.
  calcite.onBeforeCompile=shader=>{
    shader.uniforms.caveSky=daylight
    shader.fragmentShader='uniform vec3 caveSky;\n'+shader.fragmentShader
      .replace('#include <clearcoat_normal_fragment_maps>',`
        #include <clearcoat_normal_fragment_maps>
        vec3 film=texture2D(clearcoatNormalMap,vClearcoatNormalMapUv*2.83).xyz*2.-1.;
        clearcoatNormal=normalize(clearcoatNormal+tbn2*vec3(film.xy*2.35,0.));
      `)
      .replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        float deposit=texture2D(roughnessMap,vRoughnessMapUv*3.71).g;
        // Cross the runnels with finer mineral grain to interrupt long glints.
        float grain=texture2D(roughnessMap,vRoughnessMapUv.yx*vec2(1.87,.63)).g;
        float coverage=1.-smoothstep(.2,.36,.33*deposit+.67*grain);
        material.clearcoat*=.04+.96*coverage;
        material.roughness=mix(.76,material.roughness,coverage);
      `)
      .replace('#include <opaque_fragment>',`
        float wet=texture2D(roughnessMap,vRoughnessMapUv).b;
        vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),clearcoatNormal),viewMatrix);
        float sky=pow(max(0.,dot(ray,normalize(vec3(.81,.99,-.12)))),19.);
        float bounce=pow(max(0.,dot(ray,normalize(vec3(.84,-.36,.32)))),32.);
        outgoingLight+=caveSky*wet*wet*(.14+1.32*coverage)*(vec3(.86,.95,1.)*sky+vec3(.42,.56,.52)*bounce);
        #include <opaque_fragment>
      `)
  }
  group.add(new T.Mesh(curtain,calcite))
  const shore=mineral(0xe8edeb)
  group.add(new T.Mesh(gravelBeach(),shore))
  function scatter(geo,count,pose){
    const material=new T.MeshStandardMaterial({map:layers.gravel,roughness:.72})
    const m=new T.InstancedMesh(geo,material,count),o=new T.Object3D()
    for(let i=0;i<count;i++){
      const [x,y,z,w,h,d,c,tilt=0]=pose(i)
      o.position.set(x,y,z)
      o.scale.set(w,h,d)
      o.rotation.set(tilt,rand()*tau,0)
      o.updateMatrix()
      m.setMatrixAt(i,o.matrix)
      m.setColorAt(i,new T.Color(c).multiplyScalar(.55+.86*rand()))
    }
    group.add(m)
    return m
  }
  // Sample across the waterline in coordinates parallel to the shore.
  function bankPoint(){
    if(rand()<.32)return [4+rand()*3.8,rand()*6.4-2.2]
    const along=rand()*12-8,inward=rand()*4.1+2.9+.016*(along-1.1)**2
    return [(inward+along)*.707,(along-inward)*.707]
  }
  scatter(pebble(1,true),5600,()=>{
    const [x,z]=bankPoint(),r=.009+.056*rand()**3
    return [x,beach(x,z),z,r,r*(.5+.45*rand()),r*1.27,rand()<.36?0x918572:0xfffbef]
  })
  const stone=beachRock(.26,true),shoreStone=detailMaterial('limestone',{vertexColors:true})
  scatter(stone,85,()=>{
    const [x,z]=bankPoint(),r=.043+.27*rand()**4
    return [x,beach(x,z)-.13*r,z,r,r*.75,r*1.36,rand()<.38?0x879353:0xbdb9a2]
  }).material=shoreStone
  const drift=new T.InstancedMesh(pebble(1,true),detailMaterial('gravel'),860)
  const pose=new T.Object3D()
  let pebbleIndex=0
  shingle(drift.count,(x,y,z,w,h,d,yaw,roll,c)=>{
    pose.position.set(x,y,z)
    pose.scale.set(w,h,d)
    pose.rotation.set(0,yaw,roll,'YXZ')
    pose.updateMatrix()
    drift.setMatrixAt(pebbleIndex,pose.matrix)
    drift.setColorAt(pebbleIndex++,c)
  })
  group.add(drift)
  // Keep the original roof scatter independent of the beach.
  seed=1073599108
  const rocks=rootBoulders()
  group.add(rocks)
  // Retain the two former instance samples per rock for downstream families.
  for(let i=0;i<6;i++)rand()
  // Cluster fluted pendants around seepage points on the displaced roof.
  const clusters=Array.from({length:138},()=>[
    63+Math.floor(rand()*45),Math.floor(rand()*256),.07+.32*rand()**2
  ])
  for(let type=0;type<3;type++){
    const fang=pendant(type,true)
    const batch=scatter(fang,370,i=>{
      const [row,col,scale]=clusters[i%clusters.length]
      const k=(row+Math.floor(6*rand()-3))*257+(col+Math.floor(7*rand())+253)%256
      const p=v().fromBufferAttribute(wall,k)
      const s=scale*(.29+rand()*.77),length=s*(1+rand()**3*4)
      return [p.x,p.y-length,p.z,s,length+.22,s*(.7+rand()),0xe4d7b6,.06*sin(k)]
    })
    batch.material=rock
  }
  const leaf=foldedLeaf(),rimPoint=a=>rimSample(wall,a)
  const crowns=[]
  const branch=new T.MeshStandardMaterial({map:layers.bark,color:0x867159})
  for(let i=0;i<19;i++){
    const {twig,sites}=rimBranch(i,rand,rimPoint)
    group.add(new T.Mesh(twig,branch))
    crowns.push(...sites)
  }
  const leaves=scatter(leaf,1840,i=>crownPose(i,rand,crowns))
  leaves.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x182b09})
  // Preserve the wall clusters when canopy density changes.
  seed=857271764
  const rosettes=wallSockets(rand,wall)
  const foliage=new T.Mesh(mergePlants(rosettes.map(wallPlant)),
    new T.MeshStandardMaterial({...maps('pepper'),vertexColors:true,side:T.DoubleSide}))
  group.add(foliage)
  // Preserve the pose, yaw and pigment samples used before the rock scatter.
  for(let i=0;i<1120*4;i++)rand()
  // Small ledges along the foot of the wall, clear of the tunnel and beach.
  scatter(stone,140,()=>{
    const a=1.98+rand()*3.84,r=7.95+rand()*.45,s=.16+.72*rand()**3
    return [sin(a)*r,rand()*.64-.21,cos(a)*r,s,s*.66,s*1.3,0x848765]
  }).material=shoreStone
  const litter=scatter(fallenBlade(),115,i=>litterPose(i,rand))
  litter.material=new T.MeshStandardMaterial({...maps('pepper'),roughness:.48,vertexColors:true,side:T.DoubleSide})
  // Ferns follow the actual rim and stay outside the central light shaft.
  seed=5281
  const fringe=new T.InstancedMesh(rimFern(0,true),new T.MeshLambertMaterial({
    vertexColors:true,side:T.DoubleSide,emissive:0x070d02
  }),40)
  // Retain the original draws for the wildlife and water layers.
  for(let i=0;i<560;i++){
    const [x,y,z,w]=fringePose(i,rand,wall)
    const yaw=rand()*tau,tone=rand()
    if(i%14)continue
    pose.position.set(x*.995,y+.019,z*.995)
    pose.rotation.set(.26*sin(i),yaw,.25*cos(i))
    pose.scale.setScalar(.68+4.16*w)
    pose.updateMatrix()
    fringe.setMatrixAt(i/14,pose.matrix)
    fringe.setColorAt(i/14,new T.Color(.29+tone*.24,.34+tone*.24,.21+tone*.21))
  }
  group.add(fringe)
  const animate=waterAndWildlife(group,actions,rand,shore,rocks,rimPoint,daylight,climate?.beam)
  // Register the local mirror and lights on a layer shared with the main
  // camera. The exterior mirrors omit this water to prevent recursive draws.
  const materials=new Set()
  group.traverse(object=>{
    object.layers.set(3)
    const m=object.material
    if(!m||materials.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return
    materials.add(m)
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+':vault'
    m.onBeforeCompile=(shader,renderer)=>{
      compile.call(m,shader,renderer)
      // The vault blocks directional sunlight. The opening and water bounce
      // supply the direct illumination while the common hemisphere is dimmed.
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin
          .replace('getDirectionalLightInfo( directionalLight, directLight );',
            'getDirectionalLightInfo( directionalLight, directLight ); directLight.color=vec3(0.);'))
        .replace('#include <lights_fragment_end>', 'irradiance*=.34;\n#include <lights_fragment_end>')
    }
  })
  return {group,simple,update:animate}
}

// Partition only after registering the original meshes for the depth pass.
// The vault, tunnel, water and bed remain visible through the mouth.
// Lights stay registered and wildlife keeps animating behind the bend.
export function partitionChamber(group){
  const interior=new T.Group()
  interior.name='Chamber details'
  const rock=group.getObjectByName('Cenote passage').material
  for(const child of [...group.children]){
    if(!child.isMesh||child.isReflector||child.material===rock||
       child.geometry.type==='PlaneGeometry'||child.geometry.type==='CircleGeometry')continue
    interior.add(child)
  }
  group.add(interior)
  return interior
}
