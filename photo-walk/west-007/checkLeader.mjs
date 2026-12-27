const root=process.cwd()+'/jungle/rebuild/'
import * as T from 'three'
import assert from 'node:assert/strict'
const {banks}=await import(root+'banks.js')
const {gorge}=await import(root+'gorge.js')
const {forest}=await import(root+'forest.js')
const {layers}=await import(root+'surfaceMaps.js')
T.TextureLoader.prototype.load=()=>new T.Texture()
for(const name of ['wood','wood-normal','wood-surface','bark','bark-normal','bark-surface'])layers[name]=new T.Texture()
const land=new T.Group(),trees=new T.Group()
const trails=banks(land)
forest(trees,()=>{},gorge(land),trails)
land.updateMatrixWorld(); trees.updateMatrixWorld()
const trunks=trees.children.filter(m=>m.material?.customProgramCacheKey()==='stem')
// Identify the long sweep by its 106 intervals, 11 vertices per
// ring (seam duplicated), planar end disks and west bend bounds.
let found=0
for(const m of trees.children){
 const {position:p,branchRadius:r,uv}=m.geometry?.attributes??{}
 if(!r||!m.geometry.index)continue
 for(let i=0;i<p.count-1198;i++){
 if(uv.getY(i)!==0||uv.getX(i)!==0||uv.getX(i+10)!==1||uv.getX(i+1166)!==0||uv.getY(i+1166)<8||uv.getY(i+1166)>30||uv.getY(i+1177)!==.5)continue
 const tip=new T.Vector3().fromBufferAttribute(p,i+1188)
 if(tip.x> -27||tip.x< -31||tip.z< -7||tip.z> -4)continue
 found++
 // Sample the upper 39 rings against nearby bole triangles. The
 // inflated ring radius gives an estimated margin. Test the edges
 // and diagonals of close quads separately for actual intersections.
 let crossings=0
 const ray=new T.Ray(),hit=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();let nearest=Infinity,at
 const point=new T.Vector3(),matrix=new T.Matrix4(),tri=new T.Triangle(),v=new T.Vector3()
 for(const mesh of trunks){
   const geom=mesh.geometry,ind=geom.index.array,vert=geom.attributes.position
   for(let id=0;id<mesh.count;id++){
     mesh.getMatrixAt(id,matrix)
     if(Math.abs(matrix.elements[14]-tip.z)>5)continue
     for(let j=0;j<ind.length;j+=3){
       tri.setFromAttributeAndIndices(vert,ind[j],ind[j+1],ind[j+2])
       for(let corner of [tri.a,tri.b,tri.c])corner.applyMatrix4(matrix)
       if(tri.a.distanceTo(tip)>3)continue
       for(let k=68;k<=106;k++){
         point.fromBufferAttribute(p,i+k*11).lerp(new T.Vector3().fromBufferAttribute(p,i+k*11+5),.5)
         tri.closestPointToPoint(point,v)
         const gap=point.distanceTo(v)-1.4*r.getX(i+k*11)
         if(gap<.15&&k<106)for(let side=0;side<10;side++){
           const n=i+k*11+side
           a.fromBufferAttribute(p,n)
           for(const step of [1,11,12]){
             b.fromBufferAttribute(p,n+step)
             ray.set(a,b.clone().sub(a).normalize())
             if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)&&hit.distanceTo(a)<a.distanceTo(b))crossings++
           }
         }
         if(gap<nearest){nearest=gap;at=k}
       }
     }
   }
 }
 console.log({crossings,tip:tip.toArray(),nearest,at})
 assert.equal(crossings,0)
 assert(Number.isFinite(nearest)&&nearest>.05)
 }
}
assert.equal(found,1)
