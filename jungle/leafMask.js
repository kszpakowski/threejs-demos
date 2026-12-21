import * as T from 'three'

// Coordinates run from the midrib (x = 0) to either edge (x = 1).
// V follows the folded blade from its stem to its tip.
function blade(x, v, side) {
  const edge = 0.94 + 0.034*Math.sin(v*53 + side) + 0.016*Math.sin(v*133)
  if (x > edge) return false

  const vein = v - 0.085*x - 0.035*x*x + side*0.017
  const row = Math.floor(vein*11)
  const split = Math.abs(vein*11 - row - 0.5)
  const depth = 0.78 + 0.18*Math.sin(13.7*row + side*2)
  if (split < (x-depth)*0.27) return false

  // Sparse insect damage along secondary veins.
  const dx = (x - 0.47 - 0.12*Math.sin(row*4)) / 0.074
  const dy = (vein*11 - row - 0.5) / 0.058
  return (row + side) % 7 !== 0 || dx*dx + dy*dy > 1
}

function palm(x, v, side) {
  // Subdivide each modeled leaflet with a slit, keeping the rib connected.
  const row = Math.floor(v*15)
  const t = v*15 - row
  const center = 0.46 + 0.1*Math.sin(row*5 + side)
  const length = 0.90 + 0.09*Math.sin(row*3 + side)
  return x < length && Math.abs(t-center) > (x-0.1)*0.16 &&
    Math.min(t, 1-t) > (x-0.3)*0.12
}

function splitLeaf(x,v,side) {
  const phase = (v-0.16*x+0.034*side)*9
  const gap = Math.abs(phase-Math.floor(phase)-0.5)
  const depth = 0.28+0.12*Math.sin(Math.floor(phase)*5.35+side)
  return gap > (x-depth)*0.36 && blade(x,v,side)
}

function heart(x,v,side) {
  return x < 0.95+0.042*Math.sin(44*v+side)
}

export function leafMask(kind) {
  const width = 256, height = 512
  const pixels = new Uint8Array(width*height*2)
  const inside = { palm, broad: blade, heart, split: splitLeaf }[kind]
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const u = (i+0.5)*2/width - 1
      const v = (j+0.5)/height
      // Three.js reads alphaMap coverage from the green channel.
      pixels[(j*width+i)*2+1] = inside(Math.abs(u), v, Math.sign(u)) ? 255 : 0
    }
  }
  const map = new T.DataTexture(pixels, width, height, T.RGFormat)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
