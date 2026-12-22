import { cpSync } from 'node:fs'
import { resolve } from 'node:path'
import { previousFolder, reviewFolder } from './jungle/rebuild/studies.js'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: { catalog: resolve("catalog/index.html"), reviews: resolve('jungle/rebuild/reviews/index.html'), main: resolve('index.html'), rebuild: resolve('jungle/rebuild/index.html') }
    }
  },
  plugins: [{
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
})
