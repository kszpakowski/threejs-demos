import {launchBrowser} from './browser.mjs'
import {waitForAssets} from './waitForAssets.mjs'
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {mainChannel} from '@jungle/three-assets/riverWater'

const label=process.argv[2]
assert(/^pass-\d+$/.test(label))
const out=join('photo-walk/004',label,'profiles')
mkdirSync(out,{recursive:true})
const poses={
  west:[[.1,1.05,.5],[2,0,-.7]],
  sidebank:[[2.7,.85,1.8],[2,.2,-.8]],
  branch:[[2.85,2.4,.15],[3.3,1,-1.7]],
  base:[[3.7,2,-1],[4,1,-4]],
  lateral:[[2.5,1.05,-1.1],[3.25,1.15,-2.1]],
  shoulder:[[2.7,1.67,-.64],[3.35,1.25,-1.64]],
  upstream:[[2,2.6,-1.2],[3,2.09,-2.09],51],
  crossbank:[[2.45,2.1,-1.37],[3.45,1.69,-2.10],44],
  above:[[3.41,8.1,1.6],[0,0,9],76],
  up:[[3.41,8.1,1.6],[4,15,0],76]
}
const browser=await launchBrowser()
try{
  const page=await browser.newPage({viewport:{width:900,height:550}})
  page.setDefaultTimeout(180000)
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/rebuild/main.js*',async req=>{
    const r=await req.fetch()
    await req.fulfill({response:r,body:await r.text()+`
      window.outlet=([eye,aim,fov=65],mode)=>{
        scene.traverse(m=>{
          if(!m.isMesh||!m.material?.customProgramCacheKey?.().includes("cascade-filaments"))return
          m.visible=mode!=="bare"
          m.geometry.setDrawRange(0,mode==="main"?${mainChannel.length*13*44*6}:Infinity)
        })
        camera.position.set(...eye)
        camera.lookAt(...aim)
        camera.fov=fov
        framing(camera,null,innerWidth,innerHeight)
        render(performance.now(),mode==="move"?1/30:0,true,mode==="move")
        return canvas.toDataURL('image/jpeg',.96).split(',')[1]
      }`})
  })
  await page.goto((process.env.BASE_URL||'http://127.0.0.1:5187')+'/jungle/rebuild/?still&full#view-5')
  await waitForAssets(page)
  await page.evaluate(()=>{
    const hour=document.querySelector('#hour')
    hour.value=720
    hour.dispatchEvent(new Event('input',{bubbles:true}))
  })
  async function shot(name,mode,path){
    const data=await page.evaluate(args=>window.outlet(...args),[poses[name],mode])
    assert.deepEqual(errors,[])
    writeFileSync(path,Buffer.from(data,'base64'))
  }
  for(const name in poses){
    for(const mode of poses[name][2]===76?['high']:['full','bare','main'])
      await shot(name,mode,join(out,name+'-'+mode+'.jpg'))
  }
  const frames=mkdtempSync(join(tmpdir(),'outlet-'))
  let frame=0
  for(const name of ['sidebank','west','base','branch','lateral','shoulder','upstream','crossbank']){
    for(let i=0;i<45;i++)await shot(name,'move',join(frames,(frame++)+'.jpg'))
  }
  execFileSync('ffmpeg',['-loglevel','error','-framerate','30','-i',join(frames,'%d.jpg'),
    '-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-n',join(out,'outlet.mp4')])
}finally{await browser.close()}
