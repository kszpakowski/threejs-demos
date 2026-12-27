import {renameSync,existsSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const root='photo-walk/west-017'
const latest=process.argv[2]
assert(/^pass-[1-9]\d*$/.test(latest))
const baseline=process.argv[3]||'pass-0'
assert(/^pass-\d+$/.test(baseline))
const views=[]
const file=root+'/'+baseline+'-to-'+latest+'-angles'
const poses=pass=>JSON.parse(readFileSync(root+'/'+pass+'/360/references/paths/west-descent/017-forward-1015/poses.json'))
assert.deepEqual(poses(latest),poses(baseline))
for(const dir of ['west','nw','north','ne','east','se','south','sw','up','down']){
  for(const pass of [baseline,latest]){
    const path=root+'/'+pass+'/'
    copyFileSync(path+'render-'+dir+'.jpg',path+dir+'.jpg')
  }
  views.push({label:dir.toUpperCase()+' · 10:15',before:baseline+'/'+dir+'.jpg',after:latest+'/'+dir+'.jpg'},
    {label:dir.toUpperCase()+' · Reference',image:'reference/'+dir+'.jpg',note:'AI projection from a single panorama. Hidden surfaces are inferred.'})
}
for(const [id,label] of Object.entries({
  Gsw:'Tree bases',Hsw:'Timber grain',Iwest:'Tread contact',Fnorth:'Side of the ledge',
  Cwest:'Low uphill return',Bdown:'Upper approach',Bnorth:'North shoulder',
  'bank-on':'Leaf junctions','under-on':'Below the bank','waterline-on':'Wet margin','shore-on':'From the pool',Cse:'Under the shrubs',Ddown:'Across the landing',Deast:'Pool from above'
})){
  const path='/diagnostics/'+id+'.jpg'
  if(existsSync(root+'/'+latest+path)&&existsSync(root+'/'+baseline+path))
    views.push({label,before:baseline+path,after:latest+path,note:'Displaced reviewer camera at 10:15. No matching AI view.'})
}
for(const [id,dir,label] of [
  ['016-forward-1200','north','016 · North bank · noon'],
  ['018-forward-0830','south','018 · South bank · 08:30'],
  ['018-forward-0830','down','018 · Waterline · 08:30'],
  ['018-reverse-1600','down','018 · Waterline · 16:00']
]){
  const path='/360/paths/west-descent/'+id+'/'+dir+'.jpg'
  views.push({label,before:baseline+path,after:latest+path,note:'Adjacent station. Same eye and time across both passes.'})
}
if(existsSync(root+'/reference/contacts.png')&&latest!=='pass-1')
  views.push({label:'Root and riser targets',image:'reference/contacts.png',note:'AI details inferred from the southeast and northwest. Compare the two low cameras.'})
if(existsSync(root+'/reference/roots.png')&&Number(latest.slice(5))>=3)
  views.push({label:'Root profile',image:'reference/roots.png',note:'AI detail inferred from the southwest and west. Compare the low uphill return.'})
if(existsSync(root+'/reference/leaf-log.png')&&Number(latest.slice(5))>=4)
  views.push({label:'Leaf and timber details',image:'reference/leaf-log.png',note:'AI interpretation of SE and the contact study. Compare the bank and low uphill return.'})
if(existsSync(root+'/reference/shoot-vine.png')&&Number(latest.slice(5))>=7)
  views.push({label:'Shoots and vines',image:'reference/shoot-vine.png',note:'AI study inferred from the low bank and upper approach. See Below the bank and North shoulder.'})
if(existsSync(root+'/reference/root-side.png')&&Number(latest.slice(5))>=8)
  views.push({label:'Root and log profiles',image:'reference/root-side.png',note:'AI study inferred from two low angles. See Tree bases and Timber grain.'})
if(Number(latest.slice(5))>=10&&existsSync(root+'/reference/flank-soil.png'))
  views.push({label:'Pool flank and soil',image:'reference/flank-soil.png',note:'AI material study of trailing growth and embedded timber. Perspectives are inferred.'})
function compare(path,title,views){
  writeFileSync(path+'.json',JSON.stringify({title,views},null,2))
  const staging=path+'-'+process.pid+'.html'
  for(const [cmd,args] of [['build',[path+'.json',staging]],['check',[staging]]])
    execFileSync(process.execPath,['.agents/skills/compare-scene/scripts/'+cmd+'.mjs',...args],{stdio:'inherit'})
  renameSync(staging,path+'.html')
}
compare(file,'West Descent 017 · Poolside steps',views)
if(baseline===(process.env.WEST_BEFORE??'pass-3')&&existsSync(root+'/'+latest+'/diagnostics/waterline-off.jpg')){
  const pairs={canopy:'Canopy',bank:'Bank',under:'Leaf undersides',north:'Upper approach',shore:'Log steps',waterline:'Waterline'}
  compare(root+'/scattering','Light scattering · Off to on',Object.entries(pairs).map(([id,label])=>{
    const prefix=latest+'/diagnostics/'+id
    return {label,before:prefix+'-off.jpg',after:prefix+'-on.jpg',note:'10:15 · Same scene and camera. Before has light scattering off. After has it on.'}
  }))
}

if(baseline===(process.env.WEST_BEFORE??'pass-3')&&existsSync(root+'/'+latest+'/diagnostics/film-down-on.jpg')){
  const angles={west:'Uphill',nw:'Northwest',north:'North bank',ne:'Bridge',east:'Pool',se:'Southeast',south:'South bank',sw:'Roots',up:'Canopy',down:'Landing'}
  compare(root+'/film','West Descent · Film color off to on',Object.entries(angles).map(([id,label])=>{
    const prefix=latest+'/diagnostics/film-'+id
    return {label,before:prefix+'-off.jpg',after:prefix+'-on.jpg',note:'10:15 · Identical materials, lighting and camera. Only West film color changes.'}
  }))
}
