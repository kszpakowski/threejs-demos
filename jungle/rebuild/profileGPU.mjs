// Runs inside the disposable benchmark page. Read queries asynchronously
// after submission so GPU readback never enters the ordinary FPS samples.
export async function profileGPU(){
  const renderer=window.poolRenderer,gl=renderer.getContext()
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!ext)throw Error('GPU timer queries unavailable on this backend')
  const frame=()=>new Promise(requestAnimationFrame)
  const bind=renderer.setRenderTarget,render=renderer.render
  const rows=[]
  let active
  function begin(){
    const target=renderer.getRenderTarget()
    const {calls,triangles}=renderer.info.render
    const query=gl.createQuery()
    gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
    active={query,calls,triangles,target:target?[target.width,target.height]:null}
  }
  function end(){
    gl.endQuery(ext.TIME_ELAPSED_EXT)
    active.calls=renderer.info.render.calls-active.calls
    active.triangles=renderer.info.render.triangles-active.triangles
    rows.push(active)
    active=null
  }
  const samples=[]
  window.capturePose(0,0,0)
  for(let i=0;i<30;i++){
    await frame()
    const split=i%2===0
    gl.getParameter(ext.GPU_DISJOINT_EXT)
    renderer.info.reset()
    if(split)renderer.setRenderTarget=function(...args){
      end()
      const result=bind.apply(this,args)
      begin()
      return result
    }
    // The full-resolution prepass shares the canvas with main color.
    if(split)renderer.render=function(scene,camera){
      const depth=!this.getRenderTarget()&&camera.layers.mask===16
      // When scatter ran before color the mist composite immediately
      // follows the main scene without a framebuffer transition.
      const composite=!this.getRenderTarget()&&camera.isOrthographicCamera
      if(composite&&this.info.render.calls>active.calls){
        end()
        begin()
      }
      if(composite)active.composite=true
      const result=render.call(this,scene,camera)
      if(depth){
        active.prepass=true
        end()
        begin()
      }
      return result
    }
    try{
      begin()
      window.drawPool()
    }finally{
      renderer.render=render
      renderer.setRenderTarget=bind
      end()
    }
    const deadline=performance.now()+5000
    while(!gl.getQueryParameter(rows.at(-1).query,gl.QUERY_RESULT_AVAILABLE)){
      if(performance.now()>deadline)throw Error('GPU timer timeout')
      await frame()
    }
    const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT)
    for(const row of rows){
      row.ms=gl.getQueryParameter(row.query,gl.QUERY_RESULT)/1e6
      gl.deleteQuery(row.query)
      delete row.query
    }
    samples.push({split,disjoint,rows:rows.splice(0)})
  }
  return samples
}

