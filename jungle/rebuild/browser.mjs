import {chromium} from 'playwright'

// Keep the renderer selectable for software baselines and hardware comparisons.
export function launchBrowser(){
  return chromium.launch({
    channel:process.env.BROWSER_CHANNEL||'chrome',
    args:process.env.JUNGLE_METAL==='1'?['--use-angle=metal']:[]
  })
}
