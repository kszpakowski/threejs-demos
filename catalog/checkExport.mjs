import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createModel,disposeModel,models} from '@jungle/three-assets'
import {reviews,pendingReviews} from './visualReviews.js'
import {assess,rating,groups,groupFor,needsWork} from './quality.js'
import {prepareExport} from './export.js'

assert.deepEqual(Object.values(groups).flat().sort(),Object.keys(models).sort())
assert.deepEqual([...Object.keys(reviews),...pendingReviews].sort(),Object.keys(models).sort())
assert.equal(rating({id:'fish',version:'future'},100).score,null)
const start=new Vector3(),edge=new Vector3(),cross=new Vector3()
const flagged=[]
for(const id of Object.keys(models)){
  const model=createModel(id)
  const report=assess(model)
  if(pendingReviews.includes(id)){
    assert.equal(report.score,null,id)
    assert.equal(report.review,null,id)
  }else{
    const {photo,upper,lower,note}=reviews[id]
    assert(note.length>10&&[photo,upper,lower].every(v=>Number.isFinite(v)&&v>=0&&v<=100),id)
    assert.equal(report.score,Math.round((2*photo+upper+lower+report.technical)/5))
    assert(Number.isInteger(report.score)&&report.score>=0&&report.score<=100,id)
  }
  assert.equal(report.parts.reduce((sum,[,,max])=>sum+max,0),100)
  if(needsWork(report))flagged.push([id,report.score])
  const originals=new Map()
  model.traverseVisible(mesh=>{
    if(mesh.isMesh)originals.set(mesh,{...mesh.geometry.attributes,index:mesh.geometry.index})
  })
  prepareExport(model)
  assert.deepEqual(model.userData.catalog,{group:groupFor[id],quality:report.score,photorealism:reviews[id]?.photo??null,
    visualQuality:reviews[id]?(reviews[id].upper+reviews[id].lower)/2:null,exportQuality:report.technical,reviewSeed:reviews[id]?42:null,scoreVersion:2})
  let triangles=0
  for(const [mesh,source] of originals){
    const {index,attributes}=mesh.geometry
    assert(index&&attributes.position.count<=source.position.count,id)
    const keys=Object.keys(attributes)
    for(const key of keys)assert(['position','normal','color','uv'].includes(key))
    let out=0
    const src=source.index?.array
    const end=src?.length??source.position.count
    for(let i=0;i<end;i+=3){
      start.fromBufferAttribute(source.position,src?src[i]:i)
      edge.fromBufferAttribute(source.position,src?src[i+1]:i+1).sub(start)
      cross.fromBufferAttribute(source.position,src?src[i+2]:i+2).sub(start).cross(edge)
      if(!cross.lengthSq())continue
      triangles++
      for(let j=i;j<i+3;j++){
        const a=src?src[j]:j,b=index.array[out++]
        for(const key of keys){
          if(key==='normal')continue
          const size=attributes[key].itemSize
          for(let k=0;k<size;k++){
            assert.equal(source[key].array[a*size+k],attributes[key].array[b*size+k],id+' '+key)
          }
        }
        assert(Math.abs(edge.fromBufferAttribute(attributes.normal,b).length()-1)<1e-5,id)
      }
    }
    assert.equal(out,index.count,id)
  }
  assert.equal(triangles,report.triangles,id)
  disposeModel(model)
}
console.log('Verified groups, scores, normals, triangle order, UVs and vertex colors for all models.')
console.table(flagged.sort((a,b)=>(a[1]??Infinity)-(b[1]??Infinity)).map(([id,score])=>({id,score})))
