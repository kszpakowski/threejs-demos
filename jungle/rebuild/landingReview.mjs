import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
const root='photo-walk/004'
const [latest]=process.argv.slice(2)
assert(/^pass-[1-9]\d*$/.test(latest))
const read=path=>JSON.parse(readFileSync(root+'/'+path))
const poses=read('pass-0/walk/poses.json')
const labels=['East landing','Evening landing','Hitch','Deck edge','Stairs','Canopy','Cascade','Pool','Return','Boards']
const shots=['east','se','south','sw','west','nw','north','ne','up','down']
function build(name,title,views){
  writeFileSync(name+'.json',JSON.stringify({title,views},null,2))
  for(const [cmd,args] of [['build',[name+'.json',name+'.html']],['check',[name+'.html']]])
    execFileSync(process.execPath,['.agents/skills/compare-scene/scripts/'+cmd+'.mjs',...args],{stdio:'inherit'})
}
for(let n=1;n<=Number(latest.slice(5));n++){
  const path=root+'/pass-'+n
  if(existsSync(path+'/inspect.html') && n<Number(latest.slice(5)))continue
  const {title,views}=read('pass-'+n+'/comparison.json')
  build(path+'/inspect',title,views)
}
const baseline=Number(latest.slice(5))>=7?'pass-6':Number(latest.slice(5))>=4?'pass-3':'pass-0'
const targets=[]
for(const before of new Set(['pass-0',baseline,'pass-'+(Number(latest.slice(5))-1)])){
  assert.deepEqual(poses,read(latest+'/walk/poses.json'))
  const title='Bridge 004 · '+before+' to '+latest
  const path=root+'/'+before+'-to-'+latest
  const walk=Object.entries(poses).map(([id,{minute}],i)=>({
    label:labels[i]+(minute===720?' · noon':' · 17:15'),
    before:before+'/walk/'+id+'.jpg',after:latest+'/walk/'+id+'.jpg'
  }))
  build(path,title,walk)
  if(before===baseline)for(const dir of shots){
    targets.push({label:dir.toUpperCase()+' · Noon',before:before+'/'+dir+'.jpg',after:latest+'/'+dir+'.jpg'},
      {label:dir.toUpperCase()+' · Target',image:'reference/'+dir+'.jpg',note:'AI projection. Geometry may differ.'})
  }
}
build(root+'/'+baseline+'-to-'+latest+'-angles','Bridge 004 · East landing',targets)

// A single panorama cannot establish the back of a rock. Keep displaced
// diagnostics separate from the matched eye and its generated reference.
const profiles=['sidebank-full','west-full','base-full','branch-full','above-high','up-high']
if([baseline,latest].every(id=>profiles.every(file=>existsSync(root+'/'+id+'/profiles/'+file+'.jpg')))){
  const names=['Main outlet from the side','Main outlet from the west','Secondary stream at the lip','Both channels','Elevated pool','Elevated fronds']
  build(root+'/'+baseline+'-to-'+latest+'-profiles','Bridge 004 · Near and elevated views',profiles.map((file,i)=>({
    label:names[i],before:baseline+'/profiles/'+file+'.jpg',after:latest+'/profiles/'+file+'.jpg',
    note:'Diagnostic views at noon. Animation phases differ.'
  })))
}
