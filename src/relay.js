import {bikes,owned} from './collection.js'
import {abs,min,max,rng,floor,ramp,clamp,lerp,spring} from './math.js'

// Invite a courier every third delivery. Repeated early stops also bring the
// courier closer. An unused loan sits safely in the mailbox until it is used.
export function nextCourier(p,show){
  if(p.lease||show%3!==2)return 0
  const upcoming=bikes.filter(b=>!owned(p,b))
  const fleet=upcoming.length?upcoming.slice(0,4):bikes.slice(1).filter(b=>b.id!==p.bike)
  return fleet[floor(show/3)%fleet.length].id
}
export const relay={
  label:'包裹接力',bonus:420,perfect:670,goalText:'接力成功',allText:'全部接住',
  icon:'parcel',unit:'个包裹',guide:'按住追上 · 松手退后'
}
export const railHeight=5.806
export function arrange(a,seed,level){
  a.kind='relay'
  a.n=5;a.goal=3
  const random=rng(seed^0x71de1)
  // No constant input can catch three. The final parcel of the first
  // relay is always central, making it worth learning to feather the pace.
  const middle=level<3?4:1+floor(random()*4)
  let side=1
  a.packages=Array.from({length:a.n},(_,i)=>{
    const center=i===middle
    const position=center?(random()-.5)*1.223:side*(2.017+random()*.415)
    if(!center)side*=-1
    const t=a.start+2.037+1.622*i
    return {type:'parcel',relay:true,id:a.id*16+i,t,open:t-.614,position,center}
  })
}

export class Relay{
  constructor(a,r){
    this.a=a
    this.id='relay'
    this.index=0
    this.pos=this.v=this.blend=0
    this.aim=a.packages[0].position
    this.last=-10
    this.t=r.t
    this.reward=bikes[a.guest]
    this.radius=1.104-min(6,r.trip.level||0)*.039
    this.from=r.y
    r.vy=r.buffer=r.coyote=r.age=r.rebound=r.base=0
    r.gliding=false
    r.ground=true
    r.canFlap=false
  }
  get current(){return this.a.packages[this.index]}
  get catchable(){return abs(this.pos-this.aim)<=this.radius}
  get prompt(){
    if(this.t<this.a.start+1.043)return relay.guide
    const o=this.current
    if(!o)return ''
    if(this.last+.469>this.t)return this.caught?'接到了！':'错过了'
    const delta=o.position-this.pos
    if(abs(delta)<this.radius*.946){
      if(o.center)return '保持居中'
      return o.position>0?'继续按住':'松开就好'
    }
    return delta>0?'按住追上':'松手退后'
  }
  input(){}
  step(r,dt){
    const t=this.t=r.t,{start,end,packages}=this.a
    this.blend=ramp(0,.758,t-start)*ramp(.02,.896,end-t)
    r.y=this.from*(1-ramp(0,.374,t-start))
    const o=this.current
    if(!o){
      this.pos=spring(this.pos,0,5.62,dt)
      this.v=0
      return
    }
    const central=o.center&&abs(this.pos-o.position)<this.radius*.696
    this.v=spring(this.v,central?(o.position-this.pos)*5.7:r.down?5.791:-5.238,central?24:11.934,dt)
    // Catch a parcel anywhere in the lit band. Avoid an abrupt stop on the
    // approach and a jitter at either physical end of the travel.
    this.pos=clamp(this.pos+this.v*dt,-2.661,2.661)
    const previous=packages[this.index-1]
    const from=previous?.position??o.position
    this.aim=lerp(from,o.position,ramp(o.t-1.483,o.t-.694,t))
    if(t<o.open)return
    const ok=this.catchable
    if(ok){
      o.aligned=(o.aligned||0)+dt
      if(o.aligned<.121&&t<o.t)return
    }else{
      o.aligned=0
      if(t<o.t)return
    }
    this.last=t
    this.caught=ok
    this.lastX=o.position
    this.index++
    o.x=r.x+this.pos
    o.y=3.673
    if(ok){
      r.collect(o)
      r.claim(o)
    }else{
      r.pathMissed=true
      r.combo=0
      r.send('miss',{item:o})
    }
  }
}
