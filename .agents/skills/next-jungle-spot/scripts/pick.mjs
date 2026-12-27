import {execFileSync} from 'node:child_process'
import {existsSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [route,step]=process.argv.slice(2)
const {frames}=JSON.parse(execFileSync(process.execPath,['jungle/rebuild/photoWalk.mjs','--list-frames']))
const stops=new Map()
for(const f of frames){
  const match=/^paths\/([^/]+)\/(\d+)-(forward|reverse)-/.exec(f.file)
  if(!match)continue
  const [,path,id,direction]=match
  const key=path+'-'+id
  if(!stops.has(key))stops.set(key,{path,id,key})
  stops.get(key)[direction]=f
}
const aliases={'003':'bridge-003','004':'bridge-004','station-002':'station-trail-002',
  'west-007':'west-descent-007','west-017':'west-descent-017'}
const reviewed=readdirSync('photo-walk').filter(d=>existsSync(join('photo-walk',d,'REVIEW.md')))
  .map(d=>stops.get(aliases[d]??d)).filter(Boolean)
const eye=s=>s.forward.eye
const dist=(a,b)=>Math.hypot(...eye(a).map((v,i)=>v-eye(b)[i]))
const neighbor=(s,offset)=>stops.get(s.path+'-'+String(Number(s.id)+offset).padStart(3,'0'))
const ready=s=>s?.forward&&s.reverse
const candidates=[]
for(const s of stops.values()){
  if(route&&s.path!==route)continue
  const prev=neighbor(s,-1),next=neighbor(s,1)
  if(![prev,s,next].every(ready))continue
  const gap=Math.min(...reviewed.map(r=>dist(r,s)))
  if(!step&&gap<8)continue
  const cosine=(dist(prev,s)**2+dist(s,next)**2-dist(prev,next)**2)/(2*dist(prev,s)*dist(s,next))
  const turn=180-Math.acos(Math.max(-1,Math.min(1,cosine)))*180/Math.PI
  // An out-and-back survey can reverse in place without a new approach.
  if(!step&&(turn>150||existsSync(join("photo-walk",s.key))))continue
  const grade=Math.abs(eye(next)[1]-eye(prev)[1])
  const score=Math.min(gap,20)+.23*turn+2*grade
  candidates.push({route:s.path,step:s.id,gap:gap.toFixed(1),turn:Math.round(turn),grade:grade.toFixed(1),score})
}
if(!step){
  const ranked=candidates.sort((a,b)=>b.score-a.score)
  const shortlist=[]
  for(const candidate of ranked){
    const at=c=>stops.get(c.route+'-'+c.step)
    if(shortlist.every(c=>dist(at(c),at(candidate))>=8))shortlist.push(candidate)
  }
  if(!shortlist.length)throw Error('No distinct interior stops. Check the route or select a specific stop.')
  console.table(shortlist.slice(0,10).map(({score,...row})=>row))
}else{
  const chosen=candidates.find(c=>c.step===step)
  if(!chosen)throw Error('Use an interior route and three-digit stop from the survey.')
  const s=stops.get(route+'-'+step)
  const dir=join('photo-walk',s.key)
  if(reviewed.includes(s)||existsSync(dir))throw Error('Already recorded or in progress. Resume it explicitly.')
  const batch=[neighbor(s,-1),s,neighbor(s,1)].flatMap(p=>[p.forward,p.reverse])
  const root=join(dir,'pass-0')
  mkdirSync(dir)
  mkdirSync(root)
  writeFileSync(join(root,'manifest.json'),JSON.stringify({frames:batch},null,2)+'\n',{flag:'wx'})
  console.log('root='+dir+'\nid='+s.forward.file.slice(0,-4))
}
