// Serve two local production snapshots to a normal Safari tab. No WebDriver required.
import {createServer} from 'node:http'
import {readFileSync,statSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
import {randomUUID} from 'node:crypto'
const roots=process.argv.slice(2).map(p=>resolve(p))
if(!roots.length)throw Error('Supply production directories, oldest first')
const token=randomUUID()
let run=0
async function measure(token){
  const frame=document.querySelector('iframe')
  await new Promise(resolve=>frame.onload=resolve)
  const w=frame.contentWindow,c=w.document.querySelector('canvas')
  while(w.document.querySelector('#loader:not([hidden])'))await new Promise(r=>w.requestAnimationFrame(r))
  const gl=c.getContext('webgl2')
  const tick=()=>new Promise(resolve=>w.requestAnimationFrame(resolve))
  const press=key=>w.dispatchEvent(new KeyboardEvent('keydown',{code:'Key'+key}))
  // Synthetic drags stay over the canvas and have no native pointer ID.
  c.setPointerCapture=c.releasePointerCapture=()=>{}
  const pointer=(type,x)=>c.dispatchEvent(new w.PointerEvent(type,{pointerType:'mouse',pointerId:17,button:0,buttons:type==='pointerup'?0:1,clientX:x,clientY:270,bubbles:true}))
  const result={browser:navigator.userAgent,size:[c.width,c.height],gpu:gl.getParameter(gl.RENDERER)}
  function toggle(key,on){
    if(key==='all')return
    const input=w.document.querySelector('#graphics [name="'+key+'"]')
    if(key==='water')input.value=on?'high':'off'
    else input.checked=on
    input.dispatchEvent(new w.Event('change'))
  }
  for(const key of ['all','water','ao','mist']){
    toggle(key,false)
    press('R')
    press('M')
    const warm=await tick()
    while(await tick()-warm<1800){}
    const start=await tick(),times=[[],[]]
    let last=start
    let dragging=true
    pointer('pointerdown',480)
    while(last-start<7000){
      if(last-start<4000)pointer('pointermove',480+40*Math.sin((last-start)*Math.PI/2000))
      else if(dragging){pointer('pointerup',480);dragging=false}
      const now=await tick()
      times[+(last-start>=4000)].push(now-last)
      last=now
    }
    result[key]=times.map(a=>{
      a.sort((x,y)=>x-y)
      return [a.length,...[0.5,0.95].map(q=>Math.round(100*a[Math.floor(a.length*q)])/100)]
    })
    toggle(key,true)
  }
  press('R')
  const next=await fetch('/'+token,{method:'POST',body:JSON.stringify(result)})
  if(await next.text()==='again')location.reload()
  else document.body.textContent='Safari profile complete. You can close this tab.'
}
const server=createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.method==='POST'&&req.url==='/'+token){
    let body=''
    req.on('data',d=>{if(body.length<5000)body+=d})
    req.on('end',()=>{
      console.log(roots[run++],body)
      res.end(run<roots.length?'again':'done')
      if(run===roots.length)server.close()
    })
    return
  }
  if(req.url==='/'){
    res.setHeader('Content-Type','text/html')
    return res.end(`<title>Jungle Safari profile</title><body>Profiling scene ${run+1}/${roots.length}. Keep this tab visible.<br><iframe width="960" height="540" src="/jungle/rebuild/?still"></iframe><script>(${measure})('${token}')</script>`)
  }
  try{
    const root=roots[run]
    let file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
    if(!file.startsWith(root+sep))throw Error()
    if(statSync(file).isDirectory())file+='/index.html'
    res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'})[extname(file)]||'application/octet-stream')
    res.end(readFileSync(file))
  }catch{res.writeHead(404).end()}
})
server.listen(4598,'127.0.0.1',()=>console.log('http://127.0.0.1:4598/'))
