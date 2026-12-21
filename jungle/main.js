import { bakeBounce, lighting } from './bounceLight.js'
import photoURL from './reference/photoreal.png'
import originalURL from './reference/jungle.png'
import { volumetricLighting } from './volumetricLighting.js'
import { ambientOcclusion } from './ambientOcclusion.js'
import { waterfall } from './waterfall.js'
import { texturesEnabled, addSky } from './procedural.js'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { flow, updateFlow } from './flowMap.js'
import { riverReflections } from './reflections.js'
import { setupSoftShadows } from './softShadows.js'
import { buildBlockout } from './blockout.js'

const canvas = document.querySelector('canvas')
const reference = document.querySelector('img')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const skyDome = addSky(scene)
scene.background = new THREE.Color(0x71bcff)
scene.fog = new THREE.Fog(0x8bc5de, 32, 98)

// Y is up. The river surface lies at y = 0 and flows toward negative Z.
const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 120)
camera.position.set(0, 2, 16)
const controls = new OrbitControls(camera, canvas)
controls.target.set(0, 4.55, -4)
controls.enablePan = false
controls.minDistance = 13
controls.maxDistance = 26
controls.maxPolarAngle = Math.PI / 2 + 0.15
controls.update()
controls.saveState()

const sky = new THREE.HemisphereLight(0xc0e2ff, 0x879995, 1.29)
const sun = new THREE.DirectionalLight(0xffe4bb, 3.65)
sun.position.set(-11, 21, 14)
sun.target.position.set(0, 3, -6)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
Object.assign(sun.shadow.camera, {
  left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60,
})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias = -0.0012
sun.shadow.normalBias = 0.035
scene.add(sky, sun, sun.target)
const { setDisplacement, setMasks, trees, ferns, river, setWaterfall } = buildBlockout(scene)
let waterfallEnabled = true
setWaterfall(true)
bakeBounce(scene, sun)
const reflections = riverReflections(river)
const setSunAngle = setupSoftShadows(scene, sun)
const ao = ambientOcclusion(scene, camera)
const shafts = volumetricLighting(camera, sun, ao.depth)
let softShadows = true
let sunAngle = 0.026
setSunAngle(sunAngle)

let masked = true
setMasks(masked)
let displaced = true
setDisplacement(displaced)

// The light and casters stay fixed as the camera moves.
renderer.shadowMap.autoUpdate = false
renderer.shadowMap.needsUpdate = true

const meter = document.querySelector('#fps')
const rate = document.querySelector('#rate')
const gl = renderer.getContext()
const info = gl.getExtension('WEBGL_debug_renderer_info')
const device = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'Device unavailable'
const software = device.match(/SwiftShader|llvmpipe|softpipe|software rasterizer/i)
document.querySelector('#device').textContent = 'WebGL 2 · ' +
  (software ? software[0] + ' (CPU)' : device)
let mirrorStats = ''
let reflectionDirty = true
let mirrorTime = -Infinity

let continuous = false
let pending = false
let activeUntil = 0
let sampleStart = null
let frames = 0

function schedule(invalidate = true) {
  if (invalidate) reflectionDirty = true
  if (pending) return
  pending = true
  requestAnimationFrame(render)
}

function render(time) {
  pending = false
  const flowing = flow.flowEnabled.value && texturesEnabled.value
  const falling = waterfall.fallsOn.value
  const active = reference.hidden && (flowing || falling || continuous || time < activeUntil)
  if (falling) waterfall.fallsTime.value = time / 1000
  if (flowing) updateFlow(time)
  const ratio = active ? 1 : Math.min(window.devicePixelRatio, 2)
  if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
  const litAir = shafts.enabled && sun.visible
  if (ao.dirty || renderer.shadowMap.needsUpdate) shafts.dirty = true
  // Refresh moving water in the mirror at up to 20 Hz between camera changes.
  const refreshWater = falling && time - mirrorTime >= 50
  if (reflections.enabled.value && (reflectionDirty || continuous || refreshWater)) {
    mirrorTime = time
    reflections.update(renderer, scene, camera)
    const { triangles, calls } = renderer.info.render
    mirrorStats = ' · Reflection: ' + triangles.toLocaleString('en-US') + ' triangles · ' + calls + ' draw calls'
    reflectionDirty = false
  }
  ao.render(renderer, litAir)
  const { triangles, calls } = renderer.info.render
  if (litAir) shafts.render(renderer)
  const title = device + ' · Main: ' + triangles.toLocaleString('en-US') + ' triangles · ' + calls + ' draw calls'
    + (reflections.enabled.value ? mirrorStats : '')
    + (ao.enabled || litAir ? ' · Depth: ' + ao.depthCalls + ' calls per refresh' : '')
    + (ao.enabled ? ' · GTAO: 2 calls per refresh' : '')
    + (litAir ? ' · Volumetrics: 1 per refresh + 1 per frame' : '')
  if (meter.title !== title) meter.title = title

  if (!active) {
    sampleStart = null
    rate.textContent = 'FPS · idle'
    return
  }

  if (sampleStart === null) {
    sampleStart = time
    frames = 0
    rate.textContent = 'FPS · …'
  } else {
    frames++
    const elapsed = time - sampleStart
    if (elapsed >= 500) {
      const fps = Math.round(frames * 1000 / elapsed)
      rate.textContent = fps + ' FPS · ' + (elapsed / frames).toFixed(1) + ' ms'
      sampleStart = time
      frames = 0
    }
  }
  schedule(false)
}

