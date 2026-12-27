import {launchBrowser} from '../../jungle/rebuild/browser.mjs'
import {waitForAssets} from '../../jungle/rebuild/waitForAssets.mjs'
import {mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const out=new URL(process.argv[2]+'/walk/',import.meta.url)
mkdirSync(out,{recursive:true})
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:960,height:600}})
  page.setDefaultTimeout(240000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/rebuild/main.js*',async request=>{
    const response=await request.fetch()
    await request.fulfill({response,body:await response.text()+`
      import {riverWalk} from './riverRoute.js'
      window.stepTo=goal=>{
        const eye=camera.position
        const p=riverWalk.west[goal]
        const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',bubbles:true}))
        let now=performance.now()
        walk.update(now)
        send('keydown')
        for(let i=0;i<400;i++){
          const distance=Math.hypot(p.x-eye.x,p.z-eye.z)
          if(distance<.025)break
          const yaw=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y
          const desired=Math.atan2(eye.x-p.x,eye.z-p.z)
          canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,movementX:Math.round((yaw-desired)/.0023)}))
          const previous=eye.clone()
          walk.update(now+=Math.min(70,distance*420))
          if(previous.distanceTo(eye)>.32||i===399)throw Error('Blocked at '+eye.toArray()+' heading to '+goal)
        }
        send('keyup')
        return eye.toArray()
      }
    `})
  })
  await page.goto('http://127.0.0.1:5187/jungle/rebuild/?still&full#view-1')
  await waitForAssets(page)
  await page.click('#walk')
  for(let i=1;i<=86;i++){
    const j=i<=51?i:102-i
    const eye=await page.evaluate(j=>window.stepTo(j),j)
    if(j>=28&&j%2){
      console.log(i,j,eye)
      await page.screenshot({path:fileURLToPath(new URL(i+'.jpg',out))})
    }
  }
  await page.keyboard.press('Escape')
  assert.deepEqual(errors,[])
}finally{await browser.close()}
