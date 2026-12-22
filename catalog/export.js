import {BufferAttribute,Vector3} from 'three'
import {assess,groupFor} from './quality.js'

// Only call on a fresh, export-only model. Reuse an index only when every
// exported attribute matches exactly, including normals and UV seams.
function compact(g){
  for(const key of Object.keys(g.attributes)){
    if(!['position','normal','uv','color'].includes(key))g.deleteAttribute(key)
  }
  const attrs=Object.values(g.attributes)
  const {position,normal}=g.attributes
  const indices=g.index?.array
  const count=indices?.length??position.count
  const lookup=new Map(),vertices=[],faces=[]
  const remap=new Int32Array(position.count).fill(-1)
  const next=new Int32Array(position.count).fill(-1)
  function match(a,b){
    for(const {array,itemSize:n} of attrs){
      for(let j=0;j<n;j++)if(array[a*n+j]!==array[b*n+j])return false
    }
    return true
  }
  function index(i){
    if(remap[i]!==-1)return remap[i]
    // A hash collision only adds a comparison. It cannot merge distinct vertices.
    let hash=0
    for(const {array,itemSize:n} of attrs){
      for(let j=0;j<n;j++)hash=Math.imul(hash^(array[i*n+j]*1e6),16777619)
    }
    const first=lookup.get(hash)??-1
    for(let k=first;k!==-1;k=next[k]){
      if(match(i,k))return remap[i]=remap[k]
    }
    next[i]=first
    lookup.set(hash,i)
    return remap[i]=vertices.push(i)-1
  }
  const origin=new Vector3(),face=new Vector3(),edge=new Vector3(),n=new Vector3()
  for(let i=0;i<count;i+=3){
    const a=indices?indices[i]:i,b=indices?indices[i+1]:i+1,c=indices?indices[i+2]:i+2
    origin.fromBufferAttribute(position,a)
    face.fromBufferAttribute(position,b).sub(origin)
    face.cross(edge.fromBufferAttribute(position,c).sub(origin))
    if(face.lengthSq()===0)continue
    for(const k of [a,b,c]){
      if(remap[k]===-1){
        n.fromBufferAttribute(normal,k)
        if(n.lengthSq()===0)n.copy(face)
        n.normalize()
        normal.setXYZ(k,n.x,n.y,n.z)
      }
      faces.push(index(k))
    }
  }
  if(!faces.length)throw Error('Empty export mesh')
  for(const [name,attr] of Object.entries(g.attributes)){
    const {array,itemSize:n,normalized}=attr
    const values=new array.constructor(vertices.length*n)
    for(let i=0;i<vertices.length;i++){
      for(let j=0;j<n;j++)values[i*n+j]=array[vertices[i]*n+j]
    }
    g.setAttribute(name,new BufferAttribute(values,n,normalized))
  }
  g.clearGroups()
  g.setIndex(faces)
  g.boundingBox=null
  g.boundingSphere=null
}

export function prepareExport(root){
  const id=root.userData.preset.id
  const report=assess(root)
  const seen=new Set()
  let part=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    part++
    if(!mesh.name)mesh.name=id+'_'+part
    if(!seen.has(mesh.geometry)){
      compact(mesh.geometry)
      seen.add(mesh.geometry)
    }
  })
  root.userData.catalog={group:groupFor[id],quality:report.score,photorealism:report.photo,
    visualQuality:report.visual,exportQuality:report.technical,reviewSeed:report.review?42:null,scoreVersion:2}
  return root
}
