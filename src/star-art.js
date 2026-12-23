import {Scene,Mesh,PlaneGeometry,ShaderMaterial,PerspectiveCamera,Vector2} from 'three'
import {group,surface,lighting,clearShapes} from './mesh.js'
import {Model,paint,cream,thread,gold,brass} from './brdf.js'
import {PI,TAU,sin,cos,abs,max,min,ramp,rng} from './math.js'
import {sides} from './sculpt.js'

const honey=paint(0xffb300,.33,'satin',.19)
const ink=paint(0x27152a,.25,'satin',.15),peony=paint(0xfe4258,.4,'keratin',.17)
const blue=paint(0x0c4d86,.43,'cloth',.09),blueberry=paint(0x132b54,.39,'hide')
const foam=paint(0xfffff2,.39,'down',.33),wake=paint(0x54dbea,.36,'keratin',.2)
const shine=paint(0xfffbeb,.19,'satin',.95),floss=paint(0xff715b,.61,'down',.25)

// Round each point in the plane, then inflate both sides of the star like
// a stuffed air-mail parcel. Reuse the same silhouette for the enamel piping.
function pillow(b,material,k,d,z,lite){
  const tip=i=>{
    const a=PI*.5+TAU*i/10,r=i%2?.587:1.118
    return [r*cos(a),r*sin(a)]
  }
  const outline=surface(lite?40:100,lite?10:20,(u,v)=>{
    const a=u*10,i=Math.floor(a),t=a-i
    const l=tip(i-1),m=tip(i),r=tip(i+1)
    const curve=i%2?2.63:2.32
    const x=.5*(1-t)**curve,y=.5*t**curve
    const mid=1-x-y
    const angle=PI*(v-.5),size=cos(angle)**.62*k
    const ex=x*l[0]+mid*m[0]+y*r[0],ey=x*l[1]+mid*m[1]+y*r[1]
    return [size*ex,size*ey,z+d*sin(angle)*(1-.08*size*(ex*ex+ey*ey))]
  },false,true)
  b.add(outline,material)
  outline.dispose()
}
function face(parent,lite){
  const b=new Model(),n=lite?12:28
  pillow(b,brass,1.049,.312,-.021,lite)
  pillow(b,honey,1,.378,.014,lite)
  b.tint((x,y,z,nx,ny,nz)=>z>.09?[0xffef65,Math.max(0,Math.min(.88,(y+.61)*.81+.19*nz))]:null)
  const eyes=new Model()
  for(const s of sides){
    const x=.211*s
    eyes.egg(ink,x,.01,.378,.067,.102,.044,[0,.225*s,0],n)
    eyes.egg(shine,x-.018,.05,.417,.024,.025,.009,0,12)
    if(!lite)eyes.egg(shine,x+.019,-.027,.418,.010,.011,.007,0,9)
    b.egg(floss,s*.358,-.106,.342,.103,.052,.022,[0,.33*s,-.085*s],n)
    if(!lite)for(let i=0;i<2;i++)b.egg(cream,s*.356+.04*i-.014,-.102,.365-.007*i*s,.009,.02,.008,-.26,9)
  }
  b.pipe(ink,[[-.088,-.042,.396],[-.068,-.088,.394],[0,-.117,.392],[.065,-.089,.394],[.087,-.04,.396]],.017,14)
  for(const s of sides)b.egg(ink,.087*s,-.04,.396,.017)
  // A jaunty two-tone courier cap, visor, cap badge and brass buttons.
  const hat=group(parent,.014,.752,.065)
  hat.rotation.set(-.1,.063,-.206)
  const c=new Model()
  c.egg(blueberry,0,.002,.005,.356,.134,.334,0,n)
  c.egg(blue,-.018,.147,0,.444,.18,.38,.035,n)
  c.egg(blueberry,.013,-.051,.255,.386,.043,.284,-.004,n)
  c.ring(gold,0,-.026,.001,.334,.018,[PI/2,0,0],32,6)
  c.cyl(peony,0,.054,.003,.358,.343,.073,0,32)
  for(const s of sides)c.egg(gold,.338*s,.047,.071,.043)
  c.ring(gold,0,.145,.374,.103,.019,null,n,7)
  c.egg(blueberry,0,.145,.374,.106,.108,.016,0,n)
  c.box(thread,0,.145,.395,.138,.094,.017,0,.009)
  c.pipe(blueberry,[[-.063,.179,.408],[0,.137,.411],[.064,.179,.408]],.008,8,5)
  c.build(hat)
  // A heart-sealed letter held just below the cheeks.
  const bag=group(parent,0,-.391,.354)
  bag.rotation.set(-.156,.053,-.102)
  const a=new Model()
  a.box(peony,0,-.017,-.044,.626,.363,.157,0,.062)
  a.box(cream,0,.002,.032,.532,.297,.069,0,.026)
  a.pipe(brass,[[-.249,.122,.072],[0,-.015,.079],[.248,.119,.072]],.013,13,6)
  for(const s of sides)a.egg(peony,s*.029,-.006,.092,.044,.068,.028,-s*.65,14)
  for(const s of sides){
    a.egg(honey,s*.315,.027,-.051,.113,.088,.119,-s*.39,n)
    a.egg(foam,s*.31,.013,.063,.097,.081,.085,-s*.32,n)
    a.egg(cream,s*.252,.054,.108,.046,.048,.037,0,12)
  }
  a.build(bag)
  b.build(parent)
  return [eyes.build(parent,0,.054),bag]
}
function wing(parent,s,lite){
  const a=new Model(),g=group(parent,s*.633,.033,-.127)
  for(let i=0;i<3;i++){
    const len=.493-i*.064,y=.196-i*.218,x=.437-i*.064,angle=s*(.683-i*.246)
    a.egg(wake,s*x,y-.03,-.042,len+.029,.134,.085,angle,lite?11:24)
    a.egg(foam,s*x,y,.018+i*.008,len,.122,.113,angle,lite?12:24)
  }
  a.egg(cream,.216*s,.026,.104,.282,.175,.109,s*.392,lite?11:24)
  a.build(g)
  return g
}

