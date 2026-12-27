import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {launchBrowser} from './browser.mjs'

const [old,current]=process.argv.slice(2)
for(const name of [old,current])assert(/^pass-\d+$/.test(name))
const root='photo-walk/003'
const file=(pass,id)=>pass+'/walk/'+id+'.jpg'
const poses=pass=>JSON.parse(readFileSync(join(root,pass,'walk','poses.json')))
const before=poses(old),after=poses(current)
assert.deepEqual(before,after)
const labels={span:'Crossing',west:'West stairs',fork:'West forks',ledge:'Terrace bank',falls:'Waterfall',palm:'Palm trunk',rail:'Rope',stairs:'East stairs',canopy:'East canopy',reverse:'Return'}
const ids=['span','west','span-night','west-night','fork','falls','falls-night','palm','rail','rail-night','ledge','canopy','stairs','stairs-night','reverse']
const views=ids.map(id=>{
 const label=labels[id.split('-')[0]]+' · '+(after[id].minute===30?'00:30':'08:30')
 return {label,before:file(old,id),after:file(current,id)}
})
const base=join(root,old+'-to-'+current)
const html=base+'.html'
writeFileSync(base+'.json',JSON.stringify({title:'Bridge walk · '+old.replace('-',' ')+' to '+current.replace('-',' '),views},null,2))
for(const [tool,args] of [['build',[base+'.json',html]],['check',[html]]]){
 execFileSync(process.execPath,['.agents/skills/compare-scene/scripts/'+tool+'.mjs',...args],{stdio:'inherit'})
}
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:{width:1600,height:1024}})
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(html).href)
 await page.screenshot({path:base+'-viewer.jpg',quality:90})
 const cells=[old,current].map((p,i)=>'<header>'+(i?'After':'Before')+' · '+p.replace('-',' ')+'</header>').join('')
 const frames=(old==='pass-12'?['fork','falls','span']:old==='pass-7'?['span','falls','stairs-night']:['span','fork']).flatMap(id=>[old,current].map(p=>'<img alt="'+labels[id]+'" src="'+file(p,id)+'">'))
 await page.setContent('<style>body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0;background:#0b1714;color:#edf3e1;font:600 24px system-ui}header{padding:10px 20px}img{width:100%;display:block}</style>'+cells+frames.join(''))
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 await page.screenshot({path:base+'.jpg',quality:96,fullPage:true})
 if(old==='pass-12'){
   const pairs=[['North bank','review/N.jpg'],['West approach','review/W.jpg'],
     ['Cascade','walk/falls.jpg'],['Sheltered inlet','review/F.jpg']]
   const grid=pairs.flatMap(([label,path])=>[old,current].map(p=>
     '<figure><img alt="'+label+'" src="'+p+'/'+path+'"><figcaption>'+label+'</figcaption></figure>'))
   await page.setContent('<style>body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0;background:#0b1714;color:#edf3e1;font:600 24px system-ui}header{padding:14px 20px}figure{position:relative;margin:0}img{width:100%;display:block}figcaption{position:absolute;bottom:14px;left:16px;background:#071a15dd;padding:5px 10px;font-size:17px;border-radius:4px}</style>'+cells+grid.join(''))
   await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
   await page.screenshot({path:base+'-details.jpg',quality:96,fullPage:true})
 }
}finally{await browser.close()}
