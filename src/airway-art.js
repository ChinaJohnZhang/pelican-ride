import {
  BufferGeometry,Float32BufferAttribute,DynamicDrawUsage,DoubleSide,Mesh,ShaderMaterial
} from 'three'
import {Batch,group} from './mesh.js'
import {Model,artMaterial,artTwo,paint,gold,cream,brass,bronze} from './brdf.js'
import {sides,axisZ} from './sculpt.js'
import {sin,cos,abs,floor,PI,clamp,lerp,ramp,max,min} from './math.js'
import {LANE,routeHeight} from './air-route.js'
import {road} from './course.js'
import {SEA} from './sky.js'

const vs=`
  varying vec2 st;
  varying float meter;
  void main(){
    st=uv;
    meter=position.x;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`
const fs=`
  varying vec2 st;
  varying float meter;
  uniform float speed,phase,entry,leave,night;
  void main(){
    float t=st.y-speed*.145;
    float d=abs(st.x);
    float arrow=1.-smoothstep(.011,.056,abs(fract(t*1.63+d*.303)-.543));
    float line=smoothstep(.767,.934,d);
    float hair=1.-smoothstep(.0,.042,abs(.741-d));
    float pulse=.65+.35*sin(t*7.91);
    vec3 color=mix(vec3(.05,.726,.819),vec3(.275,.478,.966),night);
    color=mix(color,vec3(.009,.403,.513),.284*phase);
    vec3 light=mix(vec3(.638,1.,.987),vec3(1.,.885,.434),phase);
    vec3 edge=mix(vec3(.413,.964,1.),vec3(1.,.535,.115),phase);
    color=mix(color,edge,line);
    color=mix(color,light,.8*hair+.945*smoothstep(.943,.995,d));
    float cue=arrow*(1.-smoothstep(.18,.517,d));
    color=mix(color,light,cue*.87);
    float opacity=.19+.131*phase+.47*line+.18*hair+.32*cue+.15*line*pulse;
    opacity*=smoothstep(entry-1.,entry+4.,meter)*(1.-smoothstep(leave-8.,leave+1.,meter));
    opacity*=smoothstep(-11.,-2.4,meter)*(1.-smoothstep(36.,77.,meter));
    gl_FragColor=vec4(color,min(.988,opacity));
  }
`

class Stream{
  constructor(parent,side){
    this.side=side
    const g=new BufferGeometry(),points=[],st=[],elements=[]
    this.n=72
    for(let i=0;i<=this.n;i++){
      points.push(0,0,0,0,0,0)
      st.push(-1,0,1,0)
      if(i){
        const a=2*i
        elements.push(a-2,a,a+1,a-2,a+1,a-1)
      }
    }
    this.xyz=new Float32BufferAttribute(points,3)
    this.st=new Float32BufferAttribute(st,2)
    this.xyz.setUsage(DynamicDrawUsage);this.st.setUsage(DynamicDrawUsage)
    g.setAttribute('position',this.xyz);g.setAttribute('uv',this.st)
    g.setIndex(elements)
    const uniforms=this.u={speed:{value:0},phase:{value:0},entry:{value:0},leave:{value:0},night:{value:0}}
    const m=new ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:DoubleSide,uniforms})
    m.forceSinglePass=true
    const mesh=new Mesh(g,m)
    mesh.frustumCulled=false;mesh.renderOrder=1
    parent.add(mesh)
  }
  tick(r,night){
    const {post,act}=r
    const z=LANE*this.side,w=2.068
    const speed=post.xScale
    this.u.entry.value=(act.left-r.x+4.15)*speed
    this.u.leave.value=(act.right-r.x-5.146)*speed
    this.u.speed.value=r.t
    this.u.phase.value=.5+.5*this.side*post.slide
    this.u.night.value=night
    for(let i=0;i<=this.n;i++){
      const t=r.t+(i-10)*.066
      const x=(road(t)-r.x)*speed
      const y=routeHeight(t)-.434
      this.xyz.setXYZ(i*2,x,y,z-w)
      this.xyz.setXYZ(i*2+1,x,y,z+w)
      this.st.setY(i*2,t);this.st.setY(i*2+1,t)
    }
    this.xyz.needsUpdate=this.st.needsUpdate=true
  }
}

