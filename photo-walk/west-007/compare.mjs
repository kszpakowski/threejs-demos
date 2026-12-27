import {copyFileSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const root='photo-walk/west-007/'
const [before,after]=process.argv.slice(2)
const views=[]
const eye=pass=>JSON.parse(readFileSync(root+pass+'/360/references/paths/west-descent/007-forward-1200/poses.json'))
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
  pair(angle.toUpperCase(),angle+'.jpg','West Descent 007 · 12:00')
  views.push({label:angle.toUpperCase()+' · Target',image:'reference/'+angle+'.jpg',note:'AI projection from the single panorama. Hidden surfaces are inferred.'})
}
const diagnostics=pass=>JSON.parse(readFileSync(root+pass+'/diagnostics/poses.json'))
assert.deepEqual(diagnostics(before),diagnostics(after))
for(const [id,label] of Object.entries({'toe-south':'Low descent','side-nw':'Outer bank','top-west':'Approach','low-ne':'Return','control-west':'Control · West 017'}))
  pair(label,'diagnostics/'+id+'.jpg','Displaced eye · 12:00')
for(const [id,angle] of [['006-forward-0830','west'],['006-reverse-1600','east'],['008-forward-1015','south'],['008-reverse-1415','north']])
  pair(id+' · '+angle,'360/paths/west-descent/'+id+'/'+angle+'.jpg','Adjacent stop · Same eye and light across revisions')
views.push({label:'Banks and steps',image:'reference/contacts.png',note:'AI study of the first four displaced eyes. Approximate poses.'})
if(!['pass-0','pass-1'].includes(before)){
  const close=pass=>JSON.parse(readFileSync(root+pass+'/close/poses.json'))
  assert.deepEqual(close(before),close(after))
  for(const id of ['behind-east','edge-ne'])pair(id,'close/'+id+'.jpg','Reverse close-up · 12:00')
}
views.push({label:'Root and riser profile',image:'reference/profile.png',note:'AI interpretation of pass 2 behind-east and edge-ne. Approximate poses.'})
if(Number(after.slice(5))>=7){
  if(Number(before.slice(5))>=6){
    const detail=pass=>JSON.parse(readFileSync(root+pass+'/detail/poses.json'))
    assert.deepEqual(detail(before),detail(after))
    for(const dir of ['west','sw'])pair('Lower bank · '+dir.toUpperCase(),'detail/drop-'+dir+'.jpg','Displaced eye · 12:00')
  }
  views.push({label:'Root and sapling',image:'reference/leaders.png',note:'AI study from the profile and southwest projection. Approximate scale and viewpoint.'})
}
if(Number(after.slice(5))>=9){
  for(const id of ['side-east','toe-east','top-east'])pair(id,'diagnostics/'+id+'.jpg','Approach · 12:00')
  if(Number(before.slice(5))>=8)pair('Rock pair','shoulder/bank-east.jpg','Low east · 12:00')
  views.push({label:'East shoulder',image:'reference/shoulder.png',note:'AI study looking east at the two stones. Lower eye, inferred composition.'})
}
if(Number(after.slice(5))>=12&&Number(before.slice(5))>=11){
  const first=before==='pass-11'?'review':'elbow'
  const pose=(pass,group)=>JSON.parse(readFileSync(root+pass+'/'+group+'/poses.json'))
  const a=pose(before,first),b=pose(after,'elbow')
  assert.deepEqual(a.eyes.ankle,b.eyes.ankle)
  assert.deepEqual(a.views.sw,b.views.sw)
  views.unshift({label:'Sapling',before:before+'/'+first+'/ankle-sw.jpg',after:after+'/elbow/ankle-sw.jpg',note:'Low southwest · 12:00'})
  if(first==='elbow'){
    assert.deepEqual(a.eyes.reverse,b.eyes.reverse)
    pair('Reverse elbow','elbow/reverse-east.jpg','Displaced eye · 12:00')
  }
}
if(before==='pass-12'&&after==='pass-13'){
  const pose=group=>JSON.parse(readFileSync(root+group+'/poses.json'))
  const a=pose('pass-12/review'),b=pose('pass-13/elbow')
  assert.deepEqual(a.eyes.reverse,b.eyes.joint)
  assert.deepEqual(a.views.north,b.views.north)
  views.unshift({label:'Trunk clearance',before:'pass-12/review/reverse-north.jpg',after:'pass-13/elbow/joint-north.jpg',note:'Reverse inspection · 12:00'})
}
const file=root+before+'-to-'+after+'-angles'
writeFileSync(file+'.json',JSON.stringify({title:'West Descent 007 · Pool bend',views},null,2))
const tmp=file+'-'+process.pid+'.html'
for(const [cmd,args] of [['build',[file+'.json',tmp]],['check',[tmp]]])
  execFileSync(process.execPath,['.agents/skills/compare-scene/scripts/'+cmd+'.mjs',...args],{stdio:'inherit'})
renameSync(tmp,file+'.html')
