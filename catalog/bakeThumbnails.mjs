import {mkdir,writeFile} from 'node:fs/promises'
import {launchBrowser} from '../jungle/rebuild/browser.mjs'
import {generatorVersion,models} from '@jungle/three-assets'

// Use the same browser materials and default options as the interactive preview.
const browser=await launchBrowser()
try{
  const page=await browser.newPage()
  const url=new URL('catalog/',process.env.BASE_URL||'http://localhost:5173/')
  await page.route(url.href,route=>route.fulfill({contentType:'text/html',body:'<canvas></canvas>'}))
  await page.goto(url.href)
  await page.evaluate(async()=>{
    const viewer=await import('./viewer.js')
    window.cards=viewer.thumbnailRenderer()
  })
  const technical={}
  await mkdir('catalog/thumbnails',{recursive:true})
  for(const id of Object.keys(models)){
    const card=await page.evaluate(key=>window.cards.render(key),id)
    const prefix='data:image/webp;base64,'
    if(!card.url.startsWith(prefix))throw Error('WebP encoding unavailable')
    await writeFile('catalog/thumbnails/'+id+'.webp',Buffer.from(card.url.slice(prefix.length),'base64'))
    technical[id]=card.quality.technical
  }
  await writeFile('catalog/thumbnails/index.json',JSON.stringify({generatorVersion,technical},null,2)+'\n')
  console.log('Generated',Object.keys(technical).length,'thumbnails for',generatorVersion)
}finally{await browser.close()}
