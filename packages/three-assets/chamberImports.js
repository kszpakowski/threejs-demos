import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {detailMaterial} from './detailMaps.js'
import {maps} from './maps.js'
import {calciteField} from './calcite.js'
import {caveVault} from './caveVault.js'
import {bedLevel} from './cenoteStone.js'
import {
  chamberShell,passageShell,flowstone,gravelBeach,foldedLeaf,rimSample,rimBranch,
  wallSockets,crownPose,rosettePose,litterPose,fringePose,poolSheet,poolBed,poolExtension
} from './chamberGeometry.js'

const options={side:T.DoubleSide,vertexColors:true}
function add(parent,geometry,material){
  if(!geometry.attributes.color){
    const white=new Float32Array(geometry.attributes.position.count*3).fill(1)
    geometry.setAttribute('color',new T.BufferAttribute(white,3))
  }
  parent.add(new T.Mesh(geometry,material))
}

function rock(kind,color){
  const material=detailMaterial(kind,{...options,color})
  for(const map of [material.map,material.normalMap,material.roughnessMap])map.wrapT=T.RepeatWrapping
  return material
}

// Bake the scene wet field into standard roughness. The live reflected light
// and animated water caustics remain in the scene.
let mineral
function calcite(){
  const size=256
  mineral??=calciteField(size)
  function texture(bytes,packed=false){
    const data=new Uint8Array(4*size*size)
    for(let i=0;i<size*size;i++){
      const k=3*(i%size+(size-1-Math.floor(i/size))*size)
      const wet=bytes[k+2]/255
      data.set([bytes[k],packed?194*(1-wet)+bytes[k+1]*wet:bytes[k+1],packed?0:bytes[k+2],255],4*i)
    }
    const map=new T.DataTexture(data,size,size)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.generateMipmaps=true
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.needsUpdate=true
    return map
  }
  const map=texture(mineral.color),orm=texture(mineral.surface,true)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({...options,map,normalMap:texture(mineral.normal),
    aoMap:orm,metalnessMap:orm,roughnessMap:orm})
}

// The original shelf dives far below the floor where nobody can see it.
// Keep all surface samples down to the pool bed, including the wet fringe.
function shelf(){
  const geometry=gravelBeach(),p=geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,Math.max(bedLevel,p.getY(i)))
  const indices=[],index=geometry.index.array
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    if(Math.max(p.getY(a),p.getY(b),p.getY(c))>bedLevel)indices.push(a,b,c)
  }
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  // Drop the submerged vertices orphaned by clipping before framing the model.
  return mergeVertices(geometry,1e-6)
}

// Replay the Jungle instance stream from the first draw of each family.
// Consume yaw and tint even for skipped instances so the chosen socket keeps
// the same leaf transforms when it is separated from the other plants.
function foliage(parent,id,variant){
  let seed
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const leaf=foldedLeaf(),uv=leaf.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i))
  const leaves=[]
  function scatter(count,pose,select){
    for(let i=0;i<count;i++){
      const [x,y,z,w,h,d,c,tilt=0]=pose(i)
      const yaw=rand()*2*Math.PI,tint=.55+.86*rand()
      if(!select(i))continue
      const g=leaf.clone().scale(w,h,d).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,yaw,0))).translate(x,y,z)
      const color=new T.Color(c).multiplyScalar(tint),attr=g.attributes.color
      for(let j=0;j<attr.count;j++){
        const s=attr.getX(j)
        attr.setXYZ(j,s*color.r,s*color.g,s*color.b)
      }
      leaves.push(g)
    }
  }
  if(id==='floatingLeaf'){
    seed=1824651617
    scatter(115,i=>litterPose(i,rand),i=>i===variant)
  }else{
    const wall=chamberShell().attributes.position
    if(id==='rimBranch'){
      seed=944348691
      const crowns=[]
      for(let i=0;i<19;i++){
        const {twig,limb}=rimBranch(i,rand,a=>rimSample(wall,a))
        if(i===variant)add(parent,twig,new T.MeshStandardMaterial({...options,...maps('bark'),color:0x867159}))
        for(let j=4;j<=10;j++)crowns.push(limb.getPointAt(j/10))
      }
      scatter(1840,i=>crownPose(i,rand,crowns),i=>Math.floor(i%crowns.length/7)===variant)
    }else if(id==='wallRosette'){
      seed=857271764
      const sockets=wallSockets(rand,wall)
      scatter(1120,i=>rosettePose(i,rand,sockets),i=>i%sockets.length===variant)
    }else if(id==='rimFern'){
      seed=5281
      // A column spans three roof rows. Take one shared attachment point.
      scatter(560,i=>fringePose(i,rand,wall),i=>Math.floor(i/14)===variant&&i%3===0)
    }else throw new RangeError('Unknown chamber model '+id)
  }
  add(parent,mergeGeometries(leaves),new T.MeshStandardMaterial({...options,...maps('pepper')}))
}

export function buildChamberImport(local,id,{variant=0}={}){
  switch(id){
    case 'caveVault': {
      const vault=caveVault(),uv=vault.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*5)
      add(local,vault,rock('flowstone',0x948f80))
      break
    }
    case 'passageShell':add(local,passageShell(chamberShell(),caveVault()),rock('flowstone',0xeee5ce));break
    case 'chamberShell':add(local,chamberShell(),rock('flowstone',0xeee5ce));break
    case 'flowstone':add(local,flowstone(384,96),calcite());break
    case 'gravelBeach':add(local,shelf(),rock('gravel',0xe8edeb));break
    case 'cenotePool': {
      const surface=rock('gravel',0x328c84)
      Object.assign(surface,{transparent:true,opacity:.58,depthWrite:false,roughness:.21})
      surface.normalScale.setScalar(.23)
      add(local,poolSheet().rotateX(-Math.PI/2),surface)
      add(local,poolBed(),rock('gravel',0x507765))
      const extension=poolExtension(rock('gravel',0x183630))
      extension.updateMatrix()
      add(local,extension.geometry.applyMatrix4(extension.matrix),extension.material)
      break
    }
    default:foliage(local,id,variant)
  }
}
