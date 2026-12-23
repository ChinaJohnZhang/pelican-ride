import {
  WebGLRenderTarget, Scene, OrthographicCamera, MeshDepthMaterial, Matrix4, DepthTexture,
  UnsignedIntType, NearestFilter, Mesh, ShaderMaterial, PlaneGeometry, Vector2, Vector3
} from 'three'
import {lighting} from './mesh.js'
import {distant} from './detail.js'

// Only the rider casts a real-time shadow. A small moving frustum covers both
// the model and its footprint, at constant density on every screen shape.
export class Film {
  constructor(renderer){
    this.renderer=renderer
    const scenery=this.scenery=new Scene()
    const backdrop=this.backdrop=new Scene()
    const light=this.light=new OrthographicCamera(-3.23,3.23,3.23,-3.23,.4,17)
    const shadow=this.shadow=new WebGLRenderTarget(512,512,{depthTexture:new DepthTexture(512,512,UnsignedIntType)})
    shadow.depthTexture.magFilter=shadow.depthTexture.minFilter=NearestFilter
    this.stencil=new MeshDepthMaterial()
    this.stencil.colorWrite=false
    lighting.uShadow.value=shadow.depthTexture
    this.target=new WebGLRenderTarget(1,1)
    const uniforms=this.uniforms={
      uBackground:{value:this.target.texture},
      uDelta:{value:new Vector2()},
      uRacing:{value:0},
      uNight:lighting.uNight
    }
    this.post=new ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
      vertexShader:`varying vec2 st;
        void main(){
          st=uv;
          gl_Position=vec4(position.xy,1.,1.);
        }`,
      fragmentShader:`
        uniform sampler2D uBackground;
        uniform vec2 uDelta;
        uniform float uRacing,uNight;
        varying vec2 st;
        void main(){
          vec2 blur=uDelta*(.78+.35*smoothstep(.15,.52,st.y));
          vec3 col=texture2D(uBackground,st).rgb*.2;
          col+=.1*texture2D(uBackground,st+blur*vec2(-.613,-.823)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(.231,-.619)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(.812,-.481)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(.697,.213)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(.55,.921)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(-.243,.534)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(-.822,.571)).rgb;
          col+=.1*texture2D(uBackground,st+blur*vec2(-.683,-.133)).rgb;
          // Keep a clear, slightly cooler band behind the action.
          float falloff=1.-smoothstep(.04,.43,abs(st.y-.43));
          col=mix(col,mix(vec3(.68,.895,1.),vec3(.28,.32,.71),uNight),falloff*(.018+.132*uRacing));
          vec2 r=(st-.5)*vec2(.91,1.);
          col*=1.-.143*dot(r,r);
          gl_FragColor=vec4(col,1.);
        }`})
    const plane=new Mesh(new PlaneGeometry(2,2),this.post)
    plane.frustumCulled=false
    this.backdrop.add(plane)
    renderer.autoClear=false
    renderer.info.autoReset=false
  }
  resize(w,h){
    const factor=Math.min(.705,Math.sqrt(1080000/(w*h)))
    this.target.setSize(Math.max(2,Math.round(w*factor)),Math.max(2,Math.round(h*factor)))
    const radius=Math.max(1.58,Math.min(h,w*1.39)*.00344)
    this.uniforms.uDelta.value.set(radius/w,radius/h)
  }
  draw(lens,foreground,rider,low=false){
    const {renderer:r,shadow,scenery,light,backdrop,target}=this,c=lens.camera
    r.info.reset()
    lighting.uShade.value=0
    if(!low){
      if(lens.menu>.67)distant(rider,true)
      light.position.copy(lighting.uSunDir.value).multiplyScalar(8.2)
      const tgt=1.75+rider.position.y
      light.position.x+=rider.position.x
      light.position.y+=tgt
      light.position.z+=rider.position.z
      light.lookAt(rider.position.x,tgt,rider.position.z)
      light.updateMatrixWorld()
      lighting.uShadowMatrix.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
      // Preserve the finest shadows in close-up. For the distant gameplay
      // camera a matching articulated silhouette costs only a few thousand faces.
      light.layers.set(lens.menu>.67?2:1)
      r.setRenderTarget(shadow)
      r.clear(false,true,false)
      foreground.overrideMaterial=this.stencil
      // The very first program can fail while the GPU is restarting.
      // Never leave the rider in the depth-only pass after restoration.
      try{r.render(foreground,light)}
      finally{foreground.overrideMaterial=null}
    }
    distant(scenery,true)
    r.setRenderTarget(target)
    r.clear()
    r.render(scenery,c)
    r.setRenderTarget(this.output||null)
    r.clear()
    this.uniforms.uRacing.value=1-lens.menu
    r.render(backdrop,c)
    lighting.uShade.value=low?0:1
    const small=lens.menu<.52&&!lens.close&&lens.height/lens.units<74
    distant(foreground,low&&!lens.portrait||small)
    r.render(foreground,c)
  }
}
