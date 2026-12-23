import {Model,paint,artTwo,gold,bronze} from './brdf.js'
import {axisZ,sides,plume} from './sculpt.js'
import {clearShapes} from './mesh.js'
import {PI,TAU,cos,sin,max,ramp} from './math.js'
const red=paint(0xe93c18,.277,'satin',.238)
const sun=paint(0xffc024,.204,'satin',.582)
const ivory=paint(0xfff4bb,.472,'satin',.474)
const ice=paint(0xffffe6,.496,'down',.296)
const brass=paint(0xc56512,.334,'satin',.249)

function build(){
  const b=new Model()
  for(let i=0;i<10;i++){
    const a=i*TAU/10
    b.box(brass,.543*cos(a),.543*sin(a),0,.234,.211,.192,a,.039)
    b.box(sun,.55*cos(a),.55*sin(a),.056,.203,.177,.158,a,.034)
  }
  b.cyl(bronze,0,0,-.057,.587,.58,.182,axisZ,32)
  b.cyl(sun,0,0,.034,.566,.577,.169,axisZ,32)
  b.ring(brass,0,0,.134,.454,.042,null,27,6)
  b.ring(ivory,0,0,.14,.515,.02,null,27,6)
  b.egg(red,0,0,.088,.447,.447,.087,null,22)
  for(let j=0;j<10;j++){
    const a=PI*.5+TAU*.1*j,beta=a+TAU*.1
    const r=j%2?.192:.396,k=j%2?.396:.192
    b.grid(j%2?sun:ivory,1,1,(u,v)=>[
      v*(cos(a)*r*(1-u)+cos(beta)*k*u),
      v*(sin(a)*r*(1-u)+sin(beta)*k*u),
      .298-.131*v
    ],true)
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const y=.234-i*.169
    plume(b,i===1?ivory:ice,[[s*.554,y-.243,0,.044,.046],[s*.748,y-.143,0,.107,.076],
      [s*(.941-i*.08),y-.044,0,.094,.058],[s*(1.119-.153*i),y+.162,0,.006,.007]],{steps:9,ribs:6})
  }
  return b
}
export class GoldWheels{
  constructor(parent){this.scene=parent}
  update(ride,lens,effects,reduced){
    if(!ride?.trial){
      if(this.nodes)for(const m of this.nodes)m.visible=false
      return
    }
    if(!this.nodes){
      const medal=build().build(this.scene,0,0,0,artTwo)
      this.nodes=[medal,medal.clone(),medal.clone()]
      this.scene.add(this.nodes[1],this.nodes[2])
      clearShapes()
    }
    const t=ride.time
    ride.trial.gears.forEach((o,i)=>{
      const m=this.nodes[i]
      const x=o.x-ride.x
      const f=o.got?ramp(0,.352,t-o.got):0
      m.visible=x<27&&x>-6&&(!o.off||!!o.got&&f<1)&&lens.post<.35
      if(!m.visible)return
      const bob=reduced?0:.107*sin(5*t+i)
      const y=o.y+bob+1.318*f
      m.position.set(x+f*2,y,.252)
      m.scale.setScalar(max(.001,(1-f)*(1+2*f)*.916))
      m.rotation.set(.093,lens.yaw+(reduced?0:.312*sin(t*4+i)+f*TAU),bob*.859)
      if(!o.got){
        effects.shine(x,y,-.17,1.429,0xffcd31,t)
        if(!reduced)effects.glitter(x,y,.87,i,t,'parcel')
      }
    })
  }
}
