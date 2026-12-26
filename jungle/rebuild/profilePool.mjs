// Alternate the two Pool paths in the same warmed browser. This plugin only
// runs in a disposable profiling build, before the general passage probe.
export function instrumentPool(code,id){
  function replace(from,to){
    if(!code.includes(from))throw Error('Missing Pool probe in '+id)
    code=code.replace(from,to)
  }
  if(id.endsWith('/jungle/rebuild/main.js'))code+=`
    window.changeMaterials=(crowns,scatter)=>{
      reset()
      window.primeCrowns=crowns
      window.prepareScatter=scatter
      window.drawPool()
    }
  `
  if(id.endsWith('/jungle/ambientOcclusion.js'))replace('> 18) continue','> 18 && !(window.primeCrowns && object.userData.crownBatch)) continue')
  if(id.endsWith('/jungle/rebuild/lighting.js'))replace('if(!renderer.shadowMap.needsUpdate)mist.prepare(renderer)','if(window.prepareScatter&&!renderer.shadowMap.needsUpdate)mist.prepare(renderer)')
  return code
}
