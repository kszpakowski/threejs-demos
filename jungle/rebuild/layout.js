import {pathY,pathZ} from '@jungle/three-assets/riverTerrain'
import * as T from 'three'
import {deck} from '@jungle/three-assets/lashings'
export {deck}
export {pathY,pathZ}
export function box(group,color,x,y,z,w,h,d) {
  const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
  mesh.position.set(x,y,z)
  group.add(mesh)
  return mesh
}
export function line(group,color,start,end,r) {
  const a = new T.Vector3(...start), b = new T.Vector3(...end)
  const m = new T.Mesh(new T.CylinderGeometry(r,r,a.distanceTo(b),6),new T.MeshLambertMaterial({color}))
  m.position.lerpVectors(a,b,0.5)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
  group.add(m)
}
export function blockout() {
  const layout = new T.Group()
  const group = name => {
    const g = new T.Group()
    g.name=name
    layout.add(g)
    return g
  }
  const span = group('span')
  for(let i=-6;i<6;i++) {
    const board=box(span,0xb7a58d,i+0.5,deck(i+0.5)-0.07,0,1.02,0.14,1.43)
    board.rotation.z=Math.atan(deck(i+1)-deck(i))
    for(const z of [-0.69,0.69]) {
      line(span,0xc0ad89,[i,deck(i)+1,z],[i+1,deck(i+1)+1,z],0.032)
      box(span,0x806344,i,deck(i)+0.5,z,0.05,1,0.05)
    }
  }
  const ground=group('banks')
  for (const side of [-1,1]) {
    for(const z of [-0.7,0.7]) box(span,0x876f53,side*6,5.7,z,0.19,1.4,0.19)
    for(let i=0;i<15;i++) {
      const d=i+0.5,y=pathY(d)
      box(ground,0x676758,side*(6+d),(y-2)/2,0,1,y+2,10)
      box(ground,0xa88b63,side*(6+d),y+0.02,pathZ(d,side),1,0.06,1.8)
    }
  }
  const cave = group('gorge')

  box(cave,0x6a7267,-3,5.32,-6.8,7.3,5,3)
  box(cave,0x5a6056,-6.9,2,-6.6,2.1,6,3)
  box(cave,0x5a6056,1.25,2.85,-6,3.3,7,4)
  // Match the six-metre terrace outlet and its open east bank.
  box(cave,0x52584c,6,2.4,-10,11,7.2,3)
  const cascade=group('cascade')
  for(let i=0;i<6;i++) {
    box(cascade,0x434a46,4+i*0.28,0.39*i-0.1,-3.3-i*0.77,3.45,1.3+i*0.78,1)
    box(cascade,0xe6f8fc,3.65+i*0.28,0.78*i+0.13,-2.77-i*0.77,1.36,1.05,0.17)
  }
  box(group('pool'),0x306462,0,-0.12,1.25,44,0.24,30.5)
  const woods=group('forest')
  for(let i=0;i<35;i++) {
    const x=17*Math.sin(i*17),z=-12-2*Math.cos(i)
    // Keep the coarse four-metre forest blocks on either side of the
    // terrace channel, including the route from the upstream viewpoint.
    const bank=x>1.8&&x<12.8?(x<7?1.8:12.8):x
    box(woods,0x354c36,bank,x<0?13:10,z,4,13+4*Math.sin(i*3),4)
  }
  box(woods,0x354c36,0,8,24,55,22,4)
  for(const side of [-1,1]) {
    box(woods,0x354c36,side*23,8,0,5,28,44)
    box(woods,0x435841,side*12,6,12,8,15,14)
  }
  for(const side of [-1,1]) for(let i=0;i<19;i++) {
    const d=i*0.78
    for(const bank of [-1,1]) {
      if(bank===1 && d<5)continue
      if(side===1&&bank===-1&&d<3.6)continue
      box(woods,0x354b33,side*(6+d),8+d*0.31,pathZ(d,side)+bank*(3.7+Math.sin(i)*0.65),1.25,8+Math.cos(i)*2,2)
    }
  }
  return layout
}
