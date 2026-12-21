export const origin=[-11,0,-27]
export const cenoteDistance=(x,z)=>Math.hypot(x-origin[0],z-origin[2])
export const world=(x,y,z)=>[x+origin[0],y,z+origin[2]]
export const cenoteShots=[
  ['Cenote',world(2.48,.65,7.95),world(-1.83,2.29,0),88,'cenote-a'],
  ['Hanging roots',world(-6.64,.61,2.47),world(.6,1.42,-1.14),64,'cenote-b'],
  ['Pebble beach',world(2.65,1.89,-7.12),world(-2.39,2.47,-.91),93,'cenote-c']
]
export const anchors={
  roots:world(.3,2,0), pebble:world(4.95,.67,-2.8),
  shoal:world(-.8,0,2.61), bats:world(.6,7.85,-.6)
}

export const bedLevel=-1.24
// Local ellipsoid centers and radii, shared by the root feet and rock surfaces.
export const rootStones=[
  [-.39,.09,-.75,.71,.56,.59],
  [.48,.04,.92,.62,.44,.55],
  [-1.16,.035,.56,.42,.3,.38]
]
