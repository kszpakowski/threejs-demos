// Bake one periodic mineral field in UV space. PNG row zero is the top.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

import {calciteField} from '@jungle/three-assets/calcite'
const size=1024
const {color,normal,surface}=calciteField(size)
for(const [name,input] of [['calcite',color],['calcite-normal',normal],['calcite-surface',surface]]){
  const out=fileURLToPath(new URL('./assets/'+name+'.png',import.meta.url))
  execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',size+'x'+size,'-i','-','-frames:v','1',out],{input})
}
