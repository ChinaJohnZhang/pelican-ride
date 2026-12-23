import {sin,cos,abs,clamp,min,max,ramp,lerp,PI,rng,spring} from './math.js'

export const sling={label:'空中飞索',bonus:390,perfect:840,goalText:'冲刺充满',allText:'三星全收',icon:'badge',unit:'颗星',guide:'按住摆荡 · 变绿松手'}
// The sky fleet is gradually encountered along the main postal route.
export const fleetAt=(p,show)=>show%2!==1||p.mileage<12500?0:p.mileage<120000?1:p.mileage<420000?2:3
export const grip=1.834
const stride=2.923
export function connect(a,seed){
  a.kind='sling'
  a.n=3;a.goal=2
  const random=rng(seed^0x63742a3)
  const fleet=a.fleet
  a.ropes=Array.from({length:a.n},(_,i)=>{
    const make=i?1+Math.floor(fleet*random()):fleet
    const length=(make===1?5.471:make===2?5.082:6.088)+(random()-.5)*.47
    const from=-.902+(random()-.5)*.097
    const gravity=(make===1?20.416:make===2?22.386:18.968)*(1+.021*random())
    const low=.538+random()*.361
    const reach=-length*sin(from)+.391
    const clearance=make===1?1.061:make===2?1.054:1.097
    const t=a.start+.687+i*stride
    return {id:a.id*16+i,t,make,length,gravity,from,low,reach,clearance,top:low+length+grip,
      goal:(make===3?1.597:1.347)+low+(random()-.5)*.221,drift:make===1?0:make===2?.143:.267,phase:random()*2*PI}
  })
}
export const targetY=(o,t)=>o.goal+o.drift*sin((t-o.t)*3.749+o.phase)
export const swingX=(o,angle)=>o.length*sin(angle)
export const swingY=(o,angle)=>o.low+o.length*(1-cos(angle))

// Predict the very same parabola used in flight. No random aim offset or
// timing grade is applied once the rider releases the line.
function arc(o,x,y,vx,vy,at){
  const duration=(o.reach-x)/max(.01,vx)
  const height=y+(vy-o.gravity*duration*.5)*duration
  const dy=height-targetY(o,at+duration)
  return {duration,dy,clear:duration>0&&duration<=.484&&abs(dy)<=o.clearance}
}

