import {PI,abs,clamp,cos,lerp,max,min,ramp,sin} from './math.js'

// Space between each route and the centre line, in world units.
export const LANE=2.736
export function routeHeight(t){
  return 3.39+.477*sin(t*1.277)+.262*cos(t*2.31)
}

export class AirRoute{
  constructor(act,r){
    this.entered=r.y
    this.act=act
    this.blend=0
    this.xScale=1
    this.bank=0
    this.changed=act.start-1
    this.from=this.direction=this.slide=-1
    this.index=this.switches=0
    this.reach=0
    r.base=r.buffer=r.coyote=r.rebound=r.age=0
    r.ground=r.canFlap=false
  }
  change(r,side=-this.direction,automatic=false){
    if(!automatic&&r.steering)return
    if(this.direction===side||!automatic&&(r.t<this.act.start+.367||this.act.end-r.t<1.351||r.t-this.changed<.122))return
    this.switches++
    this.from=this.slide
    this.direction=side
    this.changed=r.t
    r.send('swerve',{side})
  }
  step(r,dt){
    const {act}=this
    const {t}=r
    const left=act.end-t,age=t-act.start
    this.blend=ramp(.037,1.533,age)*ramp(.043,1.559,left)
    this.xScale=1+this.blend*1.076
    const h=ramp(0,.957,age)
    this.reach=ramp(.427,1.412,age)*ramp(.157,1.416,left)
    const altitude=lerp(this.entered,routeHeight(t),h)*ramp(.035,1.24,left)
    r.vy=(altitude-r.y)/dt
    r.y=altitude
    r.gliding=left>.368
    const stop=act.posts[this.index]
    if(r.steering&&stop&&stop.t-t<.732)this.change(r,stop.side,true)
    const changing=clamp((t-this.changed)/.303)
    this.slide=lerp(this.from,this.direction,ramp(0,1,changing))
    this.bank=(this.direction-this.from)*.294*sin(PI*changing)*this.reach
    r.z=LANE*this.slide*this.reach
    if(!stop||t<stop.t)return
    this.index++
    stop.off=true
    // A deliberate last-frame switch counts. The rider's banking animation
    // catches up over the next few frames without delaying collision logic.
    if(stop.side===this.direction){
      if(r.steering)r.bikeUses++
      stop.delivered=true
      r.deliveries++
      if(r.pal===12)r.energize(5)
      r.earn(r.style===0?175:125)
      r.claim(stop)
      r.send('posted',{item:stop})
    }else{
      act.missed=true
      r.combo=0
      if(stop.hazard){
        if(r.rush>0){
          r.earn(65)
          r.send('smash',{item:stop})
        }else r.hurt('lane')
      }else r.send('miss',{item:stop})
    }
  }
}
