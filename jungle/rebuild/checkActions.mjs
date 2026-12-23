import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {shots} from './cameras.js'

const dir=join(process.env.QA_OUTPUT||mkdtempSync(join(tmpdir(),'jungle-')),'actions')
mkdirSync(dir,{recursive:true})
console.log(dir)
const browser=await launchBrowser()
try{
  const viewport={width:760,height:560}
  const page=await browser.newPage({viewport,hasTouch:true,deviceScaleFactor:1})
  page.setDefaultTimeout(180000)
  const errors=[],frames=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  const time=new Date('2026-01-02T10:00:00Z')
  await page.clock.install({time})
  await page.goto(new URL('/jungle/rebuild/?still#station-a',process.env.BASE_URL||'http://127.0.0.1:4173').href)
  await waitForAssets(page)
  await page.clock.pauseAt(new Date(time.getTime()+150000))
  // The shutter interaction straddles a minute boundary. Hold the current
  // lighting through reset comparisons while the animation clock advances.
  await page.locator('#hour').dispatchEvent('input')
  assert(await page.isEnabled('#sync-time'))
  const key=k=>page.keyboard.press(k)
  const step=ms=>page.clock.fastForward(ms)
  const select=async shot=>{
    if(!page.url().endsWith('#'+shot)){
      await page.locator('[data-shot="'+(shot==='view-1'?1:shot)+'"]').click()
    }
    assert(page.url().endsWith('#'+shot))
    const ids=await page.locator('[data-action]:visible').evaluateAll(nodes=>nodes.map(n=>n.id))
    assert.deepEqual(ids,shot.startsWith('interior')?['tune', 'tape', 'chart', 'fan', 'shutters']:shot.startsWith('wreck')?['radio']:shot.startsWith('cenote')?['roots','pebble','shoal','bats']:shot.startsWith('station')?['dish','door']:shot.startsWith('terraces')?['surge','stone']:['load'])
    await page.locator('#reference img').evaluate(img=>img.decode())
  }
  const read=()=>page.locator('canvas').evaluate(canvas=>canvas.toDataURL())
  const save=async name=>{
    const data=await read()
    writeFileSync(join(dir,name+'.png'),Buffer.from(data.split(',')[1],'base64'))
    frames.push({name,url:page.url(),shot:shots.find(s=>s[4]===page.url().split('#')[1])})
    return data
  }
  for(const [id,shot,ms] of [['dish','station-a',[1800,4100]],['door','station-c',[1200,2600,3900]],
    ['surge','terraces-a',[2000,6000,9400]],['stone','terraces-b',[700,1370,2090]],
    ['fan','interior-a',[770,1830]],['tape','interior-b',[730,1640]],
    ['tune','interior-b',[1290,2340]],['chart','interior-a',[1300]],
    ['shutters','interior-c',[1200,2400]],
    ['radio','wreck-c',[125,700]],
    ['roots','cenote-a',[210,850]],['shoal','cenote-b',[440,1450]],
    ['pebble','cenote-c',[420,1210,1890]],['bats','cenote-a',[700,2100]]]){
    if(id==='fan')await select('interior-a')
    if(id==='radio')await select('wreck-a')
    await select(shot)
    await key('r')
    await page.screenshot({path:join(dir,id+'-ui.png')})
    const rest=await save(id+'-rest')
    const button=page.locator('#'+id)
    if(id==='door'||id==='roots')await button.press('Enter')
    else if(id==='stone'||id==='pebble')await button.tap()
    else await button.click()
    assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'true')
    await step(20)
    let previous=0
    for(const t of ms){
      await step(t-previous)
      assert((await save(id+'-'+t))!==rest,id+' did not animate')
      previous=t
    }
    await key('m')
    // Touch mode redraws both reflections once at still quality.
    await step(25)
    const paused=await read()
    await step(300)
    assert(paused===await read())
    await key('r')
    const restored=await read()
    if(rest!==restored)writeFileSync(join(dir,id+'-reset.png'),Buffer.from(restored.split(',')[1],'base64'))
    assert(rest===restored,id+' reset')
    console.log(id,'passed')
    if(id==='door')await select('view-1')
  }
  await select('view-1')
  const initialHour=await page.locator('#hour').inputValue()
  async function exposure(minutes,rain=false){
    await page.locator('#rain').evaluate((box,wet)=>{
      if(box.checked===wet)return
      box.checked=wet
      box.dispatchEvent(new Event('change'))
    },rain)
    await page.locator('#hour').evaluate((slider,value)=>{
      slider.value=value
      slider.dispatchEvent(new Event('input'))
    },minutes)
    await step(100)
    return page.locator('canvas').evaluate(canvas=>{
      const sample=document.createElement('canvas').getContext('2d')
      sample.drawImage(canvas,0,0,48,32)
      const pixels=sample.getImageData(0,0,48,32).data
      let light=0
      for(let i=0;i<pixels.length;i+=4)light+=.21*pixels[i]+.72*pixels[i+1]+.07*pixels[i+2]
      return light/(48*32)
    })
  }
  // Visit zone entries first so the local markers are available.
  for(const shot of ['view-1','terraces-a','terraces-b','wreck-a','wreck-c',
    'station-a','station-c','interior-a','cenote-a','cenote-b']){
    await select(shot)
    const noon=await exposure(720),sunset=await exposure(1080),night=await exposure(1436)
    if(shot==='wreck-a'){
      // Sample the same two patches in the central square at any DPR.
      // Overall exposure alone cannot catch a wing lost against the trees.
      const [wing,forest]=await page.locator('canvas').evaluate(canvas=>{
        const ctx=document.createElement('canvas').getContext('2d')
        ctx.canvas.width=ctx.canvas.height=540
        const side=Math.min(canvas.width,canvas.height)
        ctx.drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,540,540)
        function luma(x,y,w,h){
          const pixels=ctx.getImageData(x,y,w,h).data
          let sum=0
          for(let i=0;i<pixels.length;i+=4)sum+=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2]
          return sum/(w*h)
        }
        return [luma(171,311,68,26),luma(230,365,55,30)]
      })
      console.log('Night wing and forest brightness',{wing,forest})
      assert(wing>forest+5,'Canopy wing must separate from the forest at night')
    }
    const wet=await exposure(720,true),restored=await exposure(720)
    console.log(shot,'mean brightness',{noon,sunset,night,wet,restored})
    assert(sunset>night&&sunset<noon,shot+' sunset exposure')
    assert(wet>night&&Math.abs(wet-noon)>.1,shot+' rain exposure')
    assert(night>2&&night<noon*.55,shot+' night exposure')
    assert(Math.abs(restored-noon)<1,shot+' daylight restoration')
  }
  await exposure(initialHour)
  await select('view-1')
  await page.setViewportSize({width:320,height:568})
  await step(100)
  for(const shot of ['station-a','station-b','interior-a','interior-b','interior-c','terraces-a','terraces-c','wreck-a','wreck-b','wreck-c','cenote-a','cenote-b','cenote-c','view-1']){
    await select(shot)
    await page.screenshot({path:join(dir,shot+'-narrow.png')})
    await key('v')
    assert(await page.locator('nav').isHidden())
    await key('v')
  }
  await page.clock.resume()
  await page.goto(new URL('/jungle/rebuild/?still#interior-b',page.url()).href)
  await page.reload()
  await waitForAssets(page)
  await select('interior-b')
  await key('Space')
  assert(await page.locator('#reference img').evaluate(i=>i.naturalWidth>0&&i.src.endsWith('05-wnetrze-b.png')))
  await key('Space')
  await page.goto(new URL('/jungle/rebuild/?still#wreck-c',page.url()).href)
  await waitForAssets(page)
  await select('wreck-c')
  await key('Space')
  assert(await page.locator('#reference img').evaluate(i=>i.naturalWidth>0&&i.src.endsWith('wreck-c.png')))
  await key('Space')
  await select('terraces-a')
  await page.goto(new URL('/jungle/rebuild/?still#cenote-b',page.url()).href)
  await page.reload()
  await waitForAssets(page)
  await select('cenote-b')
  await key('Space')
  assert(await page.locator('#reference').isVisible())
  assert(await page.locator('#reference img').evaluate(i=>i.naturalWidth>0&&i.src.endsWith('02-cenota-b.png')))
  await key('Space')
  await select('view-1')
  assert.deepEqual(errors,[])
  writeFileSync(join(dir,'frames.json'),JSON.stringify({viewport,frames},null,2))
}finally{await browser.close()}
