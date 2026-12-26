import * as T from 'three'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'

// Sample only in the main view. The mirror has a different projection.
function applyOcclusion(material, uniforms) {
  const compile = material.onBeforeCompile
  const key = material.customProgramCacheKey()
  material.customProgramCacheKey = () => key + ':gtao'
  material.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader = `
      uniform sampler2D occlusionTexture;
      uniform vec2 inverseViewport;
      uniform float occlusionStrength;
    ` + shader.fragmentShader.replace('#include <aomap_fragment>', `
      #include <aomap_fragment>
      if (occlusionStrength > 0.0) {
        float visibility = texture2D(occlusionTexture, gl_FragCoord.xy * inverseViewport).r;
        reflectedLight.indirectDiffuse *= mix(1.0, visibility, occlusionStrength);
      }
    `)
  }
}

export function ambientOcclusion(scene, camera) {
  const pass = new GTAOPass(scene, camera, 1, 1)
  // Reconstruct normals from the actual displaced and alpha-tested depth.
  pass.setGBuffer(pass.normalRenderTarget.depthTexture, null)
  pass.output = GTAOPass.OUTPUT.Off
  pass.updateGtaoMaterial({ radius: 1.15, thickness: 1.4, samples: 12, scale: 1.45 })
  pass.updatePdMaterial({ radius: 5, samples: 12, depthPhi: 0.6 })
  const uniforms = {
    occlusionTexture: { value: pass.gtaoMap },
    inverseViewport: { value: new T.Vector2() },
    occlusionStrength: { value: 0 },
  }
  const depthMaterials = new Map()
  const objects = []
  const solids = []
  const plantDepth = new Map()
  // Layer 4 is reserved for the camera prepass. A separate layer prevents
  // per-camera visibility hooks from re-enabling excluded draws.
  const solidLayer = 4
  const sphere = new T.Sphere()
  scene.traverse(object => {
    if (!object.isMesh && !object.isPoints) return
    const original = object.material
    const include = original.isMeshStandardMaterial && !object.userData.skipAO
    if (include && !depthMaterials.has(original)) {
      depthMaterials.set(original, new T.MeshDepthMaterial({
        side: original.side,
        map: original.alphaTest > 0 ? original.map : null,
        displacementMap: original.displacementMap,
        colorWrite: false,
      }))
      if(object.customDepthMaterial){
        const depth=depthMaterials.get(original)
        depth.onBeforeCompile=object.customDepthMaterial.onBeforeCompile
        depth.customProgramCacheKey=object.customDepthMaterial.customProgramCacheKey
      }
      applyOcclusion(original, uniforms)
    }
    const entry = { object, original, depth: depthMaterials.get(original) }
    objects.push(entry)
    // Ordinary occluders use the existing AO depth shader.
    if (include && object.isMesh && object.layers.isEnabled(0) && !object.customDepthMaterial &&
        original.depthWrite && original.depthTest && !original.transparent &&
        !original.alphaTest && !original.polygonOffset && !original.displacementMap) {
      solids.push(entry)
    } else if (include && object.isInstancedMesh && object.layers.isEnabled(0) && object.customDepthMaterial &&
        original.depthWrite && original.depthTest && !original.transparent && !original.polygonOffset &&
        !original.displacementMap && /^(leaf|canopy|crownShoot):/.test(original.customProgramCacheKey())) {
      // Share wind and morph code with the caster, but keep the sun and AO
      // targets independent of multisample coverage. A small positive bias
      // lets the original color draw win near-equal depth tests.
      if (!plantDepth.has(original)) {
        const caster = object.customDepthMaterial
        const depth = new T.MeshDepthMaterial({
          side: original.side, colorWrite: false, polygonOffset: true, polygonOffsetUnits: 2,
          alphaTest: original.alphaTest, alphaToCoverage: original.alphaToCoverage,
          map: original.alphaTest ? original.map : null, alphaMap: original.alphaMap,
        })
        depth.customProgramCacheKey = () => caster.customProgramCacheKey() + ':plantDepth'
        depth.onBeforeCompile = function(shader, renderer) {
          caster.onBeforeCompile.call(this, shader, renderer)
          // MeshDepthMaterial normally outputs uniform opacity. The main
          // target needs the actual filtered leaf alpha for alpha-to-coverage.
          shader.fragmentShader = shader.fragmentShader.replace(
            'vec3( 1.0 - fragCoordZ ), opacity', 'vec3( 0.0 ), diffuseColor.a')
        }
        plantDepth.set(original, depth)
      }
      solids.push({object, original, depth: plantDepth.get(original)})
    }
  })

  function compute(renderer, prepass = false) {
    const target = renderer.getRenderTarget()
    const clearColor = renderer.autoClearColor
    const mask = camera.layers.mask
    const entries = prepass ? solids : objects
    const shadowDirty = renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate = false
    const hidden = []
    try {
      for (const [source, depth] of depthMaterials) {
        if (depth.alphaMap !== source.alphaMap) {
          depth.alphaMap = source.alphaMap
          depth.needsUpdate = true
        }
        depth.alphaTest = source.alphaTest
        depth.displacementScale = source.displacementScale
        depth.displacementBias = source.displacementBias
      }
      if (prepass) {
        renderer.autoClearColor = false
        camera.layers.set(solidLayer)
      }
      for (const { object, depth } of entries) {
        if (prepass) {
          // Distant geometry adds vertex work with little foreground coverage.
          // This only limits depth priming. The color pass still draws it.
          const bounds = object.boundingSphere ?? object.geometry.boundingSphere
          if (bounds && sphere.copy(bounds).applyMatrix4(object.matrixWorld).distanceToPoint(camera.position) > 18) continue
          object.layers.enable(solidLayer)
        }
        if (depth) object.material = depth
        else if (object.visible) {
          hidden.push(object)
          object.visible = false
        }
      }
      if (!prepass) renderer.setRenderTarget(pass.normalRenderTarget)
      renderer.render(scene, camera)
      const calls = renderer.info.render.calls
      return calls
    } finally {
      for (const { object, original } of entries) {
        object.material = original
        if (prepass) object.layers.disable(solidLayer)
      }
      camera.layers.mask = mask
      renderer.autoClearColor = clearColor
      for (const object of hidden) object.visible = true
      renderer.shadowMap.needsUpdate = shadowDirty
      if (!prepass) renderer.setRenderTarget(target)
    }
  }

  return {
    enabled: true,
    dirty: true,
    depth: pass.depthTexture,
    depthCalls: 0,
    staleAO: true,
    render(renderer, needDepth, prepass = false, beforeColor = null) {
      const { width, height } = renderer.domElement
      const scale = Math.min(0.75, 1280 / width)
      const w = Math.max(1, Math.round(width * scale))
      const h = Math.max(1, Math.round(height * scale))
      if ((this.enabled || needDepth) && (this.dirty || w !== pass.width || h !== pass.height)) {
        if (w !== pass.width || h !== pass.height) pass.setSize(w, h)
        this.depthCalls = compute(renderer)
        this.staleAO = true
        this.dirty = false
      }
      if (this.enabled && this.staleAO) {
        pass.render(renderer)
        renderer.setRenderTarget(null)
        this.staleAO = false
      }
      uniforms.inverseViewport.value.set(1 / width, 1 / height)
      uniforms.occlusionStrength.value = this.enabled ? 0.85 : 0
      beforeColor?.(renderer)
      const clearDepth = renderer.autoClearDepth
      try {
        if (prepass) {
          compute(renderer, true)
          renderer.autoClearDepth = false
        }
        renderer.render(scene, camera)
      } finally {
        renderer.autoClearDepth = clearDepth
        uniforms.occlusionStrength.value = 0
      }
    },
  }
}
