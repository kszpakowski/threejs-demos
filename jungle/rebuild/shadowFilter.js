// The sun uses an orthographic shadow camera, so depth differences are linear.
// Use a fixed disk in shadow space to keep the pattern stable during camera motion.
// Expand the fixed sequence at shader construction. Keeping the original
// recurrence in GLSL lets the driver fold all directions and square roots
// without changing the order of the depth comparisons or accumulations.
function taps(count,body) {
  return Array.from({length:count},(_,i)=>'{\n'+body(i)+'\n}').join('\n')
}

export const poolFilter = /* glsl */ `
  if (shadowRadius > 0.0) {
    vec2 texel = 1.0 / shadowMapSize;
    vec2 center = shadowCoord.xy;
    float receiver = shadowCoord.z;
    float gap = 0.0;
    float blockers = 0.0;
    // Rotate successive taps by the golden angle.
    mat2 turn = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
    vec2 dir = vec2(1.0, 0.0);
    ${taps(10,i=>`
      vec2 offset = dir * sqrt(${i}.0) * 2.5 * texel;
      float depth = unpackRGBAToDepth(textureLod(shadowMap, center + offset, 0.0));
      float separation = receiver - depth;
      if (separation > 0.0) {
        gap += separation;
        blockers += 1.0;
      }
      dir = turn * dir;
    `)}

    // Retain Three.js filtering for contact shadows and fully lit surfaces.
    float radius = min(9.0, gap / max(blockers, 1.0) * shadowRadius * shadowMapSize.x);
    if (radius > 1.0) {
      float light = 0.0;
      ${taps(24,i=>`
        vec2 tap = dir * sqrt((${i}.5) / 24.0);
        light += step(receiver, unpackRGBAToDepth(textureLod(shadowMap, center + tap * radius * texel, 0.0)));
        dir = turn * dir;
      `)}
      return mix(1.0, light / 24.0, shadowIntensity);
    }
  }
`
