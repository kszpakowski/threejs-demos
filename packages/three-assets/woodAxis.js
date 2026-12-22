import * as T from 'three'

// Sweep the bark in arc-length coordinates. Separate disks share their
// perimeter positions with the bark, but use planar grain and end normals.
export function woodAxis(curve,radius,endRatio,seed,segments=32,sides=14,flatten=1){
  const g=new T.TubeGeometry(curve,segments,radius,sides)
  const {position:p,uv}=g.attributes
  const length=curve.getLength()
  for(let j=0;j<=segments;j++){
    const t=j/segments,center=curve.getPointAt(t)
    const flare=.36*Math.exp(-t*16)+.14*Math.exp(-((t-.36)**2)*159)
    const w=radius*(1-(1-endRatio)*t+flare+.044*Math.sin(t*21+seed))
    for(let i=0;i<=sides;i++){
      const k=j*(sides+1)+i,a=i%sides*Math.PI*2/sides
      const ribs=.11*Math.cos(4*a+5*t+seed)+.057*Math.sin(7*a-9*t)
      const n=new T.Vector3().fromBufferAttribute(p,k).sub(center).normalize()
      n.y*=flatten
      const taper=(j===0||j===segments)?.85:1
      n.multiplyScalar(taper*w*(1+ribs+.026*Math.sin(12*a+18*t))).add(center)
      p.setXYZ(k,...n)
      uv.setXY(k,i/sides*Math.max(1,Math.round(radius*6)),t*length/Math.max(.38,radius*3))
    }
  }
  const pos=Array.from(p.array),coords=Array.from(uv.array),ix=Array.from(g.index.array)
  for(const end of [0,1]){
    const center=curve.getPointAt(end),out=curve.getTangentAt(end).multiplyScalar(end?1:-1)
    const base=pos.length/3
    for(let i=0;i<sides;i++){
      const k=end*segments*(sides+1)+i,a=2*Math.PI*i/sides
      pos.push(p.getX(k),p.getY(k),p.getZ(k))
      coords.push(.5+.47*Math.cos(a),.5+.47*Math.sin(a))
    }
    const tip=base+sides
    pos.push(...center.addScaledVector(out,radius*.14*(end?endRatio:1)))
    coords.push(.5,.5)
    for(let i=0;i<sides;i++){
      const a=base+i,b=base+(i+1)%sides
      if(end)ix.push(a,tip,b)
      else ix.push(a,b,tip)
    }
  }
  g.setIndex(ix)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  // The added end disks need their own normals as well.
  g.deleteAttribute('normal')
  g.computeVertexNormals()
  const n=g.attributes.normal
  for(let j=0;j<=segments;j++){
    const k=j*(sides+1)
    const v=new T.Vector3().fromBufferAttribute(n,k).add(new T.Vector3().fromBufferAttribute(n,k+sides)).normalize()
    n.setXYZ(k,...v)
    n.setXYZ(k+sides,...v)
  }
  g.userData.capStart=p.count
  return g
}

// A darker damp underside and lighter fractured end grain stay consistent
// on the exported wood and in the shaded landing.
export function woodTint(g,base){
  const {normal,position,uv}=g.attributes
  const attr=new T.BufferAttribute(new Float32Array(position.count*3),3)
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i),v=uv.getY(i),ny=normal.getY(i)
    const grain=.17*Math.cos(21*u+v)+.09*Math.sin(63*u+2*v)
    const patch=Math.sin(6*v+Math.cos(12*u))+.4*Math.cos(26*v-16*u)
    const c=new T.Color(base)
    if(i>=g.userData.capStart)c.setHex(0xb58554).multiplyScalar(.85+.17*patch)
    else c.lerp(new T.Color(0x687632),.78*T.MathUtils.smoothstep(patch+ny,.87,1.92))
      .multiplyScalar(.84+.31*ny+grain)
    attr.setXYZ(i,c.r,c.g,c.b)
  }
  return g.setAttribute('color',attr)
}
