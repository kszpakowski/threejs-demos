// Applied to the disposable profiling build only. The first cycle warms
// shader permutations. Subsequent blocks alternate the order of the trials.
export function instrumentMaterials(code,id){
  function change(before,after){
    if(!code.includes(before))throw Error('Missing material probe in '+id)
    code=code.replace(before,after)
  }
  if(id.endsWith('/jungle/rockTexture.js')){
    change('    compile.call(this,shader,renderer)',`    compile.call(this,shader,renderer)
    if(profile&&!window.fastRock){
      shader.uniforms.channelLine={value:profile}
      shader.fragmentShader=shader.fragmentShader.replace(channelDistance(profile),
        'uniform vec3 channelLine[CHANNEL_PROFILE]; float channelDistance(vec3 p){float dist=100.0;for(int i=1;i<CHANNEL_PROFILE;i++){vec3 a=channelLine[i-1];vec3 ab=channelLine[i]-a;vec3 d=p-a;dist=min(dist,length(d-ab*clamp(dot(d,ab)/dot(ab,ab),0.0,1.0)));}return dist;}')
    }`)
  }
  if(id.endsWith('/jungle/rebuild/foliage.js'))change('const reuse=', 'const reuse=window.fastPlants && ')
  if(id.endsWith('/jungle/ambientOcclusion.js'))change('object.layers.enable(solidLayer)',`
          if(!window.fastPlants && object.customDepthMaterial)continue
          object.layers.enable(solidLayer)`)
  if(id.endsWith('/jungle/rebuild/main.js'))code+=`
    const probeMaterials=new Map()
    window.changeMaterials=(rock,plants)=>{
      reset()
      if(!probeMaterials.size)scene.traverse(o=>{
        const m=o.material
        if(!m||Array.isArray(m)||probeMaterials.has(m))return
        const key=m.customProgramCacheKey()
        const type=key.startsWith('wet-rock:')?'fastRock':key.startsWith('leaf:')?'fastPlants':null
        if(type){
          probeMaterials.set(m,type)
          m.customProgramCacheKey=()=>key+':probe'+Boolean(window[type])
        }
      })
      for(const [m,type] of probeMaterials){
        if(window[type]!== (type==='fastRock'?rock:plants))m.needsUpdate=true
      }
      window.fastRock=rock
      window.fastPlants=plants
      window.drawPool()
    }
  `
  return code
}

export async function materialBlock({mode,warm}){
  const renderer=window.poolRenderer,gl=renderer.getContext()
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!timer)throw Error('GPU timer unavailable')
  const frame=()=>new Promise(requestAnimationFrame)
  window.changeMaterials(Boolean(mode&1),Boolean(mode&2))
  const play=document.querySelector('#play')
  play.click()
  for(let i=0;i<5;i++)await frame()
  trace.length=0
  while(trace.length<(warm?3:16))await frame()
  const idle=trace.slice()
  play.click()
  window.capturePose(0,0,0)
  const gpu=[]
  for(let i=0;i<(warm?1:6);i++){
    await frame()
    renderer.info.reset()
    const q=gl.createQuery()
    gl.getParameter(timer.GPU_DISJOINT_EXT)
    gl.beginQuery(timer.TIME_ELAPSED_EXT,q)
    window.drawPool()
    gl.endQuery(timer.TIME_ELAPSED_EXT)
    const start=performance.now()
    while(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
      if(performance.now()-start>5000)throw Error('GPU timer timeout')
      await frame()
    }
    const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
    gl.deleteQuery(q)
    if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu.push({ms,...renderer.info.render})
  }
  return {mode,idle,gpu,image:warm?document.querySelector('canvas').toDataURL():null}
}
