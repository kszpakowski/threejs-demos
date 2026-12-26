import {BufferAttribute,BufferGeometry,MathUtils} from 'three'

// crownShoot builds 25 independent 6 × 10 PlaneGeometry grids. Keep every
// other row and column, including the root and tip of every blade.
export function crownLevels(full){
  const count=full.attributes.position.count
  if(count!==25*77||full.index?.count!==9000)throw Error('Unexpected crown shoot topology')
  const reduced=new BufferGeometry(),blend=full.clone()
  const keep=[],indices=[],edges=[]
  for(let base=0;base<count;base+=77){
    for(let y=0;y<=10;y++)for(let x=0;x<=6;x++){
      const i=base+7*y+x
      if(!(x%2||y%2)){
        const a=keep.length
        keep.push(i)
        if(x<6&&y<10)indices.push(a,a+4,a+1,a+4,a+5,a+1)
      }else{
        // Three splits each quad along its bottom-left to top-right diagonal.
        const step=7*(y%2)-x%2
        edges.push([i,i-step,i+step])
      }
    }
  }
  reduced.setIndex(indices)
  const channels=[]
  for(const [name,attr] of Object.entries(full.attributes)){
    const n=attr.itemSize,src=attr.array
    const compact=new BufferAttribute(new src.constructor(n*keep.length),n,attr.normalized)
    keep.forEach((v,i)=>compact.copyAt(i,attr,v))
    reduced.setAttribute(name,compact)
    if(name==='color')continue
    const end=src.slice()
    for(const [i,a,b] of edges)for(let k=0;k<n;k++)
      end[i*n+k]=(src[a*n+k]+src[b*n+k])/2
    channels.push({name,src,end,out:blend.attributes[name]})
  }
  let last
  return {
    full,reduced,
    // Preserve the full vertex order for the scene's instanced shadow pass.
    coarseIndices:Uint16Array.from(indices,i=>keep[i]),
    targets:Object.fromEntries(channels.map(({name,end,out})=>[name,new BufferAttribute(end,out.itemSize)])),
    at(t){
      if(t<=0)return full
      if(t>=1)return reduced
      if(last!==t){
        for(const {src,end,out} of channels){
          for(let i=0;i<src.length;i++)out.array[i]=src[i]+t*(end[i]-src[i])
          out.needsUpdate=true
        }
        last=t
      }
      return blend
    },
    dispose(){reduced.dispose();blend.dispose()}
  }
}
