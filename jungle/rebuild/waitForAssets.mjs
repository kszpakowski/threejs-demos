const required=['calcite','calcite-normal','calcite-surface','karst','karst-detail','moss','sprigs','trail','hemp','gravel','blade','wood','bark',
  'wood-normal','wood-surface','bark-normal','bark-surface'].map(name=>name+'.png').concat('station-finishes.jpg','05-wnetrze-a.png')

export async function waitForAssets(page){
  await page.waitForFunction(names=>{
    const assets=window.materialAssets
    return assets && (names.some(name=>assets[name]==='failed') || names.every(name=>assets[name]==='ready'))
  },required)
  await page.waitForSelector('#loader',{state:'hidden'})
  return page.evaluate(async names=>{
    const assets=window.materialAssets
    const failed=names.filter(name=>assets[name]==='failed')
    if(failed.length)throw Error('Missing or undecodable material maps: '+failed.join(', '))
    // The final texture callback queued the paused viewer's redraw.
    await new Promise(requestAnimationFrame)
    return assets
  },required)
}
