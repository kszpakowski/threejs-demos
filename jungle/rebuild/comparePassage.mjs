// Compare like-for-like runs. Keep first visits in a separate table even if
// one revision has no shader compilation on those visits.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

const dirs=process.argv.slice(2)
assert.equal(dirs.length,2,'Usage: node jungle/rebuild/comparePassage.mjs BEFORE AFTER')
const read=(dir,name)=>JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
const meta=dirs.map(dir=>read(dir,'meta'))
for(const key of ['gpu','viewport','buffer','browser','quality'])assert.deepEqual(meta[0][key],meta[1][key],key)
console.log('Ready (ms)',meta.map(m=>Math.round(m.ready)))
const groups=new Map()
const totals=new Map()
const routes=[[],[]]
function collect(map,name,pair){
  if(!map.has(name))map.set(name,[[],[]])
  pair.forEach((v,j)=>map.get(name)[j].push(measure(v.frames)))
}
function measure(frames){
  const intervals=frames.slice(1).map((f,i)=>f.now-frames[i].now)
  return {intervals,compiled:frames.reduce((n,f)=>n+(f.compileShader||0),0)}
}
function summarize(samples){
  const dt=samples.flatMap(s=>s.intervals).sort((a,b)=>a-b)
  const n=dt.length,total=dt.reduce((a,b)=>a+b,0)
  return [
    (1000*n/total).toFixed(1),
    ((dt[Math.floor((n-1)/2)]+dt[Math.floor(n/2)])/2).toFixed(1),
    Math.round(dt[Math.ceil(n*.95)-1]),Math.round(dt.at(-1)),
    samples.reduce((n,s)=>n+s.compiled,0),n,dt.filter(d=>d>100).length
  ]
}
for(let i=1;i<=23;i++){
  const pair=dirs.map(dir=>read(dir,String(i).padStart(2,'0')))
  for(const key of ['from','to','mode','settings'])assert.deepEqual(pair[0][key],pair[1][key],key+' '+i)
  const {from,to,mode}=pair[0]
  for(const {frames} of pair){
    assert(frames.length>1&&!frames.at(-1).moving)
    assert(frames.every(f=>f.screen===1))
  }
  for(const axis of ['x','y','z'])assert(Math.abs(pair[0].frames.at(-1)[axis]-pair[1].frames.at(-1)[axis])<1e-5)
  const phase=[1,2,4,5,6,7].includes(i)?'first':mode
  const name=phase+' '+from+' → '+to
  collect(groups,name,pair)
  if(phase==='full'||phase==='first'){
    pair.forEach((v,j)=>routes[j].push(v))
    collect(totals,'all',pair)
    collect(totals,phase+(to==='cenote-a'?' in':' out'),pair)
  }
}
function counters(runs){
  const frames=runs.flatMap(r=>r.frames)
  const result={}
  for(const key of ['compileShader','bufferData','texImage2D','texSubImage2D']){
    result[key]=frames.reduce((n,f)=>n+(f[key]||0),0)
  }
  result.maxWait=Math.round(Math.max(...runs.map(r=>r.frames[0].start-r.t)))
  return result
}
console.table(routes.map(counters))
function region({x,z}){
  return x>.001?'east':z>=-5?'pool':z>=-12?'arch':'deep'
}
function work(runs,area){
  const samples=runs.flatMap(r=>r.frames.slice(0,-1).filter(f=>region(f)===area))
  const median=key=>{
    const values=samples.map(f=>f[key]).sort((a,b)=>a-b)
    return (values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2
  }
  return {area,n:samples.length,calls:median('calls'),triangles:median('triangles')}
}
console.table(['east','pool','arch','deep'].flatMap(area=>routes.map(r=>work(r,area))))
console.log('| Route | Runs | FPS | p50 ms | p95 ms | Max ms | compileShader | N | >100 ms |')
console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
for(const [name,[before,after]] of [...groups,...totals]){
  const a=summarize(before),b=summarize(after)
  console.log('| '+[name,before.length,...a.map((v,i)=>v+' → '+b[i])].join(' | ')+' |')
}
