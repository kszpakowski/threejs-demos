import * as T from 'three'

// Tileable Voronoi field. Pack the joint distance, grain identity and two
// components of the offset from each seed for both rock and riverbed shading.
function mineralField() {
  const size = 512, cells = 12
  const pixels = new Uint8Array(size*size*4)
  let seed = 1279
  const rand = () => (seed = seed*16807%2147483647)/2147483647
  const sites = Array.from({length:cells*cells}, () => [0.09+0.82*rand(),0.09+0.82*rand(),rand()])
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const u = (x+0.5)*cells/size, v = (y+0.5)*cells/size
    let nearest = 10, next = 10, id = 0, dx = 0, dy = 0
    for (let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++) {
      for (let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++) {
        const site = sites[(i+cells)%cells+cells*((j+cells)%cells)]
        const a = u-i-site[0], b = v-j-site[1], r = a*a+b*b
        if (r<nearest) {
          next = nearest
          nearest = r
          dx = a
          dy = b
          id = site[2]
        } else next = Math.min(next,r)
      }
    }
    const k = 4*(x+y*size)
    pixels[k] = Math.min(255,255*(Math.sqrt(next)-Math.sqrt(nearest)))
    pixels[k+1] = 255*id
    pixels[k+2] = 128+112*dx
    pixels[k+3] = 128+112*dy
  }
  const map = new T.DataTexture(pixels,size,size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export const mineralMap = { value: mineralField() }
