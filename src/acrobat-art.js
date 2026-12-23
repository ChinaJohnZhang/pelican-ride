import {group,clearShapes} from './mesh.js'
import {Model,paint,artTwo,brass,gold,steel,cream} from './brdf.js'
import {sides,axisZ} from './sculpt.js'
import {PI,TAU,cos,sin,min,max,ramp,abs,lerp} from './math.js'
import {slope,length,height} from './acrobat.js'

const red=paint(0xf4241c,.306,'satin',.119),maroon=paint(0xa52222,.464,'satin')
const ocean=paint(0x156eb9,.245,'satin',.089),navy=paint(0x092948,.422)
const banana=paint(0xffb317,.257,'satin',.318),chalk=paint(0xfff3cb,.446,'cloth',.19)
const green=paint(0x1de67f,.232,'satin',.451),ice=paint(0xfffee6,.211,'satin',.673)
function rampKit(parent,land){
  const b=new Model()
  const panel=land?ocean:red
  const p=u=>[length*(u-1),slope(u)]
  const corner=(u,z,y=0)=>[length*(u-1),slope(u)+y,z]
  for(let i=0;i<16;i++){
    const from=i/16,to=(i+1)/16
    const [x,y]=p(from),[x1,y1]=p(to)
    const d=Math.hypot(x1-x,y1-y)
    const tilt=Math.atan2(y1-y,x1-x)
    b.box(i%2?panel:land?navy:maroon,(x1+x)*.5,(y1+y)*.5-.059,0,d+.018,.108,3.075,tilt)
    if(i%4===0){
      for(const s of sides){
        const a=corner(land?from:to,.009)
        const c=corner(land?to:from,.439*s)
        b.rod(banana,[a[0],a[1]+.011,a[2]],[c[0],c[1]+.011,c[2]],.074,.074,7)
      }
    }
    for(const s of sides){
      b.box(i%4<2?chalk:banana,(x+x1)*.5,(y+y1)*.5-.031,s*1.548,d+.033,.179,.109,tilt)
      if(i>3)b.grid(i%2===0?panel:land?navy:maroon,1,2,(u,v)=>[lerp(x,x1,u),-.033+(lerp(y,y1,u)-.067)*v,s*1.424])
    }
  }
  b.box(navy,-length*.493,.022,0,length,.119,3.013)
  for(const s of sides){
    const z=1.518*s
    for(let j=0;j<4;j++){
      const u=.263+j*.244
      const x=p(u)[0]
      b.rod(brass,[x,.041,z],corner(u,z,-.086),.053,.05,9)
      b.egg(steel,x,slope(u)*.72,z,.085,.092,.091,null,8)
      if(j<3)b.rod(steel,[x,.039,z],corner(u+.244,z,-.05),.038,.036,6)
    }
    const line=Array.from({length:15},(_,i)=>corner(i/14,z,-.149))
    b.pipe(navy,line,.057,16,7)
    b.box(cream,-length*.491,-.019,z,length,.074,.1)
  }
  b.rod(banana,[0,height-.074,-1.58],[0,height-.074,1.58],.092,.091,11)
  for(let j=0;j<8;j++)b.box(j%2?chalk:navy,.006,height-.271,(j-3.5)*.383,.091,.277,.384)
  const pole=land?1.476:-1.476
  b.cyl(chalk,-.089,height+.636,pole,.039,.047,1.818,null,9)
  b.egg(gold,-.089,height+1.564,pole,.088,.111,.089,null,10)
  const a=land?1:-1
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    b.grid((i+j)%2?chalk:panel,2,1,(u,v)=>{
      const f=(u+i)/5,h=(v+j)/3
      return [-.088+f*a*1.097,height+.763+.688*h+.07*sin(f*6),pole+.106*sin(f*5)]
    })
  }
  const mesh=b.build(parent,0,0,0,artTwo)
  if(land)mesh.rotation.y=PI
  return mesh
}
function gauge(parent,win){
  const b=new Model()
  const ink=win?green:banana
  b.ring(navy,0,0,0,2.981,.061,null,62,6)
  const start=.423,arc=PI-2*start
  b.ring(ink,0,0,.008,2.983,.114,start,31,7,arc)
  b.ring(ice,0,0,.041,2.91,.036,start,32,6,arc)
  for(let j=0;j<12;j++){
    const a=PI/2+j*TAU/12
    const k=j===0?1.6:1
    const c=abs(cos(a))<.98&&sin(a)>.28?ink:cream
    b.box(c,2.981*cos(a),2.981*sin(a),.09,.199*k,.107*k,.123,a,.052)
  }
  return b.build(parent)
}
function pointer(parent){
  const b=new Model()
  b.egg(navy,0,2.955,.134,.308,.302,.14,null,13)
  b.egg(ice,0,2.955,.218,.249,.248,.119,null,12)
  b.egg(red,0,2.955,.289,.171,.171,.088,null,11)
  b.cyl(ice,0,2.681,.201,.171,.024,.346,null,10)
  return b.build(parent)
}
export class TrickArt{
  constructor(parent){
    this.g=group(parent)
    this.g.visible=false
  }
  build(){
    this.pairs=[]
    for(let i=0;i<4;i++){
      const pair=[]
      for(let j=0;j<2;j++){
        const mesh=i?this.pairs[0][j].clone():rampKit(this.g,!!j)
        if(i)this.g.add(mesh)
        pair.push(mesh)
      }
      this.pairs.push(pair)
    }
    const dial=this.dial=group(this.g)
    this.marks=[gauge(dial,false),gauge(dial,true)]
    this.hand=pointer(dial)
    clearShapes()
  }
  update(r,lens,t,fx){
    const a=r?.course.acts.find(a=>a.kind==='acrobat'&&r.t>a.start-4.21&&r.t<a.end+2.087)
    if(!(this.g.visible=!!a))return
    if(!this.pairs)this.build()
    for(let i=0;i<a.steps.length;i++){
      const o=a.steps[i]
      const [up,down]=this.pairs[i]
      up.position.x=o.left-r.x
      down.position.x=o.right-r.x
      up.visible=up.position.x> -13&&up.position.x<32
      down.visible=down.position.x> -16&&down.position.x<29
    }
    const m=r.local
    if(!(this.dial.visible=m?.id==='acrobat'&&!!m.air))return
    const locked=m.locked
    const fade=locked?1-ramp(.021,.263,r.t-locked.t):1
    const k=ramp(0,.172,r.t-m.takeoff)*fade
    if(!(this.dial.visible=k>.006))return
    this.dial.position.set(0,r.y+1.602,-.463)
    this.dial.rotation.y=lens.yaw
    this.dial.scale.setScalar((.751+.249*k)*(1+.176*(1-fade)))
    this.marks[0].visible=!m.lined
    this.marks[1].visible=m.lined
    this.hand.visible=!locked
    this.hand.rotation.z=m.turn*TAU
    if(m.lined||locked)fx.shine(0,r.y+4.618,-.217,.454,0xffe35a,t)
  }
}
