import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {frondGeometry} from './botany.js'
import {profile} from './leaves.js'
import {noise} from './poolMaps.js'

const {sin,cos}=Math
const {smoothstep:s,clamp}=T.MathUtils
const dark=new T.Color(0x282825),lime=new T.Color(0xc0ad8e),moss=new T.Color(0x658033)

// Follow a folded sediment layer along the back of the waterfall. Joint
// displacement varies along each layer and leaves an undercut behind the toe.
export function escarpment(cx,cz,base,height,width,depth,paint){
  // Subdivide both caps across the bedding planes to avoid a single
  // radial fan stretching from each jagged rim to the center.
  const g=new T.PlaneGeometry(1,1,68,58)
  return paint(g,(p,uv,i)=>{
    const row=Math.floor(i/69),angle=i%69%68*Math.PI/34
    const radius=clamp(Math.min(row,58-row)/10,0,1)
    const a=radius*sin(angle),b=radius*cos(angle),t=clamp((48-row)/38,0,1)
    const seam=noise(a*2.7,b*4.2)
    const strata=noise(t*8+.83*seam,2.75*a+b)
    const layer=t+.046*a+.017*seam+.013*strata
    const flake=noise(a*7+b*4,layer*39)
    const fault=Math.exp(-18*Math.abs(noise(a*3+b*2.6,.59*t)))
    const split=noise(6.7*a+1.25*b,t*1.78)
    const ledge=.5+.5*Math.tanh(3*strata+1.6*flake+2.3*split)
    const widthAt=width*(1.12-.33*t+.1*seam+.075*ledge+.037*flake-.08*fault)
    const x=cx+widthAt*a
    const crown=.96+.074*seam+.012*flake-.052*a
    const y=base+height*(t*crown+.012*flake+.014*strata)
    const recess=.17*Math.cos(3.2*a+t*3.1)
    const z=cz+depth*(b*(1+.19*seam+.13*flake+.13*ledge-.27*fault+.19*split+recess)-.17*t)
    p.setXYZ(i,x,y,z)
    uv.setXY(i,1.03*x+.54*z,.91*y-.17*x+.31*z)
    const sun=clamp(.24+.27*ledge+.33*flake+.23*seam-.25*fault,.04,.89)
    const green=s(noise(x*.73,z*1.1+y*.3)+.49*ledge+.57*t,.68,1.12)
    return dark.clone().lerp(lime,sun).lerp(moss,green).multiplyScalar(.39+.47*ledge+.2*t)
  })
}

// Feathered marginal ferns share one cutout atlas. Root each crown in a
// measured shoulder vertex rather than distributing it on a horizontal plane.
export function ferns(local,sites){
  if(!sites.length)return
  const leaves=[]
  for(const [x,y,z,size,phase] of sites){
    for(let i=0;i<8;i++){
      const radius=size*(1.07+.34*sin(i*7.3+phase))
      const g=frondGeometry().scale(radius,radius,radius)
        .rotateX(.8*cos(i*3.84+phase)-.06).rotateY(phase+i*2.4).translate(x,y,z)
      const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
      for(let j=0;j<colors.count;j++){
        const v=g.attributes.uv.getY(j)
        const light=.31+.55*v+.17*cos(phase+i)
        colors.setXYZ(j,.19*light,.31*light,.039*light)
      }
      leaves.push(g.setAttribute('color',colors))
    }
  }
  const {mask,normal}=profile('fern')
  const {data,width,height}=mask.image
  const pixels=new Uint8Array(width*height)
  for(let i=0;i<pixels.length;i+=4){
    const j=i*4-2*(i%(2*width))
    pixels[i]=pixels[i+1]=pixels[i+2]=Math.min(255,154+data[j+2]*.5)
    pixels[i+3]=data[j+1]
  }
  const map=new T.DataTexture(pixels,width/2,height/2)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  const fans=new T.Mesh(mergeGeometries(leaves),new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,map,normalMap:normal.clone(),alphaTest:.39,roughness:.72
  }))
  fans.name='Bank ferns'
  local.add(fans)
}