const dark=paint(0x123255,.42,'metal',.145),mint=paint(0x00bbcf,.359,'satin',.256)
const pearl=paint(0xfff6de,.396,'satin',.345),ruby=paint(0xf42837,.37,'satin',.301)
const sunshine=paint(0xffd139,.309,'metal',.427),sun=paint(0xffbf25,.243,'satin',.314)
const buoy=()=>{
  const b=new Model()
  b.cyl(dark,0,.236,0,.311,.486,.637,null,10)
  b.cyl(sunshine,0,.598,0,.333,.391,.136,null,10)
  for(let j=0;j<6;j++)b.cyl(j%2?ruby:pearl,0,.934+j*.472,0,.239-j*.018,.246-j*.019,.483,null,9)
  b.egg(dark,0,3.619,0,.311,.153,.313,null,11)
  b.egg(mint,0,3.83,0,.201,.298,.199,null,10)
  b.egg(sunshine,0,4.078,0,.242,.143,.235,null,11)
  b.cyl(brass,0,5.099,0,.045,.054,2.204,null,8)
  b.egg(sunshine,0,6.166,0,.127,.144,.119,null,9)
  b.grid(ruby,10,4,(u,v)=>[u*1.63,5.996-(v+(1-2*v)*.435*u)*1.088-.25*u,.31*sin(u*6.75)])
  b.box(pearl,.357,5.349,.294,.246,.249,.049,PI/4)
  return b.geometry()
}

export class Airway{
  constructor(parent){
    const g=this.root=group(parent)
    this.posts=new Batch(g,buoy(),28,artTwo)
    this.paths=sides.map(s=>new Stream(g,s))
  }
  tick(r,cam,fx,ocean,route,night){
    this.root.visible=!!r?.post
    if(!this.root.visible)return
    const {act:a,post:m,t}=r
    for(const p of this.paths)p.tick(r,night)
    if(a.kind!=='garden')for(let k=0;k<a.n;k++){
      const o=a.posts[k],x=(o.x-r.x)*m.xScale,z=o.z
      if(x>63||x< -6.518)continue
      const scale=1.388*ramp(63,51,x)
      const y=o.y,view=-PI*.5,rotation=[0,view,0]
      const open=scale*(1+(o.delivered?ramp(0,-5.026,x)*.384:0))
      route.hoop.put(x,y,z,open,rotation)
      for(let j=0;j<2;j++){
        const side=sides[j]
        if(side!==o.side)continue
        route.vanes[j].put(x,y+.14,z+open*1.684*side,open,[0,view,side*.122*sin(t*5.33),'YXZ'])
      }
      if(o.delivered)continue
      if(!o.off){
        const k=1.711*scale
        ocean.letter.put(x,y,z,k,[0,view,.119*sin(t*4.811),'YXZ'])
        for(let j=0;j<2;j++){
          const side=sides[j]
          ocean.wings[j].put(x,y+.183,z+k*.516*side,k,[0,view,side*.363*sin(t*11.72),'YXZ'])
        }
        fx.postGate(x,y,z,t)
      }
      if(o.hazard){
        const v=y+.208*sin(t*5.348+o.id)
        ocean.puff.put(x,v,-z,scale*1.491,[0,view-.102,.127*cos(t*4.561),'YXZ'])
        fx.shine(x,v,-z,3.671,0xff5746,t)
      }
    }
    const step=1.021
    for(let j=0;j<17;j++){
      const s=a.start+.947+step*j
      if(s>a.end-.969)break
      const x=(road(s)-r.x)*m.xScale
      if(x>67||x< -11)continue
      for(const side of sides){
        const z=(6.888+.417*sin(j*3.61))*side
        this.posts.put(x,SEA,z,1,[0,side>0?-PI*.66:-PI*.29,0],1.187,1)
        if(x<39)fx.shine(x,SEA+4.536,z,.772,0xffdc81,t+j)
        if(j%2===0){
          const sz=2.261+.439*sin(j*1.398)
          route.cloud.put(x,routeHeight(s)-1.728,z*.787,sz,[0,-PI*.5,0])
        }
      }
    }
    this.posts.flush()
  }
}
