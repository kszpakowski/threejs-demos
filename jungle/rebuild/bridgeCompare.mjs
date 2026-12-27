import {copyFileSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const bend=process.env.BRIDGE_STEP==='west-007'
const station=process.env.BRIDGE_STEP==='station-002'
const west=process.env.BRIDGE_STEP==='west-017'
const trail=station||west||bend
const east=process.env.BRIDGE_STEP==='004'
const root=bend?'photo-walk/west-007':station?'photo-walk/station-002':west?'photo-walk/west-017':east?'photo-walk/004':'photo-walk/003'
const step=bend?'paths/west-descent/007-forward-1200':station?'paths/station-trail/002-forward-1015':west?'paths/west-descent/017-forward-1015':east?'paths/bridge/004-forward-1200':'paths/bridge/003-forward-0830'
const original=trail||east?'reference/':'../360/references/'+step+'/'
const labels=process.argv.slice(2)
assert(labels.length&&labels.every(label=>/^pass-\d+$/.test(label)))
// Intermediate station passes may not have their own offline comparison.
if(station)for(const label of labels){
  for(const angle of ['north','ne','east','se','south','sw','west','nw','up','down']){
    const face=join(root,label,angle+'.jpg')
    if(!existsSync(face))copyFileSync(join(root,label,'render-'+angle+'.jpg'),face)
  }
}
const baseline=bend?(process.env.BEND_BEFORE??labels[0]):station?(process.env.STATION_BEFORE??labels.at(-2)):west?(process.env.WEST_BEFORE??labels.at(-2)??'pass-0'):east?(Number(labels.at(-1).slice(5))>=7?'pass-6':Number(labels.at(-1).slice(5))>=4?'pass-3':'pass-0'):labels.includes('pass-13')?'pass-12':labels.includes('pass-8')?'pass-7':'pass-4'
if(trail)assert(labels.includes(baseline))
const options=labels.map(v=>'<option value="'+v+'">Pass '+v.slice(5)+'</option>').join('')
const latest=labels.at(-1)
const angleFile=baseline+'-to-'+latest+'-angles.html'
const originalFile='pass-0-to-'+latest+'-angles.html'
const historyLink=bend&&baseline==='pass-0'&&labels.length>2?'<a href="'+labels.at(-2)+'-to-'+latest+'-angles.html">Last change ↗</a>':trail&&baseline!=='pass-0'?'<a href="'+originalFile+'">Original to latest ↗</a>':''
const film=west&&existsSync(join(root,'film.html'))?'<a href="film.html">Film color ↗</a>':''
const scatter=west&&existsSync(join(root,'scattering.html'))?'<a href="scattering.html">Light scattering ↗</a>':''
const poolPair=west&&existsSync(join(root,latest,'pool-pair.mp4'))?'<a href="'+latest+'/pool-pair.mp4">Pool · Before left, after right ↗</a>':''
const westMotion=west&&existsSync(join(root,latest,'pool.mp4'))?'<a href="'+latest+'/pool.mp4">Pool in motion ↗</a>':''
const details=existsSync(join(root,angleFile))?'<a href="'+angleFile+'">Angles and close-ups ↗</a>':''
const motion=existsSync(join(root,latest,'water-comparison.mp4'))?'<a href="'+latest+'/water-comparison.mp4">Falls in motion ↗</a>':''
const pool=existsSync(join(root,latest,'pool-comparison.mp4'))?'<a href="'+latest+'/pool-comparison.mp4">Pool in motion ↗</a>':''
const profiles=baseline+'-to-'+latest+'-profiles.html'
const low=existsSync(join(root,profiles))?'<a href="'+profiles+'">Outlet and canopy ↗</a>':''
const outlet=existsSync(join(root,latest,'profiles/outlet.mp4'))?'<a href="'+latest+'/profiles/outlet.mp4">Water level in motion ↗</a>':''
const sets=[original+'render-',...labels.map(label=>label+'/'),original]
const dirs=['ne','east','north','nw','west','sw','south','se','up','down']
const viewer=readFileSync('jungle/rebuild/photoSphereViewer.template','utf8')
const template=bend?viewer.replaceAll('yaw=55','yaw=194').replaceAll('pitch=-16','pitch=-24'):station?viewer.replaceAll('yaw=55,pitch=-16','yaw=111,pitch=-16').replaceAll('yaw=55;pitch=-16','yaw=111;pitch=-16'):west?viewer.replaceAll('yaw=55,pitch=-16','yaw=284,pitch=-22').replaceAll('yaw=55;pitch=-16','yaw=284;pitch=-22'):viewer
const cube=template.match(/<div class="scene".*?Scene capture<\/div><\/div>/)[0]
const html=template.slice(0,template.indexOf('<main>'))+`
<style>.scene{height:min(56vh,35vw)}#frames{grid-template-columns:repeat(3,1fr)}p{color:#bed3c4} @media(max-width:750px){#frames{grid-template-columns:1fr}.scene{height:26vh;min-height:145px}.tag{top:4px;left:4px}}</style>
<main><header><div><small>JUNGLE / ${bend?'WEST DESCENT 007 · 12:00':station?'STATION TRAIL 002 · 10:15':west?'WEST DESCENT 017 · 10:15':east?'BRIDGE 004 · 12:00':'BRIDGE 003 · 08:30'}</small><h1>${bend?'Pool bend':station?'Forest stairway':west?'Poolside steps':east?'East landing':'Midspan study'}</h1></div>
<nav><label>Before <select id="baseline"><option value="">Original</option>${options}</select></label><label>After <select id="revision">${options}</select></label>${bend?'<button id="trail">Descent</button><button id="poolView">Return</button><button id="feet">Treads</button><button id="vines">Bank</button><button id="roots">Roots</button>':station?'<button id="trail">Uphill</button><button id="poolView">Bridge</button><button id="feet">Treads</button><button id="vines">Canopy</button><button id="roots">Roots</button>':west?'<button id="trail">Uphill</button><button id="poolView">Pool</button><button id="feet">Treads</button><button id="vines">Vines</button><button id="roots">Roots</button>':east?'<button id="falls">Waterfall</button><button id="bank">Bank</button>':''}<button id="reset">Reset</button></nav></header>
<div id="frames">${['Before','After','AI reference'].map(t=>cube.replace('Scene capture',t).replace('Original 360 degree capture',t)).join('')}</div>
<div class="row"><div id="angles"></div><button id="out" aria-label="Zoom out">−</button><button id="in" aria-label="Zoom in">+</button><span id="bearing"></span></div>
<footer>Drag any panel to rotate all three. Scroll to zoom. <span id="status"></span></footer>
<p>Same eye, time and lens in both scene renders. The generated reference guides lighting and materials. Its layout and fine details differ.</p>
<div id="files">${trail?'<a href="'+angleFile+'">All angles ↗</a>'+historyLink+poolPair+westMotion+scatter+film+'<a href="reference/master.png">Reference panorama ↗</a><a id="inspect">Selected panorama ↗</a>':`<a href="${baseline}-to-${labels.at(-1)}.html">Walk · ${baseline.slice(5)} → ${latest.slice(5)} ↗</a>${details}${low}${motion}${outlet}${pool}<a id="inspect">Original vs selected revision ↗</a><a href="../360/index.html#${step}">Original survey ↗</a>`}<a id="raw">Full-resolution revised faces ↗</a></div></main>
<script>
`+template.slice(template.indexOf('const $='),template.indexOf('const display='))+`
if($('trail')){
 const aim=(y,p)=>{yaw=y;pitch=p;fov=82;draw()}
 $('trail').onclick=()=>aim(...(${bend}?[194,-24]:${station}?[111,-16]:[284,-13]))
 $('poolView').onclick=()=>aim(...(${bend}?[98,-16]:${station}?[277,-18]:[60,-14]))
 $('feet').onclick=()=>aim(...(${bend}?[177,-68]:${station}?[111,-67]:[313,-68]))
 $('vines').onclick=()=>aim(...(${bend}?[341,-7]:${station}?[100,54]:[5,-9]))
 $('roots').onclick=()=>aim(...(${bend}?[289,-23]:${station}?[32,-24]:[240,-24]))
}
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
 $('inspect').href=rev+(${trail}?'/source.jpg':'/inspect.html')
 if(${east} && rev==='pass-0')$('inspect').href='reference/master.png'
 if(${east})$('inspect').textContent=rev==='pass-0'?'Reference panorama ↗':'Baseline vs selected revision ↗'
 const rawPath=rev+'/360/${step}/'
 if(${trail}){
   $('raw').href=rawPath+'west.jpg'
   $('raw').textContent='Full resolution · West ↗'
   document.querySelectorAll('[data-face-link]').forEach(a=>a.remove())
   for(const name of ['north','east','south','up','down']){
     const link=document.createElement('a')
     link.dataset.faceLink=name
     link.textContent=name[0].toUpperCase()+name.slice(1)+' ↗'
     link.href=rawPath+name+'.jpg'
     $('files').append(link)
   }
 }else $('raw').href=rawPath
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
   if(trail){
     for(const id of ['trail','poolView','feet','vines','roots']){
       await page.click('#'+id)
       if(width===1550)await page.locator('#frames').screenshot({path:join(root,id+'.jpg'),quality:98})
     }
   }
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
 const cells=(bend?['nw','north','sw','down','south']:station?['east','ne','down','west']:west?['west','nw','down','ne']:east?['ne','east','south','up']:baseline==='pass-12'?['north','west','ne']:['ne','south','down']).flatMap(dir=>[baseline+'/',labels.at(-1)+'/',original].map(prefix=>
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
