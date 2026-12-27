import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'

const label=process.argv[2]
if(!/^pass-\d+$/.test(label))throw Error('Use a new pass number')
const east=process.env.BRIDGE_STEP==='004'
const root=east?'photo-walk/004':'photo-walk/003',pass=join(root,label)
const step=east?'paths/bridge/004-forward-1200':'paths/bridge/003-forward-0830'
const original=east?join(root,'reference'):'photo-walk/360/references/'+step
mkdirSync(pass,{recursive:true})
const {frames}=JSON.parse(readFileSync('photo-walk/manifest.json'))
const selected=frames.filter(f=>(east?/^paths\/bridge\/00[345]-/:/^paths\/bridge\/00[234]-/).test(f.file)||/^(interior\/interior-a|bridge\/view-1-)/.test(f.file))
writeFileSync(join(pass,'manifest.json'),JSON.stringify({frames:selected},null,2),{flag:'wx'})
const run=(file,...args)=>execFileSync(process.execPath,['jungle/rebuild/'+file+'.mjs',...args],{stdio:'inherit'})
const out=join(pass,'360')
run('photoSphere',pass,out)
const projection=join(out,'references',step)
mkdirSync(projection,{recursive:true})
copyFileSync(join(original,'master.png'),join(projection,'master.png'))
run('photoProjection',out,step)
const views=Object.keys(JSON.parse(readFileSync(join(projection,'poses.json'))).views)
for(const name of views){
  const filename=name+'.jpg'
  copyFileSync(join(projection,'render-'+filename),join(pass,filename))
}
const pairs=views.flatMap(name=>[
  {label:name.toUpperCase()+' · Scene',before:east?'../pass-0/'+name+'.jpg':'../../360/references/'+step+'/render-'+name+'.jpg',after:name+'.jpg'},
  {label:name.toUpperCase()+' · Target',image:east?'../reference/'+name+'.jpg':'../../360/references/'+step+'/'+name+'.jpg',note:'AI reference. Positions and silhouettes can differ.'}
])
writeFileSync(join(pass,'comparison.json'),JSON.stringify({title:(east?'Bridge 004 · 12:00 · ':'Bridge 003 · 08:30 · ')+label,views:pairs},null,2))