export class StarCourier{
  constructor(parent,lite=false){
    const g=this.root=group(parent)
    this.wings=sides.map(s=>wing(g,s,lite))
    const [eyes,bag]=face(g,lite)
    this.eyes=eyes;this.bag=bag
    clearShapes()
  }
  fly(t,power=0){
    const phase=t*8.3+.7*sin(t*1.84)+power*2
    for(let i=0;i<2;i++){
      const s=sides[i],w=this.wings[i]
      w.rotation.y=s*(.332+.34*cos(phase))
      w.rotation.z=s*(.084+.323*sin(phase))
    }
    this.eyes.scale.y=1-.94*ramp(.106,0,abs(t%3.02-1.694))
    this.bag.rotation.z=-.117+.069*sin(t*6.64+.13)
  }
  follow(t,pose,withPal){
    this.fly(t,pose.boost)
    const g=this.root,near=max(pose.menu,pose.end)
    const y=withPal?2.26:3.28
    g.position.set((withPal?-1.801:-1.492)-.25*pose.boost-.102*sin(3.19*t),
      y+.097*sin(t*3.725)-.133*pose.post+.12*pose.air,(withPal?.836:.42)+.122*near+.076*cos(t*2.73))
    g.rotation.set(-.052+.109*sin(t*2.31),.269+.128*sin(t*1.84)-.248*near,.088*cos(4*t)-.156*pose.boost)
    g.scale.setScalar((withPal?.303:.393)+near*.051+.04*ramp(.24,0,pose.eat))
  }
}

function sky(){
  const uniforms={origin:{value:new Vector2()},size:{value:new Vector2()},clock:{value:0},burst:{value:0}}
  const material=new ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`
    varying vec2 st;
    uniform vec2 origin,size;
    uniform float clock,burst;
    float hash(vec2 a){return fract(sin(dot(a,vec2(41.79,98.51)))*4398.889);}
    void main(){
      vec2 p=(st-origin)*size;
      float r=length(p),a=atan(p.y,p.x+.0001);
      float ray=smoothstep(.15,.23,sin(a*16.+clock*.31+.7*r));
      vec3 c=mix(vec3(.067,.133,.353),vec3(.046,.474,.737),smoothstep(.0,.72,1.-st.y));
      c=mix(c,vec3(.133,.824,.966),exp(-r*r*6.));
      c+=vec3(.41,.35,.23)*exp(-r*r*11.)+.072*ray*exp(-r*1.56);
      float h=abs(r-.211-.16*burst);
      c+=vec3(.34,.21,.05)*(1.-burst)*exp(-h*37.);
      for(int i=0;i<2;i++){
        float f=float(i);
        vec2 q=(p+vec2(.014,.032)*clock*(.71+f*.35))*(8.+f*10.);
        vec2 id=floor(q);float col=hash(id),k=hash(id.yx+1.);
        vec2 o=abs(fract(q)-.2-.6*vec2(col,k));
        float d=max(o.x,o.y)*1.83+sqrt(o.x*o.y)*5.;
        float b=(.47+.53*sin(clock*2.+22.*k));
        c+=mix(vec3(.93,.98,1.),vec3(1.,.79,.26),step(.6,k))*(1.-smoothstep(.0,.29+.33*b,d))*step(.61,col)*(.51+.45*b);
      }
      c*=1.-.23*smoothstep(.43,1.08,r);
      gl_FragColor=vec4(c,1.);
    }`})
  const mesh=new Mesh(new PlaneGeometry(2,2),material)
  mesh.frustumCulled=false;mesh.renderOrder=-1000
  return mesh
}

