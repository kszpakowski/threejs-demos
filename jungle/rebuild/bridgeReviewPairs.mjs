import {existsSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const root='photo-walk/003'
const [before,after]=process.argv.slice(2)
for(const name of [before,after])assert(/^pass-\d+$/.test(name))
const views=[]
const pair=(label,file,base=before)=>{
  const left=base+'/'+file,right=after+'/'+file
  if(![left,right].every(v=>existsSync(join(root,v))))return
  views.push({label:label+' · '+base.slice(5)+' → '+after.slice(5),before:left,after:right})
}
for(const angle of ['ne','east','se','south','sw','west','nw','north','up','down']){
  pair(angle.toUpperCase(),angle+'.jpg')
  views.push({label:angle.toUpperCase()+' · Target',image:'../360/references/paths/bridge/003-forward-0830/'+angle+'.jpg',
    note:'Generated from one panorama. The shoreline, canopy and fine geometry differ.'})
}
assert.equal(views.length,20)
for(const [id,title] of [['N','North bank'],['W','West forks'],['F','Inlet']]){
  pair(title,'review/'+id+'.jpg')
}
for(const [id,title] of [['B1','Upstream'],['B2','Palm'],['A6','South bank'],['B9','Boards'],['C6','Handrail']]){
  pair(title,'review/still'+id+'.jpg')
}
for(const [id,title,base] of [['E4','Cave waterline','pass-9'],['G9','Leaf and washer','pass-11']]){
  if(base!==after)pair(title,'review/still'+id+'.jpg',base)
}
if(before==='pass-12'){
  pair('Waterfall','walk/falls.jpg')
  pair('Palm','walk/palm.jpg')
  pair('Overhang','review/full/Csh.jpg')
  pair('Approach','review/left/east.jpg')
  // Intermediate diagnostics start only when both cameras are available.
  pair('Palm clearance','review/left/leaf1.jpg','pass-13')
  pair('Lower shelf','review/right/j.jpg','pass-14')
  pair('Upper deflection','review/full/If.jpg','pass-15')
}
const file=join(root,before+'-to-'+after+'-angles')
writeFileSync(file+'.json',JSON.stringify({title:'Bridge 003 · 08:30 · Angles and details',views},null,2))
for(const [tool,args] of [['build',[file+'.json',file+'.html']],['check',[file+'.html']]]){
  execFileSync(process.execPath,['.agents/skills/compare-scene/scripts/'+tool+'.mjs',...args],{stdio:'inherit'})
}
