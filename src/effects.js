import {
  InstancedBufferGeometry,InstancedBufferAttribute,DynamicDrawUsage,ShaderMaterial,
  BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,Vector3
} from 'three'
import {rng,sin,cos,max,min,lerp,TAU,PI,ramp,clamp,hash,floor,abs} from './math.js'
import {itemHeight} from './ride.js'

const LIGHT=0,FOUR=1,STREAK=2,FOAM=3,STAR=4,DOT=5,RING=6,CONE=7
const gold=[0xff9d1b,0xffed7b,0xfffef0,0xfef191]
const foam=[0x68cce4,0x8efeea,0xffffff,0xd3fffa]
const pink=[0xff6991,0xffacc7,0xfff0e9,0xffd76f]
const rainbow=[0xff486e,0xffbe29,0xfee88a,0x8cf8e0,0x60eeff,0xb7a1ff]
const billboard=`
    attribute vec4 source,paint;
    attribute vec3 form;
    varying vec2 xy;
    varying vec4 color;
    varying float kind;
    void main(){
      vec4 center=modelViewMatrix*vec4(source.xyz,1.);
      float c=cos(source.w),s=sin(source.w);
      center.xy+=mat2(c,s,-s,c)*(position.xy*form.xy);
      xy=position.xy;
      color=paint;
      kind=form.z;
      gl_Position=projectionMatrix*center;
    }
`
const tracer=`
    varying vec2 xy;
    varying vec4 color;
    varying float kind;
    void main(){
      vec2 p=abs(xy);
      float d=dot(p,p);
      float k=1.;
      float a=0.;
      vec3 c=color.rgb;
      if(kind<.5){
        float b=max(0.,1.-d);
        a=b*b*b*(1.-.79*smoothstep(0.,.21,d));
        k=.14;
      }else if(kind<1.5){
        vec2 q=sqrt(p);
        a=1.-smoothstep(.844,1.015,q.x+q.y);
        c=mix(c,vec3(1.,1.,.975),1.-smoothstep(.017,.461,d));
        a+=.19*(1.-smoothstep(.03,.39,d));
        k=.738;
      }else if(kind<2.5){
        float f=1.-smoothstep(.0,1.,p.x);
        a=(1.-smoothstep(.17*f,.15+.857*f,p.y))*sqrt(f);
        k=.406;
      }else if(kind<3.5){
        a=1.-smoothstep(.1,.88,d);
        k=.94;
      }else if(kind<4.5){
        float angle=atan(xy.x,xy.y);
        float f=cos(5.*angle);
        float edge=.39+.24*f+.117*f*f;
        a=1.-smoothstep(edge-.077,edge,d);
        c=mix(c,vec3(1.,.99,.674),1.-smoothstep(.02,.78,d));
      }else if(kind<5.5){
        a=1.-smoothstep(.38,.936,d);
        c+=vec3(.119,.153,.17)*(1.-smoothstep(.018,.317,length(xy+vec2(.15,-.28))));
      }else if(kind<6.5){
        a=smoothstep(.53,.699,d)*(1.-smoothstep(.741,.994,d));
        k=.556;
      }else{
        float f=clamp(.5*xy.x+.5,.0,1.);
        float s=1.-smoothstep(.0,.15+f*.794,p.y);
        a=(1.-smoothstep(.01,1.,f))*s*(.81+.235*cos(p.y*18.-xy.x*.47));
        k=.076;
      }
      a=min(1.,a*color.a);
      gl_FragColor=vec4(c*a,k*a);
    }
`
// Star glints, motes, plumes and wind streaks share one dynamic GPU draw.
class Tracers{
  constructor(parent,count=370){
    const g=this.geometry=new InstancedBufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
    g.setIndex([0,1,2,0,2,3])
    const buffer=(name,size)=>{
      const a=new InstancedBufferAttribute(new Float32Array(size*count),size)
      a.setUsage(DynamicDrawUsage)
      g.setAttribute(name,a)
      return a
    }
    this.source=buffer('source',4)
    this.form=buffer('form',3)
    this.paint=buffer('paint',4)
    this.used=0;this.count=count
    const shader=new ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,premultipliedAlpha:true,
      vertexShader:billboard,fragmentShader:tracer})
    const mesh=this.mesh=new Mesh(g,shader)
    mesh.renderOrder=8;mesh.frustumCulled=false
    parent.add(mesh)
  }
  add(kind,x,y,z,w,h,color,alpha=1,angle=0){
    if(this.used>=this.count||alpha<.01||w<.001||h<.001)return
    const i=this.used++
    this.source.setXYZW(i,x,y,z,angle)
    this.form.setXYZ(i,w,h,kind)
    this.paint.setXYZW(i,(color>>16&255)/255,(color>>8&255)/255,(color&255)/255,alpha)
  }
  flush(){
    this.geometry.instanceCount=this.used
    this.mesh.visible=this.used>0
    this.used=0
    this.source.needsUpdate=this.paint.needsUpdate=this.form.needsUpdate=true
  }
}
const windVertex=`
  varying vec2 v;
  void main(){
    v=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const windPixel=`
  varying vec2 v;
  uniform float boost;
  uniform float seconds;
  vec3 stripe(float n){
    vec3 c=mix(vec3(.592,.338,1.),vec3(.154,.817,1.),smoothstep(.12,.18,n));
    c=mix(c,vec3(.297,1.,.788),smoothstep(.279,.366,n));
    c=mix(c,vec3(1.,.896,.296),smoothstep(.458,.53,n));
    c=mix(c,vec3(1.,.461,.142),smoothstep(.645,.697,n));
    c=mix(c,vec3(1.,.114,.312),smoothstep(.805,.853,n));
    return c;
  }
  void main(){
    float t=v.x;
    float y=abs(v.y-.5)*2.;
    vec3 c=stripe(v.y);
    float trail=1.-smoothstep(.05,1.,t);
    float cap=smoothstep(.0,.13,t);
    float a=trail*cap*(1.-smoothstep(.79,1.,y));
    float line=sin(29.*v.y+sin(v.x*16.-seconds*22.)*.7);
    a*=.875+.163*line;
    c+=.171*pow(abs(line),9.)+.31*(1.-smoothstep(.02,.35,t));
    gl_FragColor=vec4(c,boost*a);
  }
