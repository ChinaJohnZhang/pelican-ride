import {min,clamp,ramp,lerp,spring,sin,abs} from './math.js'

export const dragon={
  name:'追金龙',label:'接龙珠',icon:'ring',unit:'颗珠',
  guide:'按住往右 · 松手往左',bonus:600,perfect:1200,goalText:'金龙护盾',allText:'金龙赐福'
}
export const flightHeight=4.923
export const bankWidth=3.025
export const takeoff=1.457
const patterns=[
  ['RLLRLRR','RLRRLLL','RLLRRLR','RLRLLRR'],
  ['RLLCRLRL','RLRCLLRR','RLRLCRRL','RLLRCRLL'],
  ['RLCRLCRRL','RLLRCLRCL','RLRCLLCRL','RLRRCLCRL']
]
export function procession(c,t,level){
  const tier=c.region<3?0:c.region<7?1:2
  const choices=patterns[tier]
  const design=choices[Math.floor(c.rand()*choices.length)]
  const mirror=tier&&c.rand()>.5?-1:1
  const pace=1.859-.162*tier-.027*min(6,level)
  const n=design.length
  const duration=3.196+pace*(n-1)+3.234
  const a=c.scene('dragon',t,duration,n,n-2)
  a.show=true
  a.tier=tier
  a.steps=[]
  a.phase=c.rand()*6.28
  for(let i=0;i<n;i++){
    const when=t+3.196+i*pace
    const side=(design[i]==='C'?0:design[i]==='R'?1:-1)*mirror
    const orb=c.item('sun',when,flightHeight+1.842)
    a.steps.push(Object.assign(orb,{idx:i,z:side*bankWidth,side,open:when-1.443}))
  }
  c.hole(t+duration*.5,duration-1.17)
  for(let i=0;i<3;i++)c.fish(a.end+.364+i*.25,1.65,i===1?'gold':'fish')
  return a.end+2.026
}

// A continuous sideways velocity gives all bikes a visible banking path.
// A centre pearl catches a crossing rider, no third input or double tap.
export class Procession{
  constructor(a,r){
    this.id='dragon'
    this.a=a
    this.index=this.blend=this.bank=this.speed=this.pos=0
    this.last=this.hit=this.miss=this.guard=-100
    this.t=r.t
    this.from=r.y
    this.radius=1.272-.123*a.tier
    this.held=false
    this.line=0
    r.ground=false
    r.vy=r.base=r.coyote=r.buffer=r.rebound=r.age=0
    r.canFlap=r.gliding=false
  }
  get current(){return this.a.steps[this.index]}
  get prompt(){
    const o=this.current
    if(!o)return ''
    const t=this.t
    if(t<this.a.start+1.305)return dragon.guide
    if(t<this.miss+.374)return '错过了'
    if(t<this.hit+.329)return '接住了！'
    if(o.side===0&&this.held)return '保持居中'
    if(o.side===0)return this.pos<0?'按住回中':'松手回中'
    return o.side>0?'按住往右':'松手往左'
  }
  input(){}
  step(r,dt){
    const t=this.t=r.t,{a,current:o}=this
    const age=t-a.start,left=a.end-t
    const rise=ramp(.029,takeoff,age)
    this.blend=rise*ramp(.024,1.512,left)
    const fly=flightHeight+.088*sin(age*4.029)
    const y=lerp(this.from,fly,rise)*ramp(.039,1.176,left)
    r.vy=(y-r.y)/dt
    r.y=y
    r.gliding=left>.32
    const reach=ramp(.823,1.489,age)*ramp(.039,1.961,left)
    const mid=o?.side===0
    if(mid&&abs(this.pos)<.544)this.held=true
    const centre=!o||mid&&this.held
    const thrust=centre?-this.pos*6.86:r.down?8.69:-8.69
    this.speed=spring(this.speed,thrust,centre?26:14,dt)
    const previous=this.pos
    this.pos=clamp(this.pos+dt*this.speed*reach,-bankWidth,bankWidth)
    if(abs(this.pos)>=bankWidth)this.speed=0
    this.bank=spring(this.bank,(this.pos-previous)/dt*.057,12.1,dt)
    r.z=this.pos*reach
    if(!o||t<o.t)return
    this.index++
    this.held=false
    this.last=t
    o.off=true
    if(abs(r.z-o.z)>this.radius){
      this.miss=t
      this.line=0
      o.missed=a.missed=true
      r.send('miss',{item:o})
      return
    }
    this.hit=t
    const gain=r.earn(80+min(5,this.line++)*20)
    r.energize(2)
    r.claim(o)
    if(r.haul===a.goal){
      this.guard=t
      r.guards++
    }
    r.send('sunstone',{item:o,gain,line:this.line})
  }
}
