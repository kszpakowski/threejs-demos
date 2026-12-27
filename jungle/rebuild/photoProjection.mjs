import {launchBrowser} from './browser.mjs'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'

const root=process.argv[2]||'photo-walk/360'
const id=process.argv[3]||'paths/bridge/003-forward-0830'
const out=join(root,'references',id)
const data=JSON.parse(readFileSync(join(root,'manifest.json')))
const stop=data.stops.find(s=>s.id===id)
if(!stop)throw Error('Unknown stop')
mkdirSync(out,{recursive:true})
const uri=p=>'data:image/'+(p.endsWith('.png')?'png':'jpeg')+';base64,'+readFileSync(p).toString('base64')
const browser=await launchBrowser()
try{
 const page=await browser.newPage()
 // Map a direction to a cube face by the dominant component. All rays
 // originate at the same eye. Longitude zero is north, positive toward east.
 await page.evaluate(async images=>{
   window.pixels=async src=>{
     const im=new Image()
     im.src=src
     await im.decode()
     const c=document.createElement('canvas')
     c.width=im.width;c.height=im.height
     const ctx=c.getContext('2d')
     ctx.drawImage(im,0,0)
     return {w:c.width,h:c.height,b:new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer)}
   }
   const [e,s,w,n,u,d]=await Promise.all(images.map(window.pixels))
   window.cube=(x,y,z)=>{
     const a=Math.abs(x),b=Math.abs(y),c=Math.abs(z)
     if(a>=b&&a>=c)return sample(x>0?e:w,x>0?z/a:-z/a,-y/a)
     if(b>=c)return sample(y>0?u:d,x/b,y>0?-z/b:z/b)
     return sample(z>0?s:n,z>0?-x/c:x/c,-y/c)
   }
   function sample(im,x,y){
     return im.b[Math.min(im.h-1,Math.floor((1+y)*im.h/2))*im.w+Math.min(im.w-1,Math.floor((1+x)*im.w/2))]
   }
   window.draw=(width,height,fn)=>{
     const c=document.createElement('canvas')
     c.width=width;c.height=height
     const ctx=c.getContext('2d')
     const im=ctx.createImageData(width,height),buf=new Uint32Array(im.data.buffer)
     for(let j=0;j<height;j++)for(let i=0;i<width;i++)buf[j*width+i]=fn(2*(i+.5)/width-1,2*(j+.5)/height-1)
     ctx.putImageData(im,0,0)
     return c.toDataURL('image/jpeg',.98).split(',')[1]
   }
 },Object.keys(data.faces).map(k=>uri(join(root,id,k+'.jpg'))))
 const save=(file,raw)=>writeFileSync(join(out,file),Buffer.from(raw,'base64'))
 if(!existsSync(join(out,'source.jpg')))save('source.jpg',await page.evaluate(()=>window.draw(4096,2048,(a,b)=>{
   const yaw=a*Math.PI,pitch=-b*Math.PI/2
   return window.cube(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
 })))
 if(existsSync(join(out,'master.png'))){
   const size=await page.evaluate(async src=>{
     const im=await window.pixels(src)
     window.sphere=(x,y,z)=>{
       const tx=(Math.atan2(x,-z)/Math.PI+1)*im.w*.5-.5
       const ty=Math.max(0,Math.min(im.h-1,(.5-Math.atan2(y,Math.hypot(x,z))/Math.PI)*im.h-.5))
       const i=Math.floor(tx),j=Math.floor(ty),fx=tx-i,fy=ty-j
       const col=(dx,dy)=>im.b[Math.min(j+dy,im.h-1)*im.w+(i+dx+im.w)%im.w]
       const a=col(0,0),b=col(1,0),c=col(0,1),d=col(1,1)
       const channel=k=>Math.round(((a>>>k&255)*(1-fx)+(b>>>k&255)*fx)*(1-fy)+((c>>>k&255)*(1-fx)+(d>>>k&255)*fx)*fy)
       return 0xff000000|channel(0)|channel(8)<<8|channel(16)<<16
     }
     return [im.w,im.h]
   },uri(join(out,'master.png')))
   const views={...data.faces}
   for(const [name,x,z] of [['ne',1,-1],['se',1,1],['sw',-1,1],['nw',-1,-1]])views[name]=[[x/Math.SQRT2,0,z/Math.SQRT2],[0,1,0]]
   for(const [name,[axis,up]] of Object.entries(views)){
     const pair=await page.evaluate(({axis:[x,y,z],up:[a,b,c]})=>{
       const project=read=>window.draw(1024,1024,(i,j)=>read(x+i*(y*c-z*b)-j*a,y+i*(z*a-x*c)-j*b,z+i*(x*b-y*a)-j*c))
       return [project(window.sphere),project(window.cube)]
     },{axis,up})
     save(name+'.jpg',pair[0])
     save('render-'+name+'.jpg',pair[1])
   }
   writeFileSync(join(out,'poses.json'),JSON.stringify({stop,size,views,fov:90,projection:'equirectangular',center:'north'},null,2))
 }
}finally{await browser.close()}
