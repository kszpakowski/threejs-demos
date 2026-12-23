// Run from the repository root. Replace the webcam, model and renderer with
// deterministic inputs but exercise the live controls and browser download.
import { webkit, chromium } from 'playwright'
import { createServer } from 'vite'
const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
try {
  for (const engine of process.argv.includes('--webkit') ? [webkit, chromium] : [chromium]) {
    const b = await engine.launch(engine === webkit ? {} : { channel: 'chrome', args: ['--use-angle=metal'] })
    try {
      const p = await b.newPage()
      p.on('pageerror', (e) => console.log(e.message))
      await p.route('**/boot.js*', (r) => r.fulfill({ contentType: 'application/javascript', body: '' }))
      await p.route('**/eyeDetector.js*', (r) =>
        r.fulfill({
          contentType: 'application/javascript',
          body: `export function createDetector(){return {close(){},detectForVideo(){
const a=window.yaw,c=Math.cos(a),s=Math.sin(a)
return {facialTransformationMatrixes:[{data:[c,0,s,0,0,1,0,0,-s,0,c,0,window.dx,0,-55,1]}]}
}}}`,
        }),
      )
      await p.goto(server.resolvedUrls.local[0] + 'jungle/rebuild/')
      const download = p.waitForEvent('download', { timeout: 24000 })
      await p.evaluate(async () => {
        document.querySelector('main').inert = false
        document.querySelector('#loader')?.remove()
        document.querySelector('#settings').showPopover()
        const { tracking } = await import('./tracking.js')
        const $ = (s) => document.querySelector(s)
        const video = HTMLVideoElement.prototype
        Object.defineProperty(video, 'readyState', { get: () => 4 })
        Object.defineProperty(video, 'srcObject', { set: () => {} })
        video.play = async () => {}
        let i = 0,
          cb
        video.requestVideoFrameCallback = (f) => {
          cb = f
          return 1
        }
        Object.defineProperty(navigator, 'mediaDevices', {
          value: { getUserMedia: async () => ({ getVideoTracks: () => [{}], getTracks: () => [] }) },
        })
        const { trackingDiagnostics } = await import('./trackingDiagnostics.js')
        const { headView } = await import('./headView.js')
        const { PerspectiveCamera } = await import('/node_modules/three/build/three.module.js')
        const camera = new PerspectiveCamera(65, 1.5, 0.05, 120)
        const canvas = document.createElement('canvas')
        const d = trackingDiagnostics(
          { domElement: canvas, getContext: () => ({ getExtension: () => null, getParameter: () => null }) },
          {},
        )
        const t = tracking(() => {}, d)
        $('#measure-tracking').scrollIntoView()
        if (!$('#measure-tracking').getBoundingClientRect().width) throw Error('Hidden recording button')
        $('#measure-tracking').click()
        $('#tracking').click()
        for (let n = 0; n < 100 && !cb; n++) await new Promise((r) => setTimeout(r, 20))
        if (!cb) throw Error($('#tracking-status').textContent)
        const run = async (a, x) => {
          window.yaw = a
          window.dx = x
          for (let n = 0; n < 16; n++) {
            await new Promise((r) => setTimeout(r, 35))
            if (a === 0.25) window.dx = x - n * 0.4
            cb(performance.now(), { presentedFrames: ++i })
            headView(
              camera,
              t.position(),
              () => 0.75,
              null,
              () => {},
              (req, act, pan, tilt, base, projection, fraction, extent) => {
                d.frame('IA', camera, req, act, false, pan, tilt, {
                  position: base.toArray(),
                  projection: projection.toArray(),
                  collisionFraction: fraction,
                  windowFraction: extent,
                  display: t.display(),
                  strength: t.parallaxStrength(),
                  fixedWindow: t.fixedWindow(),
                  turn: t.turn.toArray(),
                })
              },
              t.parallaxStrength(),
              t.display(),
              t.fixedWindow(),
              t.turn,
            )
          }
        }
        await run(0, 0)
        await run(0.25, -3)
        $('#sensitivity').value = 135
        $('#sensitivity').dispatchEvent(new Event('input', { bubbles: true }))
        $('#recenter').click()
        await run(0, 0)
        $('#fixed-window').click()
        await run(-0.25, 4)
        if (document.querySelector('#download-session,#tracking-report,#copy-tracking,#download-trace'))
          throw Error('Unexpected diagnostics controls')
      })
      const result = await download
      const { readFile } = await import('node:fs/promises')
      const data = JSON.parse(await readFile(await result.path(), 'utf8'))
      const { replayTracking } = await import('./replayTracking.mjs')
      console.log(
        engine.name(),
        result.suggestedFilename(),
        data.events.map((e) => e.type),
        replayTracking(data),
      )
      if (
        data.summary.reason !== 'Complete' ||
        result.suggestedFilename() !== 'jungle-tracking.json' ||
        !data.events.some((e) => e.type === 'recenter') ||
        data.summary.end.sensitivity !== 135 ||
        !data.filters.some((f) => f.prediction.velocity.some(Boolean)) ||
        !data.samples.some((s) => s.target)
      )
        throw Error('Missing capture')
    } finally {
      await b.close()
    }
  }
} finally {
  await server.close()
}
