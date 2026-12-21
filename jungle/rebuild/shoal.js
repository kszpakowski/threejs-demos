// The pool uses a refracted height field. Intersect the same ray with each
// swimming depth before compositing the water surface, foam and reflections.
export const fish=new Float32Array(5*4)
export function swim(t){
  for(let i=0;i<5;i++){
    const phase=t*0.26+0.49*i+0.24*Math.sin(i*12.7)
    const radius=1.58+0.25*Math.sin(i*4)
    const lateral=0.16*Math.sin(0.5*t+2*i)
    const x=radius*Math.sin(phase)+0.22*Math.sin(phase*2)
    const z=4.82+1.23*Math.cos(phase)+lateral+0.14*i
    const heading=Math.atan2(-1.23*Math.sin(phase)+0.08/0.26*Math.cos(0.5*t+2*i),
      radius*Math.cos(phase)+0.44*Math.cos(phase*2))
    fish[4*i]=x
    fish[4*i+1]=z
    fish[4*i+2]=heading
    fish[4*i+3]=0.20+0.045*Math.sin(i*1.7+t*0.79)
  }
}
swim(0)

export const fishLayer=`
  if(abs(worldPoint.x)<2.65 && worldPoint.z>2.5 && worldPoint.z<7.6){
    for(int j=0;j<5;j++){
      vec4 f=swimmers[j];
      vec2 q=worldPoint.xz+run*f.w-f.xy;
      if(dot(q,q)>0.105 || shelfDepth<f.w+0.06)continue;
      float id=float(j);
      vec2 axis=vec2(cos(f.z),sin(f.z));
      vec2 local=vec2(dot(q,axis),dot(q,vec2(-axis.y,axis.x)))/(0.36+0.055*sin(id*4.));
      float u=local.x;
      float v=abs(local.y+0.112*smoothstep(0.0,0.54,-u)*sin(waterTime*13.+u*7.+id*1.9));
      float width=0.111*sqrt(max(0.,1.-pow(abs((u-0.075)/0.38),2.)))*clamp(1.0+1.03*u,0.38,1.);
      float tail=min(min(-u-0.16,0.46+u+0.62*v),0.032-0.34*(u+0.27)-v);
      float body=min(width-v,min(0.455-u,u+0.305));
      float fin=0.068-length(vec2((u-0.077)*0.84,v-0.105));
      float coverage=smoothstep(-0.027,0.022,max(max(tail,body),fin));
      vec3 scales=mix(vec3(0.008,0.018,0.016),vec3(0.139,0.109,0.052),smoothstep(0.02,0.107,v));
      scales+=vec3(0.076,0.067,0.032)*smoothstep(0.10,0.14,u);
      scales*=1.-0.89*(1.-smoothstep(0.013,0.034,length(vec2(u-0.307,v-0.059))));
      vec3 pigment=mix(vec3(0.18,0.057,0.015),scales,smoothstep(-0.011,0.03,body));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(haze,pigment,exp(-f.w*1.5)),coverage*0.96);
    }
  }
`
