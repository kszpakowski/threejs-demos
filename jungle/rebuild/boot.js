import workerURL from 'virtual:loading-worker'

const loader=document.querySelector('#loader')
const label=document.querySelector('#phase')
const progress=loader.querySelector('progress')
const output=loader.querySelector('output')
const vine=loader.querySelector('#vine')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const frame=()=>new Promise(requestAnimationFrame)

async function phase(percent,message,limit=100){
  if(label.textContent!==message)label.textContent=message
  if(progress.value!==percent){
    progress.value=percent
    output.textContent=percent+'%'
    growth?.worker.postMessage({completed:percent,limit})
  }
  // Let the browser paint the label before entering synchronous geometry work.
  await frame()
  await frame()
}

// Keep decorative canvases out of the viewer's canvas selectors. Neither
// worker is required for startup. The HTML progress indicator works alone.
function decoration(host,createWorker,style,dimensions){
  const canvas=document.createElement('canvas')
  if(!canvas.transferControlToOffscreen)return
  try{
    canvas.style.cssText=style
    host.attachShadow({mode:'open'}).append(canvas)
    const surface=canvas.transferControlToOffscreen()
    const worker=createWorker()
    const settings=()=>({...dimensions(),still:motion.matches,rain:document.querySelector('#rain').checked})
    const resize=()=>worker.postMessage(settings())
    function stop(){
      removeEventListener('resize',resize)
      motion.removeEventListener('change',resize)
      worker.terminate()
      host.classList.remove('ready')
      canvas.remove()
    }
    worker.onerror=stop
    worker.onmessage=({data})=>data?host.classList.add('ready'):stop()
    worker.postMessage({...settings(),canvas:surface},[surface])
    addEventListener('resize',resize)
    motion.addEventListener('change',resize)
    return {worker,stop}
  }catch(error){
    console.warn('Loading artwork unavailable',error)
  }
}

const growth=decoration(vine,
  ()=>new Worker(new URL('./loadingVine.js',import.meta.url),{type:'module'}),
  'position:absolute;left:-20px;top:0;width:calc(100% + 40px);height:calc(100% + 24px)',
  ()=>({width:vine.clientWidth,height:vine.clientHeight,scale:Math.min(devicePixelRatio,2)}))
const artwork=decoration(document.querySelector('#canopy'),
  ()=>new Worker(workerURL,{type:'module'}),'width:100%;height:100%',
  ()=>({width:innerWidth,height:innerHeight}))

async function reveal(){
  await phase(100,'Scene ready')
  const fly=!motion.matches&&loader.animate&&document.querySelector('#canopy').classList.contains('ready')
  const duration=fly?1550:720
  if(fly){
    loader.classList.add('departing')
    artwork.worker.postMessage({depart:performance.timeOrigin+performance.now(),duration})
  }
  loader.classList.add('revealing')
  if(!motion.matches&&loader.animate){
    const fade=loader.animate([{opacity:1,offset:fly ? .74 : 0},{opacity:0}],{
      duration,fill:'forwards'
    })
    const finish=()=>fade.finish()
    motion.addEventListener('change',finish,{once:true})
    await fade.finished.catch(()=>{})
    motion.removeEventListener('change',finish)
  }
  loader.hidden=true
  document.querySelector('main').inert=false
}

// Paint the HTML shell before WebGL setup can occupy the main thread.
frame().then(frame).then(()=>import('./main.js')).then(async ({start})=>{
  await start(phase,reveal)
}).catch(error=>{
  console.error(error)
  label.textContent='Scene unavailable. Reload to try again.'
  progress.hidden=true
  vine.remove()
  output.hidden=true
}).finally(()=>{
  growth?.stop()
  artwork?.stop()
})
