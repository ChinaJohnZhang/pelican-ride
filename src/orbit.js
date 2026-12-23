import {max,min,clamp,sin,cos,PI,ramp,lerp,abs,mod} from './math.js'

export const orbit={
  name:'星轨隧道',label:'摘星',icon:'badge',unit:'颗星',
  guide:'轻点转一格 · 按住连转',bonus:380,perfect:700,goalText:'星星到手',allText:'星轨全中'
}
export const radius=5.373
const angle=PI/2
export function tunnel(c,t,rank){
  const n=rank>1?7:6
  const a=c.scene('orbit',t,0,n,rank>4?n-1:n-2)
  a.show=a.road=true
  a.steps=[]
  let lane=0,time=t+1.676
  const decks=[[1,1,2,1,3,1,2],[1,2,1,1,2,2,1],[1,1,1,2,2,1,3],[1,2,1,3,1,1,2]]
  const pack=decks[Math.floor(c.rand()*(rank>3?4:3))]
  for(let i=0;i<n;i++){
    const turns=pack[i]
    lane=(lane+turns)%4
    time+=1.484+.311*turns-min(6,rank)*.066+(i?.128*c.rand():.601)
    const x=lane*angle
    const p=c.item('star',time,radius-(radius-1.752)*cos(x))
    Object.assign(p,{lane,turns,j:i,z:-(radius-1.752)*sin(x)})
    a.steps.push(p)
  }
  a.end=time+2.498
  a.right=c.item('mark',a.end,0).x
  c.hole((t+a.end)*.5,a.end-t-2.627)
  a.dock=c.holes[c.holes.length-1]
  for(let i=0;i<3;i++)c.fish(a.end+.341+i*.25,1.56,i===1?'gold':'fish')
  return a.end+2.134
}

// A tap always buys exactly one quarter turn. Holding only repeats that
// command. Steering continues to work during a boost. The wheel contact
// travels on a real circle in the YZ plane while the camera stays upright.
export class Orbit{
  constructor(a,r){
    this.a=a;this.id='orbit'
    this.last=-10;this.due=Infinity
    this.index=this.blend=this.turns=this.lane=0
    this.angle=this.velocity=this.from=0
    this.base=r.y
    this.finish=null
    this.prompt=''
    this.hit=-10
    this.lag=.221
    r.ground=true
    r.coyote=r.vy=r.base=r.age=r.buffer=r.rebound=0
    r.canFlap=r.gliding=false
  }
  get current(){return this.a.steps[this.index]}
  get need(){return this.current?mod(this.current.lane-this.lane,4):0}
  rotate(r,held){
    const t=r.t
    if(!this.current||t-this.last<.076)return
    this.turns++
    this.lane=this.turns%4
    this.from=this.angle
    this.last=t
    this.due=max(this.a.start+1.422,t)+(this.need===0?.536:held?.301:.386)
    r.send('swerve',{side:this.lane})
  }
  input(r,pressed){
    if(!pressed){this.due=Infinity;return}
    this.rotate(r,false)
  }
  step(r,dt){
    const {a,current:o}=this
    const t=r.t,left=a.end-t,age=t-a.start
    this.blend=ramp(.034,1.367,age)*ramp(.055,1.434,left)
    if(t>=this.due&&r.down&&o)this.rotate(r,true)
    const prior=this.angle
    this.angle=lerp(this.from,this.turns*angle,ramp(0,this.lag,t-this.last))*ramp(1.283,1.59,age)
    if(left<2.138){
      this.finish??=this.angle
      this.angle=lerp(this.finish,Math.round(this.finish/(2*PI))*2*PI,ramp(2.136,1.409,left))
    }
    this.velocity=(this.angle-prior)/dt
    r.y=radius*(1-cos(this.angle))+this.base*(1-ramp(0,.671,age))
    r.z=-radius*sin(this.angle)
    this.prompt=''
    if(!o)return
    const need=this.need
    if(!need&&r.down)this.prompt='松手！'
    else if(need&&age>1.378&&(this.index<2||o.t-t<1.148)){
      this.prompt=['','再点一次','再点两次','再点三次'][need]
    }else if(!need&&t-this.last>.273&&this.index===0)this.prompt='对准了！'
    if(t<o.t)return
    if(need&&t<o.t+.083)return
    this.index++
    o.off=true
    if(!need){
      this.hit=t
      o.delivered=true
      const perfect=t-this.last>.283
      const gain=r.earn(125+(perfect?85:0))
      r.claim(o)
      r.energize(perfect?4:2)
      r.send('star',{item:o,perfect,gain})
    }else{
      r.combo=0
      r.send('miss',{item:o})
    }
  }
}
