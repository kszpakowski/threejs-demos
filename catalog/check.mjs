import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {launchBrowser} from '../jungle/rebuild/browser.mjs'
import {reviews,pendingReviews} from './visualReviews.js'
import {groups,groupFor} from './quality.js'
import {jungleImports,jungleUsage} from './jungleInventory.js'
import {models} from '@jungle/three-assets'

import './checkInventory.mjs'
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(new URL('catalog/',process.env.BASE_URL||'http://127.0.0.1:5173/').href)
  await page.waitForSelector('nav [aria-pressed=true]')
  async function shot(name){
    if(process.env.QA_OUTPUT)await page.screenshot({path:process.env.QA_OUTPUT+'/'+name+'.png',fullPage:true})
  }
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  assert.equal(await page.title(),'Jungle · 3D Model Library')
  assert.equal(await page.locator('#copy').getAttribute('aria-label'),'Copy code')
  assert.equal(await page.locator('input[type=search]').getAttribute('placeholder'),'Search models…')
  assert.match(await page.textContent('#size'),/^\d+\.\d{2} m$/)
  assert.match(await page.textContent('#vertices'),/^\d{1,3}(,\d{3})+$/)
  await page.waitForSelector('nav[aria-busy=false]',{timeout:120000})
  await shot('desktop')
  for(const [value,label] of [['used','Used in Jungle'],['unused','Not used in Jungle']]){
    await page.selectOption('#usage',value)
    const expected=Object.keys(models).filter(id=>jungleUsage[id].used===(value==='used'))
    const visible=page.locator('nav button:visible')
    assert.deepEqual((await visible.evaluateAll(rows=>rows.map(row=>row.dataset.id))).sort(),expected.sort())
    assert((await visible.locator('.usage').allTextContents()).every(text=>text===label))
  }
  await page.click('#imports')
  assert.equal(await page.locator('#backlog li').count(),jungleImports.length)
  await shot('imports')
  if(jungleImports.length){
    await page.fill('#findImport',jungleImports[0].id)
    assert((await page.textContent('#backlog ul')).includes(jungleImports[0].note))
  }else{
    assert(await page.isHidden('#findImport'))
    assert.match(await page.textContent('#backlog p'),/available in the library/)
  }
  await page.keyboard.press('Escape')
  await page.click('#clear')
  assert.equal(await page.inputValue('#usage'),'')
  // Scan actual alpha coverage, including cutout leaves and narrow propeller tips.
  const cards=await page.locator('nav img').evaluateAll(async imgs=>{
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
    const size=canvas.width=canvas.height=384
    return Promise.all(imgs.map(async img=>{
      img.loading='eager'
      await img.decode()
      ctx.clearRect(0,0,size,size)
      ctx.drawImage(img,0,0)
      const pixels=ctx.getImageData(0,0,size,size).data
      let x0=size,x1=0,y0=size,y1=0
      for(let i=3;i<pixels.length;i+=4){
        if(pixels[i]<32)continue
        const x=(i>>2)%size,y=Math.floor((i>>2)/size)
        x0=Math.min(x,x0);x1=Math.max(x,x1)
        y0=Math.min(y,y0);y1=Math.max(y,y1)
      }
      return [img.parentNode.dataset.id,Math.max(x1-x0,y1-y0),Math.min(x0,y0,size-1-x1,size-1-y1)]
    }))
  })
  for(const [id,span,margin] of cards){
    assert(span>=270&&span<=330,id+' thumbnail span '+span)
    assert(margin>=24,id+' thumbnail margin '+margin)
  }
  assert.equal(await page.locator('nav section').count(),Object.keys(groups).length)
  assert.equal(await page.locator('nav button').count(),Object.keys(models).length)
  await page.click('#gallery')
  await page.selectOption('#sort','photo')
  const ratings=await page.locator('nav button small').allTextContents()
  assert.deepEqual(ratings,[...pendingReviews.map(()=>'—'),...Object.values(reviews).map(r=>r.photo).sort((a,b)=>a-b).map(String)])
  await page.fill('input[type=search]','Nephrolepis')
  assert(await page.isVisible('#outside'))
  await page.click('#clear')
  await page.keyboard.press('Escape')
  assert(await page.isVisible('#stage'))
  await page.click('#review')
  await page.selectOption('#group','Foliage')
  assert.equal(await page.textContent('#position'),'1 of '+groups.Foliage.length)
  assert(await page.isDisabled('#prev'))
  const initial=page.url()
  for(const view of ['front','side','top','rear'])await page.selectOption('#camera',view)
  for(const light of ['soft','raking','back','outline'])await page.selectOption('#light',light)
  assert(await page.isDisabled('#grid'))
  assert.equal(page.url(),initial)
  await page.click('#next')
  assert.equal(await page.textContent('#finding'),reviews[groups.Foliage[1]].note)
  assert.equal(await page.inputValue('#camera'),'rear')
  assert.equal(await page.inputValue('#light'),'outline')
  await page.click('#prev')
  assert.equal(page.url(),initial)
  await page.fill('input[type=search]','no matching name')
  assert(await page.isDisabled('#prev')&&await page.isDisabled('#next'))
  await page.click('#clear')
  await page.selectOption('#light','studio')
  assert(await page.isEnabled('#grid'))
  await page.click('#home')
  assert.equal(await page.inputValue('#camera'),'home')
  await page.click('#review')
  await page.click('[aria-controls=geometry]')
  assert(await page.isVisible('#vertices'))
  await page.click('[aria-controls=quality]')
  assert.equal(await page.locator('#breakdown div').count(),5)
  // The lowest-rated entries change after each review.
  const buttons=page.locator('nav button[data-id]')
  const scores=await buttons.evaluateAll(rows=>rows.map(row=>[row.dataset.id,Number(row.querySelector('small').textContent)]))
  await page.click('#work')
  const ranked=await page.locator('nav button:visible small').allTextContents()
  const rank=text=>text==='—'?-1:Number(text)
  assert.deepEqual(ranked.map(rank),ranked.map(rank).sort((a,b)=>a-b))
  for(const [id,score] of scores){
    if(pendingReviews.includes(id)){
      assert(Number.isNaN(score)&&await page.isVisible('[data-id='+id+']'),id)
      continue
    }
    const {photo,upper,lower}=reviews[id]
    assert.equal(await page.isVisible('[data-id='+id+']'),score<70||photo<60||upper+lower<120,id)
  }
  const flagged=scores.find(([,score])=>score<70)
  if(flagged){
    const [id]=flagged
    await page.selectOption('#group',groupFor[id])
    await page.click('[data-id='+id+']')
    assert.equal(await page.textContent('#finding'),reviews[id].note)
  }
  await shot('quality')
  await page.fill('input[type=search]','fish')
  await page.selectOption('#group','Furniture')
  assert(await page.isVisible('#empty'))
  await page.fill('input[type=search]','')
  await page.click('#work')
  assert.equal(await page.locator('nav button:visible').count(),groups.Furniture.length)
  await page.selectOption('#group','')
  await page.click('[data-id=palm]')
  await page.click('[aria-controls=settings]')
  await page.fill('#seed','4294967295')
  await page.press('#seed','Enter')
  await page.locator('[data-key=coconuts]').press('ArrowRight')
  await page.click('#review')
  assert(await page.isVisible('#variant'))
  await page.click('#review')
  await page.click('#store')
  assert.equal(await page.textContent('output'),'Variant saved in this browser')
  assert.match(await page.textContent('#versions option:checked'),/Palm tree/)
  const url=page.url()
  await page.click('#random')
  assert.notEqual(page.url(),url)
  await page.reload()
  await page.selectOption('#versions',{index:1})
  assert.equal(page.url(),url)
  await page.reload()
  await page.waitForSelector('nav [aria-pressed=true]')
  assert.equal(await page.inputValue('#seed'),'4294967295')
  assert.equal(await page.inputValue('[data-key=coconuts]'),'7')
  for(const id of Object.keys(models)){
    await page.locator('[data-id="'+id+'"]').click()
    assert.equal(await page.textContent('#score'),await page.textContent('[data-id="'+id+'"] small'),id)
    const text=await page.locator('main').innerText()
    assert(!/undefined|[\u0100-\u017f]/i.test(text),id)
    assert.equal(await page.locator('#params label').count(),Object.keys(models[id].params).length,id)
    if(id==='station'){
      await page.locator('[data-key=equipment]').press('End')
      assert.equal(await page.locator('[data-key=equipment]').getAttribute('aria-valuetext'),'Full')
      assert.equal(await page.textContent('#category'),'Station')
    }
    if(['station','panel','fan','engine','chart','pebble'].includes(id))await shot(id)
    if(id==='trunk'){
      await page.locator('canvas').dblclick()
      await page.waitForSelector('.title',{state:'hidden',timeout:3000})
      await page.click('#home')
      await page.waitForSelector('.title',{state:'visible',timeout:3000})
    }
    await page.locator('input[type=range]').first().press('ArrowRight')
    await page.locator('#palette button').nth(1).click()
    await page.click('#copy')
    await page.waitForFunction(key=>navigator.clipboard.readText().then(s=>s.includes("'"+key+"'")),id)
    const code=await page.evaluate(()=>navigator.clipboard.readText())
    assert(code.includes(models[id].colors[1]))
    const pending=page.waitForEvent('download')
    await page.click('#save')
    const file=await pending
    assert.equal(file.suggestedFilename(),id+'.glb')
    const data=await readFile(await file.path())
    await file.delete()
    assert.equal(data.toString('ascii',0,4),'glTF')
    assert.equal(data.readUInt32LE(8),data.length)
    const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    assert(gltf.meshes.length)
    const {preset,catalog}=gltf.nodes.find(n=>n.extras?.preset).extras
    assert.equal(catalog.group,groupFor[id])
    if(pendingReviews.includes(id)){
      for(const field of ['reviewSeed','quality','photorealism','visualQuality'])assert.equal(catalog[field],null,id)
      assert.equal(await page.textContent('#ratings'),'Awaiting visual review')
      assert.equal(await page.textContent('#score'),'—')
    }else{
      assert.equal(catalog.reviewSeed,42)
      assert.equal(catalog.quality,Math.round((2*catalog.photorealism+2*catalog.visualQuality+catalog.exportQuality)/5))
      assert.equal(await page.textContent('#ratings'),'Photorealism '+catalog.photorealism+' · Visual '+catalog.visualQuality)
      assert.equal(catalog.quality,Number(await page.textContent('#score')),id)
    }
    for(const primitive of gltf.meshes.flatMap(m=>m.primitives)){
      assert(primitive.indices!==undefined,id)
      assert(Object.keys(primitive.attributes).every(k=>!k.startsWith('_')),id)
    }
    assert.deepEqual(preset,JSON.parse(decodeURIComponent(new URL(page.url()).hash.slice(1))))
    if(models[id].category){
      assert(gltf.materials.every(m=>m.pbrMetallicRoughness),id)
      assert(gltf.materials.some(m=>m.normalTexture && m.occlusionTexture &&
          m.pbrMetallicRoughness.baseColorTexture && m.pbrMetallicRoughness.metallicRoughnessTexture),id)
      if(id==='station'){
        assert.equal(preset.options.equipment,2)
        assert(gltf.nodes.some(n=>n.name==='Fan'))
      }
      if(id==='bridge')assert(gltf.materials.some(m=>m.alphaMode==='MASK'))
      if(!['pebble'].includes(id))assert(gltf.meshes.some(m=>m.primitives.some(p=>p.attributes.COLOR_0!==undefined)),id)
    }else{
      assert(gltf.materials.some(m=>m.normalTexture && m.occlusionTexture && m.pbrMetallicRoughness.metallicRoughnessTexture))
      if(id!=='butterfly')assert(gltf.materials.every(m=>m.pbrMetallicRoughness.metallicFactor===0))
    }
    if(!models[id].category&&!['trunk','butterfly','moss','shelf','groundRoot','roots'].includes(id)){
      assert(gltf.images[0].bufferView!==undefined)
      // Pepper and bromeliad blades have modeled contours with opaque edges.
      if(id==='shrub'||id==='epiphyte'){
        assert(gltf.materials.some(m=>m.doubleSided && (m.alphaMode??'OPAQUE')==='OPAQUE' &&
          m.normalTexture && m.pbrMetallicRoughness.baseColorTexture),id)
      }else assert(gltf.materials.some(m=>m.alphaMode==='MASK'),id)
    }
    await page.click('#reset')
    assert.equal(await page.locator('input[type=range]').first().inputValue(),String(Object.values(models[id].params)[0][0]))
    console.log(id,data.length)
  }
  await page.fill('input[type=search]','no matching name')
  assert(await page.isVisible('#empty'))
  await page.fill('input[type=search]','')
  assert.equal(await page.textContent('#empty'),'No matching models')
  await page.fill('input[type=search]','coconut')
  assert.equal(await page.textContent('nav button:visible span'),'Palm tree')
  await page.fill('input[type=search]','Nephrolepis')
  assert.equal(await page.locator('nav button:visible').count(),1)
  await page.click('nav button:visible')
  assert.equal(await page.textContent('h1'),'Fern')
  await page.fill('input[type=search]','')
  for(const key of ['rotate','wire','grid']){
    await page.click('#'+key)
    await page.click('#'+key)
  }
  await page.click('#full')
  await page.keyboard.press('Escape')
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(300)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  await shot('mobile')
  await page.click('#imports')
  await shot('mobile-imports')
  assert(await page.locator('#backlog').evaluate(d=>d.scrollWidth<=d.clientWidth))
  await page.click('#backlog button')
  await page.setViewportSize({width:320,height:680})
  await page.click('#gallery')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  await page.click('[data-id=palm]')
  await page.locator('#palette').scrollIntoViewIfNeeded()
  assert(await page.locator('canvas').evaluate(el=>el.getBoundingClientRect().top>=0))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
