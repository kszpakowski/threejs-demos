// Sample in scene seconds so pauses and dropped frames preserve the same pose.
export function actions(onStart){
  const tracks=new Map()
  return {
    add(id,duration,pose){tracks.set(id,{duration,pose,start:null})},
    start(id,time){
      const track=tracks.get(id)
      if(track.start!==null && time-track.start<track.duration)return
      track.start=time
      track.pose(0)
      onStart?.(id)
    },
    update(time){
      for(const track of tracks.values()){
        if(track.start===null)continue
        const age=time-track.start
        if(age>=track.duration){
          track.start=null
          track.pose(0)
        }else track.pose(age)
      }
    },
    reset(){
      for(const track of tracks.values()){
        track.start=null
        track.pose(0)
      }
    }
  }
}
