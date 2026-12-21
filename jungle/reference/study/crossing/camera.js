import * as T from 'three'

const square = location.search.includes('square')
const canvas = document.querySelector('canvas')
const renderer = new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(square?840:1280,square?840:720,false)
if(square) canvas.style.width = "min(100vw,100dvh)"
const camera = new T.PerspectiveCamera(2*Math.atan(470.5/1400)*180/Math.PI,16/9,10,5000)
const scene = new T.Scene()
const texture = async name => {
  const map = await new T.TextureLoader().loadAsync(name)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
const [background,reference] = await Promise.all([texture(square?'square.png':'terrain.png'),texture('crossing.png')])
const smooth = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp

// Reconstruct the visible terrain in camera coordinates. Depth is estimated,
// in units where one source pixel at the middle of the span equals one unit.
function depth(x,y) {
  const bank = smooth(Math.abs(x-826),398,513)
  const landing = 1400+(356-y)*1.25
  const cliff = 1390+40*Math.sin(x/70)+28*Math.sin(y/38+x/39)
  const shore = mix(cliff,landing,smooth(445-y,0,70))
  const hollow = Math.hypot((x-516)/177,(y-618)/94)
  const cave = 420*(1-smooth(hollow,0.3,1.14))
  const cascade = smooth(x,921,1100)*(1-smooth(x,1210,1330))
  const slope = 2040+0.93*(652-y)
  const ridge = 1960+73*Math.sin(x/120)+cave+0.29*(612-y)
  const hillside = mix(mix(ridge,slope,cascade),shore,bank)
  const forest = hillside + (1-smooth(y,118,372))*(450+150*Math.sin(x/63))
  const water = 480*2040/Math.max(180,y-170)
  const edge = 650+bank*(58+0.23*(Math.abs(x-826)-510))
  return mix(forest,water,smooth(y,edge-21,edge+18))
}
if(square) {
  camera.aspect = 1
  camera.fov = 2*Math.atan(0.5)*180/Math.PI
}
const terrain = new T.PlaneGeometry(1,1,420,236)
const {position,uv} = terrain.attributes
for (let i=0;i<position.count;i++) {
  const x = uv.getX(i)*1672, y = (1-uv.getY(i))*941
  if(square) {
    const sx = (x-836)*1400/1672, sy = (1-uv.getY(i))*1400
    const bank = smooth(Math.abs(sx),394,510)
    const land = mix(2010+0.65*(910-sy),1400+0.68*(610-sy),bank)
    const pool = 510*2010/Math.max(240,sy-400)
    const shore = 915+bank*(80+0.39*(Math.abs(sx)-510))
    const d = mix(land+530*(1-smooth(sy,220,615)),pool,smooth(sy,shore-25,shore+22))
    position.setXYZ(i,sx*d/1400,(700-sy)*d/1400,-d)
    continue
  }
  const d = depth(x,y)
  position.setXYZ(i,(x-836)*d/1400,(470.5-y)*d/1400,-d)
}
scene.add(new T.Mesh(terrain,new T.MeshBasicMaterial({map:background,side:T.DoubleSide})))

// Build a suspended walkway with individually textured boards and two rails.
// Sample the visible wood from the original bridge, leaving the forest behind it.
const deck = x => 392+0.005*x-36*(x/494)**2
const boardMaterial = new T.MeshBasicMaterial({map:reference})
const box = (x,y,z,w,h,d,angle,mat) => {
  const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),mat)
  mesh.position.set(x,470.5-y,z-1400)
  mesh.rotation.z = angle
  scene.add(mesh)
  return mesh
}
function wood(mesh,sx,sy,w,h) {
  const {uv} = mesh.geometry.attributes
  for(let i=0;i<uv.count;i++) {
    uv.setXY(i,(sx+(uv.getX(i)-0.5)*w)/1672,1-(sy+(0.5-uv.getY(i))*h)/941)
  }
}
const count = 62
for(let i=0;i<count;i++) {
  const x = (i-(count-1)/2)*16.4
  const board = box(x,deck(x),0,15.9,8,121+4*Math.sin(i),0.00029*x-0.005,boardMaterial)
  wood(board,836+x,deck(x)-2,15,12)
}
scene.add(new T.HemisphereLight(0xfffaf0,0x94897f,1.65))
const sun = new T.DirectionalLight(0xfff8ea,1.75)
sun.position.set(-4,10,4)
scene.add(sun)
const cord = new T.MeshStandardMaterial({color:0x887361,roughness:1})
const cable = new T.MeshStandardMaterial({color:0x342f28})
function line(points,r,mat=cord) {
  const curve = new T.CatmullRomCurve3(points)
  const geo = new T.TubeGeometry(curve,points.length===2?1:64,r,7,false)
  scene.add(new T.Mesh(geo,mat))
}
for(const side of [-1,1]) {
  const z = side*52
  const point = (x,h) => new T.Vector3(x,470.5-deck(x)+h,z-1400)
  for(const x of [-487,487]) {
    const post = box(x,deck(x)-40,z,14,123,15,0,boardMaterial)
    wood(post, x<0?342:1325,x<0?305:322,11,101)
  }
  for(const height of [-6,43,82]) {
    const curve = []
    for(let i=0;i<=64;i++) {
      const x = (i-32)*487/32
      curve.push(point(x,height+(height>0?1.6*Math.sin(x/90):0)))
    }
    line(curve,height<0?4:2.1,height<0?cable:cord)
  }
  for(let i=-6;i<=6;i++) {
    const x = i*487/6
    line([point(x,-7),point(x+2*Math.cos(i),83)],1.52)
    for(const h of [0,43,82]) {
      const knot = new T.Mesh(new T.TorusGeometry(Math.abs(i)===6?10:3.5,1.9,6,12),cord)
      knot.rotation.x = Math.PI/2
      knot.position.copy(point(x,h))
      scene.add(knot)
    }
  }
}

if(square) {
  for(const item of scene.children) if(item.isMesh && item.geometry!==terrain) item.position.y -= 24
}
function render(t) {
  const angle = 2*Math.PI*t
  camera.position.set(145*Math.sin(angle),42-42*Math.cos(angle),45*Math.cos(angle)-45)
  camera.lookAt(0,0,-1690)
  camera.zoom = square?1.061:1.075
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
}
if(location.search.includes('capture')) {
  window.capture = t => {render(t); return canvas.toDataURL('image/png')}
} else {
  renderer.setAnimationLoop(time=>render(time/8000))
}
