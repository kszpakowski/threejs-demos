import * as T from 'three'
import {looseStone,impact} from './terraceLayout.js'

export const entry=1.16
const ease=T.MathUtils.smoothstep
const mix=T.MathUtils.lerp

export function rockfall(group,actions,levels){
  const stone=new T.Mesh(new T.DodecahedronGeometry(.174,1),new T.MeshStandardMaterial({color:0xb69267,flatShading:true,vertexColors:true}))
  const p=stone.geometry.attributes.position
  const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=1+.13*Math.sin(22*x+16*y)*Math.cos(31*z)
    const shade=.77+.23*Math.sin(52*x+31*z-25*y)
    colors.setXYZ(i,shade,shade,shade*.88)
    p.setXYZ(i,x*r*1.14,y*r*.83,z*r)
  }
  stone.geometry.setAttribute('color',colors)
  stone.position.set(...looseStone)
  group.add(stone)
  const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshBasicMaterial({color:0xe1f6fc,transparent:true,opacity:.52,depthWrite:false}),220)
  drops.userData.water=true
  drops.visible=false
  drops.renderOrder=4
  drops.frustumCulled=false
  group.add(drops)
  const drop=new T.Object3D()
  const splashAge={value:-entry}
  const [x,z]=impact
  actions?.add('stone',6,t=>{
    const age=t-entry
    splashAge.value=age
    const roll=ease(t,0,.68)
    // The stone rolls over the root boulder, strikes its outer shoulder,
    // then follows a ballistic arc until the lower pool brakes it.
    if(t<.68){
      stone.position.set(mix(looseStone[0],9.32,roll),7.19-.38*roll**3,mix(looseStone[2],-14.69,roll))
    }else if(age<0){
      const dt=t-.68
      stone.position.set(mix(9.32,x,dt/.48),6.81+.96*dt-4.905*dt*dt,mix(-14.69,z,dt/.48))
    }else{
      const sink=1-Math.exp(-7*age)
      stone.position.set(x-.19*sink,6.14-.60*sink,z+.18*sink)
    }
    const restore=ease(t,5.25,6)
    if(t>=5.25)stone.position.set(...looseStone)
    stone.rotation.set(roll*1.7,roll,roll*2.6+Math.max(0,Math.min(t,1.56)-.68)*7)
    if(restore>0)stone.rotation.set(0,0,0)
    stone.scale.setScalar(1-ease(t,3.8,5)+restore)
    drops.visible=age>=0&&age<1
    if(!drops.visible)return
    for(let i=0;i<drops.count;i++){
      const angle=i*2.39996,speed=.76+3.03*(i*37%223)/223
      const dt=age-.16*(i%9)/9
      const h=dt*(speed-4.905*dt),r=.085+dt*(.58+1.23*(i%13)/13)
      drop.position.set(x+r*Math.cos(angle),6+levels[0]+h,z+r*Math.sin(angle))
      const size=dt>=0&&h>0?.004+.012*(i%7)/7:0
      drop.rotation.set(.45*Math.sin(angle),0,-.45*Math.cos(angle))
      drop.scale.set(size,size*(1+Math.abs(speed-9.81*dt)),size)
      drop.updateMatrix()
      drops.setMatrixAt(i,drop.matrix)
    }
    drops.instanceMatrix.needsUpdate=true
  })
  return splashAge
}