`
class Slipstream{
  constructor(scene){
    const geometry=new BufferGeometry(),pos=[],uv=[],faces=[]
    this.steps=36
    for(let j=0;j<=this.steps;j++){
      for(let i=0;i<=1;i++){pos.push(0,0,0);uv.push(j/this.steps,i)}
      if(j){const a=2*j;faces.push(a-2,a,a-1,a-1,a,a+1)}
    }
    this.pos=new Float32BufferAttribute(pos,3)
    this.pos.setUsage(DynamicDrawUsage)
    geometry.setAttribute('position',this.pos)
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geometry.setIndex(faces)
    this.uniforms={seconds:{value:0},boost:{value:0}}
    const m=new ShaderMaterial({uniforms:this.uniforms,transparent:true,depthWrite:false,side:DoubleSide,vertexShader:windVertex,fragmentShader:windPixel})
    m.forceSinglePass=true
    const mesh=this.mesh=new Mesh(geometry,m)
    mesh.renderOrder=4;mesh.frustumCulled=false;mesh.visible=false
    scene.add(mesh)
    this.path=[]
  }
  update(t,ride,hot,y){
    this.mesh.visible=!!ride&&hot>.015
    if(this.prime){
      this.prime=false
      if(!this.mesh.visible){this.mesh.visible=true;return}
    }
    if(!this.mesh.visible){this.path.length=0;return}
    this.uniforms.seconds.value=t
    this.uniforms.boost.value=hot*.984
    const path=this.path
    const x=ride.x
    if(!path.length||x-path[path.length-1].x>.104)path.push({x,y,z:ride.z})
    while(path.length>2&&path[1].x<x-11)path.shift()
    let idx=path.length-1
    for(let i=0;i<=this.steps;i++){
      const u=i/this.steps,d=u*10.5
      while(idx>0&&path[idx].x>x-d)idx--
      const prev=path[idx],next=path[idx+1]||prev
      const mix=clamp((x-d-prev.x)/max(.002,next.x-prev.x))
      const v=lerp(prev.y,next.y,mix)+.145*sin(t*8.4-d*1.38)*u
      const height=(.211+1.077*ramp(0,.36,u))*(1-.598*u)*hot
      const turn=(ride.post?.blend||0)*PI*.5
      const z=lerp(prev.z,next.z,mix)-.282*cos(turn)+.027*sin(d)
      for(let k=0;k<=1;k++){
        const off=height*(k===0?-1:1)
        this.pos.setXYZ(i*2+k,-.436-d,v+off*cos(turn),z+off*sin(turn))
      }
    }
    this.pos.needsUpdate=true
  }
}


const lightBulb=new Vector3(),hub=new Vector3()
export class Effects{
  constructor(scene){
    this.ink=new Tracers(scene)
    this.slip=new Slipstream(scene)
    this.random=rng(97204)
    this.reset()
  }
  reset(){
    this.live=[]
    this.time=0
    this.lastX=-1
    this.hit=-1
    this.slip.path.length=0
    this.count=0
  }
  postGate(x,y,z,t){
    const a=this.ink
    a.add(LIGHT,x+.462,y,z,3.788,3.398,0xffb300,.639)
    for(let i=0;i<8;i++){
      const k=TAU*i/8+t*2.42
      const h=2.295*sin(k),d=2.295*cos(k)
      const w=.279+.128*cos(t*7+i)
      a.add(FOUR,x-.288,y+h,z+d,w,w*1.493,0xfff891,.903,k)
      a.add(LIGHT,x-.052,y+h,z+d,1.166,1.16,0xffbf24,.67)
    }
  }
  beat(x,until,armed,cam){
    const a=this.ink
    const pin=clamp(until/1.037)
    const w=.571+1.517*pin
    const glow=armed?0xa6ff90:until<.325?0xffcc26:0x94fbff
    const opacity=ramp(1.035,.828,until)
    a.add(RING,x,.386,.042,1.192,.294,glow,opacity*.78)
    a.add(LIGHT,x,.378,.118,1.497,.933,glow,opacity*.734)
    a.add(RING,x,.763,.257,w,w,glow,opacity*.837)
    a.add(DOT,x,.763,.246,.159,.159,glow,opacity)
    if(until<.324)a.add(FOUR,x,.784,.322,.411,.593,0xfffc9b,.958)
  }
  splash(x,h,t,id){
    for(let j=0;j<15;j++){
      const q=hash(j*73+id),p=(q+t*.97)%1
      const z=.261+.459*q
      const w=.093+.125*(1-p)
      this.ink.add(FOAM,x+(j%2?-2.236:1.626)*(1+.39*p),-1.64+sin(PI*p)*(.177+.464*q),z,w*1.3,w,foam[j%4],h*.705*(1-p))
    }
  }
  fountain(x,y,t,power){
    const f=clamp(t/.656),a=this.ink
    const h=.24+4.074*power*sin(PI*f*.93)
    const low=1-ramp(.392,1,f)
    for(let i=0;i<23;i++){
      const q=i/22
      const w=(.279+.203*q+.087*sin(t*27+5*q))*(1-q*.845*f)
      const dx=.074*sin(t*17+7*q)
      a.add(FOAM,x+dx,y+h*q,.137,w*1.571,w*1.842,foam[1],.632*low)
      a.add(DOT,x-.114+dx,y+h*q,.167,w*.59,w*1.264,foam[i%4],.53*low)
      const k=hash(i*213+32)
      const width=.073+.127*k
      const u=sin((q+f)*PI)+.423*f
      a.add(DOT,x+(i%2?-1:1)*q*f*2.31,y+h*(.513+.56*k)-q*q*1.34*f,
        .042+q,width,width*1.73,foam[i%4],low*.851,u*1.523)
    }
    a.add(RING,x,y,.184,2.736*f,.325*f,foam[2],.811*low)
  }
  shine(x,y,z,w,color,t){
    this.ink.add(LIGHT,x,y,z,w,w,color,.7+.217*sin(3.5*t))
    this.ink.add(FOUR,x,y,z,w*.277,w*.491,color,.853,t*.71)
  }
  weatherLayer(lens,sky,t,shift){
    const frost=sky.env.uFreeze.value
    const night=sky.env.uNight.value
    const storm=sky.zone===10,festival=sky.zone===9
    if(frost<.01&&night<.377&&!storm&&!festival)return
    if(lens.post>.67)return
    const breadth=lens.units*lens.aspect
    const n=storm?78:frost>.01?66:festival?29:31
    for(let j=0;j<n;j++){
      const h=hash(j+51),w=hash(j+449)
      const depth=1.116+.116*w
      const fx=(197+h-t*.018-shift*.086/max(8,breadth))%1
      const fy=(188+w+t*(storm?1.053+h*.199:frost>.01?.113+.037*h:festival?-.047:.002))%1
      const x=(fx-lens.ax)*breadth*depth
      const y=1.72+lens.follow+(lens.ay-fy)*lens.units*depth
      const k=(.016+.047*w)*max(.951,lens.units*.067)
      if(storm)this.ink.add(STREAK,x,y,-2.043,.143+.184*w,.011,0x91dfff,.341,1.177)
      else if(frost>.018)this.ink.add(j%6?DOT:FOUR,x+.268*sin(1.7*t+j),y,-2.428,k,k,0xeaffff,.742*frost,t*.61)
      else if(festival){
        this.ink.add(LIGHT,x,y,-2.185,k*5,k*6,0xff7933,.796)
        this.ink.add(DOT,x,y,-2.177,k,k*1.424,0xffe481,.92)
      }else if(fy<.416){
        const p=.82+.566*sin(j+t*2.035)
        this.ink.add(FOUR,x,y,-2.173,k*p,k*p*1.26,0xf4fffb,night*.871,t*.11)
      }
    }
    if(night>.72&&!storm&&!festival){
      const age=(t*.167)%1
      if(age<.138){
        const f=age/.138
        this.ink.add(STREAK,(.83-.477*f-lens.ax)*breadth,1.716+lens.follow+(lens.ay-.055-.228*f)*lens.units,-1.413,1.914,.038,0xfff4d6,sin(PI*f),.571)
      }
    }
  }
  streamers(x,t){
    const show=ramp(8.95,1,x)
    for(let j=0;j<77;j++){
      const u=hash(j+382),f=(t*(.526+u*.183)+hash(j+493))%1
      const y=6.439-6.235*f
      const k=x+(hash(j+96)-.5)*10.516+.415*sin(f*11.2+j)
      const h=.064+.114*u
      this.ink.add(j%6?DOT:STAR,k,y,-2.99+hash(j+38)*5.51,.083*abs(sin(f*17+j)),h,rainbow[j%6],show*(1-f*f),f*12+j)
    }
  }
  weather(x,y,delta,t){
    const strength=ramp(1.04,.005,delta)
    const a=this.ink
    for(let j=0;j<16;j++){
      const p=(t*2.369+j*.268)%1
      const k=x+(hash(j+399)-.5)*1.796
      a.add(STREAK,k,y-.688-3.829*p,-.08,.157,.018,0x88eeff,.621,1.322)
      if(strength>.49)a.add(STREAK,x+.28*sin(j*3.32+t*17),y-.691-.276*j,.206,.337,.057,0xffef89,strength,.754+1.168*(j%2))
    }
    a.add(LIGHT,x,1.328,0,1.026,1.987,0xff5461,strength*.612)
  }
  parabola(x,y,arc,g,lit,t){
    const length=min(.523,arc.duration)
    if(length<=0||arc.vx<1)return
    const n=8
    for(let i=0;i<n;i++){
      const f=(i+.65)/n,u=length*f
      const px=x+u*arc.vx,py=y+u*(arc.vy-.5*g*u)
      if(py<.13)break
      const size=(lit?.103:.085)*(1+.14*sin(15*t-i))
      const color=lit?0x47ff82:0xffef85
      this.ink.add(DOT,px,py,1.083,size*1.431,size*1.431,lit?0x016737:0x913f0e,.987)
      this.ink.add(DOT,px,py,1.09,size,size,color,.991)
    }
  }
  starCircle(x,y,t,lit,scale,reduced){
    const a=this.ink
    const color=lit?0x54fb88:0xffb02a
    const dist=scale*(lit?1.665:1.424)
    const phase=reduced?0:t
    a.add(LIGHT,x,y,-.376,dist*1.55,dist*1.55,color,.735*scale)
    if(lit)a.add(RING,x,y,.03,dist,dist,color,.747*scale)
    for(let i=0;i<6;i++){
      const k=TAU*i/6+phase*1.393
      const size=(.145+.063*cos(i+3.7*phase))*scale*(lit?1.65:1)
      a.add(FOUR,x+dist*cos(k),y+dist*sin(k),.134,size,size*1.23,lit?0xa9ffad:0xffffb3,.954,phase*2)
    }
  }
  orbit(x,y,t){
    for(let i=0;i<6;i++){
      const k=TAU*i/6+t
      this.ink.add(FOUR,x+1.253*cos(k),y+1.173*sin(k),.078,.093,.093,0xffebb8,.976,k)
    }
  }
  halo(x,y,yaw,t,id){
    const a=this.ink
    const p=t*1.776+id
    for(let i=0;i<7;i++){
      const q=p+TAU*i/7
      const size=.177+.097*cos(i+2.4*p)
      const u=1.704*cos(q),v=1.704*sin(q)
      a.add(FOUR,x+u*cos(yaw)+.202*sin(yaw),y+v,.21*cos(yaw)-u*sin(yaw),size,size*1.41,0xfff9b3,.976,q*2.6)
      a.add(LIGHT,x+u*cos(yaw),y+v,-u*sin(yaw),.85,.87,0xffbe2d,.533)
    }
    a.add(LIGHT,x,y,-.071,1.62,2.351,0xffdc50,.205)
  }
  glitter(x,y,size,id,time,type,z=0){
    const a=this.ink,s=size
    const color=type==='heart'?0xff83b1:type==='gold'?0x91fafa:0xffda48
    if(type==='parcel'||type==='letter'){
      const a=time*3.93+id
      this.shine(x,y,-.2,2.172,0xffb622,a)
      for(let i=0;i<4;i++){
        const q=a+i*PI*.5
        this.ink.add(FOUR,x+1.034*cos(q),y+.75*sin(q),.247,.198,.226,0xffffc0,.973,q)
      }
      return
    }
    const flare=type!=='fish'
    const u=sin(id*658.7+time*5.4)
    a.add(LIGHT,x,y,z-.1,.964*s,.832*s,color,flare?.63:.283)
    const w=.198*s*(.5+.5*u)
    a.add(FOUR,x-.174,y+.223*s,z+.279,w,w*1.2,0xfffcdf,.862,PI*.23+.69*u)
    if(flare){
      const v=time*3.54+id*1.267
      a.add(RING,x,y,z-.137,s*.578,s*.573,color,.34+.13*u)
      a.add(FOUR,x+.586*cos(v),y+.586*sin(v),z+.1,.222,.306,0xffffdf,.967,u)
      a.add(FOUR,x-.593*cos(v),y-.573*sin(v),z+.1,.14,.195,0xfffef3,.9,u-.23)
    }
  }
  burst(r,x,y,count,palette,kind,size,life,force,gravity,forward=0,speed=.457){
    const random=this.random
    for(let i=0;i<count;i++){
      const angle=random()*TAU,v=(.43+random()*.695)*force
      const shape=kind===FOAM&&i%3?DOT:kind
      const w=size*(.454+.782*random())
      const vx=forward+cos(angle)*v,vy=(kind===FOAM?.31+.82*abs(sin(angle)):.32+sin(angle))*v
      this.live.push({x:x+(random()-.5)*.368,y,z:(random()-.5)*1.028+.45+r.z,vx,vy,vz:(random()-.5)*force*.412,spin:random()*5-2.51,
        gravity,kind:shape,w,h:w*(shape===DOT&&kind===FOAM?1.685:1.12),color:palette[i%palette.length],
        opacity:shape===FOAM?.392:.928,life:life*(.654+random()*.495),stamp:r.time,origin:r.x,speed})
    }
    if(this.live.length>212)this.live.splice(0,this.live.length-212)
  }
  event(e,r){
    const y=r.y
    switch(e.type){
      case 'jump':
        if(e.flap||e.launch){
          this.burst(r,0,y+.466,17,foam,FOAM,.241,.557,3.701,12.411,-1.41,.718)
          this.burst(r,0,y+.678,14,e.launch?rainbow:gold,FOUR,.215,.472,3.948,9.982,-.88,.631)
        }
        this.burst(r,-1.073,y+.08,12,gold,DOT,.103,.384,2.612,7.8,-1.644,.67)
        this.burst(r,1.126,y+.087,7,gold,FOAM,.183,.356,1.743,4.115,-1.494,.783)
        break
      case 'land':
        for(const x of [-1.122,1.141]){
          this.burst(r,x,y+.051,8,gold,FOAM,.221,.372,1.35,2.85,-1.03,.751)
          this.burst(r,x,y+.064,5,gold,DOT,.046,.373,2.245,7.363,-.629,.7)
        }
        break
      case 'bounce':
        this.burst(r,0,.033,16,foam,FOAM,.217,.671,e.power?6.194:3.114,13.42,.14,.774)
        break
      case 'basket':
        this.burst(r,e.item.x-r.x,e.item.y,27,e.gold?gold:foam,FOUR,.247,.712,5.823,10.41,.066,.974)
        this.burst(r,e.item.x-r.x,e.item.y,14,e.gold?gold:rainbow,STAR,.172,.664,4.44,6.317,-.186,.96)
        break
      case 'claim':
        if(e.kind==='octo'||e.kind==='feast'||e.kind==='race'||e.kind==='relay')break
        this.burst(r,e.item.x-r.x,e.item.y,25,e.kind==='sky'?gold:rainbow,FOUR,.241,.625,6.011,7.11,.87,.264)
        this.burst(r,e.item.x-r.x,e.item.y,13,gold,STAR,.179,.88,4.132,6.712,-.186,.331)
        break
      case 'wheel':
        this.burst(r,e.item.x-r.x,e.item.y,23,gold,STAR,.18,.652,4.128,7.533,.571,.311)
        break
      case 'pearl':
        this.burst(r,0,y+1.56,19,gold,STAR,.267,.683,5.622,6.197,1.51,.41)
        break
      case 'master':
      case 'success':
        this.burst(r,(r.local?.id==='sling'?r.local.x:0)+.706,y+2.817,26,rainbow,STAR,.237,.984,6.095,8.113,1.233,.142)
        break
      case 'rescue':
        this.burst(r,.03,.112,39,foam,STAR,.247,.812,5.246,5.131,-.12,.372)
        break
      case 'hit':
        this.hit=r.time
        if(e.reason==='water'){
          this.burst(r,0,-1.363,50,foam,FOAM,.205,.929,7.869,16.08,0,.27)
          this.burst(r,-.035,-1.249,18,foam,FOUR,.217,.674,5.613,9.14,.01,.18)
        }else this.burst(r,1.137,e.reason==='puff'?y+3.338:y+.81,23,pink,STAR,.206,.624,3.69,7.411,-.633,.398)
        break
      case 'spicy':
        this.burst(r,1.637,y+2.79,19,pink,STAR,.169,.641,4.645,8.372,.126,.143)
        break
      case 'dodge':
        this.burst(r,1.891,y+2.769,8,foam,FOUR,.127,.471,2.485,6.638,.267,.241)
        break
      case 'eat':
        if(e.item.type==='letter')break
        if(e.item.feast){
          this.burst(r,1.531,y+2.912,4,e.item.type==='gold'?foam:gold,FOUR,.118,.345,2.672,6.118,.195,.084)
          break
        }
        if(e.item.type==='parcel')this.burst(r,e.item.x-r.x,e.item.y,21,rainbow,STAR,.212,.684,5.056,8.166)
        this.burst(r,1.571,y+2.48+r.hot,e.count===1?6:16,e.heart?pink:e.count>1?foam:gold,FOUR,.131,.328,2.821,4.07,.19,.147)
        break
      case 'rush':
        this.burst(r,0,y+1.468,26,rainbow,STAR,.229,.792,5.453,6.247,.322,.222)
        break
      case 'convert':
        this.burst(r,e.item.x-r.x,e.item.y,24,foam,FOUR,.236,.724,4.1,7.15,.5,.981)
        break
      case 'smash':
        this.burst(r,e.item.x-r.x,itemHeight(e.item,r.time),16,rainbow,STAR,.284,.824,5.104,10.812,1.612,.14)
        break
    }
  }
  streaks(lens,t,lift,hot,rate,reduced){
    const a=this.ink
    const view=lens.units*lens.aspect
    const n=reduced?5:hot>.01?39:14
    const fade=hot*ramp(0,.165,rate)
    for(let i=0;i<n;i++){
      const h=hash(1073+i)
      const f=(t*(.83+h*.521)+hash(853+i))%1
      if(i<14){
        const x=-.497-f*5.926
        const y=lift+1.468+(h-.54)*(2.274+.381*f)+.055*sin(14.8*f)
        if(hot>.01){
          const w=.235*(1-f)
          a.add(FOUR,x,y,.577+.33*h,w,w*1.24,rainbow[i%6],.887*fade,1.3*f+.365)
          a.add(STREAK,x,y,-.4,1.213*(1-f),.043*(1-f),0xffe991,.681*fade,.017)
        }else{
          a.add(STREAK,x,y,-.3,.412-.233*f,.0165-.006*f,0xfff1bf,.491*rate*(1-f),.011)
        }
      }else{
        const x=view*(1.17-lens.ax-1.654*f)
        const y=lift+1.618+((i%2)?1:-1)*(1.617+lens.units*(.035+.308*h))
        a.add(STREAK,x,y,-1.331,view*(.045+.162*h),.019+.072*h,i%3?0xfff7c2:0xd7ffff,.695*fade*sin(f*PI),.029+.023*h)
      }
    }
  }
  vehicle(r,t,reduced){
    const a=this.ink
    if(r.wake||r.ice){
      const wave=r.wake>0,k=wave?ramp(0,.351,r.wake):ramp(0,.118,r.ice)
      const lift=wave?-.082:-.039
      for(let j=0;j<12;j++){
        const x=1.551-.391*j,alpha=k*ramp(12,6,j),h=hash(397+j)
        const y=lift+(wave?.155*sin(x*2.47+t*7):-.086*h)
        a.add(STREAK,x,y,.018,.746,.201,wave?0x54edfb:0xeafffc,alpha)
        a.add(LIGHT,x,y-.116,.004,.574,.371,0x44cdeb,.75*alpha)
        if(!reduced)a.add(wave?FOAM:FOUR,x,y+.047+h*.168,.153+h*.338,.099+h*.158,.109+h*.136,0xefffff,.879*alpha,t*3+j)
      }
    }
    if(r.quake>0){
      const f=1-r.quake/.519
      const v=6.481*f,h=r.base+.134
      a.add(STREAK,v*.473,h,.529,.526+.64*v,.172,0x93eeff,.863*(1-f))
      a.add(RING,v*.332,h,.498,.516+.739*v,.14+.228*f,0x38bfff,1-f)
      if(!reduced)for(let j=0;j<19;j++){
        const p=hash(1+j),x=(p*1.271-.25)*v,y=h+sin(PI*f)*(.036+.644*hash(631+j))
        a.add(j%2?STAR:FOAM,x,y,.517,.107,.168,j%2?0x8ffaff:0xb68dff,1-f,f*8+p)
      }
    }
    if(r.landingShield>0){
      const f=ramp(0,.196,r.landingShield)
      a.add(RING,.125,r.y+1.875,.631,2.197,2.168,0x52ffee,.856*f)
      a.add(LIGHT,.153,r.y+1.874,.041,3.171,3.019,0x3cfbf1,.324*f)
    }
    if(r.gravity>0&&!reduced){
      const power=ramp(0,.57,r.gravity)
      for(let j=0;j<17;j++){
        const f=(j*.238+t*1.172)%1,dir=j*2.478+t*1.137
        const h=(1-f)*3.91,x=.582+cos(dir)*h,y=r.y+1.94+sin(dir)*h
        const a1=sin(f*PI)*power
        a.add(STREAK,x,y,-.174,.278,.042,0xd4bfff,.724*a1,dir+.064)
        a.add(FOUR,x,y,-.137,.093,.091,0xffed73,a1,t)
      }
    }
    if(r.spark>0&&r.struck){
      const o=r.struck,f=r.spark/.391
      const dx=o.x-r.x-1,dy=itemHeight(o,r.time)-r.y-1.204
      if(dx<-.561)return
      let px=1,py=r.y+1.204
      for(let j=1;j<=11;j++){
        const off=j===11||reduced?0:.271*sin(j*2.439+Math.floor(t*29)*.998)
        const x=1+dx*j/11+off*.239,y=r.y+1.204+dy*j/11+off
        const angle=Math.atan2(y-py,x-px),len=Math.hypot(x-px,y-py)
        a.add(STREAK,.5*(px+x),.5*(py+y),.368,len*.974,.169,0xb450ff,.844*f,angle)
        a.add(STREAK,.5*(px+x),.5*(py+y),.369,len*.937,.045,0x91ffff,f,angle)
        a.add(LIGHT,x,y,.356,.396,.431,0x78ebfd,.47*f)
        px=x;py=y
      }
    }
  }
  dispatch(m,x,y,ready,visible,t){
    const a=this.ink
    const good=m.catchable
    const c=good?0x58ffe0:0xffd341
    const radius=m.radius
    const k=(.612+.289*ready)*visible
    // Keep the landing strip behind the bird, with just its two small
    // corner markers visible at the front edge of the wood.
    for(const s of [-1,1]){
      const q=x+radius*s
      a.add(STREAK,q,3.318,-.932,1.579,.062,c,.831*k,-PI*.5)
      for(let j=0;j<6;j++){
        const f=(j/6+t*.82)%1
        a.add(DOT,q,3.85-3.57*f,-.826,.052,.076,c,k)
      }
      a.add(FOUR,q,.173,.806,.183,.214,0xffffd1,.996*k,t)
    }
    a.add(LIGHT,x,1.82,-.94,radius*1.511,3.528,c,.483*k)
    a.add(STREAK,x,.088,.866,radius*1.169,.107,c,.889*k,PI)
    a.add(STREAK,x,.088,.866,radius*1.169,.107,c,.889*k,0)
    a.add(LIGHT,x,y,.201,.971+ready*.145,1.002,c,.684*k)
    for(let i=0;i<3;i++){
      const f=t*2.029+i*TAU/3
      a.add(FOUR,x+.59*cos(f),y+.46*sin(f),.593,.083,.131,0xfffff3,k,f)
    }
  }
  mounting(bike){
    const a=this.ink,{time,anchor}=bike.assembly
    const age=time-.73
    if(age<-.266)return
    const [ax,ay,az]=anchor
    const ends=bike.id===15?[-1.212,1.212]:bike.id===16?[-1.116,ax]:[ax]
    const color=bike.item.accent
    for(const x of ends){
      const y=x===ax||bike.id===15?ay:1.156,z=az+.196
      const f=ramp(-.247,.036,age)*(1-ramp(.038,.381,age))
      a.add(LIGHT,x,y,z,1.28,1.131,color,f*.951)
      a.add(FOUR,x,y,z+.01,.361*f,.644*f,0xfff9cc,f,.178+age*4.173)
      if(age<=0)continue
      const wave=ramp(0,.561,age)
      a.add(RING,x,y,z,.13+wave,.13+wave,0xffdc56,.741*(1-wave)**2)
      for(let i=0;i<18;i++){
        const h=hash(337+i)
        const t=clamp(age/(.37+.443*h))
        if(t>=1)continue
        const q=TAU*(i/18+.038*h),r=(2*t-t*t)*(.44+h*.92)
        const dx=x+r*cos(q),dy=y+r*sin(q)+1.371*t-t*t*1.582
        if(dy<0)continue
        const w=(i%2?.119:.062)*sin(PI*t)**.47
        a.add(i%3?FOUR:STAR,dx,dy,z+sin(i)*.17,w,w*1.125,i%3?gold[i%4]:color,1-t*t*t,t*5+i)
      }
    }
  }
  unbox(t,size){
    const a=this.ink,{center:x,width:w,height:h}=size
    const flash=ramp(.309,.646,t)*(1-ramp(.661,1.451,t))
    if(flash){
      a.add(LIGHT,x,h*.517,-1.284,w*.932,h*1.591,0xffce34,flash)
      a.add(LIGHT,x,h*.451,.98,w*.716,h*1.223,0xffff97,.6*flash)
      for(let i=0;i<17;i++){
        const f=TAU*i/17+.095*t
        const d=.417+.176*hash(11+i)
        a.add(STREAK,x+cos(f)*d*w,.51*h+sin(f)*d*h,-.497,w*.263,.032+.074*hash(64+i),0xfff7ae,flash*.729,f)
      }
    }
    if(t<2.04)for(let i=0;i<60;i++){
      const v=t-.45-hash(112+i)*.397
      const life=.578+.59*hash(731+i)
      if(v<0||v>life)continue
      const p=v/life,s=i%2?-1:1
      const px=x+s*w*(.144+p*(.296+.428*hash(61+i)))
      const py=.517+v*(2.36+4.921*hash(613+i)-5.962*v)
      if(py<.1)continue
      const k=sin(PI*p)*(.083+.113*hash(79+i))
      const kind=i%4===2?STAR:i%4===1?FOUR:FOAM
      a.add(kind,px,py,hash(53+i)*2.8-1.23,k,k*(i%2?1.1:.46),i%3===0?rainbow[i%5]:gold[i%4],1,p*8+i)
    }
    if(t>1.04)for(let i=0;i<12;i++){
      const k=t*.611+i*TAU/12
      const f=.046+.057*sin(5.129*t+i)
      a.add(FOUR,x+w*.539*cos(k),h*.524+h*.545*sin(k),.377,f,f*1.347,0xfff6ae,.872,k)
    }
  }
  update(dt,t,ride,rider,lens,lift,hot,night,twilight,reduced,parcel){
    const a=this.ink
    if(ride)this.vehicle(ride,t,reduced)
    if(parcel?.hatch){this.slip.update(t,null,0,0);this.live.length=0;a.flush();return}
    if(rider.bike.id===13&&lens.post<.2){
      for(const {x,y,z} of rider.bike.spec.contacts){
        rider.rig.localToWorld(hub.set(x,y,z))
        const strength=.356+hot*.386+(ride?.landingShield||0)*.234
        a.add(LIGHT,hub.x-.143,hub.y-.22,hub.z,.629,.587,0x00faff,strength)
        a.add(STREAK,hub.x-.138,hub.y-.19,hub.z,.37,.159,0x58fff9,strength,.741-.53*hot)
      }
    }
    const clock=ride?(ride.dead?max(this.time,ride.time)+dt:ride.time):0
    this.time=clock
    this.slip.update(t,ride,hot,lift+1.279)
    if(parcel&&parcel.clock<.513){this.live.length=0;a.flush();return}
    // Attach the flare to the lamp in the bike's articulated coordinate frame.
    const spec=rider.bike.spec
    lightBulb.fromArray(spec.lamp)
    rider.rig.localToWorld(lightBulb)
    const b=lightBulb
    const light=night+twilight*.441
    a.add(LIGHT,b.x,b.y,b.z+.02,.327+.271*light,.33+.334*light,0xffcf7b,.334+light*.46)
    a.add(FOUR,b.x,b.y,b.z+.069,.121+.143*light,.122+.089*light,0xffefb3,.49+.442*light,t*.54)
    if(light>.02){
      const angle=rider.mount.rotation.z-.192
      a.add(CONE,b.x+2.063,b.y+sin(angle)*2.172,b.z,2.084,1.144,0xffe996,.442*light,angle)
    }
    const fitting=rider.bike.assembly
    const exhaust=fitting&&fitting.time<.721?rider.bike.base.exhaust:spec.exhaust
    if(fitting&&!reduced)this.mounting(rider.bike)
    if(!reduced&&rider.bike.medalled&&lens.post<.22&&(!fitting||fitting.time>.713)){
      rider.rig.localToWorld(hub.fromArray(exhaust))
      for(let j=0;j<12;j++){
        const q=(t*1.147+j*.167+hash(542+j))%1,f=sin(PI*q)
        const x=hub.x-(ride?4.071:1.098)*q
        const y=hub.y+.167+.19*sin(q*5.345+j)+(hash(93+j)-.337)*1.056*q
        const scale=(ride?.193:.124)*f
        a.add(STAR,x,y,.506,scale,scale,j%3?0xffce3d:0xffffd8,f,.281*sin(j+t*3.764))
        a.add(LIGHT,x,y,.377,scale*3.11,scale*3.11,0xfea314,.643*f)
      }
    }
    if(!reduced&&rider.bike.id&&lens.post<.33){
      const c=rider.bike.item
      const tints=[c.edge,c.accent,c.base]
      const shape={snow:FOUR,bolt:STREAK,star:STAR,sun:LIGHT,sea:RING,petal:FOAM,moon:FOUR,rainbow:STAR,wing:STREAK,honey:DOT}[c.finish]
      rider.rig.localToWorld(hub.fromArray(exhaust))
      const length=ride?3.729:1.504
      for(let j=0;j<(ride?19:10);j++){
        const h=hash(631+j),f=(t*(ride?1.614:1.034)+hash(614+j))%1
        const x=hub.x-length*f,y=hub.y+(h-.44)*(.814+f*.41)+.181*sin(3.92*f+j)
        const k=sin(f*PI),w=k*(.056+.071*h)*(ride?1:.781)
        const color=c.finish==='rainbow'?rainbow[j%6]:tints[j%3]
        a.add(shape,x,y,.087,shape===STREAK?w*3:w,shape===STREAK?w*.341:w,color,.92*k,shape===STREAK?.089:f*3+j)
      }
    }
    if(ride){
      const r=ride,rate=reduced?.42:clamp((r.speed*r.clockRate-6)/7+.18)
      if(lens.post<.12&&lens.feast<.36)this.streaks(lens,t,lift,hot,rate,reduced)
      for(const {x,y,z,r:radius,runner} of spec.contacts){
        if(z<-.19)continue
        if(hot>.01){
          rider.rig.localToWorld(hub.set(x,y,z))
          const side=Math.atan2(lens.camera.position.x-hub.x,lens.camera.position.z)
          a.add(LIGHT,hub.x,hub.y,hub.z,1.182,1.117,0xffdf74,hot*.723)
          a.add(RING,hub.x,hub.y,hub.z+.014,(radius+.089)*cos(side),runner?.126:radius+.089,0xfffdcb,hot*.746)
        }
        if(r.ground&&!r.dead&&!reduced&&r.local?.id!=='relay'){
          for(let i=0;i<7;i++){
            const h=hash(315+i),n=(clock*(2.18+.94*h)+hash(614+i))%1,d=.053*(1-n)
            a.add(DOT,x-n*1.64,r.base+.045+(.032+.314*h)*sin(PI*n),.032+h*.461,d,d,0xffdb85,.83*(1-n))
          }
        }
      }
      if(this.hit>=0&&clock-this.hit<.742){
        const f=(clock-this.hit)/.742
        for(let j=0;j<4;j++){
          const k=TAU*(.25*j+f*.83)
          const w=.224*(1-f*f)
          a.add(STAR,.162+.883*cos(k),lift+4.029+.189*sin(k)+.124*f,.46*sin(k),w,w,0xff9e0b,1,-.116+k*1.53)
        }
      }
      if(!r.dead&&r.protect>0&&hot<.087){
        const alpha=ramp(0,.34,r.protect)*(.59+.132*sin(18*clock))
        for(let j=0;j<9;j++){
          const k=j*TAU/9+clock*4.209
          a.add(FOUR,rider.root.position.x+1.988*cos(k),lift+1.777+2.135*sin(k),.028,.139,.156,0x98fefe,alpha,k*3)
        }
      }
      if(hot>.01){
        a.add(LIGHT,rider.root.position.x-.569,lift+1.874,r.z-1.346,3.595,3.161,0xffd552,.639*hot)
        a.add(LIGHT,rider.root.position.x+.272,lift+1.576,r.z-.987,2.144,2.155,0xfffcda,.523*hot)
      }
      // Simulated in world coordinates while the camera tracks the rider.
      for(let i=this.live.length-1;i>=0;i--){
        const s=this.live[i],age=clock-s.stamp,f=age/s.life
        if(f>=1||age<0){this.live[i]=this.live[this.live.length-1];this.live.pop();continue}
        const x=s.x+s.vx*age-(r.x-s.origin)*s.speed
        const y=s.y+s.vy*age-.5*s.gravity*age*age
        const k=1-f*f
        a.add(s.kind,x,y,s.z+s.vz*age,s.w*k,s.h*k,s.color,s.opacity*k,s.spin*(1+age*2.13))
      }
    }else this.live.length=0
    a.flush()
  }
}
