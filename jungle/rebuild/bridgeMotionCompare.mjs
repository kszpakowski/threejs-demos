import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'

const [label]=process.argv.slice(2)
assert(/^pass-\d+$/.test(label))
const east=process.env.BRIDGE_STEP==='004'
const root=east?'photo-walk/004':'photo-walk/003'
const recent=Number(label.slice(5))>=13
const pool=east&&process.argv[3]==='shore'
const shot=pool?'shore':'falls'
const baseline=Number(label.slice(5))>=7?'pass-6':Number(label.slice(5))>=4?'pass-3':'pass-0'
const inputs=east?[[baseline,shot],[label,shot]]:[[recent?'pass-12':'pass-7','falls'],[label,'falls'],[recent?'pass-12':'pass-9','shore'],[label,'shore']]
const paths=inputs.map(([pass,shot])=>join(root,pass,'walk',shot+'.mp4'))
for(const path of paths){
  const metadata=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-select_streams','v:0',
    '-show_entries','stream=width,height,r_frame_rate,nb_frames','-of','json',path]))
  const {width,height,r_frame_rate,nb_frames}=metadata.streams[0]
  assert.deepEqual([width,height,r_frame_rate,nb_frames],[1280,720,'30/1','120'],path)
}
execFileSync('ffmpeg',['-loglevel','error','-n',...paths.flatMap(p=>['-i',p]),'-filter_complex',
  east?'[0:v][1:v]hstack=inputs=2[out]':'[0:v][1:v]hstack=inputs=2[a];[2:v][3:v]hstack=inputs=2[b];[a][b]vstack=inputs=2,scale=1920:1080[out]',
  '-map','[out]','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',
  join(root,label,pool?'pool-comparison.mp4':'water-comparison.mp4')],{stdio:'inherit'})
