import {build,preview} from 'vite'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const checks=['Capture','FrameLoop','Planting','CatalogPlants','Cells','PoolDepth','Joinery','Waterline','Viewer','HeadView','HeadCollision','BridgeCamera','Walk','Travel','Cenote','Passage','Suspension','Wildlife','Trunks','Reflections','Station','Interior','Terraces','Wreck']
const browser=['Assets','Gallery','TravelBrowser','Actions','Bridge','Wind','Orbit','Graphics']
const output=mkdtempSync(join(tmpdir(),'jungle-qa-'))
console.log('Test images',output)
function run(name,...args){
  return new Promise((resolve,reject)=>{
    const task=spawn(process.execPath,[fileURLToPath(new URL(name+'.mjs',import.meta.url)),...args],
      {stdio:'inherit',env:{...process.env,QA_OUTPUT:output}})
    task.on('error',reject)
    task.on('exit',code=>code===0?resolve():reject(Error(name+' failed with status '+code)))
  })
}
for(const name of checks)await run('check'+name)
// Keep concurrent builds from replacing the files under a running preview.
const outDir=join(output,'dist')
await build({logLevel:'warn',build:{outDir}})
const server=await preview({build:{outDir},preview:{host:'127.0.0.1',port:0,open:false}})
try{
  process.env.BASE_URL=server.resolvedUrls.local[0]
  console.log('Production preview',process.env.BASE_URL)
  for(const name of browser)await run('check'+name)
  await run('validate','qa')
}finally{
  server.httpServer.close()
}
