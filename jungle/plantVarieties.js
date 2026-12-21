import * as T from 'three'
import { batch } from './instances.js'

// A cutout branch with opposing leaf pairs. Canvas green stores alpha coverage.
export function branchMask() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.fillRect(0,0,512,512)
  ctx.strokeStyle = ctx.fillStyle = 'white'
  // Pack leaflet tint in red and a signed fold direction in blue.
  let seed = 41
  const rand = () => (seed = seed*16807%2147483647)/2147483647
  ctx.lineWidth = 4
  function twig(x,y,angle,length,level) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.lineTo(0,-length)
    ctx.stroke()
    for (let i=0; i<12; i++) {
      const side = i%2 ? 1 : -1
      const t = 0.12+i*0.077
      const a = side*(1.39-0.8*t+0.45*(rand()-0.5))
      if (level) twig(0,-length*t,a,198-81*t+18*rand(),0)
      else {
        ctx.save()
        ctx.translate(0,-length*t)
        ctx.rotate(a)
        const len = 34+rand()*22
        const hue = 62+rand()*150
        for (const sign of [-1,1]) {
          ctx.fillStyle = `rgb(${hue+sign*21},255,${128+sign*100})`
          ctx.beginPath()
          ctx.moveTo(0,0)
          ctx.bezierCurveTo(sign*14,-len*0.2,sign*18,-len*0.6,0,-len)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }
    }
    ctx.restore()
  }
  twig(256,512,0,431,1)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.NoColorSpace
  return map
}

export function woodland(scene) {
  let seed = 92
  const rand = () => (seed = seed*16807%2147483647)/2147483647
  const card = new T.PlaneGeometry(1,1,2,2)
  card.translate(0,0.5,0)
  const p = card.attributes.position
  for (let i=0;i<p.count;i++) p.setZ(i,0.27*p.getY(i)**2 - 0.25*Math.abs(p.getX(i)))
  card.computeVertexNormals()
  const shoots = batch(scene,card,'canopy',true)
  function crown(x,y,z,w,h,d) {
    for (let i=0;i<94;i++) {
      const angle = 2.4*i
      const l = 1.34+rand()*1.84
      const r = Math.sqrt(rand())
      const color = new T.Color().setHSL(0.21+0.115*rand(),0.55+0.32*rand(),0.105+0.17*rand())
      shoots(color,x+w*r*Math.sin(angle),y-h*rand()+0.68*(1-r),z+d*r*Math.cos(angle),
        l*1.14,l,l,rand()*1.68-0.34,angle,1.66*(rand()-0.5))
    }
  }
  return { crown, finish: () => [shoots.finish().material,branchMask()] }
}

// Profiles run from the petiole to the tip. Vary width, droop and rib depth.
function blade(profile, width = 2, length = 7) {
  const mesh = new T.PlaneGeometry(1,1,width,length)
  const { position,uv } = mesh.attributes
  for (let i=0;i<position.count;i++) {
    const t = uv.getY(i), u = uv.getX(i)*2-1
    const [width,height,fold] = profile(t)
    position.setXYZ(i,width*u,height+fold*Math.abs(u),t)
  }
  mesh.computeVertexNormals()
  return mesh
}

export function understory(scene) {
  const ear = batch(scene,blade(t => {
    const width = 0.39*Math.sin(Math.PI*Math.max(0,(t-0.16)/0.84))**0.69*(1.53-t)
    return [width,1.64*t-1.42*t*t,width*(0.21+0.15*Math.sin(14*t))]
  },4,12),'leaf',true)
  const rosette = batch(scene,blade(t => [
    0.086*(1-t**4),1.34*t-1.25*t*t,0.058*(1-t)
  ]),'leaf',true)
  const reed = batch(scene,blade(t => [
    0.038*(1-t*t),1.88*t-1.2*t*t,0.018*(1-t)
  ]),'leaf',true)
  function fan(add,x,y,z,size,count,colors) {
    for (let i=0;i<count;i++) {
      const l = size*(0.83+0.19*Math.sin(i*9.1+x))
      add(colors[i%colors.length],x,y,z,l,l,l,-0.75+i/count*0.93,i*2.4+x,0.18*Math.cos(i))
    }
  }
  for (const site of [[4.26,0.53,9.18,1.59],[-4.92,0.48,8.52,1.24],
                       [2.03,1.53,-7.4,1.46],[-8.26,1.2,-5.7,1.67]]) {
    fan(ear,...site,8,[0x28662e,0x438938,0x689933])
  }
  // Pitch two leaves toward the open channel to reveal the divided margins.
  ear(0x398136,4.36,0.54,9.24,1.52,1.36,1.63,-0.39,-1.37,0.72)
  ear(0x266c2d,4.51,0.48,9.09,1.26,1.16,1.28,-0.81,-1.74,0.31)
  for (const site of [[-4.39,0.52,8.45,0.87],[4.81,0.56,7.63,1.07],
                       [4.1,6.98,-5.62,1.66],[-8.8,7.62,-2.25,1.72],[8.95,7.67,-2.45,1.56]]) {
    fan(rosette,...site,19,[0xb44014,0x968e18,0x638319,0x496b1a])
  }
  for (const site of [[-4.48,0.31,7.75,0.78],[4.52,0.29,8.84,0.78],
                       [4.62,0.26,6.92,0.94],[-4.92,0.32,6.52,1.07]]) {
    fan(reed,...site,23,[0x789d28,0x96a730,0x477520])
  }
  rosette.finish()
  reed.finish()
  return ear.finish().material
}
