import assert from 'node:assert/strict'
import { Group,Matrix4,Vector3 } from 'three'
import { branchPlan,fork } from './crowns.js'
import { gorge } from './gorge.js'

let seed=2983
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const plans=Array.from({length:200},()=>branchPlan(12,rnd))
const bare=plans.filter(plan=>!plan.length).length
assert(bare>10&&bare<80)
assert.equal(new Set(plans.map(plan=>plan.length)).size,5)
const starts=plans.filter(plan=>plan.length).map(plan=>plan[0].t)
assert(Math.min(...starts)<0.4&&Math.max(...starts)>0.68)
const forks=new Set(),directions=new Set()
for(const plan of plans){
  for(const [i,{t,a,tilt,length}] of plan.entries()){
    assert(t>=0.32&&t<0.92)
    if(i){
      assert(t>plan[i-1].t)
      directions.add(Math.sign(a-plan[i-1].a))
    }
    let primary=0,secondary=0
    fork([()=>secondary++,()=>primary++],()=>{},null,rnd,new Vector3(1,t*12,0),a,tilt,length,0.2)
    assert.equal(primary,1)
    forks.add(secondary)
  }
}
assert.deepEqual(forks,new Set([1,2]))
assert.equal(directions.size,2)

// A continuous near branch must reach the same crown sockets as the
// instanced distant branches, for both single and paired shoots.
for(const a of [0,Math.PI/2]){
  const ends=limbs=>{
    const sockets=[]
    fork(limbs,(_,x,y,z)=>sockets.push(new Vector3(x,y,z)),0x665339,()=>0,
      new Vector3(),a,.83,2.4,.28)
    return sockets
  }
  const expected=ends([()=>{},()=>{}])
  let geometry
  assert.deepEqual(ends({grown:g=>geometry=g}),expected)
  const p=geometry.attributes.position
  assert(p.array.every(Number.isFinite))
  for(const socket of expected){
    let gap=Infinity
    for(let i=0;i<p.count;i++)gap=Math.min(gap,socket.distanceTo(new Vector3().fromBufferAttribute(p,i)))
    assert(gap<.012,'Disconnected shoot')
  }
  geometry.dispose()
}

// Check actual rendered instance origins on both displaced banks.
const group=new Group(),matrix=new Matrix4(),roots=new Map()
gorge(group)
// Each heart petiole starts inside the crown, on a ring at a different
// height. Recover the shared root from the installed crown transforms.
const crowns=group.getObjectByName('Cascade heart crowns')
assert(crowns.count>0)
const sockets=Array.from({length:crowns.count},(_,i)=>{
  crowns.getMatrixAt(i,matrix)
  const origin=new Vector3().setFromMatrixPosition(matrix)
  return {origin,inverse:matrix.clone().invert(),tiers:[]}
})
for(const kind of ['fern','heart']){
  const mesh=group.getObjectByName('Cascade '+kind)
  assert.equal(mesh.geometry.userData.profile,kind)
  assert(mesh.count>0)
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    let origin=new Vector3().setFromMatrixPosition(matrix)
    if(kind==='heart'){
      const matches=sockets.filter(({inverse})=>{
        const local=origin.clone().applyMatrix4(inverse)
        return Math.abs(Math.hypot(local.x,local.z)-.029)<1e-5&&
          local.y>=-1e-5&&local.y<=.08301
      })
      assert.equal(matches.length,1,'Petiole must meet one crown')
      const socket=matches[0]
      socket.tiers.push(origin.clone().applyMatrix4(socket.inverse).y)
      origin=socket.origin
    }
    const key=origin.toArray().join(',')
    const root=roots.get(key)??{kind,count:0}
    assert.equal(root.kind,kind,'Mixed foliage at '+key)
    root.count++
    roots.set(key,root)
  }
}
for(const {tiers} of sockets){
  assert(tiers.length===5||tiers.length===10)
  tiers.forEach((y,i)=>assert(Math.abs(y-.083*i/(tiers.length-1))<1e-5,'Wrong petiole tier'))
}
const counts=[...roots.values()].map(root=>root.count)
assert(counts.every(count=>count===5||count===10))
assert(counts.includes(5),'No separately anchored neighboring rosettes')
console.log({bare,roots:roots.size,paired:counts.filter(count=>count===5).length/2})
