import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {modelPreset,createModel,disposeModel} from '@jungle/three-assets'
import {launchBrowser} from '../jungle/rebuild/browser.mjs'
import {crownLevels} from './crownLOD.js'

for(let variant=0;variant<4;variant++){
  const model=createModel('crownSpray',{variant})
  model.traverse(o=>{
    if(o.geometry?.index.count!==9000)return
    const levels=crownLevels(o.geometry)
    assert.equal(levels.at(1).index.count,2250)
    assert.equal(levels.at(1).attributes.position.count,600)
    const mid=levels.at(.5).attributes.position.array.slice()
    levels.at(.8)
    assert.deepEqual(mid,levels.at(.5).attributes.position.array)
    assert.equal(levels.at(0),o.geometry)
    levels.dispose()
  })
  disposeModel(model)
}
const dir=mkdtempSync(join(tmpdir(),'crown-review-'))
console.log(dir)
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const url=new URL('catalog/',process.env.BASE_URL||'http://127.0.0.1:5173/')
  url.hash=encodeURIComponent(JSON.stringify(modelPreset('crownSpray')))
  await page.goto(url.href)
  await page.waitForSelector('#lod-status')
  await page.click('#grid')
  const results=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'),range=document.querySelector('#lod-distance')
    const gl=canvas.getContext('webgl2'),mode=document.querySelector('#lod-mode')
    function capture(px){
      range.value=Math.log(canvas.height/(2*Math.tan(16*Math.PI/180)*px))
      range.dispatchEvent(new Event('input'))
      const data=new Uint8Array(128*128*4)
      gl.readPixels((canvas.width-128)>>1,(canvas.height-128)>>1,128,128,gl.RGBA,gl.UNSIGNED_BYTE,data)
      return data
    }
    function diff(a,b){
      let sum=0,changed=0,max=0
      for(let i=0;i<a.length;i+=4){
        let delta=0
        for(let c=0;c<4;c++)delta=Math.max(delta,Math.abs(a[i+c]-b[i+c]))
        sum+=delta
        if(delta)changed++
        max=Math.max(max,delta)
      }
      return {changed,max,sum}
    }
    const route=[95,90.01,89.99,85,80,75,70,65,60,55,50,45,40.01,39.99,35]
    const outward=route.map(capture)
    const frames={},control=[]
    const reverse=route.map((_,i)=>capture(route[route.length-1-i])).reverse()
    const active=document.querySelector('#lod-status').textContent
    const pairs=[]
    for(const level of ['0','1','auto']){
      mode.value=level
      mode.dispatchEvent(new Event('change'))
      const boundary=level==='0'?90:40
      control.push(diff(capture(boundary+.01),capture(boundary-.01)))
      const samples=[]
      for(const size of [95,65,40,30]){
        samples.push(capture(size))
        frames[level+'-'+size]=canvas.toDataURL()
      }
      pairs.push(samples)
    }
    return {frames,control,active,reverse:outward.map((a,i)=>diff(a,reverse[i]).sum),
      boundaries:[diff(outward[1],outward[2]),diff(outward[12],outward[13])],
      comparison:pairs[0].map((a,i)=>diff(a,pairs[2][i]))}
  })
  const {frames,...report}=results
  for(const [name,url] of Object.entries(frames))writeFileSync(join(dir,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
  console.log(report)
  assert(report.reverse.every(sum=>sum===0))
  assert.equal(report.comparison[0].sum,0)
  assert(report.comparison[2].changed>0)
  assert(report.boundaries.every((b,i)=>b.sum<=report.control[i].sum+255))
  await page.click('#lod-play')
  await page.waitForFunction(()=>document.querySelector('#lod-status').textContent.startsWith('Full'))
  await page.waitForFunction(()=>document.querySelector('#lod-status').textContent.startsWith('Reduced'))
  await page.waitForFunction(()=>document.querySelector('#lod-play').textContent==='Play round trip')
  assert.match(await page.textContent('#lod-status'),/^Reduced/)
  await page.setViewportSize({width:390,height:844})
  await page.locator('#lod').scrollIntoViewIfNeeded()
  await page.screenshot({path:join(dir,'mobile.png')})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.setViewportSize({width:1440,height:2000})
  await page.waitForFunction(()=>document.querySelector('canvas').height>1800)
  await page.locator('#lod-distance').press('End')
  await page.waitForFunction(()=>document.querySelector('#lod-status').textContent.startsWith('Reduced'))
  assert.deepEqual(errors,[])
}finally{await browser.close()}
