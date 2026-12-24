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
      import {world as stationWorld} from './stationLayout.js'
      window.stationEye=()=>local(camera.position).toArray()
      window.readEye=()=>camera.position.toArray()
      window.heading=()=>camera.quaternion.toArray()
      // Aim ahead along the centreline using the same mouse input as a player.
      window.steer=()=>{
        const {x,z}=camera.position
        const heading=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y
        const ahead=stationWorld(.24,0,local(camera.position).z-.65)
        const desired=x>28?-Math.PI/2-Math.atan2(ahead.z-z,ahead.x-x)
          :-Math.PI/2-Math.atan2(trailCenter(x+.45)-z,.45)
        canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,movementX:Math.round((heading-desired)/.0023)}))
      }
    `})
  })
  await page.goto((process.env.BASE_URL||'http://localhost:5173')+'/jungle/rebuild/'+(process.env.WALK_PLAYING?'':'?still'))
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
  const stationEye=()=>page.evaluate(()=>window.stationEye())
  for(const [key,sign] of [['w',-1],['s',1]]){
    await page.keyboard.down(key)
    for(const goal of sign<0?[1.35,.15,-.5,-3]:[-.5,.15,1.35,2.85]){
      try{
        await page.waitForFunction(([goal,sign])=>{
          if(sign<0)window.steer()
          return sign*(window.stationEye()[2]-goal)>=0
        },[goal,sign],{timeout:8000})
      }catch(error){
        console.error('Blocked at',await stationEye())
        throw error
      }
      await page.keyboard.up(key)
      const [x,y,z]=await stationEye()
      console.log(key,x,y,z)
      if(z<1.5)assert.ok(Math.abs(y-2.37)<.01)
      await page.screenshot({path:join(process.env.QA_OUTPUT||tmpdir(),'cabin-'+key+'-'+goal+'.png')})
      await page.keyboard.down(key)
    }
    await page.keyboard.up(key)
  }
  assert.ok((await stationEye())[1]<1.7)
  console.log('Crouched under the fallen trees, climbed the stairs, reached the radio desk and returned outside.')
  console.log('Walked across the bridge and back, looked around and restored the starting camera.')
}finally{await browser.close()}
