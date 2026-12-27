import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('.',import.meta.url))
const read=path=>JSON.parse(readFileSync(root+path))
const sum=path=>createHash('sha256').update(readFileSync(root+path)).digest('hex')
const initial=read('pass-0/360/manifest.json')
const report={}
for(let i=0;i<=Number(process.argv[2]||6);i++){
  const path='pass-'+i+'/'
  const data=read(path+'360/manifest.json')
  for(const key of ['size','quality','weather','animation','faces','stops','fov','renderer'])
    assert.deepEqual(data[key],initial[key],key)
  assert.deepEqual(read(path+'walk/poses.json'),read('pass-0/walk/poses.json'))
  const files=[]
  for(const {id} of data.stops)for(const face of Object.keys(data.faces)){
    const name=path+'360/'+id+'/'+face+'.jpg'
    assert.equal(readFileSync(root+name).readUInt16BE(),0xffd8)
    files.push({name,sha256:sum(name)})
  }
  assert.equal(files.length,48)
  const metadata=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-select_streams','v:0',
    '-show_entries','stream=width,height,r_frame_rate,nb_frames','-of','json',root+path+'walk/falls.mp4']))
  const {width,height,r_frame_rate,nb_frames}=metadata.streams[0]
  assert.deepEqual([width,height,r_frame_rate,nb_frames],[1280,720,'30/1','120'])
  report[path]={matchesPatch:sum(path+'scene.patch')===data.diff,files}
  console.log(path,files.length,'faces, matched camera settings and clip format, matching patch',report[path].matchesPatch)
}
writeFileSync(root+'inventory.json',JSON.stringify(report,null,2))
