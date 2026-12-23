import {group,mesh,clearShapes} from './mesh.js'
import {Model,paint,artTwo,gold,brass,aged} from './brdf.js'
import {disc,beam} from './vehicles/rig.js'
import {star} from './festival-art.js'
import {SkyFleet} from './sky-fleet.js'
import {grip,swingX,swingY,targetY} from './sling.js'
import {PI,TAU,sin,cos,min,max,atan2,hypot,ramp} from './math.js'

const navy=paint(0x2a1a3d,.347,'hide')
const vermilion=paint(0xda2a14,.381,'cloth',.12)
const honey=paint(0xffb21f,.256,'satin',.455)
const spruce=paint(0x056741,.318)
const jade=paint(0x04ea74,.194,'satin',.399)
const mint=paint(0xc2ff86,.245,'glass',.77)

function starRing(lit){
  const b=new Model()
  b.ring(lit?spruce:aged,0,0,-.093,1.084,.172,null,40,7)
  b.ring(lit?jade:honey,0,0,.014,1.084,.146,null,40,8)
  b.ring(lit?mint:beam,0,0,.116,1.054,.039,null,38,6)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    disc(b,lit?spruce:brass,1.131*cos(a),1.131*sin(a),.121,.085,.099,10)
    disc(b,beam,1.131*cos(a),1.131*sin(a),.173,.052,.036,8)
  }
  return b.geometry()
}

function cord(lit){
  const b=new Model()
  b.cyl(navy,0,-.5,0,.083,.079,1,null,9)
  b.cyl(lit?jade:vermilion,0,-.5,.038,.069,.068,1,null,9)
  for(let k=1;k<13;k++)b.cyl(lit?mint:honey,0,-k/13,.013,.103,.098,.025,null,9)
  return b.geometry()
}
function clasp(){
  const b=new Model()
  b.cyl(brass,0,.29,.012,.161,.197,.341,null,12)
  disc(b,navy,0,0,0,.314,.231,16)
  disc(b,gold,0,0,.118,.249,.13,15)
  disc(b,honey,0,0,.201,.142,.079,15)
  b.ring(navy,0,-.047,.176,.384,.047,-PI*.41,19,7,PI*.81)
  return b.geometry()
}

export class SwingArt{
  constructor(scene){this.root=group(scene)}
  build(){
    const groupRoot=this.root
    this.fleet=new SkyFleet(groupRoot)
    const cords=[cord(false),cord(true)]
    const hook=clasp()
    const rims=[starRing(false),starRing(true)]
    const emblem=new Model()
    star(emblem)
    const core=emblem.geometry()
    this.actors=[0,1].map(()=>{
      const cable=group(groupRoot),ring=group(groupRoot)
      const line=mesh(cable,cords[0],0,0,0,artTwo)
      const clip=mesh(cable,hook,0,0,0,artTwo)
      const hoop=mesh(ring,rims[0],0,0,0,artTwo)
      const face=mesh(ring,core,0,0,.063,artTwo)
      return {cable,ring,cords,rims,line,clip,hoop,face}
    })
    clearShapes()
  }
  place(i,o,shift,lift,m,r,fx,reduced){
    const {cable,line,clip,hoop,ring,face,rims,cords}=this.actors[i]
    const t=r.t
    this.fleet.place(i,o?.make,shift,o?.top+lift,t,reduced)
    cable.visible=ring.visible=!!o
    if(!o)return
    const held=!i&&!m.flight&&!m.returning&&m.grab
    const lit=!!(!i&&(m.lit||m.flight?.valid))
    const x=o.reach+shift,y=targetY(o,t)+grip+lift
    const raise=i?ramp(.379,.917,m.pan):ramp(.168,.738,t-m.a.start)
    const done=!i&&m.returning?ramp(0,.29,t-m.last):0
    const scale=raise*(1-done)
    ring.position.set(x,y,-.128)
    ring.scale.setScalar(scale*(lit?1.135:1))
    ring.visible=scale>.02
    face.rotation.z=reduced?0:.138*sin(3.72*t+o.phase)
    face.rotation.y=reduced?0:.193*sin(4.5*t+o.phase)
    face.scale.setScalar(.773)
    hoop.rotation.z=reduced?0:.97*t
    hoop.geometry=rims[Number(lit)]
    if(scale>.421)fx.starCircle(x,y,t,lit,scale,reduced)
    // The loose end follows the swinging shackle, then reels back up to
    // the gondola. While attached, the line always ends at the saddle.
    const active=!i&&m.active
    const dx=active&&!m.flight?m.x:swingX(o,active?m.angle:o.from)
    const dy=o.top-grip-(active&&!m.flight?r.y:swingY(o,active?m.angle:o.from))
    const retract=active&&m.flight?ramp(.016,.611,t-m.flight.at):0
    const w=hypot(dx,dy)*(1-.913*retract)
    cable.position.set(shift,o.top+lift,-.704)
    cable.rotation.z=atan2(dx,dy)*(1-retract)+retract*.23*sin(11.39*t)
    line.scale.y=w
    line.geometry=cords[Number(lit&&held)]
    line.scale.x=lit&&held?1.52:1
    if(lit&&held)fx.shine(shift,o.top+lift,-.293,2.516,0x09ff73,t)
    clip.position.y=-w
    if(held&&m.active&&m.forecast&&m.forecast.vy>-3.794)fx.parabola(m.x,r.y+grip,m.forecast,o.gravity,lit,t)
  }
  update(r,lens,fx,reduced){
    const a=r?.course.crossing,m=r?.local
    this.root.visible=m?.id==='sling'
    if(a?.decided&&a.kind==='sling'&&r.t>=a.start-3.061&&r.t<a.end){
      // Prepare just one new mesh per frame on the approach.
      if(!this.fleet)this.build()
      else{
        const o=a.ropes.find(o=>!this.fleet.cache.has(o.make))
        if(o)this.fleet.prepare(o.make)
      }
    }
    if(!this.root.visible)return
    if(!this.fleet)this.build()
    const rise=1-ramp(.046,.694,r.t-a.start)
    const exit=1-ramp(.14,.99,a.end-r.t)
    const lift=(rise+exit)*(lens.units*.559+1)
    const dist=m.returning?.distance||0
    const current=m.current
    this.place(0,current,-m.pan*dist,lift,m,r,fx,reduced)
    const next=m.returning&&a.ropes[m.index+1]
    // The next ship descends from beyond the top of the view during the
    // glide. At handoff, both actor slots have identical transforms.
    const incoming=next?(1-ramp(.011,.698,m.pan))*(lens.units*.569+1):0
    this.place(1,next,dist*(1-m.pan),incoming,m,r,fx,reduced)
  }
}
