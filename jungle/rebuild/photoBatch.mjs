import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,basename} from 'node:path'
import {execFileSync} from 'node:child_process'

const [root,batch,...files]=process.argv.slice(2)
if(!root||!/^batch-\d+$/.test(batch))throw Error('Provide a survey directory and batch-NN')
const dir=join(root,batch)
const {frames,width,height}=JSON.parse(readFileSync(join(root,'manifest.json')))
const record=join(dir,'selection.json')
const selected=files.length?files:JSON.parse(readFileSync(record))
if(!selected.every(file=>frames.some(f=>f.file===file)))throw Error('Unknown source')
mkdirSync(dir,{recursive:true})
if(files.length)writeFileSync(record,JSON.stringify(selected,null,2),{flag:'wx'})
const views=[],html=[]
for(const file of selected){
  const source=join(root,file),name=basename(file,'.png')
  const cropWidth=Math.round(.55*width)
  for(const [side,x] of [['left',0],['right',width-cropWidth]]){
    const dest=join(dir,side+'-'+name+'.png')
    if(!existsSync(dest))execFileSync('sips',['-c',String(height),String(cropWidth),'--cropOffset','0',String(x),source,'--out',dest])
  }
  const after=join(dir,'concept-'+name+'.png')
  if(!existsSync(after))continue
  const preview=join(dir,'before-'+name+'.jpg')
  execFileSync('sips',['-Z','1920','-s','format','jpeg','-s','formatOptions','94',source,'--out',preview])
  const label=name.slice(0,-5).replaceAll('-',' ')+' · '+name.slice(-4,-2)+':'+name.slice(-2)
  views.push({label:label+' · Render',image:basename(preview),note:'Original Three.js capture, reduced for display.'},
    {label:label+' · Concept',image:basename(after),note:'Generated art direction. Geometry and framing may differ.'})
  const embed=p=>'data:image/'+(p.endsWith('png')?'png':'jpeg')+';base64,'+readFileSync(p).toString('base64')
  html.push(`<h2>${label}</h2><section><figure><figcaption>Before · Three.js</figcaption><img alt="Render of ${label}" src="${embed(preview)}"></figure><figure><figcaption>After · AI concept</figcaption><img alt="Concept for ${label}" src="${embed(after)}"></figure></section>`)
}
if(html.length===selected.length){
  writeFileSync(join(dir,'comparison.json'),JSON.stringify({title:'Jungle · '+batch,views},null,2))
  writeFileSync(join(dir,'preview.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jungle · ${batch}</title>
  <style>body{background:#101715;color:#ecf0e9;font:16px system-ui;margin:3vw}h1{font:clamp(34px,5vw,72px) Georgia;margin:8px 0}p,figcaption{color:#bed5c4}h2{text-transform:capitalize;margin:36px 0 8px}section{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}img{margin-top:8px;width:100%;display:block}@media(max-width:760px){section{grid-template-columns:1fr}}</style>
  <p>JUNGLE &nbsp; / &nbsp; ${batch.toUpperCase()}</p><h1>From render to concept</h1>
  <p>Generated studies explore the proposed changes. Details and framing can shift. The live scene is unchanged.</p>${html.join('')}</html>`)
}
