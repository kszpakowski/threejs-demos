import * as T from 'three'
import {catalogPalm} from '../../jungle/rebuild/catalogPlants.js'
import {createModel} from '@jungle/three-assets'
import assert from 'node:assert/strict'
const original=createModel('palm',{seed:181,height:8.39,length:4,count:23,bend:.33,coconuts:0,
  fibres:.54,spread:1.04,dry:.86,color:'#56762f'})
const scene=new T.Group()
catalogPalm(scene,1.32,2.52,-4.32,8.39,4,23,.33,181)
for(const [id,m] of scene.children[0].children.entries()){
  if(!m.material.alphaTest)continue
  const g=m.geometry,base=original.children[id].geometry
  const {position,uv,normal,color}=g.attributes
  for(const a of [position,uv,normal,color]){
    assert.equal(a.count,position.count)
    assert(a.array.every(Number.isFinite))
  }
  const tri=new T.Triangle()
  for(let f=0;f<g.index.count;f+=3){
    tri.setFromAttributeAndIndices(position,g.index.getX(f),g.index.getX(f+1),g.index.getX(f+2))
    assert(tri.getArea()>1e-10)
  }
  let anchors=0
  for(let i=0;i<base.attributes.position.count;i++){
    if(base.attributes.uv.getY(i)!==0)continue
    for(let k=0;k<3;k++)assert.equal(position.array[i*3+k],base.attributes.position.array[i*3+k])
    anchors++
  }
  console.log({id,anchors,source:base.attributes.position.count,installed:position.count,addedTriangles:(g.index.count-base.index.count)/3})
}
