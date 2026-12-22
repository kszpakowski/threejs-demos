import {airframe} from '../jungle/rebuild/wreckLayout.js'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {launchBrowser} from '../jungle/rebuild/browser.mjs'
import {waitForAssets} from '../jungle/rebuild/waitForAssets.mjs'
import {world} from '../jungle/rebuild/stationLayout.js'
import {shots} from '../jungle/rebuild/cameras.js'

const dir=process.env.QA_OUTPUT||mkdtempSync(join(tmpdir(),'jungle-impact-'))
mkdirSync(dir,{recursive:true})
console.log(dir)
const browser=await launchBrowser()
try{
  const viewport={width:960,height:680}
  const page=await browser.newPage({viewport,deviceScaleFactor:1})
  page.setDefaultTimeout(180000)
  const errors=[],frames=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  // Preview standalone vegetation in this browser only. The production
  // forest uses many batched shrubs with a different scale and budget.
  const trial=process.env.IMPACT_TRUNK?'trunk':process.env.IMPACT_SHRUB?'shrub':null
  if(trial)await page.route('**/jungle/rebuild/forest.js*',async route=>{
    const response=await route.fetch()
    const source=await response.text()
    const body="import {createModel as specimen} from '/packages/three-assets/index.js'\n"+
      source.replace('function forest(scene,redraw,cliff,trails) {',match=>match+
        "\nconst test=specimen('"+trial+"');test.position.set(7.5,5.2,.15);scene.add(test)\n")
    await route.fulfill({response,body})
  })
  const time=new Date('2026-01-02T10:00:00Z')
  await page.clock.install({time})
  if(process.env.IMPACT_DETAILS)await page.route('**/jungle/rebuild/cameras.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\n;window.inspectionShots=shots\n'})
  })
  // Diagnostic lenses sit outside the public orbit. Disable clamping only
  // while inspecting a custom pose in this isolated development tab.
  if(process.env.IMPACT_WATER||process.env.IMPACT_UNBOUNDED)await page.route('**/jungle/rebuild/main.js*',async route=>{
    const response=await route.fetch()
    const source=await response.text()
    assert(source.includes('else boundedOrbit.get('))
    await route.fulfill({response,body:source.replace('else boundedOrbit.get(','else if(!window.waterLens)boundedOrbit.get(')})
  })
  await page.goto(new URL('/jungle/rebuild/?still#view-1',process.env.BASE_URL||'http://127.0.0.1:5173').href)
  await waitForAssets(page)
  await page.clock.pauseAt(new Date(time.getTime()+150000))
  // Optional close inspection in the isolated Vite tab only. Restore the
  // shared shot array before moving on to another camera or action.
  const lenses={
    'view-8':[[4.755,6.064,-.649],[4.835,5.753,-.511],41],
    'view-7':[[10.89,7.19,-2.61],[11.54,7,-2.44],41],
    'view-5':[[6.47,5.84,.045],[6.32,5.75,.87],48],
    'view-6':[[7.82,6.51,.94],[7.07,5.28,1.02],53],
    'station-c':[world(1.59,1.93,1.56).toArray(),world(1.22,1.91,.12).toArray(),51],
    'wreck-c':[airframe(.43,.16,-1.32).toArray(),airframe(.59,-.04,-2).toArray(),49],
    'terraces-b':process.env.IMPACT_TREE?[[7.99,8.85,-13.75],[10.28,8.33,-16.52],61]:[[8.1,7.44,-13.68],[9.85,6.56,-14.86],51],
    'view-2':[[-3.4,1.56,-.52],[-3.62,2.46,-3.22],52],
    'station-a':[[23,11.98,6.04],[24.93,10.96,8.48],48],
    'interior-a':[world(.59,1.62,-2.36).toArray(),world(.2,3.15,-3.19).toArray(),54],
    'interior-b':[world(1.48,1.92,-2.79).toArray(),world(3.35,2.28,-2.86).toArray(),61],
    'view-3':[[5.32,6.12,.28],[4.83,5.78,-.51],40],
    'cenote-b':[[-13.65,.43,-27.1],[-11,-.33,-27],51],
    'cenote-c':[[-7.91,1.08,-30.31],[-6.05,.46,-29.8],50],
    'view-4':[[7.61,5.97,-.36],[6.99,5.29,.49],47],
    'interior-c':[world(1.41,2.52,-3.04).toArray(),world(2.03,2.8,-4.43).toArray(),40],
    'terraces-a':[[8.44,9.81,-16.68],[6.9,9.1,-20.3],62],
    'terraces-c':[[9.1,7.77,-13.66],[9.73,7.19,-14.62],46]
  }
  if(process.env.IMPACT_RADIO)Object.assign(lenses,{
    'interior-a':[world(.38,1.58,-2.36).toArray(),world(-.3,1.2,-3.54).toArray(),54],
    'interior-b':[world(.83,1.88,-3.56).toArray(),world(.558,1.72,-4.114).toArray(),43],
    'cenote-c':[[-12.05,.58,-27.86],[-12.16,.22,-26.44],43],
    'cenote-a':[[-12.68,1.18,-28.83],[-11.39,.28,-27.75],54],
    'cenote-b':[[-13.65,1.6,-27.1],[-11,1.65,-27],57]
  })
  if(process.env.IMPACT_FIELD)Object.assign(lenses,{
    'interior-a':[world(.24,1.87,-1.69).toArray(),world(0,1.27,-4.16).toArray(),55],
    'interior-b':[world(-.73,1.91,-3.42).toArray(),world(-.391,1.58,-4.056).toArray(),23],
    'interior-c':[world(-.86,1.71,-2.16).toArray(),world(-1.62,1.68,-4.03).toArray(),57],
    'cenote-a':[[-12.68,1.18,-28.83],[-11.39,.28,-27.75],54],
    'cenote-b':[[-14.28,3.8,-25.5],[-11,3.95,-27],78],
    'cenote-c':[[-11.4,6.11,-30.13],[-11,7.88,-27],73]
  })
  if(process.env.IMPACT_SHRUB)lenses['view-7']=[[6.24,5.97,.83],[7.5,5.78,.15],54]
  if(process.env.IMPACT_TRUNK)lenses['view-7']=[[5.64,6.41,2.38],[7.5,5.75,.15],66]
  if(process.env.IMPACT_FLIGHT)Object.assign(lenses,{
    'interior-a':[world(1.69,2.24,-3.04).toArray(),world(2.97,1.22,-3.14).toArray(),73],
    'interior-b':[world(.32,1.99,-3.68).toArray(),world(.23,1.63,-4.11).toArray(),37],
    'interior-c':[world(2.39,1.75,-2.14).toArray(),world(2.78,1.13,-2.49).toArray(),60],
    'wreck-a':[airframe(1.48,1.24,-6.56).toArray(),airframe(0,.39,-3.02).toArray(),53],
    'wreck-b':[airframe(-6.47,2.27,-4.18).toArray(),airframe(-4.14,-.27,-.7).toArray(),68],
    'wreck-c':[airframe(.43,.58,-1.62).toArray(),airframe(.18,.55,-3).toArray(),80]
  })
  if(process.env.IMPACT_WATER)Object.assign(lenses,{
    'view-1':[[-1.85,.56,1.92],[-1.52,0,1.38],42],
    'view-3':[[1.3,1.52,4.5],[3.58,1.18,-1.7],50],
    'terraces-a':[[6.9,6.7,-12.1],[6.92,6.38,-15.27],59],
    'wreck-a':[[8.3,3.8,-38.7],[7.44,3.1,-39.55],72],
    'wreck-b':[[7.45,-2.14,-38.82],[7.44,-4.25,-39.55],72]
  })
  if(process.env.IMPACT_ANGLES)Object.assign(lenses,JSON.parse(process.env.IMPACT_ANGLES))
  const requested=process.argv.slice(2)
  for(const entry of requested.length?requested:['view-1','view-3','view-4','interior-a','interior-c','terraces-a','terraces-c','terraces-b:stone:700,1370,2090']){
    const [shot,action,times]=entry.split(':')
    const index=shots.findIndex((s,i)=>(s[4]||'view-'+(i+1))===shot)
    assert(index>=0,shot)
    if(!page.url().endsWith('#'+shot))
      await page.locator('[data-shot="'+(shots[index][4]||index+1)+'"]').evaluate(button=>button.click())
    await page.keyboard.press('r')
    assert(page.url().endsWith('#'+shot),shot)
    const capture=async name=>{
      const data=await page.locator('canvas').evaluate(canvas=>canvas.toDataURL('image/jpeg',.94))
      assert(data.length>20000,name+' blank')
      writeFileSync(join(dir,name+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
      frames.push({name,shot:shots[index],url:page.url()})
      console.log(name)
      return data
    }
    const rest=await capture(shot)
    if(process.env.IMPACT_DETAILS&&lenses[shot]){
      const aim=async (pose,custom=true)=>{
        await page.evaluate(async ({index,pose,custom})=>{
          window.waterLens=custom
          const shots=window.inspectionShots
          shots[index].splice(1,3,...pose)
        },{index,pose,custom})
        await page.click('#reset')
        await page.clock.fastForward(50)
      }
      await aim(lenses[shot])
      const close=await capture(shot+'-detail')
      frames.at(-1).pose=lenses[shot]
      assert(close!==rest,'Inspection camera unavailable')
      if(process.env.IMPACT_WATER){
        await page.locator('#play').evaluate(button=>button.click())
        await page.clock.fastForward(30)
        await page.clock.fastForward(620)
        const moving=await capture(shot+'-moving')
        assert.notEqual(moving,close,shot+' frozen')
        await page.locator('#play').evaluate(button=>button.click())
        await page.clock.fastForward(60)
        const paused=await capture(shot+'-paused')
        await page.clock.fastForward(480)
        assert.equal(await capture(shot+'-held')===paused,true,shot+' moved on pause')
      }
      await aim(shots[index].slice(1,4),false)
    }
    if(action){
      await page.locator('#'+action).click()
      await page.clock.fastForward(20)
      let previous=0
      for(const t of times.split(',').map(Number)){
        await page.clock.fastForward(t-previous)
        assert.notEqual(await capture(shot+'-'+action+'-'+t),rest,action+' failed to animate')
        previous=t
      }
    }
  }
  assert.deepEqual(errors,[])
  writeFileSync(join(dir,'frames.json'),JSON.stringify({viewport,frames},null,2))
}finally{await browser.close()}