// Coalesce input events into one render per animation frame.
controls.addEventListener('change', () => {
  ao.dirty = true
  activeUntil = performance.now() + 800
  schedule()
})
new ResizeObserver(() => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  schedule()
}).observe(canvas)
document.addEventListener('visibilitychange', () => { sampleStart = null })

window.addEventListener('keydown', event => {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'KeyJ' || event.code === 'KeyK') {
    const control = event.code === 'KeyJ' ? lighting.bounceEnabled : lighting.scatterEnabled
    control.value = !control.value
    schedule()
  }
  if (event.code === 'KeyH') {
    shafts.enabled = !shafts.enabled
    shafts.dirty = true
    schedule(false)
  }
  if (event.code === 'KeyA') {
    ao.enabled = !ao.enabled
    schedule(false)
  }
  if (event.code === 'KeyW') {
    waterfallEnabled = !waterfallEnabled
    setWaterfall(waterfallEnabled && texturesEnabled.value)
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
  if (event.code === 'KeyV') {
    flow.flowEnabled.value = !flow.flowEnabled.value
    schedule(false)
  }
  if (event.code === 'KeyP') {
    reflections.enabled.value = !reflections.enabled.value
    schedule()
  }
  if (event.code === 'KeyF') {
    continuous = !continuous
    schedule()
  }
  if (event.code === 'Space' || event.code === 'KeyI') {
    const photo = event.code === 'Space'
    const url = photo ? photoURL : originalURL
    reference.hidden = !reference.hidden && reference.getAttribute('src') === url
    reference.setAttribute('src', url)
    reference.alt = photo ? 'Photoreal jungle reference' : 'Original low-poly concept'
    meter.hidden = !reference.hidden
    schedule(false)
  }
  if (['Digit1','Digit4','Digit5'].includes(event.code)) {
    const bank = event.code === 'Digit4' ? 1 : -1
    reference.hidden = true
    meter.hidden = false
    if (event.code === 'Digit1') {
      camera.position.set(0,9.4,19.5)
      controls.target.set(0,5.8,-3)
    } else {
      camera.position.set(bank*11.52,9.25,0)
      controls.target.set(-bank*6,5.5,0)
    }
    controls.update()
    ao.dirty = true
    schedule()
  }
  if (event.code === 'KeyR') {
    reference.hidden = true
    meter.hidden = false
    controls.reset()
    schedule(false)
  }
  if (event.code === 'KeyT') {
    texturesEnabled.value = !texturesEnabled.value
    skyDome.visible = texturesEnabled.value
    setWaterfall(waterfallEnabled && texturesEnabled.value)
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
  if (event.code === 'KeyB') {
    ao.dirty = true
    ferns.visible = !ferns.visible
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
  if (event.code === 'KeyG') {
    ao.dirty = true
    trees.visible = !trees.visible
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
  if (event.code === 'KeyM') {
    ao.dirty = true
    masked = !masked
    setMasks(masked)
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
  if (event.code === 'KeyD') {
    ao.dirty = true
    displaced = !displaced
    setDisplacement(displaced)
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
  if (['KeyS', 'BracketLeft', 'BracketRight'].includes(event.code)) {
    if (event.code === 'KeyS') {
      softShadows = !softShadows
    } else {
      const delta = event.code === 'BracketRight' ? 0.006 : -0.006
      sunAngle = THREE.MathUtils.clamp(sunAngle + delta, 0.002, 0.05)
      softShadows = true
    }
    setSunAngle(softShadows ? sunAngle : 0)
    schedule()
  }
  if (event.code === 'KeyL') {
    sun.visible = !sun.visible
    renderer.shadowMap.needsUpdate = true
    schedule()
  }
})
