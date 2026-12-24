import {launchBrowser} from './browser.mjs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
// Run against the Vite development server to inspect the unbundled camera.
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:720,height:450}})
  page.setDefaultTimeout(300000)
  page.on('pageerror',console.error)
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.route('**/rebuild/main.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+`
      import {trailZ as trailCenter} from './stationGround.js'
      window.readEye=()=>camera.position.toArray()
      window.heading=()=>camera.quaternion.toArray()
      // Aim ahead along the centreline using the same mouse input as a player.
      window.steer=()=>{
        const {x,z}=camera.position
        const heading=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y
        const desired=-Math.PI/2-Math.atan2(trailCenter(x+.45)-z,.45)
        canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,movementX:Math.round((heading-desired)/.0023)}))
      }
    `})
  })
  await page.goto((process.env.BASE_URL||'http://localhost:5173')+'/jungle/rebuild/?still')
  await page.waitForSelector('main:not([inert])')
  const eye=()=>page.evaluate(()=>window.readEye())
  const start=await eye()
  await page.click('#walk')
  await page.keyboard.down('Shift')
  for(const [key,direction] of [['w',1],['s',-1]]){
    await page.keyboard.down(key)
    await page.waitForFunction(sign=>sign*window.readEye()[0]>7, direction,{timeout:30000})
    await page.keyboard.up(key)
    await page.screenshot({path:join(process.env.QA_OUTPUT||tmpdir(),'walk-'+key+'.png')})
  }
  await page.keyboard.up('Shift')
  const heading=await page.evaluate(()=>window.heading())
  await page.mouse.move(300,220)
  await page.mouse.down()
  await page.mouse.move(400,200)
  await page.mouse.up()
  await page.waitForFunction(before=>window.heading().some((v,i)=>v!==before[i]),heading,{timeout:5000})
  await page.keyboard.press('Escape')
  await page.waitForSelector('nav button:visible')
  assert.deepEqual(await eye(),start)
  await page.keyboard.press('p')
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  async function reach(x){
    try{
      await page.waitForFunction(goal=>{
        window.steer()
        return window.readEye()[0]>=goal
      },x,{timeout:45000})
    }catch(error){
      console.error('Stopped at',await eye())
      throw error
    }
  }
  await reach(12)
  await page.keyboard.up('Shift')
  await page.keyboard.press('c')
  await reach(16.5)
  await page.keyboard.press('c')
  await reach(17)
  assert.match(await page.locator('#stance').textContent(),/Low clearance/)
  await page.keyboard.press('c')
  await reach(23)
  await page.keyboard.press('c')
  await reach(29.6)
  await page.keyboard.up('w')
  assert.ok((await eye())[1]>13)
  await page.screenshot({path:join(process.env.QA_OUTPUT||tmpdir(),'walk-station.png')})
  console.log('Reached the station steps after crouching under the fallen trees.')
  console.log('Walked across the bridge and back, looked around and restored the starting camera.')
}finally{await browser.close()}
