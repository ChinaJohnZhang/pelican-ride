import {CylinderGeometry,Mesh,ShaderMaterial,BackSide} from 'three'
import {Model,paint,artTwo,gold,brass} from './brdf.js'
import {group,clearShapes} from './mesh.js'
import {radius} from './orbit.js'
import {TAU,PI,sin,cos,clamp,mod,ramp,lerp,min,max} from './math.js'

const vertexShader=`
  varying vec3 metric;
  void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    metric=world.xyz;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`
// Longitudinal distances are expressed in metres. Each chevron, tie
// and rail travels at the speed of the wheels, including at the exit.
const fragmentShader=`
  varying vec3 metric;
  uniform float uRun,uClock,uTarget,uPicked,uRush,uEase,uLight;
  float band(float x,float h){
    float w=clamp(fwidth(x)*.65,.0004,.074);
    return 1.-smoothstep(h-w,h+w,abs(x));
  }
  float hair(float x,float w){return w/(x*x+w);}
  float rand(vec2 p){return fract(sin(dot(p,vec2(56.726,272.553)))*473.1123);}
  float period(float x){return abs(fract(x+.5)-.5);}
  void main(){
    float x=metric.x;
    float path=x+uRun;
    vec2 local=metric.yz-vec2(5.373,0.);
    float turn=atan(-local.y,-local.x)*.15915494309;
    float s=turn*4.;
    float lane=period(s);
    float wake=period((s-uTarget)*.25)*4.;
    float fan=1.-smoothstep(.296,.439,lane);
    float lit=1.-smoothstep(.291,.343,wake);
    float speed=path*.112;
    float far=smoothstep(22.,101.,x);
    float surf=.5+.5*sin(6.2831853*(turn+.124*sin(x*.036))+uClock*.24);
    float light=.22+.69*smoothstep(.61,.94,sin(turn*12.56637-.762+.095*x)*.5+.5);
    vec3 ink=mix(vec3(.065,.037,.247),vec3(.034,.205,.455),surf);
    vec3 base=mix(ink,vec3(.237,.109,.43),light*.671);
    vec3 cool=mix(vec3(.611,.332,1.),vec3(.02,.937,1.),surf);
    vec3 accent=mix(cool,mix(vec3(1.,.579,.088),vec3(.27,1.,.531),uPicked),lit);
    float arc=period(speed);
    float bar=period(speed*.25);
    float grid=band(lane-.304,.0034)+band(lane-.25,.0021);
    float rail=band(lane-.179,.013);
    float notch=period(lane*15.);
    float flank=band(lane-.39,.118);
    float panel=band(arc-.49,.013)+band(lane-.339,.011);
    float stud=band(notch,.093)*band(arc-.49,.049);
    float rib=hair(bar,.00033)*.127+band(bar,.006)*.173;
    float joint=band(arc,.0069)+.616*band(arc-.032,.0031);
    float line=rail+hair(lane-.18,.0014)*.311;
    base*=1.-.155*panel;
    base+=ink*.446*fan;
    base+=cool*(grid*.137+.082*joint+.12*stud+flank*hair(lane-.402,.0019)*.317);
    base+=cool*(1.-fan)*(.171*band(lane-.384,.021)*band(period(speed*3.),.212)+.188*panel);
    base+=accent*(.367*line+.237*band(lane-.142,.0033)+.198*hair(lane-.104,.0041)*lit);
    base+=accent*(.147*lit*fan+.093*joint*fan);
    base+=vec3(.714,.866,1.)*rib*(1.-uEase*.67);
    // The golden track begins at the player. The station ahead follows
    // this exact track while all other arrows stay a dark cyan.
    float arrow=period(path*.163+lane*1.67);
    float arrow2=period(path*.163+lane*1.67+.146);
    float tip=(band(arrow,.0346)+band(arrow2,.025)*.65)*band(lane,.131);
    float sheen=.5+.5*cos(6.2831*path*.047);
    base+=accent*(.066+.622*lit)*tip;
    base+=accent*lit*(.135+.192*sheen)*band(lane,.176);
    base+=vec3(.856,1.,1.)*rail*(.07+.267*lit);
    float pip=period(s*23.);
    float fly=period(.083*path+floor(s*23.+.5)*.331+uClock*.327);
    base+=cool*(.145+.411*uRush)*band(pip,.088)*band(fly,.153)*flank;
    base+=vec3(.492,.862,1.)*(1.-smoothstep(0.,.12,fly))*hair(pip,.016)*flank;
    base=mix(base,vec3(.126,.092,.475)+.349*cool,far*.67);
    base+=uLight*.171*vec3(1.,.979,.653);
    base=mix(base,vec3(.813,.938,1.),smoothstep(87.,161.,x));
    base*=.791+.209*smoothstep(-14.,6.,x);
    gl_FragColor=vec4(base,1.);
  }`

