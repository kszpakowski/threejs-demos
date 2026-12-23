import { cpSync } from 'node:fs'
import { resolve } from 'node:path'
import { previousFolder, reviewFolder } from './jungle/rebuild/studies.js'
import { defineConfig } from 'vite'

export default defineConfig(({command}) => ({
  build: {
    rollupOptions: {
      input: { catalog: resolve("catalog/index.html"), reviews: resolve('jungle/rebuild/reviews/index.html'), main: resolve('index.html'), rebuild: resolve('jungle/rebuild/index.html') }
    }
  },
  plugins: [{
    // Emit the worker in the same graph as the viewer so both fetch the
    // same hashed Three.js and library chunks, even under a relative base.
    name: 'loading-worker-url',
    resolveId(id) {
      if (id === 'virtual:face-detector') return '\0' + id
      if (id === 'virtual:loading-worker') return '\0' + id
    },
    load(id) {
      if (id === '\0virtual:face-detector') {
        if (command === 'serve') return 'export default "/jungle/rebuild/eyeDetector.js"'
        const ref = this.emitFile({ type: 'chunk', id: resolve('jungle/rebuild/eyeDetector.js') })
        return 'export default import.meta.ROLLUP_FILE_URL_' + ref
      }
      if (id !== '\0virtual:loading-worker') return
      if (command === 'serve') return 'export default "/jungle/rebuild/loadingScene.js"'
      const ref = this.emitFile({ type: 'chunk', id: resolve('jungle/rebuild/loadingScene.js') })
      return 'export default import.meta.ROLLUP_FILE_URL_' + ref
    }
  }, {
    name: 'jungle-reference-pages',
    apply: 'build',
    writeBundle({ dir }) {
      // Preserve relative links used by the static crop viewer and reference overlay.
      const root = 'jungle/reference'
      const paths = ['study/details/index.html', ...['04-stacja','01-tarasy','02-cenota','wreck','05-wnetrze'].flatMap(name =>
        ['a','b','c'].map(key => 'study/extensions/'+name+'-'+key+'.png'))]
      for (let n = 1; n <= 8; n++) {
        for (const prefix of ['', 'high-res/']) {
          paths.push(`study/crossing/supplied/${prefix}frame-0${n}.png`)
        }
      }
      for (const path of paths) cpSync(resolve(root, path), resolve(dir, root, path))
      const reviews = 'jungle/rebuild/reviews'
      for (const path of [reviewFolder, previousFolder, 'falls-before', 'cave-before']) {
        cpSync(resolve(reviews, path), resolve(dir, reviews, path), { recursive: true })
      }
    }
  }]
}))
