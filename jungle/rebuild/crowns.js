import {maps} from '@jungle/three-assets/maps'
import {batch} from '../instances.js'
import {sprayGeometry,crownShoot,crownPlacement} from '@jungle/three-assets/forestGeometry'
import { materialMap } from './materialAssets.js'
import * as T from 'three'
import { applyTexture } from '../procedural.js'
const atlas=new URL('./assets/sprigs.png',import.meta.url).href

let sharedAtlas

// Anchor each scan at the actual cut end. Keep the four variants in separate
// instance batches so the shadow and depth passes use exactly the same UVs.
export function crownSprays(scene,planting,redraw){
  const texture=sharedAtlas??=materialMap('sprigs.png',atlas,redraw)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  // Use one complete spray per nearby fork. Companion cards retain
  // open space between shoots and the original distant canopy envelope.
  const cards=[0,1,2,3].map(i=>planting(scene,sprayGeometry(i),null,true))
  const shoots=Array.from({length:8},(_,i)=>crownShoot(i,i>=4))
  const sprays=shoots.map(({leaves})=>planting(scene,leaves,null,true))
  const stems=shoots.map(({wood})=>batch(scene,wood,'bark'))
  // Test both blades and supporting wood against the exposed palm 181.
  const transform=new T.Object3D(),point=new T.Vector3()
  function clipsPalm({leaves,wood},x,y,z,[sx,sy,sz,rx,ry,rz]){
    if(x< -2||z< -7)return false
    transform.position.set(x,y,z)
    transform.scale.set(sx,sy,sz)
    transform.rotation.set(rx,ry,rz,'YXZ')
    transform.updateMatrix()
    for(const g of [leaves,wood]){
      const p=g.attributes.position
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(transform.matrix)
        const h=point.y-2.52
        if(h<2.4||h>8.39)continue
        const dx=point.x-1.32-.33*(h/8.39)**2,dz=point.z+4.32
        if(dx*dx+dz*dz<.29**2)return true
      }
    }
    return false
  }
  const occupied=new Set()
  const variants=cards.map((card,i)=>(tint,x,y,z,...args)=>{
    const key=x+','+y+','+z
    // Give exposed companion sprays their own blades and woody axis.
    // Select by socket to keep shape and pigment stable in every view.
    if(planting!==batch&&z< -2.6&&z> -7.5&&x> -7.7&&x<2.1&&y>3&&y<9.5){
      const phase=x*11.41+y*4.32+z*2.7+args[4]
      const k=4+(Math.floor(Math.abs(phase*11))+i)%4
      const scale=.69+.16*Math.cos(phase)
      args[0]*=scale
      args[1]*=.81+.18*Math.sin(phase)
      args[2]*=scale
      args[4]+=.41*Math.sin(3*phase)
      if(clipsPalm(shoots[k],x,y,z,args))return
      const pigment=new T.Color(.57+.17*Math.sin(phase),.88,1.27).multiplyScalar(.65+.65*tint.g)
      if(sprays[k](pigment,x,y,z,...args))stems[k](0x78643e,x,y,z,...args)
    }else if(z< -15||z>10||Math.abs(x)>13||y>12||occupied.has(key)||args[0]>2.5){
      card(tint,x,y,z,...args)
    }else{
      occupied.add(key)
      const placed=sprays[i](new T.Color(0xffffff).multiplyScalar(.96+tint.g),x,y,z,...args)
      if(planting===batch||placed)stems[i](0x897148,x,y,z,...args)
    }
  })
  const place=crownPlacement(variants)
  place.finish=()=>{
    for(const stem of stems)stem.finish().userData.flexible=true
    for(const add of sprays){
      const mesh=add.finish(),m=mesh.material
      mesh.userData.crownShoot=planting!==batch
      Object.assign(m,maps('shoot'),{vertexColors:true})
      applyTexture(m,'canopy',`
        diffuseColor.rgb*=.78+.38*meshUV.y;
        float wax=texture(noiseVolume,worldPoint*7.2).r;
        roughnessFactor=clamp(.59*roughnessFactor+.41*wax-.115,.19,.81);
        float bank=smoothstep(1.7,3.2,-worldPoint.z)*(1.-smoothstep(4.,8.,abs(worldPoint.x)));
        float ridge=exp(-92.*abs(meshUV.x-.5));
        diffuseColor.rgb*=1.+bank*(.31*ridge+.36*(wax-.5));
        roughnessFactor=mix(roughnessFactor,clamp(.19+.23*wax,.2,.4),bank);
        totalEmissiveRadiance=diffuseColor.rgb*(.038+.049*meshUV.y)*(1.-.7*bank);
      `)
      m.customProgramCacheKey=()=> 'crownShoot'
    }
    for(const add of cards){
      const m=add.finish().material
      m.map=texture
      m.alphaTest=0.35
      m.alphaToCoverage=true
      applyTexture(m,'canopy',`
        float wax=texture(noiseVolume,worldPoint*1.2).r;
        roughnessFactor=0.51+0.25*wax;
        diffuseColor.rgb*=0.77+0.28*localPoint.y+0.16*wax;
      `)
    }
  }
  return place
}

export {branchPlan,fork} from '@jungle/three-assets/forestGeometry'
