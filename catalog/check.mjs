import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {launchBrowser} from '../jungle/rebuild/browser.mjs'
import {reviews} from './visualReviews.js'
import {groups,groupFor} from './quality.js'
import {models} from '@jungle/three-assets'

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
  await shot('desktop')
  assert.equal(await page.locator('nav section').count(),Object.keys(groups).length)
  assert.equal(await page.locator('nav button').count(),Object.keys(models).length)
  await page.click('#quality summary')
  assert.equal(await page.locator('#breakdown div').count(),5)
  // The lowest-rated entries change after each review.
  const buttons=page.locator('nav button[data-id]')
  const scores=await buttons.evaluateAll(rows=>rows.map(row=>[row.dataset.id,Number(row.querySelector('small').textContent)]))
  await page.click('#work')
  for(const [id,score] of scores){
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
  await page.click('#quality summary')
  await page.fill('#seed','4294967295')
  await page.press('#seed','Enter')
  await page.locator('[data-key=coconuts]').press('ArrowRight')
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
    assert.equal(data.toString('ascii',0,4),'glTF')
    assert.equal(data.readUInt32LE(8),data.length)
    const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    assert(gltf.meshes.length)
    const {preset,catalog}=gltf.nodes.find(n=>n.extras?.preset).extras
    assert.equal(catalog.group,groupFor[id])
    assert.equal(catalog.reviewSeed,42)
    assert.equal(catalog.quality,Math.round((2*catalog.photorealism+2*catalog.visualQuality+catalog.exportQuality)/5))
    assert.equal(await page.textContent('#ratings'),'Photorealism '+catalog.photorealism+' · Visual '+catalog.visualQuality)
    assert.equal(catalog.quality,Number(await page.textContent('#score')),id)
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
      assert(gltf.materials.some(m=>m.alphaMode==='MASK'))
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
  assert.deepEqual(errors,[])
}finally{await browser.close()}
