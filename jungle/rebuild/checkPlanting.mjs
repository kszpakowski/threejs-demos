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

// Check actual rendered instance origins on both displaced banks.
const group=new Group(),matrix=new Matrix4(),roots=new Map()
gorge(group)
for(const kind of ['fern','heart']){
  const mesh=group.getObjectByName('Cascade '+kind)
  assert.equal(mesh.geometry.userData.profile,kind)
  assert(mesh.count>0)
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    const key=new Vector3().setFromMatrixPosition(matrix).toArray().join(',')
    const root=roots.get(key)??{kind,count:0}
    assert.equal(root.kind,kind,'Mixed foliage at '+key)
    root.count++
    roots.set(key,root)
  }
}
const counts=[...roots.values()].map(root=>root.count)
assert(counts.every(count=>count===5||count===10))
assert(counts.includes(5),'No separately anchored neighboring rosettes')
console.log({bare,roots:roots.size,paired:counts.filter(count=>count===5).length/2})
