import {launchBrowser} from './browser.mjs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'

// Use the Vite development server. Advance the normal walk controller with
// deterministic input frames, retaining collision against the rendered world.
const browser=await launchBrowser()
try{
  const low=process.env.WALK_LOW==='1'
  const page=await browser.newPage({viewport:{width:720,height:450}})
  page.setDefaultTimeout(300000)
  page.on('pageerror',console.error)
  await page.route('**/rebuild/main.js*',async request=>{
    const response=await request.fetch()
    await request.fulfill({response,body:await response.text()+`
      import {riverWalk} from './riverRoute.js'
      import {basin,cave} from './swimChecks.js'
      const {west,climb,pools,wreck:aircraftWalk}=riverWalk
      const reverse=points=>[...points].reverse()
      const swim=(...points)=>points.map(([x,z])=>new T.Vector3(x,.85,z))
      const sections=[
        west.slice(1,31),west.slice(31,83),west.slice(83),basin.slice(0,2),
        [...swim([3,5],[0,2]),...cave.slice(0,7)],cave.slice(7),
        [...swim([-8,-24],[-14,-24],[-15,-29],[-14,-24],[-8,-24]),...reverse(cave.slice(6))],
        reverse(cave.slice(0,6)),
        [basin[2],climb[0]],climb.slice(1,29),climb.slice(29),pools,
        aircraftWalk.slice(0,6),aircraftWalk.slice(6,17),aircraftWalk.slice(17,21),aircraftWalk.slice(21),
        reverse(aircraftWalk.slice(17)),reverse(aircraftWalk.slice(5,17)),reverse(aircraftWalk.slice(0,5)),reverse(pools),
        reverse(climb.slice(27)),reverse(climb.slice(0,27)),reverse(basin.slice(0,3)),
        reverse(west.slice(83)),reverse(west.slice(30,83)),reverse(west.slice(1,30))
      ]
      window.walkEyeHeight=()=>camera.position.y
      window.advanceSection=index=>{
        const eye=camera.position
        const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',bubbles:true}))
        send('keydown')
        let now=performance.now()
        walk.update(now)
        for(const target of sections[index]){
          // Swim into the low outcrop, then back away to open water.
          const probe=index===6&&target.z===-29

          for(let i=0;i<80;i++){
            const dx=target.x-eye.x,dz=target.z-eye.z
            const distance=Math.hypot(dx,dz)
            if(distance<.015){
              if(probe)throw Error('Passed through the outcrop')
              break
            }
            const yaw=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y
            const desired=Math.atan2(-dx,-dz)
            canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,
              movementX:Math.round((yaw-desired)/.0023)}))
            const prev=eye.clone()
            now+=Math.min(90,distance*${low?740:500})
            walk.update(now)
            if(probe&&eye.distanceTo(prev)<.001){
              if(eye.z> -28)throw Error('Blocked before the outcrop')
              break
            }
            if(eye.distanceTo(prev)>.32||i===79)throw Error('Blocked or discontinuous at '+prev.toArray()+' toward '+target.toArray())
          }
        }
        send('keyup')
        return eye.toArray()
      }
    `})
  })
  await page.goto((process.env.BASE_URL||'http://localhost:5173')+'/jungle/rebuild/'+(process.env.WALK_PLAYING?'':'?still'))
  await page.waitForSelector('main:not([inert])')
  await page.click('#walk')
  if(low){
    const standingEye=await page.evaluate(()=>window.walkEyeHeight())
    await page.keyboard.press('c')
    await page.waitForFunction(()=>document.querySelector('#stance').textContent==='C stand')
    // The label changes immediately. Wait for the full 1.65 m to 0.50 m
    // transition so the first simulated step does not include that drop.
    await page.waitForFunction(y=>Math.abs(window.walkEyeHeight()-y)<.001,standingEye-1.15)
  }
  for(let i=0;i<26;i++){
    const eye=await page.evaluate(i=>window.advanceSection(i),i)
    console.log(i,eye)
    if(i===5)assert.ok(eye[2]< -26&&Math.abs(eye[1]-(low?.52:.85))<.001)
    if(i===11)assert.ok(eye[1]>(low?7.3:7.8))
    if(i===15)assert.ok(eye[2]< -35)
    if(i===25)assert.ok(eye[0]> -9)
    await page.screenshot({path:join(process.env.QA_OUTPUT||tmpdir(),(low?'river-low-':'river-walk-')+i+'.jpg')})
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('nav button:visible')
}finally{
  await browser.close()
}
