import {existsSync,copyFileSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const root='photo-walk/station-002/'
const [before,after]=process.argv.slice(2)
const views=[]
const eye=pass=>JSON.parse(readFileSync(root+pass+'/360/references/paths/station-trail/002-forward-1015/poses.json'))
for(const pass of [before,after])assert(/^pass-\d+$/.test(pass))
assert.deepEqual(eye(before),eye(after))
function pair(label,path,note){
  views.push({label,before:before+'/'+path,after:after+'/'+path,note})
}
for(const angle of ['east','se','south','sw','west','nw','north','ne','up','down']){
  for(const pass of [before,after]){
    const path=root+pass+'/'
    copyFileSync(path+'render-'+angle+'.jpg',path+angle+'.jpg')
  }
  pair(angle.toUpperCase(),angle+'.jpg','Station Trail 002 · 10:15')
  views.push({label:angle.toUpperCase()+' · Target',image:'reference/'+angle+'.jpg',note:'AI projection from the single panorama. Hidden surfaces are inferred.'})
}
for(const [id,label] of Object.entries({'toe-east':'Riser profile','side-ne':'Buttresses','top-west':'Return','low-west':'Bridge opening','side-east':'Upper steps','toe-down':'Tread surface'}))
  pair(label,'diagnostics/'+id+'.jpg','Displaced eye · 10:15')
if([before,after].every(pass=>existsSync(root+pass+'/details/poses.json'))){
  const detail=pass=>JSON.parse(readFileSync(root+pass+'/details/poses.json'))
  assert.deepEqual(detail(before),detail(after))
  for(const [id,label] of Object.entries({'arch-west':'Under the arch','cross-east':'Crouched view','riser-ne':'Log ends','plant-east':'Trunk rosettes'}))
    pair(label,'details/'+id+'.jpg','Displaced eye · 10:15')
  views.push({label:'Understory study',image:'reference/understory.png',note:'AI interpretation of reverse arch, timber and rosette. Approximate poses.'})
}
for(const [id,angle] of [['001-forward-1200','east'],['001-reverse-1715','west'],['003-forward-0830','east'],['003-reverse-1600','west']])
  pair(id+' · '+angle,'360/paths/station-trail/'+id+'/'+angle+'.jpg','Adjacent station · Same eye and light across revisions')
for(const [id,label] of [['contacts','Steps and roots'],['bend','Bend in both directions'],['crest','Station approach']])
  views.push({label,image:'reference/'+id+'.png',note:'Generated detail study. Camera and concealed forms are approximate.'})
const file=root+before+'-to-'+after+'-angles'
writeFileSync(file+'.json',JSON.stringify({title:'Station Trail 002 · Forest stairway',views},null,2))
const tmp=file+'-'+process.pid+'.html'
for(const [cmd,args] of [['build',[file+'.json',tmp]],['check',[tmp]]])
  execFileSync(process.execPath,['.agents/skills/compare-scene/scripts/'+cmd+'.mjs',...args],{stdio:'inherit'})
renameSync(tmp,file+'.html')
