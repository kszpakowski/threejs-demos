import { TextureLoader } from 'three'

// Keep the source name even when Vite hashes or inlines the file.
const loader=new TextureLoader()
const status={}
if(typeof window!=='undefined')window.materialAssets=status

export function materialMap(name,url,onReady){
  status[name]='loading'
  const fail=()=>{
    status[name]='failed'
    console.error('Cannot load or decode '+name)
  }
  return loader.load(url,map=>{
    map.image.decode().then(()=>{
      onReady()
      status[name]='ready'
    },fail)
  },undefined,fail)
}

export async function waitForMaterials(phase){
  const total=Object.keys(status).length
  // A slow image must not hold the entire viewer hostage. Its normal
  // callback will refresh the scene when the remaining maps arrive.
  const deadline=performance.now()+8000
  while(performance.now()<deadline){
    const states=Object.values(status)
    const done=states.filter(state=>state!=='loading').length
    if(done===total)return
    const name=Object.keys(status).find(key=>status[key]==='loading')
    await phase(75+Math.floor(18*done/total),'Textures '+done+' / '+total+' · '+name)
  }
}
