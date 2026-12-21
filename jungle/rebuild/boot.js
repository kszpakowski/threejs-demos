const loader=document.querySelector('#loader')
const label=document.querySelector('#phase')
const progress=loader.querySelector('progress')
const output=loader.querySelector('output')
const frame=()=>new Promise(requestAnimationFrame)

async function phase(percent,message){
  label.textContent=message
  progress.value=percent
  output.textContent=percent+'%'
  // Let the browser paint the label before entering synchronous geometry work.
  await frame()
  await frame()
}

import('./main.js').then(async ({start})=>{
  await start(phase)
  await phase(100,'Scene ready')
  document.querySelector('main').inert=false
  loader.hidden=true
}).catch(error=>{
  console.error(error)
  label.textContent='Scene unavailable. Reload to try again.'
  output.hidden=true
  progress.hidden=true
})
