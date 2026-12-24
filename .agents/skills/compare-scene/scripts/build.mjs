import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'

function label(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Missing ' + field)
  return value.trim()
}

function build(manifest, output) {
  if (!manifest || !output || !/\.html?$/i.test(output))
    throw Error('Usage: node build.mjs manifest.json output.html')
  const data = JSON.parse(readFileSync(manifest, 'utf8'))
  if (!Array.isArray(data.views) || !data.views.length) throw Error('Provide at least one view')
  const names = new Set(), images = [], indices = new Map()
  function embed(file) {
    const path = resolve(dirname(manifest), label(file, 'image path'))
    if (indices.has(path)) return indices.get(path)
    const bytes = readFileSync(path)
    let type
    if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') type = 'png'
    else if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') type = 'jpeg'
    else if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') type = 'webp'
    else throw Error('Expected PNG, JPEG or WebP in ' + file)
    indices.set(path, images.length)
    images.push('data:image/' + type + ';base64,' + bytes.toString('base64'))
    return indices.get(path)
  }
  const views = data.views.map((view, index) => {
    const name = label(view.label, 'label for view ' + (index + 1))
    if (names.has(name)) throw Error('Duplicate view label ' + name)
    names.add(name)
    const note = view.note == null ? '' : label(view.note, 'note')
    if ('image' in view) {
      if ('before' in view || 'after' in view) throw Error('Mixed single and paired images in ' + name)
      return {name, note, image:embed(view.image)}
    }
    const before = embed(view.before), after = embed(view.after)
    if (before === after) throw Error('Same file on both sides of ' + name)
    return {name, note, before, after}
  })
  const payload = JSON.stringify({title:label(data.title, 'title'), views, images}).replaceAll('<', '\\u003c')
  const template = readFileSync(new URL('../assets/viewer.html', import.meta.url), 'utf8')
  writeFileSync(output, template.replace('/*MANIFEST*/', () => payload), {flag:'wx'})
  console.log('Built', output, 'with', views.length, 'views and', images.length, 'images')
}

try {
  build(...process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
