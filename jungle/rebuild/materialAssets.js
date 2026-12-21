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
