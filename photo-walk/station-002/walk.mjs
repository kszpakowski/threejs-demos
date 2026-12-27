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
      import {trailZ as centerline} from './stationGround.js'
      window.stepTo=goal=>{
        const eye=camera.position
        const sign=Math.sign(goal-eye.x)
        const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',bubbles:true}))
        let now=performance.now()
        walk.update(now)
        send('keydown')
        for(let i=0;i<400;i++){
          const distance=sign*(goal-eye.x)
          if(distance<.025)break
          const yaw=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y
          const dz=eye.x<8&&sign>0?-eye.z:centerline(eye.x+sign*.44)-eye.z
          const desired=Math.atan2(-sign*.44,-dz)
          canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,movementX:Math.round((yaw-desired)/.0023)}))
          const previous=eye.clone()
          walk.update(now+=Math.min(70,distance*500))
          if(previous.distanceTo(eye)>.32||i===399)throw Error('Blocked at '+eye.toArray()+' heading to '+goal)
        }
        send('keyup')
        return eye.toArray()
      }
      window.settle=()=>{
        let now=performance.now()
        for(let i=0;i<12;i++)walk.update(now+=70)
        return document.querySelector('#stance').textContent
      }
    `})
  })
  await page.goto('http://127.0.0.1:5187/jungle/rebuild/?still&full#view-1')
  await waitForAssets(page)
  await page.click('#walk')
  async function change(){
    await page.keyboard.press('c')
    return page.evaluate(()=>window.settle())
  }
  for(const [i,x] of [10.64,13.2,15.68,17,19,21,19,17,15.68,13.2,10.64].entries()){
    if(i===2||i===6)await change()
    const eye=await page.evaluate(x=>window.stepTo(x),x)
    console.log(i,eye)
    if(i===3){
      const label=await change()
      console.log(label)
      assert.match(label,/Low clearance/)
      await change()
    }
    if(i===5||i===9)await change()
    await page.screenshot({path:fileURLToPath(new URL(i+'.jpg',out))})
  }
  await page.keyboard.press('Escape')
  assert.deepEqual(errors,[])
}finally{await browser.close()}
