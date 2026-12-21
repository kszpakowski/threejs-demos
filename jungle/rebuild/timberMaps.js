import * as T from 'three'

// Estimate relief from local contrast in the same UV space as the color scan.
// This is an appearance approximation. A single photograph cannot establish
// physical depth or recover measured specular roughness.
export function timberRelief(rgba,size,vertical=false){
  const pixels=size*size
  const luminance=new Float32Array(pixels)
  const relief=new Float32Array(pixels)
  const normals=new Uint8Array(4*pixels)
  const surface=new Uint8Array(4*pixels)
  // TextureLoader flips the albedo row order on upload. Match that convention
  // before differentiating the height so positive V points up the photograph.
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*((size-1-y)*size+x)
    luminance[y*size+x]=(0.25*rgba[i]+0.63*rgba[i+1]+0.12*rgba[i+2])/255
  }
  const at=(x,y)=>(x+size)%size+size*((y+size)%size)
  const sample=(x,y)=>luminance[at(x,y)]
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=x+size*y
    // Fine fibers run horizontally. A wider neighborhood removes slow
    // exposure changes and retains the curved rings around dark knots.
    const fiber=vertical?(sample(x,y-1)+2*luminance[k]+sample(x,y+1))*0.25
      :(sample(x-1,y)+2*luminance[k]+sample(x+1,y))*0.25
    const base=0.25*(sample(x,y-5)+sample(x,y+5)+sample(x-8,y)+sample(x+8,y))
    const grain=fiber-base
    const pit=Math.min(0,fiber-0.31)
    relief[k]=1.72*grain+1.6*pit+0.28*(luminance[k]-fiber)
    const rough=T.MathUtils.clamp(0.69-0.63*grain-0.43*pit+0.13*(0.5-base),0.46,0.93)
    surface[4*k]=Math.round(255*T.MathUtils.clamp(1.0+1.32*Math.min(0,grain)+pit,0.46,1))
    surface[4*k+1]=Math.round(255*rough)
    surface[4*k+2]=Math.round(255*T.MathUtils.clamp(0.5+relief[k],0.06,1))
    surface[4*k+3]=255
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+y*size)
    const a=0.5*(relief[at(x-1,y)]-relief[at(x+1,y)])
    const b=0.5*(relief[at(x,y-1)]-relief[at(x,y+1)])
    const factor=127/Math.sqrt(1+a*a+b*b)
    normals[i]=128+factor*a
    normals[i+1]=128+factor*b
    normals[i+2]=128+factor
    normals[i+3]=255
  }
  return {normals,surface}
}

