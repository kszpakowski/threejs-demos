import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {shots,conceptPath} from './cameras.js'
import {stationShots} from './stationLayout.js'
const [, ,label,...keys]=process.argv
assert.match(label,/^[a-z0-9-]+$/)
const ids=keys.length?keys:stationShots.map(s=>s[4])
const slug=k=>/^[1-8]$/.test(k)?'view-'+k:k
const lookup=id=>shots.find((s,i)=>(s[4]??'view-'+(i+1))===id)
for(const key of ids)assert(lookup(slug(key)),'Unknown view '+key)
const path=new URL('./reviews/'+label+'/',import.meta.url)
mkdirSync(path)
const browser=await launchBrowser()
try{
  const width=Number(process.env.WIDTH||512),height=Number(process.env.HEIGHT||width)
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
  page.setDefaultTimeout(150000)
  const base=new URL('/jungle/rebuild/',process.env.BASE_URL||'http://127.0.0.1:5187')
  await page.goto(base+'?still#'+slug(ids[0]))
  await waitForAssets(page)
  const manifest={width,height,label,paused:true,views:[],renderer:await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })}
  console.log(manifest.renderer)
  const read=()=>page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    return document.querySelector('canvas').toDataURL().split(',')[1]
  })
  for(const key of ids){
    const id=slug(key)
    const pose=lookup(id)
    const start=Date.now()
    if(page.url().split('#')[1]!==id)await page.goto(base+'?still#'+id)
    await page.waitForFunction(name=>document.querySelector('#shot').textContent.endsWith(' · '+name),pose[0])
    const data=await read()
    assert.equal(new URL(page.url()).hash,'#'+id)
    const title=await page.locator('#shot').textContent()
    if(pose[4]){
      assert(title.includes(pose[0]))
      await page.locator('#reference img').evaluate(async img=>await img.decode())
      assert((await page.locator('#reference img').getAttribute('src'))===conceptPath(id))
    }
    assert.deepEqual(errors,[])
    const ms=Date.now()-start
    manifest.views.push({id,title,pose,reference:await page.locator('#reference img').getAttribute('src'),readbackMs:ms})
    writeFileSync(new URL(key+'.png',path),Buffer.from(data,'base64'))
    writeFileSync(new URL('manifest.json',path),JSON.stringify(manifest,null,2))
    console.log(id,ms)
    if(process.env.MIRROR&&key===ids[0]){
      await page.keyboard.press('p')
      const off=await read()
      assert(off!==data,'The reflection switch did not change this view')
      writeFileSync(new URL(key+'-no-mirror.png',path),Buffer.from(off,'base64'))
      await page.keyboard.press('p')
      assert(await read()===data,'The reflection switch did not restore this view')
      console.log('Reflection round trip passed')
    }
    if(process.env.PROXY){
      await page.keyboard.press('b')
      writeFileSync(new URL(key+'-proxy.png',path),Buffer.from(await read(),'base64'))
      await page.keyboard.press('b')
    }
    if(process.env.MOTION&&key===ids.at(-1)){
      await page.keyboard.press('m')
      await read()
      await page.keyboard.press('m')
      const moved=await read()
      assert(moved!==data)
      writeFileSync(new URL(key+'-motion.png',path),Buffer.from(moved,'base64'))
      assert((await read())===moved)
      await page.keyboard.press('r')
      assert((await read())===data)
      assert.deepEqual(errors,[])
      console.log('Motion, pause and reset passed')
    }
  }
}finally{await browser.close()}
