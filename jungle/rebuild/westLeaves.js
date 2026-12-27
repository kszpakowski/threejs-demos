import * as T from 'three'

// Sweep the blade outward from a narrow petiole. The two sides turn
// around a raised midrib and then roll down independently at the tip.
// UVs stay aligned with the tissue map even along the curled margins.
export function westBlade(shape=0){
  const blade=new T.PlaneGeometry(1,1,10,26)
  const {position,uv}=blade.attributes
  const side=shape===1?-1:1
  const arch=[.21,.15,.25][shape]
  const breadth=[.212,.163,.189][shape]
  for(let i=0;i<position.count;i++){
    const t=uv.getY(i),u=uv.getX(i)*2-1
    const v=Math.max(0,(t-.09)/.91)
    const bell=Math.sin(Math.PI*v)
    const tip=T.MathUtils.smoothstep(v,.68,1)
    const width=.005*(1-t)+breadth*bell**(.67+.09*shape)*(1.08-.19*v-.33*tip)
    const ripple=(.061*Math.sin(23*t+2*shape+2*u)+.033*Math.sin(49*t+4*u))*u*u
    const x=width*u*(1+ripple)
    const ridge=.009*Math.exp(-32*u*u)*bell
    const cup=(.26+.12*Math.sin(9*t+shape))*x*x/breadth
    const twist=side*(.26*Math.sin(6*t+shape)+.75*t*t)
    const y=4*arch*t*(1-t)-(.09+.043*shape)*t*t-(.13+.035*shape)*tip
    const sweep=side*(.13*t*t+.064*Math.sin(5*t+shape)*t)
    position.setXYZ(i,sweep+x,y+ridge-cup+x*twist,t+.21*x-.086*tip+.043*u*u*bell)
  }
  blade.computeVertexNormals()
  blade.userData.westBlade=true
  return blade
}

// Test the low bank against the actual blade triangles. Rotate an obstructed
// leaf at its original socket before trying a shorter span. No per-frame work.
export function separateShoots(stems,blades,blocksTrail){
  const axes=[],matrix=new T.Matrix4(),point=new T.Vector3()
  for(let i=0;i<stems.count;i++){
    stems.getMatrixAt(i,matrix)
    const tip=new T.Vector3(0,.5,0).applyMatrix4(matrix)
    if(tip.x< -9||tip.x> -6||tip.z<11||tip.z>14||tip.y>2.2)continue
    const base=new T.Vector3(0,-.5,0).applyMatrix4(matrix)
    const bend=new T.Vector3(.46,0,0).applyMatrix4(matrix)
    for(const [a,b] of [[base,tip],[base,bend],[bend,tip]]){
      const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),0,a.distanceTo(b)-(b===tip?.006:0))
      axes.push({ray,tip})
    }
  }
  // Sample the lower south bole along its measured lean. Reserve its
  // near surface as well as the centre so blade tips cannot cut through.
  for(let i=0;i<13;i++){
    const dx=i===12?0:.133*Math.cos(i*Math.PI/6)
    const dz=i===12?0:.133*Math.sin(i*Math.PI/6)
    const base=new T.Vector3(-10.68+dx,1.94,13.07+dz)
    const tip=new T.Vector3(-10.35+dx,3.8,13.1+dz)
    axes.push({ray:new T.Raycaster(base,tip.clone().sub(base).normalize(),0,base.distanceTo(tip)),tip})
  }
  const rotation=new T.Quaternion(),scale=new T.Vector3(),euler=new T.Euler()
  const trial=new T.Object3D(),hits=[],box=new T.Box3()
  const vec=new T.Vector3()
  for(const mesh of blades){
    const fern=mesh.isInstancedMesh&&mesh.geometry.parameters?.widthSegments===2&&mesh.material.customProgramCacheKey()==='leaf'
    if(!fern&&!mesh.geometry?.userData.westBlade)continue
    const leaf=new T.Mesh(mesh.geometry,mesh.material)
    if(!leaf.geometry.boundingBox)leaf.geometry.computeBoundingBox()
    function clear(transform){
      box.copy(leaf.geometry.boundingBox).applyMatrix4(transform).expandByScalar(.012)
      leaf.matrixWorld.copy(transform)
      for(const {ray,tip} of axes){
        if(!ray.ray.intersectBox(box,vec))continue
        if(!box.containsPoint(ray.ray.origin)&&vec.distanceTo(ray.ray.origin)>ray.far)continue
        hits.length=0
        leaf.raycast(ray,hits)
        if(hits.some(h=>h.point.distanceToSquared(tip)>.0001||h.uv.y>.06))return false
      }
      return true
    }
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      matrix.decompose(point,rotation,scale)
      if(point.x< -11.85||point.x> -4.4||point.z<9.5||point.z>15.5||point.y>3.6||clear(matrix))continue
      trial.position.copy(point)
      euler.setFromQuaternion(rotation,'YXZ')
      search:for(const size of [1,.75,.49,.27,.12]){
        trial.scale.copy(scale).multiplyScalar(size)
        for(let j=1;j<=20;j++){
          const turn=(j%2?1:-1)*Math.ceil(j/2)
          trial.rotation.set(euler.x-.055*Math.abs(turn),euler.y+.31*turn,euler.z,'YXZ')
          trial.updateMatrix()
          if(!clear(trial.matrix)||blocksTrail(mesh.geometry,trial.matrix))continue
          mesh.setMatrixAt(i,trial.matrix)
          break search
        }
      }
    }
  }
}
