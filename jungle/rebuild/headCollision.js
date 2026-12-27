import {twigRadius} from './plantContact.js'
import {Box3,Matrix4,Triangle,Vector3} from 'three'

// Cache only nearby world triangles. The neighbourhood follows the untracked
// orbit eye. Rebuild changed meshes independently of static architecture.
export function headCollision(walking=false){
  const center=new Vector3(Infinity,0,0)
  const region=new Box3(),bounds=new Box3(),matrix=new Matrix4()
  const axis=new Vector3(),triangle=new Triangle(),entries=new WeakMap()
  let generation=0
  const active=[]
  function collect(mesh){
    if(!mesh.isMesh||mesh.userData.crownBatch||mesh.isReflector||mesh.material?.visible===false)return
    if(walking&&(mesh.userData.flexible||mesh.userData.mobile))return
    const g=mesh.geometry,p=g.attributes.position
    if(!p)return
    const instances=mesh.instanceMatrix
    const padding=g.attributes.plankX ? .24 : (mesh.userData.headClearance??0)
    let record=entries.get(mesh)
    const version=p.version??p.data?.version
    if(!record||record.generation!==generation||record.geometry!==g||
       record.position!==p||record.index!==g.index||record.indexVersion!==g.index?.version||
       record.start!==g.drawRange.start||record.length!==g.drawRange.count||
       record.version!==version||record.instanceVersion!==instances?.version||
       record.count!==mesh.count||!record.world.equals(mesh.matrixWorld)){
      record={geometry:g,position:p,index:g.index,indexVersion:g.index?.version,
        start:g.drawRange.start,length:g.drawRange.count,world:mesh.matrixWorld.clone(),version,generation,
        instanceVersion:instances?.version,count:mesh.count,faces:[],padding}
      entries.set(mesh,record)
      if(!g.boundingBox||version)g.computeBoundingBox()
      const area=region.clone().expandByScalar(padding)
      const index=g.index
      const radius=walking&&g.attributes.branchRadius
      const thin=i=>radius.getX(index?index.getX(i):i)<=twigRadius
      const vertex=(v,i)=>v.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(matrix)
      for(let j=0;j<(instances?mesh.count:1);j++){
        if(instances){
          mesh.getMatrixAt(j,matrix)
          matrix.premultiply(mesh.matrixWorld)
          if(walking&&mesh.userData.branch&&axis.setFromMatrixColumn(matrix,0).length()<=twigRadius)continue
        }else matrix.copy(mesh.matrixWorld)
        if(!bounds.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(area))continue
        const end=Math.min((index??p).count,g.drawRange.start+g.drawRange.count)
        for(let i=g.drawRange.start;i+2<end;i+=3){
          if(radius&&thin(i)&&thin(i+1)&&thin(i+2))continue
          vertex(triangle.a,i)
          vertex(triangle.b,i+1)
          vertex(triangle.c,i+2)
          if(area.intersectsTriangle(triangle))record.faces.push(triangle.clone())
        }
      }
    }
    if(record.faces.length)active.push(record)
  }

  const swept=new Box3(),expanded=new Box3(),end=new Vector3()
  function blocked(lens,paths,t,water){
    swept.copy(lens)
    for(const path of paths){
      swept.expandByPoint(end.copy(lens.min).addScaledVector(path,t))
      swept.expandByPoint(end.copy(lens.max).addScaledVector(path,t))
    }
    if(swept.min.y<water)return true
    for(const {faces,padding} of active){
      expanded.copy(swept).expandByScalar(padding)
      for(const face of faces)if(expanded.intersectsTriangle(face))return true
    }
    return false
  }

  // Every prefix includes the complete eye and near plane, even if a
  // thin wall is between two clear endpoints. A single fraction preserves
  // the direction of diagonal movements in every camera orientation.
  return function sweep(root,eye,paths,lens,water=-Infinity){
    // Retain a separate 9.5 cm eye margin even for a very narrow frustum.
    lens.expandByPoint(end.copy(eye).addScalar(.095))
    lens.expandByPoint(end.copy(eye).addScalar(-.095))
    const reach=Math.max(...paths.map(v=>v.length()))+Math.max(lens.min.distanceTo(eye),lens.max.distanceTo(eye))
    if(region.isEmpty()||center.distanceTo(eye)+reach>region.max.x-center.x){
      center.copy(eye)
      region.set(eye,eye).expandByScalar(Math.max(.9,reach+(walking?.54:.18)))
      generation++
    }
    active.length=0
    root.updateMatrixWorld()
    root.traverseVisible(collect)
    if(!blocked(lens,paths,1,water))return 1
    let lo=0,hi=1
    for(let i=0;i<10;i++){
      const mid=(lo+hi)/2
      if(blocked(lens,paths,mid,water))hi=mid
      else lo=mid
    }
    return lo
  }
}

// High-water envelopes for shader-displaced surfaces.
export function waterLevel(shot,eye){
  const key=shot[4]
  if(key?.startsWith('cenote-'))return .04
  if(key?.startsWith('terraces-'))return 6.107
  if(!key)return eye.z<.44?5.8:.15
  return -Infinity
}
