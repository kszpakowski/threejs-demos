import assert from 'node:assert/strict'
import {stat} from 'node:fs/promises'
import {models} from '@jungle/three-assets'
import {groups} from './quality.js'
import {usageEntries,jungleImports} from './jungleInventory.js'

const ids=Object.keys(models).sort()
assert.deepEqual(Object.values(groups).flat().sort(),ids,'Each model needs one catalog group')
assert.deepEqual(usageEntries.map(([id])=>id).sort(),ids,'Each model needs one usage decision')
const paths=new Set()
for(const [id,{file,note}] of usageEntries){
  assert(note.trim(),id)
  if(file)paths.add('jungle/rebuild/'+file+'.js')
}
const reserved=new Set(ids)
for(const {id,name,area,source,note} of jungleImports){
  assert(!reserved.has(id)&&/^[a-z][a-zA-Z0-9]*$/.test(id),id)
  assert(name.trim()&&area.trim()&&note.trim(),id)
  reserved.add(id)
  paths.add(source)
}
for(const path of paths)assert((await stat(path)).isFile(),path)
const unused=usageEntries.filter(([,entry])=>!entry.used).map(([id])=>id)
console.log(ids.length,'models,',ids.length-unused.length,'used,',unused.length,'unused,',jungleImports.length,'pending imports')
console.log('Unused models',unused.join(', '))
