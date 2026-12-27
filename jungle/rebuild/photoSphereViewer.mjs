import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
const root=process.argv[2]||'photo-walk/360'
const {stops}=JSON.parse(readFileSync(join(root,'manifest.json')))
const studies=stops.filter(s=>existsSync(join(root,'references',s.id,'poses.json'))).map(s=>s.id)
const template=readFileSync(new URL('./photoSphereViewer.template',import.meta.url),'utf8')
writeFileSync(join(root,'index.html'),template.replace('/*DATA*/',JSON.stringify({stops,studies})))