// Metal can charge overlapping work to adjacent queries. Cross-check with
// one query per frame, suppressing a single group of draws at a time.
// Downstream shaders can react to missing inputs, so deltas are not additive.
export async function isolateGPU(){
  const renderer=window.poolRenderer,gl=renderer.getContext()
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const frame=()=>new Promise(requestAnimationFrame)
  const draw=renderer.renderBufferDirect,rows=[]
  const modes=['full','main','mainScissor','shadow','mirror','depth','ao','scatter','composite','opaque','transparent',
    'water','rock','leaf','crown','alphaTest','instanced','receivers']
  if(window.poolPrepass)modes.push('prepass')
  const rect=renderer.getScissor({copy:v=>v.clone()})
  const test=renderer.getScissorTest()
  window.capturePose(0,0,0)
  for(let i=0;i<8;i++)for(const name of i%2?[...modes].reverse():modes){
    await frame()
    let skipped=0
    renderer.renderBufferDirect=function(camera,scene,geometry,material,...rest){
      const target=this.getRenderTarget()
      const pass=!target?(camera.layers.mask===16?'prepass':camera.isPerspectiveCamera?'main':'composite'):
        target.width===2048?'shadow':target.width===768?'mirror':
        target.width===720?'scatter':camera.isPerspectiveCamera?'depth':'ao'
      if(pass==='main'){
        const object=rest[0]
        if(name==='receivers'&&object.receiveShadow){
          skipped++
          object.receiveShadow=false
          try{return draw.call(this,camera,scene,geometry,material,...rest)}
          finally{object.receiveShadow=true}
        }
        const key=material.customProgramCacheKey()
        if((name==='water'&&object.userData.water)||
          (name==='rock'&&key.startsWith('wet-rock'))||
          (name==='leaf'&&key.startsWith('leaf'))||
          (name==='crown'&&object.userData.crownBatch)||
          (name==='alphaTest'&&material.alphaTest>0)||
          (name==='instanced'&&object.isInstancedMesh)){
          skipped++
          return
        }
      }
      if(pass===name||pass==='main'&&name===(material.transparent?'transparent':'opaque')){
        skipped++
        return
      }
      if(pass==='main'&&name==='mainScissor'){
        if(!skipped++){
          this.setScissor(0,0,1,1)
          this.setScissorTest(true)
        }
      }else if(name==='mainScissor'&&this.getScissorTest()!==test)this.setScissorTest(test)
      draw.call(this,camera,scene,geometry,material,...rest)
    }
    const query=gl.createQuery()
    gl.getParameter(ext.GPU_DISJOINT_EXT)
    gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
    try{
      window.drawPool()
    }finally{
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      renderer.renderBufferDirect=draw
      renderer.setScissor(rect)
      renderer.setScissorTest(test)
    }
    const deadline=performance.now()+5000
    while(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
      if(performance.now()>deadline)throw Error('Isolation timeout')
      await frame()
    }
    const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT)
    rows.push({i,name,skipped,disjoint,ms:gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6})
    gl.deleteQuery(query)
  }
  window.drawPool()
  return rows
}

// Keep raw target order. Three can return to the same target after the sun
// pass, and the two AO filters have identical dimensions.
export function summarizeGPU(samples){
  const median=values=>{
    const a=values.sort((a,b)=>a-b),mid=Math.floor(a.length/2)
    if(!a.length)throw Error('No valid GPU samples')
    return Number(((a[mid]+a[Math.floor((a.length-1)/2)])/2).toFixed(3))
  }
  const warm=samples.slice(4).filter(s=>!s.disjoint)
  const split=warm.filter(s=>s.split).map(s=>s.rows.filter(r=>r.calls))
  const full=warm.filter(s=>!s.split).map(s=>s.rows[0])
  if(!split.length||!full.length)throw Error('Missing GPU controls')
  const layout=rows=>JSON.stringify(rows.map(r=>[r.target,r.calls,r.triangles]))
  if(split.some(rows=>layout(rows)!==layout(split[0])))throw Error('Unstable pass layout')
  const total=rows=>rows.reduce((n,r)=>n+r.ms,0)
  return {
    wholeMs:median(full.map(r=>r.ms)),
    splitMs:median(split.map(total)),
    passes:split[0].map(({target,calls,triangles,prepass,composite},i)=>({
      target:prepass?'prepass':composite?'composite':target?.join(' × ')??'canvas',calls,triangles,
      ms:median(split.map(rows=>rows[i].ms))
    }))
  }
}

// Advance animation at the requested 30 Hz without changing effect deadlines.
// Query readback stretches wall time. These samples measure GPU demand for
// each type of frame and must never be reported as observed playback FPS.
export async function profileCadence(){
  const renderer=window.poolRenderer,gl=renderer.getContext()
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const frame=()=>new Promise(requestAnimationFrame)
  const rows=[]
  window.capturePose(0,0,0)
  for(let i=0;i<65;i++){
    await frame()
    renderer.info.reset()
    const q=gl.createQuery()
    gl.getParameter(timer.GPU_DISJOINT_EXT)
    gl.beginQuery(timer.TIME_ELAPSED_EXT,q)
    try{window.stepPool()}finally{gl.endQuery(timer.TIME_ELAPSED_EXT)}
    const deadline=performance.now()+5000
    while(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
      if(performance.now()>deadline)throw Error('Cadence GPU timer timeout')
      await frame()
    }
    const disjoint=gl.getParameter(timer.GPU_DISJOINT_EXT)
    const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
    gl.deleteQuery(q)
    const {calls,triangles}=renderer.info.render
    if(i>=5)rows.push({i,ms,disjoint,calls,triangles})
  }
  return rows
}
