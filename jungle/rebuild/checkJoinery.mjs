import {strict as assert} from 'node:assert'
import {Group,Texture,Triangle,Vector3} from 'three'
import {crossing} from './span.js'
import {layers} from './surfaceMaps.js'

for(const key of ['wood','wood-normal','wood-surface'])layers[key]=new Texture()
const scene=new Group(),bridge=crossing(scene)
const {position,plankX,timberPoint}=scene.children.find(o=>o.geometry.attributes.timberPoint).geometry.attributes
const boards=new Set(plankX.array.filter(x=>Math.abs(x)<6))
assert.equal(boards.size,60)
assert.equal([...boards].filter(x=>Math.abs(x)>5.58).length,4)
const site=new Vector3(),nearest=new Vector3(),tri=new Triangle()
for(const x of [-6,6])for(const z of [-0.71,0.71]){
  site.set(x,0,z)
  let radius=0,distance=Infinity
  // Bound the tapered post over the entire height of the planks by
  // intersecting its sloping edges at the bottom of the deck envelope.
  for(let i=0;i<position.count;i+=3){
    const anchor=plankX.getX(i)
    if(Math.abs(anchor-x)>0.42)continue
    tri.setFromAttributeAndIndices(position,i,i+1,i+2)
    if(timberPoint.getW(i)){
      if(tri.a.z*z<0)continue
      const points=[tri.a,tri.b,tri.c]
      for(const a of points)for(const b of points){
        if(a.y>=5||b.y<=5)continue
        nearest.lerpVectors(a,b,(5-a.y)/(b.y-a.y))
        radius=Math.max(radius,Math.hypot(nearest.x-x,nearest.z-z))
      }
    }else{
      for(const p of [tri.a,tri.b,tri.c]){
        assert(p.y>5)
        p.y=0
      }
      tri.closestPointToPoint(site,nearest)
      const d=site.distanceTo(nearest)
      if(d<0.16)assert(Math.abs(anchor)>=5.81,'Cut sits outside fixed suspension region')
      if(Number.isFinite(d))distance=Math.min(distance,d)
    }
  }
  assert(radius>0.12)
  console.log({x,z,radius,distance})
  assert(distance>radius&&distance-radius<0.009)
}
bridge.cross()
bridge.update(4.3)
assert(bridge.state[40]<-0.08)
