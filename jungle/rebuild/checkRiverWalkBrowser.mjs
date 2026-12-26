import {launchBrowser} from './browser.mjs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'

// Use the Vite development server. Advance the normal walk controller with
// deterministic input frames, retaining collision against the rendered world.
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:720,height:450}})
  page.setDefaultTimeout(300000)
  page.on('pageerror',console.error)
  await page.route('**/rebuild/main.js*',async request=>{
    const response=await request.fetch()
    await request.fulfill({response,body:await response.text()+`
      import {riverWalk} from './riverRoute.js'
      const {west,basin,cave,climb,pools}=riverWalk
      const reverse=points=>[...points].reverse()
      const sections=[
        west.slice(1,31),west.slice(31,83),west.slice(83),basin.slice(0,2),
        cave.slice(0,7),cave.slice(7),reverse(cave.slice(6)),reverse(cave.slice(0,6)),
        [basin[2],climb[0]],climb.slice(1,29),climb.slice(29),pools,reverse(pools),
        reverse(climb.slice(27)),reverse(climb.slice(0,27)),reverse(basin.slice(0,3)),
        reverse(west.slice(83)),reverse(west.slice(30,83)),reverse(west.slice(1,30))
      ]
      window.advanceSection=index=>{
        const eye=camera.position
        const send=type=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',bubbles:true}))
        send('keydown')
        let now=performance.now()
        walk.update(now)
        for(const target of sections[index]){
          for(let i=0;i<80;i++){
            const dx=target.x-eye.x,dz=target.z-eye.z
            const distance=Math.hypot(dx,dz)
            if(distance<.015)break
            const yaw=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ').y
            const desired=Math.atan2(-dx,-dz)
            canvas.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,buttons:1,
              movementX:Math.round((yaw-desired)/.0023)}))
            const prev=eye.clone()
            now+=Math.min(90,distance*500)
            walk.update(now)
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
  for(let i=0;i<19;i++){
    const eye=await page.evaluate(i=>window.advanceSection(i),i)
    console.log(i,eye)
    if(i===5)assert.ok(eye[2]< -26)
    if(i===11)assert.ok(eye[1]>7.8)
    if(i===18)assert.ok(eye[0]> -9)
    await page.screenshot({path:join(process.env.QA_OUTPUT||tmpdir(),'river-walk-'+i+'.jpg')})
  }
  await page.keyboard.press('Escape')
  await page.waitForSelector('nav button:visible')
}finally{
  await browser.close()
}