export class Swing{
  constructor(a,r){
    this.a=a;this.id='sling'
    this.index=0
    this.x=this.turn=this.blend=this.pan=this.lean=0
    this.last=-20
    this.t=r.t
    this.reset(r,a.start,0,r.y)
    r.buffer=r.coyote=r.rebound=r.age=r.vy=r.base=0
    r.ground=r.canFlap=false
    r.gliding=true
  }
  get current(){return this.a.ropes[this.index]}
  reset(r,at,x,y){
    const o=this.current
    this.join={at,x,y}
    this.caught=this.prompted=this.canceled=this.late=this.engaged=false
    this.angle=o.from;this.angular=.053
    this.flight=this.forecast=null
    this.grab=false
    this.active=false
    this.lit=false
    this.pan=0
    this.waiting=false
  }
  get prompt(){
    if(this.canceled)return '按住继续'
    if(this.returning){
      if(this.index<2&&this.t-this.last<.703&&!this.caught&&this.engaged)return this.late?'早点松手':'等变绿再松'
      if(this.index===2)return ''
      return this.waiting?'':'按住下一根'
    }
    if(this.flight)return ''
    if(this.lit)return '松手摘星！'
    if(!this.active&&!this.index)return sling.guide
    return this.grab?'变绿松手':'按住摆荡'
  }
  cancel(){if(this.grab&&!this.returning&&!this.flight)this.canceled=true}
  input(r,down){
    if(this.returning){this.waiting=down;return}
    if(this.flight)return
    if(down){this.canceled=false;this.grab=true}
    else if(this.canceled)return
    else if(!this.active)this.grab=false
    else if(this.grab)this.release(r,true)
  }
  release(r,intentional){
    const o=this.current
    const vx=o.length*cos(this.angle)*this.angular
    const vy=o.length*sin(this.angle)*this.angular
    const prediction=arc(o,this.x,r.y,vx,vy,r.t)
    const duration=min(.492,max(.061,prediction.duration))
    this.flight={at:r.t,x:this.x,y:r.y,vx,vy,duration,valid:intentional&&prediction.clear,dy:prediction.dy}
    this.late=!intentional&&this.grab||this.angle>.659
    this.lit=false
    r.send('detach',{lit:this.flight.valid})
  }
  finish(r){
    const f=this.flight,o=this.current
    this.caught=o.caught=f.valid
    this.last=r.t
    const next=this.a.ropes[this.index+1]
    const finish=next?.t??this.a.end-.042
    const to=next?swingX(next,next.from):0
    const height=next?swingY(next,next.from):0
    this.returning={finish,x:this.x,y:r.y,to,height,delta:max(.4,finish-r.t),distance:o.reach-to+1.386}
    this.grab=false
    this.waiting=r.down
    const item={id:o.id,x:r.x+o.reach,y:targetY(o,r.t)+grip,type:'star',sling:true}
    if(f.valid){
      const center=abs(f.dy)<.289
      const gain=r.earn(center?460:280)
      r.energize(3)
      r.send('snare',{center,gain,item})
      r.claim(item)
      if(r.haul===this.a.goal){
        if(r.rush)r.bankedCharge=true
        else r.energize(r.need)
      }
    }else{
      r.combo=0;r.pathMissed=true
      r.send('miss',{item})
    }
  }
  step(r,dt){
    const t=this.t=r.t,{start,end}=this.a
    this.blend=ramp(0,.713,t-start)*ramp(.01,.722,end-t)
    const last=this.returning
    if(last){
      const u=clamp((t-this.last)/last.delta)
      this.pan=ramp(0,1,u)
      this.x=lerp(last.x,last.to,this.pan)+.773*sin(PI*u)
      r.y=lerp(last.y,last.height,this.pan)+.987*sin(PI*u)
      this.lean=spring(this.lean,-.104*sin(PI*2*u),8.917,dt)
      r.gliding=true
      if(t>=last.finish&&this.index+1<this.a.n){
        this.index++
        this.returning=null
        this.reset(r,t,this.x,r.y)
      }else return
    }
    const o=this.current
    if(r.down&&!this.flight){this.grab=true;this.canceled=false}
    if(t<o.t){
      const f=ramp(this.join.at,o.t,t)
      this.x=lerp(this.join.x,swingX(o,o.from),f)
      r.y=lerp(this.join.y,swingY(o,o.from),f)
      this.lean=.132*f
      return
    }
    this.active=true
    if(this.grab)this.engaged=true
    const f=this.flight
    if(f){
      const u=min(f.duration,t-f.at)
      this.x=f.x+u*f.vx
      r.y=max(.041,f.y+f.vy*u-.5*o.gravity*u*u)
      this.lean=spring(this.lean,clamp((f.vy-u*o.gravity)*.053,-.285,.25),11.435,dt)
      r.gliding=true
      if(u>=f.duration||r.y<=.042)this.finish(r)
      return
    }
    // Symplectic Euler integration, driven by the same 120 Hz clock as the
    // wheels. The horizontal and vertical launch speeds are the tangent.
    const d=t-o.t
    this.angular-=o.gravity*sin(this.angle)*dt/o.length
    this.angle+=this.angular*dt
    this.x=swingX(o,this.angle)
    r.y=swingY(o,this.angle)
    r.gliding=false
    const vx=o.length*cos(this.angle)*this.angular
    const vy=o.length*sin(this.angle)*this.angular
    const predict=this.forecast=arc(o,this.x,r.y,vx,vy,t)
    this.forecast.vx=vx;this.forecast.vy=vy
    this.lean=this.angle*.213
    this.lit=this.grab&&predict.clear
    if(this.lit&&!this.prompted){
      this.prompted=true
      r.send('green')
    }
    if(this.canceled&&d>.928)this.canceled=false
    if(!this.grab&&d>=.696||this.angular<=.081&&d>.528||d>1.803)this.release(r,false)
  }
}
