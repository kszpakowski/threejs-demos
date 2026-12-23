// One row per render, linked to the most recent detector sample. Preserve
// samples without renders too (paused scenes and stationary head poses).
export function positionTrace(start){
  const axes=name=>['x','y','z'].map(axis=>name+'_'+axis+'_mm')
  const header=['sample','sample_ms','face',...axes('head'),...axes('target'),
    'render_ms','view','state',...axes('requested'),...axes('applied'),
    ...axes('world'),'projection_x','projection_y'].join(',')
  const rows=[header]
  const time=now=>Math.round((now-start)*100)/100
  const xyz=v=>v?v.toArray().map(n=>Math.round(n*100000)/100):['','','']
  let latest=Array(9).fill(''),pending=false,limited=0
  function write(values){
    const row=values.join(',')
    rows.push(row)
    console.debug('[Jungle position]',row)
    pending=false
  }
  function flush(){
    if(pending)write([...latest,...Array(14).fill('')])
  }
  console.debug('[Jungle position]',header)
  return {
    sample(id,stamp,raw,target){
      flush()
      latest=[id,time(stamp),raw?1:0,...xyz(raw),...xyz(target)]
      pending=true
    },
    frame(now,view,camera,requested,actual,suspended){
      const clipped=actual&&actual.distanceTo(requested)>.001
      if(clipped)limited++
      const p=camera.projectionMatrix.elements
      const state=suspended?'suspended':clipped?'limited':actual?'tracking':'neutral'
      write([...latest,time(now),view,state,...xyz(requested),...(actual?xyz(actual):[0,0,0]),
        ...xyz(camera.position),p[8].toFixed(6),p[9].toFixed(6)])
    },
    finish(){
      flush()
      return {csv:rows.join('\r\n'),count:rows.length-1,limited}
    }
  }
}
