import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'

const root=process.argv[2]||'photo-walk'
const {frames,width,height}=JSON.parse(readFileSync(join(root,'manifest.json')))
const groups=new Map(),hashes=new Set(),checks=[]
for(const {file,minute,distance} of frames){
  const source=join(root,file),bytes=readFileSync(source)
  const hash=createHash('sha256').update(bytes).digest('hex')
  if(bytes.readUInt32BE(16)!==width||bytes.readUInt32BE(20)!==height||hashes.has(hash))throw Error(file)
  hashes.add(hash)
  checks.push(hash+'  '+file)
  const thumbnail='thumbs/'+file.replaceAll('/','-').replace('.png','.jpg')
  const out=join(root,thumbnail)
  mkdirSync(dirname(out),{recursive:true})
  if(!existsSync(out))execFileSync('sips',['-Z','600','-s','format','jpeg','-s','formatOptions','85',source,'--out',out])
  const key=dirname(file)
  if(!groups.has(key))groups.set(key,[])
  const time=new Date(minute*60000).toISOString().slice(11,16)
  const name=distance==null?file.split('/').pop().slice(0,-9):distance.toFixed(1)+' m · '+file.split('-').at(-2)
  const sphere=existsSync(join(root,"360",file.slice(0,-4),"east.jpg"))?`<a style="color:#ddd5ab" href="360/index.html#${file.slice(0,-4)}">Look around · 360°</a>`:""
  groups.get(key).push(`<div><a href="${file}"><img loading="lazy" src="${thumbnail}" alt="${key} ${name}"><span>${name}<time>${time}</time></span></a>${sphere}</div>`)
}
writeFileSync(join(root,'SHA256SUMS'),checks.join('\n')+'\n')
const title=k=>k.replace('paths/','Route · ').replaceAll('-',' ')
writeFileSync(join(root,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Jungle photo walk</title>
<style>body{background:#101715;color:#ecf0e9;font:16px system-ui;margin:4vw}h1{font:clamp(38px,6vw,90px) Georgia;margin:12px 0}p,time{color:#abc4b4}nav{display:flex;flex-wrap:wrap;gap:12px;position:sticky;top:0;padding:16px 0;background:#101715}a{color:inherit;text-decoration:none;text-transform:capitalize}nav a{font-size:14px;color:#ddd5ab}a:hover{color:#f5bf69}h2{scroll-margin-top:155px;text-transform:capitalize;margin-top:42px;font-weight:500}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:22px 14px}img{width:100%;aspect-ratio:16/9;display:block}span{display:block;padding:9px 0}time{float:right;font-variant-numeric:tabular-nums}@media(max-width:720px){nav{position:static}}</style>
<p>FIELD SURVEY &nbsp; / &nbsp; ${frames.length} FRAMES</p><h1>Jungle photo walk</h1>
<p>Open any frame for its ${width} × ${height} PNG. Distances start at the beginning of each route. Times follow the scene clock.</p>
<nav>${existsSync(join(root,"360/index.html"))?'<a href="360/index.html">360° comparison</a>':""}${[...groups.keys()].map(k=>`<a href="#${k}">${title(k)}</a>`).join('')}</nav>
${[...groups].map(([k,items])=>`<h2 id="${k}">${title(k)}</h2><section>${items.join('')}</section>`).join('')}
</html>`)
