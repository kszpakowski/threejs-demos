export const origin=[-11,0,-27]
export const world=(x,y,z)=>[x+origin[0],y,z+origin[2]]
export const cenoteShots=[
  ['Cenote',world(2.48,.65,7.95),world(-.32,2.59,0),75,'cenote-a'],
  ['Hanging roots',world(-6.64,.61,2.47),world(.6,.95,-1.34),69,'cenote-b'],
  ['Pebble beach',world(6.15,2,-4.55),world(.6,3.06,2.25),78,'cenote-c']
]
export const anchors={
  roots:world(.3,2,0), pebble:world(4.95,.434,-2.8),
  shoal:world(-.8,0,1.65), bats:world(.6,7.85,-.6)
}

// Local ellipsoid centers and radii, shared by the root feet and rock surfaces.
export const rootStones=[
  [-.39,.09,-.75,.71,.56,.59],
  [.48,.04,.92,.62,.44,.55],
  [-1.16,.035,.56,.42,.3,.38]
]
