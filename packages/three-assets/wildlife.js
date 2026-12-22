import * as T from 'three'

function mesh(parent,geo,color){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  parent.add(m)
  return m
}

export function fish(group,color=0x236357){
  const body=mesh(group,new T.SphereGeometry(1,10,7),color)
  body.scale.set(.18,.059,.047)
  const tail=mesh(body,new T.ConeGeometry(1,1,3),0x336d54)
  tail.rotation.z=-Math.PI/2
  tail.position.x=-1
  tail.scale.set(1,.8,.42)
  return body
}

export function bat(group){
  const body=mesh(group,new T.IcosahedronGeometry(.08,1),0x221b18)
  const wing=new T.Shape()
  wing.moveTo(0,.05)
  wing.lineTo(.18,.17)
  wing.lineTo(.4,.13)
  wing.quadraticCurveTo(.26,.08,.24,-.05)
  wing.quadraticCurveTo(.13,.01,0,-.09)
  for(const side of [-1,1]){
    const m=mesh(body,new T.ShapeGeometry(wing),0x36211c)
    m.scale.x=side
  }
  return body
}
