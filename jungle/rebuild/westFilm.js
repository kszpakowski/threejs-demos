import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Apply the print curve once, after mist and reflections, to display RGB.
// No screen-space grain or vignette, so adjacent panorama faces agree.
export function westFilm(renderer){
  const image={value:null},amount={value:0}
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms:{image,amount},depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      uniform sampler2D image;
      uniform float amount;
      varying vec2 coord;
      void main(){
        vec4 src=texture2D(image,coord);
        vec3 c=src.rgb;
        float y=dot(c,vec3(.2126,.7152,.0722));
        float sun=smoothstep(.22,.86,y);
        vec3 printColor=mix(c,smoothstep(vec3(0.),vec3(1.),c),.22);
        printColor+=mix(vec3(.006,.018,.022),vec3(.038,.013,-.024),sun);
        printColor.r+=.14*max(0.,c.g-max(c.r,c.b));
        printColor-=.048*smoothstep(vec3(.77),vec3(1.),c);
        gl_FragColor=vec4(mix(c,printColor,amount),src.a);
      }
    `
  }))
  return ({x,z},sun)=>{
    const {smoothstep}=T.MathUtils
    amount.value=smoothstep(x,-19,-13)*(1-smoothstep(x,-6,-2))*
      smoothstep(z,4,8)*(1-smoothstep(z,14,18))*smoothstep(sun,0,.7)
    if(!amount.value)return
    const {width,height}=renderer.domElement
    if(image.value?.image.width!==width||image.value.image.height!==height){
      image.value?.dispose()
      image.value=new T.FramebufferTexture(width,height)
    }
    renderer.copyFramebufferToTexture(image.value)
    const clear=renderer.autoClear
    renderer.autoClear=false
    try{quad.render(renderer)}finally{renderer.autoClear=clear}
  }
}
