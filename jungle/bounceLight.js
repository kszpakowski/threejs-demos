import * as T from 'three'

// The original study keeps neutral exposure. The connected Jungle updates
// these same uniform objects when its clock or rain setting changes.
export const lighting = {
  skyTint: { value: new T.Color() },
  sunVisibility: { value: 1 },
  bounceMap: { value: null },
  bounceEnabled: { value: true },
  scatterEnabled: { value: true },
}

// Bake a single diffuse bounce in one-meter cells. Vertex samples approximate
// opaque coverage, including instance colors, without rendering extra views.
export function bakeBounce(scene, sun, bakeSky) {
  const w = 64, h = 32, d = 56
  const opacity = bakeSky && new Float32Array(w*h*d)
  const cells = new Float32Array(w*h*d*4)
  const index = (x,y,z) => 4*(x+w*(y+h*z))
  const inside = (x,y,z) => x>=0 && x<w && y>=0 && y<h && z>=0 && z<d
  const point = new T.Vector3(), matrix = new T.Matrix4(), tint = new T.Color()
  scene.updateMatrixWorld()
  scene.traverseVisible(mesh => {
    if (!mesh.isMesh || !mesh.material.isMeshStandardMaterial || mesh.userData.skipAO) return
    const { position, normal } = mesh.geometry.attributes
    const mat = mesh.material
    // The visibility bake approximates a porous leaf cluster in one cell.
    const density = mat.alphaMap || mat.alphaTest > 0 ? 0.22 : 0.59
    const heights = mat.displacementMap?.image.data
    for (let i=0; i<(mesh.isInstancedMesh ? mesh.count : 1); i++) {
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(i,matrix)
        matrix.premultiply(mesh.matrixWorld)
        mesh.getColorAt(i,tint)
      } else {
        matrix.copy(mesh.matrixWorld)
        tint.copy(mat.color)
      }
      for (let j=0; j<position.count; j++) {
        point.fromBufferAttribute(position,j)
        if (heights) {
          const offset = heights[j]/255*mat.displacementScale + mat.displacementBias
          point.x += normal.getX(j)*offset
          point.y += normal.getY(j)*offset
          point.z += normal.getZ(j)*offset
        }
        point.applyMatrix4(matrix)
        const x = Math.floor(point.x+18), y = Math.floor(point.y+1), z = Math.floor(point.z+21)
        if (!inside(x,y,z)) continue
        const k = index(x,y,z)
        if (opacity) opacity[k/4] = Math.max(opacity[k/4],density)
        cells[k] += tint.r
        cells[k+1] += tint.g
        cells[k+2] += tint.b
        cells[k+3]++
      }
    }
  })
  const sunlight = sun.color.toArray()
  const dir = sun.position.clone().sub(sun.target.position).normalize()
  const data = new Uint8Array(cells.length)
  const offsets = [4,-4,w*4,-w*4,w*h*4,-w*h*4]
  // Trace sunlight towards the sky and inject reflected flux at occupied cells.
  for (let z=0;z<d;z++) for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const k = index(x,y,z)
    if (!cells[k+3]) continue
    let transmission = 1
    for (let t=1.6;t<42;t+=1.2) {
      const a = Math.round(x+dir.x*t), b = Math.round(y+dir.y*t), c = Math.round(z+dir.z*t)
      if (!inside(a,b,c)) break
      if (cells[index(a,b,c)+3]) transmission *= 0.39
    }
    for (let i=0;i<3;i++) {
      const incident = 0.09+transmission*sun.intensity*sunlight[i]/Math.PI
      data[k+i] = Math.min(255,510*incident*cells[k+i]/cells[k+3])
    }
  }
  // Diffuse into neighboring empty space, keeping the surface sources fixed.
  let src = data, dst = data.slice()
  for (let pass=0;pass<14;pass++) {
    for (let z=1;z<d-1;z++) for (let y=1;y<h-1;y++) for (let x=1;x<w-1;x++) {
      const k = index(x,y,z)
      if (cells[k+3]) continue
      for (let i=0;i<3;i++) {
        let sum = 0
        for (const step of offsets) sum += src[k+i+step]
        dst[k+i] = Math.round(sum*0.155)
      }
    }
    const swap = src
    src = dst
    dst = swap
  }
  if (bakeSky) bakeSky(src,opacity,w,h,d)
  const map = new T.Data3DTexture(src,w,h,d)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  lighting.bounceMap.value = map
}

export function shadeLight(shader, thin) {
  Object.assign(shader.uniforms, lighting)
  shader.fragmentShader = /* glsl */ `
    uniform vec3 skyTint;
    uniform float sunVisibility;
    uniform highp sampler3D bounceMap;
    uniform bool bounceEnabled, scatterEnabled;
  ` + shader.fragmentShader
    // Procedural leaves, wet stone and foam use emissive radiance for
    // unresolved sky fill. Apply it after the material layers, before
    // lighting and planar reflections. Preserve the actual material emitter.
    .replace('#include <lights_physical_fragment>', `
      totalEmissiveRadiance = emissive + skyTint * (totalEmissiveRadiance - emissive);
      #include <lights_physical_fragment>
    `)
    .replace('#include <lights_fragment_end>', /* glsl */ `
    #include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
      if (bounceEnabled) {
        vec3 nWorld = inverseTransformDirection(normal,viewMatrix);
        vec3 cell = (worldPoint + nWorld*1.12 + vec3(18.,1.,21.))/vec3(64.,32.,56.);
        reflectedLight.indirectDiffuse += diffuseColor.rgb*skyTint*texture(bounceMap,cell).rgb*0.39;
      }
      ${thin ? /* glsl */ `
        if (scatterEnabled) {
          // Thin-sheet transmission using the shadowed directional light.
          float back = max(0.0,-dot(normal,directLight.direction));
          float forward = pow(max(0.0,-dot(normalize(vViewPosition),directLight.direction)),3.0);
          float thickness = 0.4+0.6*smoothstep(0.0,0.22,abs(meshUV.x-0.5));
          reflectedLight.directDiffuse += directLight.color*diffuseColor.rgb*
            vec3(1.0,0.89,0.42)*thickness*(0.145*back+0.09*forward+0.012);
        }
      ` : ''}
    #endif
  `)
}
