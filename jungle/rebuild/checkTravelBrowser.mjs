import {launchBrowser} from './browser.mjs'
import {strict as assert} from 'node:assert'
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:520,height:390},reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.setDefaultTimeout(180000)
  const time=new Date('2026-01-02T10:00:00Z')
  await page.clock.install({time})
  await page.goto(new URL('/jungle/rebuild/#view-4',process.env.BASE_URL||'http://127.0.0.1:4173').href)
  await page.waitForLoadState('networkidle')
  await page.waitForSelector('nav button:visible')
  await page.clock.pauseAt(new Date(time.getTime()+120000))
  const pressed=id=>page.locator(id).getAttribute('aria-pressed')
  assert.equal(await pressed('#play'),'true')
  await page.keyboard.press('b')
  await page.clock.fastForward(50)
  const canvas=page.locator('canvas')
  const read=()=>canvas.evaluate(c=>c.toDataURL())
  const initial=await read()
  await page.locator('[data-shot="5"]').evaluate(b=>b.click())
  await page.clock.fastForward(650)
  const middle=await read()
  await page.clock.fastForward(1800)
  const end=await read()
  assert(initial!==middle&&middle!==end&&end!==initial)
  await page.keyboard.press('r')
  assert(await read()===end)
  await page.keyboard.press('2')
  await page.clock.fastForward(430)
  await page.keyboard.press('6')
  await page.clock.fastForward(2200)
  assert(page.url().endsWith('#view-6'))
  const redirected=await read()
  await page.keyboard.press('r')
  assert(await read()===redirected)
  // A click must leave a flight intact. A drag must stop it at the orbit pose.
  await page.keyboard.press('1')
  await page.clock.fastForward(2200)
  async function startCave(){
    await page.keyboard.press('g')
    await page.clock.fastForward(350)
    assert(page.url().endsWith('#cave'))
    const [x,y]=await canvas.evaluate(c=>{
      for(let y=120;y<260;y+=40)for(let x=130;x<350;x+=40){
        if(document.elementFromPoint(x,y)===c)return [x,y]
      }
    })
    await page.mouse.move(x,y)
    return [x,y]
  }
  await startCave()
  await page.mouse.down()
  await page.mouse.up()
  await page.clock.fastForward(2200)
  const cave=await read()
  await page.keyboard.press('r')
  assert(cave===await read())
  await page.keyboard.press('1')
  await page.clock.fastForward(2200)
  const [x,y]=await startCave()
  await page.mouse.down()
  await page.mouse.move(x+55,y+20)
  await page.mouse.up()
  await page.clock.fastForward(50)
  const dragged=await read()
  await page.clock.fastForward(2200)
  assert(dragged!==cave&&dragged===await read())
  await page.keyboard.press('1')
  await page.clock.fastForward(2200)
  for(const key of ['cenote-a','1','cenote-a','cenote-b','cenote-c','1']){
    const start=await read()
    await page.locator('[data-shot="'+key+'"]').evaluate(b=>b.click())
    if(key==='cenote-a'||key==='1'){
      const frames=new Set([start])
      for(const dt of [320,2080,800,600,400,4000]){
        await page.clock.fastForward(dt)
        frames.add(await read())
        assert.equal(await canvas.evaluate(c=>getComputedStyle(c).opacity),'1')
      }
      assert.equal(frames.size,7,key+' continuous passage')
    }else await page.clock.fastForward(2200)
    const settled=await read()
    await page.keyboard.press('r')
    assert(settled===await read(),key+' flight endpoint')
    assert.equal(await page.locator('nav [data-destination]:visible').count(),3)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.keyboard.press('1')
  const reduced=await read()
  await page.clock.fastForward(700)
  assert(reduced!==redirected&&reduced===await read())
  await page.clock.resume()
  await page.reload()
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  assert.equal(await pressed('#play'),'false')
  await page.keyboard.press('Space')
  assert.equal(await pressed('#photo'),'true')
  await page.keyboard.press('Space')
  async function tabActivate(selector){
    for(let i=0;i<20;i++){
      await page.keyboard.press('Tab')
      if(await page.evaluate(s=>document.activeElement.matches(s),selector)){
        await page.keyboard.press('Space')
        assert.equal(await pressed('#photo'),'false')
        return
      }
    }
    assert.fail('Could not tab to '+selector)
  }
  await tabActivate('[data-shot="2"]')
  assert(page.url().endsWith('#view-2'))
  await tabActivate('#more')
  assert(await page.locator('#settings').evaluate(el=>el.matches(':popover-open')))
  await page.keyboard.press('Escape')
  await tabActivate('#play')
  assert.equal(await pressed('#play'),'true')
  assert.deepEqual(errors,[])
  console.log('Verified camera pin, midpoint, redirection, tap, drag, reset, keyboard controls and motion preferences in Chrome.')
}finally{await browser.close()}