const starlight=paint(0xffec77,.25,'satin',.688),honey=paint(0xffb00d,.159,'metal',.344)
const rim=paint(0xff7126,.217,'satin',.389),spark=paint(0xffffef,.224,'satin',.923)
const cool=paint(0x64fadb,.233,'satin',.736),jade=paint(0x0ed68a,.266,'satin',.277)
const aqua=paint(0x50b8fb,.24,'satin',.587)
function star(g){
  const b=new Model()
  for(let i=0;i<10;i++){
    const a=i*TAU/10+PI/2,e=a+TAU/10
    const ra=i%2?.569:1.14,rb=i%2?1.14:.569
    const point=(u,v,z)=>[v*lerp(ra*cos(a),rb*cos(e),u),v*lerp(ra*sin(a),rb*sin(e),u),z]
    b.grid(i%2?starlight:honey,2,2,(u,v)=>point(u,v,.465-v*.327),true)
    b.grid(i%2?honey:rim,2,1,(u,v)=>point(u,1+.036*v,.138-v*.26),true)
    b.grid(rim,2,1,(u,v)=>point(u,v*1.036,-.327+v*.205),false)
    b.rod(starlight,point(0,1,.139),point(1,1,.139),.045,.047,6)
    b.egg(starlight,...point(0,1,.139),.044,.048,.044,null,7)
  }
  b.egg(spark,0,0,.396,.143,.149,.072,null,10)
  return b.build(g,0,0,0,artTwo)
}
function arch(g,made){
  const b=new Model()
  const c=made?cool:starlight
  b.ring(made?jade:rim,0,0,0,1.913,.136,null,57,8)
  b.ring(c,0,0,.111,1.913,.076,null,56,7)
  b.ring(spark,0,0,.089,1.797,.029,null,56,6)
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    b.box(made?cool:honey,1.939*cos(a),1.939*sin(a),.127,.277,.29,.167,a+.785,.036)
    b.box(spark,1.955*cos(a),1.955*sin(a),.21,.122,.133,.061,a+.785,.021)
  }
  return b.build(g)
}
function portal(g){
  const b=new Model()
  const iris=paint(0x1a2068,.18,'metal',.07)
  const azure=paint(0x1645db,.167,'metal',.15)
  b.ring(iris,0,0,0,5.63,.429,null,64,10)
  b.ring(azure,0,0,.215,5.482,.263,null,64,9)
  b.ring(aqua,0,0,.399,5.411,.089,null,64,7)
  b.ring(spark,0,0,.407,5.396,.054,null,64,6)
  b.ring(honey,0,0,.337,5.841,.082,null,64,6)
  b.ring(aqua,0,0,.138,6.023,.035,null,64,6)
  for(let j=0;j<32;j++){
    const a=j*TAU/32
    const c=j%4?cool:starlight
    b.box(j%4?aqua:brass,5.694*cos(a),5.694*sin(a),.426,.246,.339,.154,a+.785,.051)
    b.box(c,5.695*cos(a),5.695*sin(a),.512,.161,.217,.087,a+.785,.034)
  }
  const node=b.build(g,0,radius,0)
  node.rotation.y=-PI/2
  return node
}
function dot(g){
  const b=new Model()
  b.ring(aqua,0,0,0,.327,.046,null,14,6)
  b.box(starlight,0,0,0,.278,.284,.131,.783,.071)
  return b.build(g)
}
export class OrbitArt{
  constructor(parent){
    this.g=group(parent)
    this.g.visible=false
  }
  build(){
    const g=this.g
    const values=this.values={}
    for(const k of ['uRun','uTarget','uPicked','uClock','uEase','uRush','uLight'])values[k]={value:0}
    const road=this.wall=new Mesh(new CylinderGeometry(radius+.014,radius+.014,216,80,1,true),
      new ShaderMaterial({side:BackSide,uniforms:values,vertexShader,fragmentShader}))
    road.rotation.z=-PI/2
    road.frustumCulled=false
    g.add(road)
    this.mouth=portal(g)
    this.star=star(g)
    this.gates=[arch(g,false),arch(g,true)]
    const orb=dot(g)
    this.dots=Array.from({length:10},(_,i)=>i?orb.clone():orb)
    for(const node of this.dots)g.add(node)
    clearShapes()
  }
  update(ride,lens,t,reduce){
    const m=ride?.local
    if(!(this.g.visible=m?.id==='orbit'&&m.blend>.051))return
    if(!this.wall)this.build()
    const o=m.current,s=m.blend
    const values=this.values
    const glint=ramp(.465,0,ride.t-m.hit)
    // The entry lip comes in from the vanishing point. The exit goes
    // behind the axles before the camera moves back to the side.
    const age=ride.t-m.a.start,remaining=m.a.end-ride.t
    const entry=m.a.dock.left-ride.x-.146
    const exit=m.a.dock.right-ride.x+.134
    const left=lerp(entry+29*(1-ramp(.183,.879,age)),-43,ramp(1.226,1.932,age))
    const right=lerp(exit-35*(1-ramp(.274,.997,remaining)),173,ramp(1.29,2.319,remaining))
    const edge=age<remaining?left:right
    this.mouth.position.x=edge
    this.mouth.visible=edge> -29&&edge<68
    this.wall.position.set((left+right)*.5,radius,0)
    this.wall.scale.y=(right-left)/216
    values.uRun.value=ride.x
    values.uClock.value=reduce?0:t
    values.uTarget.value=o?.lane??-4.5
    values.uPicked.value=Number(!m.need)
    values.uRush.value=ride.hot
    values.uEase.value=Number(reduce)
    values.uLight.value=reduce?0:glint
    for(const p of this.dots)p.visible=false
    for(const gate of this.gates)gate.visible=false
    this.star.visible=!!o
    if(!o)return
    const approach=clamp((o.t-ride.t)/2.05)
    const span=(o.t-ride.t)*lens.dist*.824
    const alpha=ramp(.761,1,s)
    const y=o.y,z=o.z
    const size=alpha*(1+.395*approach)
    const gate=this.gates[Number(!m.need)]
    gate.visible=true
    gate.position.set(span,y,z)
    gate.rotation.set(0,-PI/2,.212*t,'YXZ')
    gate.scale.setScalar(max(.001,size))
    this.star.position.copy(gate.position)
    this.star.rotation.set(.114,-PI/2+(reduce?0:.406*sin(t*5.713)),.112*sin(t*4),'YXZ')
    this.star.scale.setScalar(max(.001,size*(reduce?1:.969+.024*sin(t*9))))
    const spacing=2.783
    for(let j=0;j<this.dots.length;j++){
      const node=this.dots[j]
      const x=spacing*(j+1)-mod(ride.x,spacing)
      if(x>span-1.772)continue
      node.visible=true
      node.position.set(x,radius+(y-radius)*1.334,z*1.334)
      node.rotation.y=-PI/2
      node.rotation.z=t*1.541
      node.scale.setScalar(alpha*ramp(.09,1.38,x)*ramp(.916,3.591,span-x))
    }
  }
}
