import {launchBrowser} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:640,height:480}})
  page.setDefaultTimeout(200000)
  const errors=[]
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addInitScript(()=>{
    const gl=WebGL2RenderingContext.prototype
    let screen=true
    const bind=gl.bindFramebuffer,clear=gl.clear
    gl.bindFramebuffer=function(target,object){
      if(target!==this.READ_FRAMEBUFFER)screen=!object
      return bind.call(this,target,object)
    }
    gl.clear=function(flags){
      if(window.sample && (flags&this.COLOR_BUFFER_BIT)){
        if(screen)window.sample.screen++
        else window.sample.offscreen++
      }
      return clear.call(this,flags)
    }
  })
  await page.goto(new URL('/jungle/rebuild/?still#view-1',process.env.BASE_URL||'http://127.0.0.1:4173').href)
  await page.waitForSelector('nav button:visible')
  await page.waitForLoadState('networkidle')
  const result=await page.evaluate(async()=>{
    const canvas=document.querySelector('canvas')
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    await frame()
    await frame()
    const before=canvas.toDataURL()
    const wheel=()=>canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:14,clientX:240,clientY:260,cancelable:true}))
    function burst(){
      window.sample={screen:0,offscreen:0}
      for(let i=0;i<4;i++)wheel()
      return window.sample
    }
    const paused=burst()
    await frame()
    await frame()
    window.sample=null
    const after=canvas.toDataURL()
    // Keep the GTAO noise texture and all scene assets identical.
    document.querySelector('#reset').click()
    await frame()
    const reset=before===canvas.toDataURL()
    for(let i=0;i<4;i++){
      wheel()
      await frame()
    }
    const identical=canvas.toDataURL()===after
    document.querySelector('#play').click()
    const playing=burst()
    await frame()
    window.sample=null
    document.querySelector('#play').click()
    return {paused,playing,reset,identical,changed:before!==after,after}
  })
  const {after,...counts}=result
  console.log(counts,createHash('sha256').update(after).digest('hex'))
  assert.deepEqual(errors,[])
  assert(result.changed)
  assert(result.reset && result.identical)
  if(!process.env.BASELINE){
    assert.equal(result.paused.screen,1)
    assert.equal(result.playing.screen,1)
  }
}finally{await browser.close()}
