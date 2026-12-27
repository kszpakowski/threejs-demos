import {launchBrowser} from '../../jungle/rebuild/browser.mjs'
import {fileURLToPath} from 'node:url'
const browser=await launchBrowser()
try{
 const page=await browser.newPage({viewport:{width:1550,height:840}})
 await page.goto(new URL('index.html',import.meta.url).href)
 await page.selectOption('#baseline','pass-0')
 await page.waitForFunction(()=>document.querySelector('#status').textContent==='Linked views'&&document.querySelector('.cube').dataset.path==='pass-0/')
 for(const name of ['trail','poolView','feet','roots']){
   await page.click('#'+name)
   await page.locator('#frames').screenshot({path:fileURLToPath(new URL('original-'+name+'.jpg',import.meta.url)),quality:96})
 }
}finally{await browser.close()}
