import {strict as assert} from 'node:assert'
import * as T from 'three'
import {bridgeOrbit,bridgeOrbits} from './bridgeCamera.js'
import {zones} from './cameras.js'
import {flight} from './travel.js'
import {crossing} from './span.js'
import {forest} from './forest.js'
import {banks} from './banks.js'
import {gorge} from './gorge.js'
import {layers} from './surfaceMaps.js'
import {blockout} from './layout.js'

const bridge=new T.Group(),land=new T.Group(),trees=new T.Group()
const load=T.TextureLoader.prototype.load
try{
  T.TextureLoader.prototype.load=()=>new T.Texture()
  for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
  crossing(bridge)
  const trails=banks(land)
  forest(trees,()=>{},gorge(land),trails)
}finally{
  T.TextureLoader.prototype.load=load
}

// Include the wide near plane and the gap between samples. Add a separate
// allowance for the moving span, whose deflection is tested by checkSuspension.
const cells=new Map(),cell=(x,y,z)=>x+64*y+4096*z
const region=new T.Box3(new T.Vector3(-10,4,-8.6),new T.Vector3(10,10,21))
const box=new T.Box3(),face=new T.Triangle(),matrix=new T.Matrix4()
const errors=new Map()
for(const [name,group] of [['bridge',bridge],['banks',land],['forest',trees],['proxy',blockout()]]){
  group.updateMatrixWorld()
  group.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry,p=g.attributes.position
    const radius=.2+(g.attributes.plankX ? .24 : 0)
    const expanded=bridgeOrbits.map(b=>b.clone().expandByScalar(radius))
    const label=name+' '+(mesh.name||mesh.parent.name||g.type)
    g.computeBoundingBox()
    for(let k=0;k<(mesh.isInstancedMesh?mesh.count:1);k++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(k,matrix)
      else matrix.identity()
      matrix.premultiply(mesh.matrixWorld)
      if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(region))continue
      const vertex=(v,i)=>v.fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(matrix)
      for(let j=0;j<(g.index??p).count;j+=3){
        vertex(face.a,j)
        vertex(face.b,j+1)
        vertex(face.c,j+2)
        box.setFromPoints([face.a,face.b,face.c])
        if(!box.intersectsBox(region))continue
        for(const [i,b] of expanded.entries()){
          if(b.intersectsBox(box)&&b.intersectsTriangle(face))errors.set('orbit '+(i+1)+' '+label,face.a.toArray())
        }
        const {min,max}=box.expandByScalar(radius)
        const entry={tri:face.clone(),radius,label}
        for(let x=Math.floor(min.x);x<=max.x;x++)
          for(let y=Math.floor(min.y);y<=max.y;y++)
            for(let z=Math.floor(min.z);z<=max.z;z++){
              const id=cell(x,y,z)
              if(!cells.has(id))cells.set(id,[])
              cells.get(id).push(entry)
            }
      }
    }
  })
}
const near=new T.Vector3()
let minWater=Infinity
for(const [i,shot] of zones.bridge.entries()){
  const starts=[new T.Vector3(...shot[1])]
  for(const x of [-50,50])for(const y of [-50,50])for(const z of [-50,50]){
    const p=new T.Vector3(x,y,z),aim=p.clone().addScalar(1)
    bridgeOrbit(p,aim,shot)
    assert(aim.sub(p).distanceTo(new T.Vector3(1,1,1))<1e-8)
    starts.push(p)
  }
  for(const start of starts)assert(bridgeOrbits[i].containsPoint(start))
  // Retarget at either side of the span and over the open water.
  for(const via of zones.bridge){
    if(shot===via)continue
    const c=new T.PerspectiveCamera(shot[3])
    c.position.copy(starts[0])
    const move=flight(c,new T.Vector3(...shot[2]),null,via)
    const {duration}=move(0)
    for(const t of [.15,.25,.35,.45,.55,.65,.75,.85]){
      move(t*duration)
      starts.push(c.position.clone())
    }
  }
  for(const start of starts)for(const end of [...zones.bridge,zones.station[0],zones.terraces[0],zones.wreck[0]]){
    const c=new T.PerspectiveCamera(shot[3],1,.055,135)
    c.position.copy(start)
    const move=flight(c,new T.Vector3(...shot[2]),null,end)
    const prev=start.clone()
    for(let ms=0;ms<4000;ms+=4){
      const {done}=move(ms),p=c.position
      if(!region.containsPoint(p)){
        assert(!zones.bridge.includes(end))
        break
      }
      assert(p.distanceTo(prev)<.14)
      // The pool is at zero and the highest cascade entry is at 5.63 m.
      minWater=Math.min(minWater,p.y-.2-(p.z<0?5.8:.15))
      prev.copy(p)
      const id=cell(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z))
      for(const {tri,radius,label} of cells.get(id)??[]){
        if(tri.closestPointToPoint(p,near).distanceTo(p)<radius){
          errors.set((i+1)+' to '+end[0]+' '+label,[...start.toArray(),...p.toArray()].map(n=>n.toFixed(2)).join(' '))
          break
        }
      }
      if(done)break
    }
  }
}
assert.equal(errors.size,0,JSON.stringify([...errors]))
assert(minWater>0)
console.log('Verified eight bridge orbits, routes and redirects. Minimum water clearance (m)',minWater)