let primedSky
// Only queue the shared backdrop. No model or extra framebuffer is needed,
// and drivers without parallel compilation stay on the normal lazy path.
export function primeGiftSky({renderer,lens}){
  if(primedSky||renderer.software)return
  const gl=renderer.getContext()
  if(gl.isContextLost()||!gl.getExtension('KHR_parallel_shader_compile'))return
  const back=sky()
  const scene=new Scene()
  scene.add(back)
  renderer.compile(scene,lens.camera)
  scene.remove(back)
  primedSky=back
}

// A dedicated camera uses the existing WebGL context. No second canvas,
// pre-rendered movie or offsite artwork is fetched during the reward.
export class StarStage{
  constructor(Showcase=null){
    this.scene=new Scene()
    this.cam=new PerspectiveCamera(34,1,.1,80)
    const back=primedSky||sky()
    primedSky=null
    this.scene.add(back)
    this.uniforms=back.material.uniforms
    if(Showcase)this.ship=new Showcase(this.scene,0,true)
    else this.bird=new StarCourier(this.scene)
    this.time=0
    const rnd=rng(1273),a=new Model()
    for(let i=0;i<54;i++){
      const ang=TAU*rnd(),r=1.15+rnd()*1.7
      const mat=[thread,gold,wake,peony,foam][i%5]
      a.box(mat,cos(ang)*r,sin(ang)*r*.76,-.44-rnd()*.4,.042,.138,.022,[rnd()*PI,rnd()*PI,rnd()*PI])
    }
    this.burst=a.build(this.scene)
    clearShapes()
  }
  draw({lens,renderer},dt,reduced,earned){
    this.time+=dt
    const t=reduced?1.01:this.time,c=this.cam,s=lens.safe
    const x=s.x+s.w*.5,y=s.y+s.h*(lens.wide?.466:.45)
    const unit=Math.min(lens.width*s.w,lens.height*s.h)
    const u=this.uniforms
    u.origin.value.set(x,1-y)
    u.size.value.set(lens.width/unit,lens.height/unit)
    u.clock.value=t
    u.burst.value=ramp(0,.91,t)
    c.aspect=lens.aspect;c.updateProjectionMatrix()
    c.projectionMatrix.elements[8]=1-2*x;c.projectionMatrix.elements[9]=2*y-1
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
    const small=lens.height*s.h<360
    c.position.z=6.21*max(lens.height/(lens.width*s.w),(lens.wide?(small?1.67:1.486):1.332)/s.h)
    const spin=1-ramp(0,.635,t)
    const size=.47+.53*ramp(0,.337,t)+.098*ramp(.177,.349,t)*(1-ramp(.349,.579,t))
    if(this.ship){
      const g=this.ship.root
      const zoom=size*(lens.wide?(small?.954:1.12):.762)
      this.ship.update(reduced?0:dt,-t*2.4,t,{speed:2.46,boost:.5+.5*sin(t*2)})
      g.scale.setScalar(zoom)
      g.position.y=(-1.087+.076*sin(3*t))*zoom
      g.rotation.set(.15+.061*sin(t*1.81),-.31+.34*sin(t*1.3)-spin*1.785,.047*sin(t*2.34)+.082)
    }else{
      const g=this.bird.root
      this.bird.fly(t)
      g.position.y=.083*sin(t*3.54)
      g.rotation.set(.052+.08*sin(t*1.76),.31*sin(t*1.85)-spin*1.14,.072*sin(t*2.58)+.194*spin)
      g.scale.setScalar(size)
    }
    this.burst.visible=earned&&t<1.3&&!reduced
    this.burst.rotation.z=t*.95
    this.burst.position.y=-t*t*1.27
    this.burst.scale.setScalar(.41+2.63*ramp(.015,1.3,t))
    if(renderer.software)return renderer.star(this.scene,c,this.uniforms)
    lighting.uShade.value=0
    renderer.info.reset()
    renderer.setRenderTarget(null)
    renderer.clear()
    renderer.render(this.scene,c)
  }
}
