import {max,min,abs,clamp,lerp} from './math.js'

// The pad launches automatically. Each whale gives exactly one timing
// opportunity. A missed beat still propels the rider to the next whale.
export const BREATHE=.323,GRACE=.13,DECK=.267
export class Surf {
  constructor(act){
    this.act=act
    this.beat=-1
    this.last=act.kick
    this.next=act.kick
    this.armed=null
    this.attempt=null
    this.height=0
    this.flash=0
    this.low=DECK
  }
  input(t){
    if(this.beat<0||this.beat>=this.act.n||this.attempt!=null)return
    const delta=t-this.next
    // A tap is scored at the leading edge. Do not turn an early hold
    // or a stream of random taps into a guaranteed perfect landing.
    if(delta<-.632||delta>GRACE)return
    this.attempt=delta
    if(delta>=-BREATHE)this.armed=Math.abs(delta)<=.118?2:1
  }
  step(r,dt){
    const {kick,n,pod}=this.act
    const t=r.t
    this.flash=max(0,this.flash-dt)
    if(this.beat<0){
      if(t<kick)return false
      this.beat=0
      const pad=r.course.springs.find(o=>o.auto&&abs(kick-o.t)<.001)
      if(pad)pad.off=true
      this.height=4.385
      this.low=max(r.y,DECK)
      this.next=pod[0].t
      r.ground=r.canFlap=false
      r.coyote=r.base=r.buffer=r.rebound=0
      r.jumps++
      r.send('jump',{launch:16})
    }
    if(this.beat<n&&t>=this.next){
      if(!this.armed&&t-this.next<GRACE){
        r.y=DECK
        r.vy=0
        r.gliding=false
        return true
      }
      const whale=this.act.pod[this.beat]
      whale.done=t
      whale.power=this.armed||0
      this.height=this.armed===2?5.289:this.armed===1?4.474:1.993
      this.flash=.344
      this.low=DECK
      this.last=t
      this.beat++
      this.next=pod[this.beat]?.t??this.act.end
      let gain=0
      if(this.armed){
        r.sprays++
        if(this.armed===2)r.timed++
        gain=r.earn((this.armed===2?(r.style===12?380:180):95)+(r.pal===4?80:0))
        r.claim(whale)
      }else{
        r.combo=0
        r.send('miss',{item:whale})
      }
      r.jumps++
      if(whale.power===2&&r.pal===18){
        if(r.rush)r.bankedCharge=true
        else r.energize(r.need)
      }
      r.send('bounce',{item:whale,power:whale.power,gain})
      this.armed=this.attempt=null
    }
    const d=this.next-this.last
    const f=clamp((t-this.last)/d)
    const end=this.beat===n?0:DECK
    const y=lerp(this.low,end,f)+4*f*(1-f)*this.height
    r.age=t-this.last
    r.y=min(8.39,y)
    r.vy=(4*this.height*(1-2*f)+end-this.low)/d
    r.gliding=f<.775
    return true
  }
}
