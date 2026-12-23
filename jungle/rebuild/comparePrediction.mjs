// Re-run the recorded filter timeline. Future samples are used only for
// scoring. Interpolation estimates target motion between webcam exposures.
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {oneEuro} from './oneEuro.js'
import {headPrediction,presentationLead} from './headPrediction.js'
import {replayTracking} from './replayTracking.mjs'

const session=JSON.parse(readFileSync(process.argv[2],'utf8'))
replayTracking(session)
const {samples,filters,frames}=session
const vector=a=>new Vector3().fromArray(a)
const formula=headPrediction(),filter=oneEuro()
const out=new Vector3(),projected=new Vector3()
let frameMs=1000/60,stepId=0,index=0
const errors=[]
for(const frame of frames){
  const dt=frame.intervalMs
  if(dt>=5&&dt<=40)frameMs+=.1*(dt-frameMs)
  while(stepId<(frame.filterId??0)){
    const step=filters[stepId++]
    if(stepId===1||filters[stepId-2].settled||Math.abs(filters[stepId-2].ms+step.elapsedMs-step.ms)>.001){
      out.fromArray(step.input)
      filter.restore(step.oneEuro)
    }
    formula.restore(step.prediction,step.ms)
    const extraMs=presentationLead(frameMs,step.lateral)
    formula.project(vector(step.goal),step.ms,projected,step.limit,extraMs,presentationLead(frameMs,step.depth,8))
    filter.update(out,projected,step.elapsedMs,step.lateral,step.depth,step.limit)
    if(step.settled)out.fromArray(step.output)
  }
  if(!stepId||!frame.sampleId||frame.suspended)continue
  const time=frame.ms
  while(index+1<samples.length&&samples[index+1].ms<=time)index++
  const a=samples[index],b=samples[index+1]
  if(!a?.target||!b?.target||time<a.ms||b.ms-a.ms>100)continue
  const target=vector(a.target).lerp(vector(b.target),(time-a.ms)/(b.ms-a.ms))
  errors.push([vector(frame.requested).distanceTo(target)*1000,out.distanceTo(target)*1000])
}
if(!errors.length)throw Error('No comparable frames')
function stats(i){
  const sorted=errors.map(row=>row[i]).sort((a,b)=>a-b)
  return {meanMm:sorted.reduce((a,b)=>a+b)/sorted.length,p95Mm:sorted[Math.floor(sorted.length*.95)],maxMm:sorted.at(-1)}
}
console.log({frames:errors.length,recorded:stats(0),candidate:stats(1)})
