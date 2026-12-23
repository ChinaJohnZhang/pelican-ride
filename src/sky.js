import {PlaneGeometry,Mesh,ShaderMaterial,Vector2,Texture,TextureLoader} from 'three'
import {lighting,toRGB,v3} from './mesh.js'
import {surfaceEnv} from './brdf.js'
import {clamp,sin,cos,max,min,lerp,ramp} from './math.js'
import {LEG} from './course.js'
import port from '../assets/port.webp'
import sunset from '../assets/sunset.webp'
import aurora from '../assets/aurora.webp'
import mint from '../assets/mint.webp'
import cherry from '../assets/cherry.webp'
import mill from '../assets/mill.webp'
import city from '../assets/city.webp'
import snow from '../assets/snow.webp'
import reef from '../assets/reef.webp'
import lantern from '../assets/lantern.webp'
import tempest from '../assets/tempest.webp'
import lunar from '../assets/lunar.webp'
import ruins from '../assets/ruins.webp'
import polar from '../assets/polar.webp'
import garden from '../assets/garden.webp'
import prism from '../assets/prism.webp'
const extra=[cherry,mill,city,snow,reef,lantern,tempest,lunar,ruins,polar,garden,prism]

const plates=[port,sunset,aurora,mint,...extra]

// Fog, far water, shallows, key, fill, night, golden hour, waterline,
// reflection x and first / last horizontal camera positions on the plate.
const coastlines=[
  [0xe9d4b5,0x165386,0x11c2b0,0xffe6b9,0xded7d2,0,0,.335,.071,.131,.862],
  [0xf8998a,0x66517f,0x4c7da6,0xffb45e,0xe99a96,0,1,.309,.315,.078,.867],
  [0x596fbc,0x14295a,0x095fa0,0xe3efff,0x95adf0,1,0,.335,.695,.11,.873],
  [0x9ee4d6,0x1c74aa,0x16c5a0,0xfff4d6,0x92dbe0,0,0,.335,.085,.105,.875],
  [0xffdcd3,0x4599b5,0x33cbb3,0xffe3b9,0xc2dedf,.02,.1,.304,.079,.105,.863],
  [0xffdf9d,0x115290,0x26b0df,0xffdf9e,0xf0e7cd,0,.06,.282,.073,.164,.867],
  [0xfff3da,0x5db8de,0x4bc8f7,0xfff4d8,0xabc1ff,.042,.03,.297,.086,.15,.848],
  [0xc1dafe,0x528abd,0x94dff8,0xffe0aa,0x96c1ec,.113,0,.28,.168,.164,.847],
  [0x9fe6f2,0x00869c,0x6ad6bd,0xbff5ff,0x8cdce1,.081,0,.294,.166,.182,.844],
  [0x4c6cab,0x122252,0x232d7e,0xffda8b,0x8b92ee,.933,.211,.339,.161,.131,.865],
  [0x998ebd,0x153673,0x085683,0xffb089,0x9c92dc,.624,.2,.268,.541,.117,.863],
  [0xb295ed,0x16246b,0x084997,0xffdeb8,0x7da6fa,.852,.138,.238,.329,.168,.879],
  [0xf9c086,0x008392,0x16c1b7,0xffda8b,0xf4c69b,0,.276,.286,.188,.126,.839],
  [0xe4b3f3,0x304da2,0x309dd4,0xffd0bd,0xadc3f7,.521,.274,.287,.698,.134,.856],
  [0xf4d5d4,0x2c9aab,0x17c5b0,0xffeabe,0xc4d4e5,0,.084,.274,.246,.118,.894],
  [0xffb0a5,0x2b60b7,0x13bae2,0xffdb82,0xf9c2db,.053,.391,.312,.334,.113,.886]
]
const vs=`
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=vec4(position.xy,1.,1.);
  }
`
const fs=`
  uniform sampler2D panorama,nextCoast,uDetail;
  uniform float uClock,uNight,uTwilight,shift,horizon,menu,uBlend,uRoute,uFreeze,uReef;
  uniform vec2 extent,center,arrival,suns;
  uniform vec3 deepWater,nearWater;
  varying vec2 vUv;
  vec3 plate(vec2 p){
    vec3 color=texture2D(panorama,clamp(p+center,.001,.999)).rgb;
    if(uBlend>.001)color=mix(color,texture2D(nextCoast,clamp(p+arrival,.001,.999)).rgb,uBlend);
    return color;
  }
  vec4 noise4(vec2 uv){return texture2D(uDetail,uv/256.);}
  void main(){
    vec2 uv=(vUv-vec2(.5,1.-horizon))*extent;
    if(uReef>.001){
      vec2 ripple=.004*vec2(sin(vUv.y*32.+uClock*.931),cos(vUv.x*14.-uClock*.47));
      uv=mix(uv,vec2(uv.x,(vUv.y-.294)*.988)+ripple,uReef);
    }
    vec3 pix=plate(uv);
    float coast=1.-smoothstep(.008,.212,abs(uv.y));
    vec3 haze=mix(mix(vec3(.963,.852,.713),vec3(1.,.576,.384),uTwilight),vec3(.325,.49,.816),uNight);
    pix=mix(pix,haze,coast*(.036+.045*(1.-menu)));
    float height=1.-horizon-vUv.y;
    if(height>0.){
      float z=1./max(.038,height+.047);
      vec2 st=vec2((vUv.x-.5)*extent.x/max(.21,extent.y)*z*7.1+shift*.167,z*3.6);
      st=mix(st,vec2((vUv.x-.5)*extent.x/max(.21,extent.y)*z*6.64,z*2.2+shift*.997),uRoute);
      vec2 dir=vec2(uClock*.13,uClock*.264);
      float swash=noise4(st*vec2(.724,2.4)+dir).r;
      float wave=noise4(st*vec2(3.17,4.77)-dir+swash*.59).g;
      float chop=noise4(st*vec2(6.306,12.734)+dir*.8).b;
      float glint=swash*.27+wave*.34+chop*.39;
      float cyan=smoothstep(.004,.572,height);
      vec3 water=mix(deepWater,nearWater,.252+cyan*.737);
      water+=mix(vec3(.076,.126,.119),vec3(.052,.109,.196),uNight)*(.88*swash+1.17*wave+.28*chop-1.135);
      vec3 reflected=plate(vec2(uv.x+.046*(wave-.5),.075+.334*glint+.095*height));
      water=mix(water,reflected,.064+.223*smoothstep(.44,.74,glint));
      vec2 focal=vec2(center.x,arrival.x)+uv.x;
      vec2 pool=vec2(1.)-smoothstep(vec2(.004),vec2(.083+height*.188),abs(focal-suns+vec2(.027*(wave-.51))));
      float gold=mix(pool.x,pool.y,uBlend);
      float sparkle=smoothstep(.786,.924,glint+gold*.103);
      vec3 light=mix(vec3(.997,.793,.405),vec3(.32,.62,1.),uNight);
      water+=light*sparkle*(.657+gold*.43);
      water+=light*gold*(.087+.41*smoothstep(.36,.83,glint));
      if(uFreeze>.01){
        // Thin, low-contrast seams drift with the camera on frozen lakes.
        vec2 cell=st*vec2(.41,.936)+noise4(st*.68).xy*.186;
        vec2 line=abs(fract(cell+.176*cell.yx)-.5);
        float fissure=1.-smoothstep(.008,.035,min(line.x,line.y));
        vec3 glaze=mix(nearWater,reflected,.38+.153*swash);
        glaze+=vec3(.077,.193,.24)*fissure;
        water=mix(water,glaze,.692*uFreeze);
      }
      float mixSea=smoothstep(.053,.322,height*extent.y)*(1.-.983*uReef);
      pix=mix(pix,water,mixSea);
      pix+=smoothstep(.857,.946,glint)*mix(vec3(.743,.787,.641),vec3(.119,.45,.62),uNight)*smoothstep(.018,.104,height*extent.y);
    }
    if(uReef>.001){
      float swirl=vUv.x*extent.x-.231*vUv.y;
      float ray=noise4(vec2(swirl*29.+uClock*.295,4.)).x*noise4(vec2(swirl*13.-uClock*.149,195.)).y;
      pix+=vec3(.125,.236,.192)*uReef*pow(ray,1.501)*vUv.y;
    }
    pix=mix(pix,haze,.167*4.*uBlend*(1.-uBlend));
    gl_FragColor=vec4(pix,1.);
  }
`
export const SEA=-1.73
// Decoding an HTMLImageElement inside its load callback can block the
// frame that triggered the next coast. A Blob lets the browser decode
// WebP asynchronously and hand us the final pixels only once.
async function coastTexture(uri,loader,gpu){
  const prefix='data:image/webp;base64,'
  if(typeof createImageBitmap==='function'&&uri.startsWith(prefix)){
    try{
      const data=uri.slice(prefix.length)
      let bytes
      if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data)
      else{
        const raw=atob(data)
        bytes=new Uint8Array(raw.length)
        for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
      }
      const blob=new Blob([bytes],{type:'image/webp'})
      const image=await createImageBitmap(blob,gpu?{imageOrientation:'flipY',premultiplyAlpha:'none'}:{})
      const tex=new Texture(image)
      tex.flipY=false
      tex.needsUpdate=true
      return tex
    }catch{} // File viewers and older WebViews may have partial bitmap support.
  }
  const tex=await loader.loadAsync(uri)
  if(tex.image?.decode)try{await tex.image.decode()}catch{}
  return tex
}
export class Sky {
  constructor(scene,gpu=false,renderer=null){
    this.gpu=gpu
    this.renderer=renderer
    const env=this.env={
      ...surfaceEnv,uFreeze:{value:0},uReef:{value:0},uRoute:{value:0},panorama:{value:null},nextCoast:{value:null},horizon:{value:.5},shift:{value:0},menu:{value:1},
      screenSize:{value:new Vector2()},uBlend:{value:0},suns:{value:new Vector2()},
      deepWater:{value:v3()},nearWater:{value:v3()},extent:{value:new Vector2()},center:{value:new Vector2()},arrival:{value:new Vector2()}
    }
    this.colors=[env.uFog,env.deepWater,env.nearWater,env.uSun,env.uFill]
    const loader=new TextureLoader()
    this.views=[]
    this.loader=loader
    this.cache=new Map()
    this.failedUntil=new Map()
    this.ready=loader.loadAsync(port).then(tex=>{
      env.panorama.value=env.nextCoast.value=env.uReflection.value=this.views[0]=tex
      return true
    })
    const mat=new ShaderMaterial({uniforms:env,vertexShader:vs,fragmentShader:fs,depthWrite:false,depthTest:false})
    const plane=new Mesh(new PlaneGeometry(2,2),mat)
    plane.frustumCulled=false;plane.renderOrder=-100;scene.add(plane)
    lighting.uSunDir.value.set(-.683,.682,-.291).normalize()
  }
  // Loading intermediate locations can take place while the previous
  // landscape is on screen. The title picture is always ready as a fallback.
  get later(){return this.ready.then(()=>Promise.all([1,2,3].map(i=>this.load(i))))}
  prepare(region){
    return region&&extra[region-1]?this.load(region+3):this.ready
  }
  // Decoding off-thread still leaves a texture upload on the first frame
  // of the dissolve. Use a free interval while the old coast is in view.
  upload(id,tex){
    const renderer=this.renderer
    if(!renderer||typeof requestIdleCallback!=='function')return
    let tries=0
    const send=deadline=>{
      if(this.views[id]!==tex||document.hidden||renderer.getContext().isContextLost())return
      if(tex===this.env.panorama.value||tex===this.env.nextCoast.value)return
      if(deadline.timeRemaining()<4){
        if(++tries<16)requestIdleCallback(send)
        return
      }
      renderer.initTexture(tex)
    }
    requestIdleCallback(send)
  }
  load(id){
    if(!id||!plates[id])return this.ready
    if(this.failedUntil.get(id)>Date.now())return Promise.resolve(false)
    if(this.cache.has(id)){
      const hit=this.cache.get(id)
      this.cache.delete(id)
      this.cache.set(id,hit)
      return hit
    }
    const job=coastTexture(plates[id],this.loader,this.gpu)
      .then(tex=>{
        this.views[id]=tex
        this.upload(id,tex)
        this.failedUntil.delete(id)
        // Home plus at most three recent pictures. Never dispose a texture
        // still referenced by either side of a live cross-fade.
        const env=this.env
        for(const old of this.cache.keys()){
          if(this.cache.size<=3)break
          if(!this.views[old]||old===id||env.panorama.value===this.views[old]||env.nextCoast.value===this.views[old])continue
          this.views[old].dispose()
          // Only cache eviction retires the pixels. A GPU reset reuses them.
          this.views[old].image?.close?.()
          this.cache.delete(old)
          this.views[old]=null
        }
        return true
      }).catch(()=>{
        this.failedUntil.set(id,Date.now()+9700)
        this.cache.delete(id)
        return false
      })
    this.cache.set(id,job)
    return job
  }
  update(lens,travel,t,meters,region=0){
    const env=this.env
    const cycle=meters/(region?LEG*1.246:LEG)
    const pick=i=>region?(i%2===0?region+3:((region+(i-1)*.5)%4)):i%4
    const current=pick(Math.floor(cycle)),upcoming=pick(Math.floor(cycle)+1)
    const f=cycle%1
    if(!this.views[current]&&!this.cache.has(current))this.load(current)
    if(f>=.21&&!this.views[upcoming]&&!this.cache.has(upcoming))this.load(upcoming)
    const zone=this.views[current]?current:0,next=this.views[upcoming]?upcoming:zone
    const c0=coastlines[zone],c1=coastlines[next],amount=ramp(.831,1,f)
    this.zone=zone
    this.transition=amount
    for(let i=0;i<this.colors.length;i++){
      toRGB(this.colors[i].value,c0[i])
      if(amount>0)toRGB(this.colors[i].value,c1[i],amount)
    }
    env.uNight.value=lerp(c0[5],c1[5],amount)
    env.uTwilight.value=lerp(c0[6],c1[6],amount)
    const frozen=i=>i===7||i===13?1:0
    env.uFreeze.value=lerp(frozen(zone),frozen(next),amount)
    env.uReef.value=lerp(zone===8?1:0,next===8?1:0,amount)
    env.uBlend.value=amount
    env.panorama.value=this.views[zone]||this.views[0]
    env.nextCoast.value=amount>0?this.views[next]||this.views[0]:env.panorama.value
    env.uReflection.value=amount>.5?env.nextCoast.value:env.panorama.value
    env.uHaze.value=.023
    env.uClear.value=lens.dist+4
    env.uClock.value=t
    env.shift.value=travel
    env.uRoute.value=lens.post
    lighting.uSunDir.value.set(lerp(-.683,.214,lens.post),.682,lerp(-.291,.792,lens.post)).normalize()
    env.uTide.value=travel
    const {aspect:a,menu:m}=lens
    const mobile=ramp(1.35,.51,a)
    env.menu.value=m
    const h0=lerp(1.276+.092*mobile+.076*env.uNight.value,.991+.041*mobile,m)
    const w=clamp(a*h0/2.35,.135,.989),h=min(h0,w*2.35/a)
    const hzn=lerp(.382+.064*mobile+.03*env.uNight.value,.549,m)+.018*(lens.follow||0)
    env.horizon.value=lerp(hzn,.311+.069*mobile,lens.post)
    env.extent.value.set(w,h)
    const pan=(coast,x)=>{
      const glide=.61*ramp(-.085,.93,x)+.39*clamp(x/.938)
      const home=lerp(.475,.194,mobile)+.016*sin(.143*t)
      const touring=lerp(coast[9],coast[10],glide)
      return clamp(lerp(touring,home,m),w*.5,1-w*.5)
    }
    env.center.value.set(pan(c0,f),c0[7])
    env.arrival.value.set(pan(c1,f-1),c1[7])
    env.suns.value.set(c0[8],c1[8])
  }
}
