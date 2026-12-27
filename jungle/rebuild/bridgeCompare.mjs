import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const east=process.env.BRIDGE_STEP==='004'
const root=east?'photo-walk/004':'photo-walk/003'
const step=east?'paths/bridge/004-forward-1200':'paths/bridge/003-forward-0830'
const original=east?'reference/':'../360/references/'+step+'/'
const labels=process.argv.slice(2)
assert(labels.length&&labels.every(label=>/^pass-\d+$/.test(label)))
const baseline=east?(Number(labels.at(-1).slice(5))>=7?'pass-6':Number(labels.at(-1).slice(5))>=4?'pass-3':'pass-0'):labels.includes('pass-13')?'pass-12':labels.includes('pass-8')?'pass-7':'pass-4'
const options=labels.map(v=>'<option value="'+v+'">Pass '+v.slice(5)+'</option>').join('')
const latest=labels.at(-1)
const angleFile=baseline+'-to-'+latest+'-angles.html'
const details=existsSync(join(root,angleFile))?'<a href="'+angleFile+'">Angles and close-ups ↗</a>':''
const motion=existsSync(join(root,latest,'water-comparison.mp4'))?'<a href="'+latest+'/water-comparison.mp4">Falls in motion ↗</a>':''
const pool=existsSync(join(root,latest,'pool-comparison.mp4'))?'<a href="'+latest+'/pool-comparison.mp4">Pool in motion ↗</a>':''
const profiles=baseline+'-to-'+latest+'-profiles.html'
const low=existsSync(join(root,profiles))?'<a href="'+profiles+'">Outlet and canopy ↗</a>':''
const outlet=existsSync(join(root,latest,'profiles/outlet.mp4'))?'<a href="'+latest+'/profiles/outlet.mp4">Water level in motion ↗</a>':''
const sets=[original+'render-',...labels.map(label=>label+'/'),original]
const dirs=['ne','east','north','nw','west','sw','south','se','up','down']
const template=readFileSync('jungle/rebuild/photoSphereViewer.template','utf8')
const cube=template.match(/<div class="scene".*?Scene capture<\/div><\/div>/)[0]
const html=template.slice(0,template.indexOf('<main>'))+`
<style>.scene{height:min(56vh,35vw)}#frames{grid-template-columns:repeat(3,1fr)}p{color:#bed3c4} @media(max-width:750px){#frames{grid-template-columns:1fr}.scene{height:26vh;min-height:145px}.tag{top:4px;left:4px}}</style>
<main><header><div><small>JUNGLE / BRIDGE ${east?'004 · 12:00':'003 · 08:30'}</small><h1>${east?'East landing':'Midspan study'}</h1></div>
<nav><label>Before <select id="baseline"><option value="">Original</option>${options}</select></label><label>After <select id="revision">${options}</select></label>${east?'<button id="falls">Waterfall</button><button id="bank">Bank</button>':''}<button id="reset">Reset</button></nav></header>
<div id="frames">${['Before','After','AI reference'].map(t=>cube.replace('Scene capture',t).replace('Original 360 degree capture',t)).join('')}</div>
<div class="row"><div id="angles"></div><button id="out" aria-label="Zoom out">−</button><button id="in" aria-label="Zoom in">+</button><span id="bearing"></span></div>
<footer>Drag any panel to rotate all three. Scroll to zoom. <span id="status"></span></footer>
<p>Same eye, time and lens in both scene renders. The generated reference guides lighting and materials. Its shoreline and fine details differ.</p>
<div id="files"><a href="${baseline}-to-${labels.at(-1)}.html">Walk · ${baseline.slice(5)} → ${latest.slice(5)} ↗</a>${details}${low}${motion}${outlet}${pool}<a id="inspect">Original vs selected revision ↗</a><a href="../360/index.html#${step}">Original survey ↗</a><a id="raw">Full-resolution revised faces ↗</a></div></main>
<script>
`+template.slice(template.indexOf('const $='),template.indexOf('const display='))+`
if($('bank'))$('bank').onclick=()=>{
 yaw=192
 pitch=-25
 fov=70
 draw()
}
if($('falls'))$('falls').onclick=()=>{
 yaw=Math.atan2(.48,1)*180/Math.PI
 pitch=Math.atan2(-.55,Math.hypot(.48,1))*180/Math.PI
 fov=55
 draw()
}
$('baseline').value='${baseline}'
$('revision').selectedIndex=${labels.length-1}
function load(){
 const rev=$('revision').value
 $('inspect').href=rev+'/inspect.html'
 if(${east} && rev==='pass-0')$('inspect').href='reference/master.png'
 if(${east})$('inspect').textContent=rev==='pass-0'?'Reference panorama ↗':'Baseline vs selected revision ↗'
 $('raw').href=rev+'/360/${step}/'
 const baseline=$('baseline').value
 const paths=[baseline?baseline+'/':'${original}render-',rev+'/','${original}']
 const pending=[]
 shells.forEach((s,i)=>{
 const cube=s.querySelector('.cube')
 if(cube.dataset.path===paths[i])return
 cube.dataset.path=paths[i]
 cube.replaceChildren()
 for(const [name,transform] of Object.entries(dirs)){
   const img=new Image()
   img.alt=name
   img.src=paths[i]+name+'.jpg'
   img.style.transform=transform+' translateZ(-720px)'
   cube.append(img)
   pending.push(img.decode())
 }
 })
 $('status').textContent='Loading…'
 Promise.all(pending).then(()=>$('status').textContent='Linked views').catch(()=>$('status').textContent='Check image files')
 draw()
}
$('baseline').onchange=$('revision').onchange=load
load()
`+template.slice(template.indexOf('function reset()'),template.indexOf("addEventListener('hashchange'"))+'</script></html>'
const file=join(root,'index.html')
writeFileSync(file,east?html.replace('Original vs selected revision','Baseline vs selected revision').replace('Original survey ↗','Archived survey ↗').replace('<option value="">Original</option>','<option value="">Baseline projection</option>'):html)
const browser=await launchBrowser()
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(90000)
 await page.context().setOffline(true)
 await page.goto(pathToFileURL(file).href)
 await page.waitForFunction(()=>document.querySelector('#status').textContent==='Linked views')
 for(const width of [1550,390]){
   await page.setViewportSize({width,height:840})
   await page.click('#reset')
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await page.screenshot({path:join(root,'overview-'+width+'.jpg'),fullPage:true,quality:94})
   if(east){
     await page.click('#falls')
     await page.waitForFunction(()=>document.querySelector('#bearing').textContent.startsWith('26°'))
     if(width===1550)await page.locator('#frames').screenshot({path:join(root,'waterfall.jpg'),quality:98})
   }
   if(east){
     await page.click('#bank')
     await page.waitForFunction(()=>document.querySelector('#bearing').textContent.startsWith('192°'))
     if(width===1550)await page.locator('#frames').screenshot({path:join(root,'bank.jpg'),quality:98})
   }
   for(const name of dirs){
     const n=dirs.indexOf(name)
     await page.locator('#angles button').nth([1,2,0,7,6,5,4,3,8,9][n]).click()
     assert(await page.evaluate(()=>new Set([...document.querySelectorAll('.cube')].map(e=>e.style.transform)).size===1))
   }
 }
 for(const value of ['',...labels.slice(-3)]){
   await page.selectOption('#baseline',value)
   await page.waitForFunction(()=>document.querySelector('#status').textContent==='Linked views')
   assert.equal(await page.locator('.cube').first().getAttribute('data-path'),value?value+'/':original+'render-')
 }
 // A compact proof sheet keeps the optical target distinct from both renders.
 const links=await page.locator('#files a').evaluateAll(anchors=>anchors.map(a=>a.href))
 for(const href of links)assert(existsSync(new URL(href.split('#')[0])),href)
 const sheet=await browser.newPage({viewport:{width:1500,height:1100}})
 await sheet.context().setOffline(true)
 await sheet.goto(pathToFileURL(file).href)
 const headings=[baseline,labels.at(-1),'AI reference'].map(s=>'<header>'+s.replace('pass-','Pass ')+'</header>')
 const cells=(east?['ne','east','south','up']:baseline==='pass-12'?['north','west','ne']:['ne','south','down']).flatMap(dir=>[baseline+'/',labels.at(-1)+'/',original].map(prefix=>
   '<img alt="'+dir+'" src="'+prefix+dir+'.jpg">'))
 await sheet.setContent('<style>body{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:0;background:#0d1915;color:#edf3e1;font:600 24px system-ui}header{padding:14px 18px}img{display:block;width:100%}</style>'+headings.join('')+cells.join(''))
 await sheet.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
 await sheet.screenshot({path:join(root,baseline+'-to-'+labels.at(-1)+'-reference.jpg'),quality:96,fullPage:true})
 await sheet.close()
 const metrics={}
 for(const dir of dirs){
   const images=sets.map(prefix=>'data:image/jpeg;base64,'+readFileSync(join(root,prefix+dir+'.jpg')).toString('base64'))
   metrics[dir]=await page.evaluate(async images=>Promise.all(images.map(async src=>{
     const im=new Image()
     im.src=src
     await im.decode()
     const c=document.createElement('canvas')
     c.width=c.height=256
     const ctx=c.getContext('2d')
     ctx.drawImage(im,0,0,256,256)
     const px=ctx.getImageData(0,0,256,256).data
     let sum=0,square=0,clipped=0
     for(let i=0;i<px.length;i+=4){
       const y=.2126*px[i]+.7152*px[i+1]+.0722*px[i+2]
       sum+=y;square+=y*y;if(y>250)clipped++
     }
     return [Math.round(sum/65536),Math.round(Math.sqrt(square/65536-(sum/65536)**2)),+(100*clipped/65536).toFixed(2)]
   })),images)
 }
 writeFileSync(join(root,'metrics.json'),JSON.stringify({sets,columns:['mean','standard deviation','percent above 250'],metrics},null,2))
 console.log(metrics)
}finally{await browser.close()}
