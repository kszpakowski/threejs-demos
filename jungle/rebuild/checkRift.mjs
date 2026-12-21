import {launchBrowser} from './browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const label=process.argv[2]
assert.match(label,/^[a-z0-9-]+$/)
const path=new URL('./reviews/'+label+'/',import.meta.url)
mkdirSync(path,{recursive:true})
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:720,height:720}})
  page.setDefaultTimeout(180000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  // Inject the inspection lens only in the test page. Keep all planting clearances intact.
  await page.route('**/rebuild/main.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+`
      window.flowOverlay=mode=>{
        const mesh=detail.children.find(o=>o.userData.surface||o.material?.customProgramCacheKey?.().startsWith('cascade-filaments'))
        if(!mesh)throw Error('Missing cascade sheet')
        const m=mesh.material
        const base=mesh.userData.surface??={compile:m.onBeforeCompile,key:m.customProgramCacheKey}
        m.customProgramCacheKey=mode==='restore'?base.key:()=>mode
        m.wireframe=mode==='wire'
        m.onBeforeCompile=mode==='restore'?base.compile:function(shader,renderer){
          base.compile.call(this,shader,renderer)
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', mode==='wire'?
            'gl_FragColor=vec4(0.1,0.65,0.47,0.8);':
            'float d=length(vViewPosition); gl_FragColor=vec4(fract(d*2.),vViewPosition.z*0.15+1.6,step(8.,meshUV.y),1.);')
        }
        m.needsUpdate=true
        draw()
      }
      window.checkWall=(eye,target,fov)=>{
        camera.position.set(...eye)
        orbit.target.set(...target)
        camera.fov=fov
        camera.updateProjectionMatrix()
        orbit.update()
        draw()
      }
    `})
  })
  await page.goto(new URL('/jungle/rebuild/?still#view-3',process.env.BASE_URL||'http://localhost:5174').href)
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  const falls=[
    ['lip',[3.8,6.65,-2.35],[5.86,3.98,-7.42],32],
    ['spray',[5.38,7.68,-6.37],[3.34,0.65,-1.34],29],
    ['front',[0,5.95,18.3],[3.93,2.52,-3.65],22],
    ['pool',[0,5.95,18.3],[0,3.98,0],48]
  ]
  for(const [name,eye,target,fov] of process.env.FALLS?falls:[
    ['east',[7.16,6.6,2.32],[2.25,4.35,-7.4],25],
    ['side',[5.3,6.5,1.42],[2.16,4.25,-7.6],23],
    ['falls',[0,5.95,18.3],[0,3.98,0],48],
    ['wide',[8.29,6.68,2.53],[1,5.91,-0.25],72.4]
  ]){
    if(name==='wide')await page.setViewportSize({width:1440,height:810})
    await page.evaluate(args=>window.checkWall(...args),[eye,target,fov])
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const data=await page.locator('canvas').evaluate(canvas=>canvas.toDataURL())
    writeFileSync(new URL(name+'.png',path),Buffer.from(data.split(',')[1],'base64'))
    if(process.env.FALLS && name==='spray'){
      for(const mode of ['depth','wire','restore']){
        await page.evaluate(mode=>window.flowOverlay(mode),mode)
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
        if(mode!=='restore'){
          const image=await page.locator('canvas').evaluate(canvas=>canvas.toDataURL())
          writeFileSync(new URL(mode+'.png',path),Buffer.from(image.split(',')[1],'base64'))
        }
      }
      await page.keyboard.press('m')
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))))
      await page.keyboard.press('m')
      const moved=await page.locator('canvas').evaluate(canvas=>canvas.toDataURL())
      assert.notEqual(moved===data,true,'Waterfall remained static')
      writeFileSync(new URL('motion.png',path),Buffer.from(moved.split(',')[1],'base64'))
      await page.keyboard.press('r')
    }
    assert.deepEqual(errors,[])
  }
}finally{await browser.close()}
