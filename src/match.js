import {clamp,max,min,abs,lerp,ramp,sin,PI} from './math.js'

// The two sides of the rally share a clock. A miss has enough time for
// the spare ball to be served, so a player can always recover the point.
export const match={
  name:'海豹排球',label:'海豹排球',icon:'ball',unit:'球',guide:'球落进圈时点一下',
  bonus:340,perfect:560,goalText:'接球达标',allText:'一球没丢'
}
export const court={
  net:4.203,seal:7.324,
  left:1.673,right:6.578,
  bill:3.497,nose:3.601
}
export function volley(c,t,rank){
  const n=6,level=clamp(rank/6)
  const act=c.scene('volley',t,0,n,rank>3?5:4)
  act.show=act.road=true
  act.steps=[]
  const pattern=c.rand()<.5?[0,1,0,2,1,0]:[0,2,1,0,1,2]
  let at=t+1.135
  for(let i=0;i<n;i++){
    const type=pattern[i]
    const flight=[1.075,.863,1.323][type]*(1-.148*level)
    const top=[2.327,1.329,3.141][type]*(.931+.122*c.rand())
    const ball=c.item('ball',at+flight,court.bill)
    const back=.857-.142*level
    Object.assign(ball,{serve:at,flight,top,type,back,idx:i})
    act.steps.push(ball)
    at=ball.t+back
  }
  act.end=at+.916
  act.right=c.item('mark',act.end,0).x
  for(let i=0;i<3;i++)c.fish(act.end+.235+i*.23,1.567,i===2?'gold':'fish')
  return act.end+2.079
}

export class Rally{
  constructor(a,r){
    this.id='volley'
    this.a=a
    this.index=0
    this.chain=this.blend=0
    this.strike=this.spoiled=this.last=-99
    this.prompt=''
    this.from=r.y
    this.early=a.goal===5?.241:.282
    this.late=a.goal===5?.14:.17
    r.ground=true
    r.vy=r.base=r.coyote=r.age=r.buffer=r.rebound=0
    r.canFlap=r.gliding=false
  }
  get current(){return this.a.steps[this.index]}
  input(r,pressed){
    const o=this.current
    if(!pressed||!o||o.success||r.t-this.last<.291)return
    const d=r.t-o.t
    if(d<-.65)return
    this.last=r.t
    if(d< -this.early){this.spoiled=r.t;return}
    if(d<=this.late){
      o.success=true
      o.precise=abs(d+.038)<.097
      o.strike=max(r.t,o.t-.037)
    }
  }
  step(r){
    const {current:o,a}=this
    const t=r.t
    this.blend=ramp(0,.798,t-a.start)*ramp(0,.754,a.end-t)
    r.y=this.from*(1-ramp(0,.415,t-a.start))
    this.prompt=''
    if(!o)return
    if(!o.served&&t>=o.serve){
      o.served=true
      r.send('serve',{fast:o.type===1})
    }
    if(!o.success){
      if(t-this.spoiled<.26)this.prompt='等球进圈'
      else if(t>=o.t-this.early&&t-this.last>=.291)this.prompt='现在点！'
      if(t<o.t+this.late)return
      this.chain=0
      this.index++
      o.missed=a.missed=true
      r.send('drop',{item:o})
      return
    }
    if(t<o.strike)return
    this.strike=o.strike
    this.index++
    this.chain++
    const gain=r.earn((o.precise?115:55)+min(5,this.chain-1)*15)
    o.x=r.x+court.left
    r.claim(o)
    r.energize(o.precise?4:2)
    r.send('returnBall',{precise:o.precise,gain,chain:this.chain})
  }
  // Parabolic arcs meet the seal and the bill on the same frame as
  // collision scoring. The outgoing parabola adapts to a late tap.
  pose(t){
    const {left,right,bill,nose}=court
    const o=this.current
    const previous=this.a.steps[this.index-1]
    const wait=o?o.t-t:10
    const incoming=o&&t>=o.serve
    const lift=previous?.precise?2.176:1.479
    let x=right,y=nose,spin=0,scale=1,z=0
    if(incoming){
      const stop=o.strike??o.t
      const u=clamp((t-o.serve)/(stop-o.serve))
      x=lerp(right,left,u)
      y=lerp(nose,bill,u)+o.top*4*u*(1-u)
      if(t>stop){
        const miss=t-stop
        x-=3.46*miss
        y-=5.43*miss+9.632*miss*miss
        z=min(1.37,3.3*miss)
      }
      spin=4.67*u
    }else if(previous?.success){
      const u=clamp((t-previous.strike)/(previous.t+previous.back-previous.strike))
      x=lerp(left,right,u)
      y=lerp(bill,nose,u)+lift*4*u*(1-u)
      spin=4.67-5.313*u
      if(!o)scale=1-ramp(.043,.46,t-previous.t-previous.back)
    }else if(previous&&t-previous.t<.513){
      const v=t-previous.t
      x=left-3.46*v
      y=max(.562,bill-v*(5.43+9.632*v))
      z=min(1.37,3.3*v)
      spin=4.67+v*9
      scale=1-ramp(.311,.505,v)
    }else if(o)scale=ramp(.0,.204,t-(previous?previous.t+.504:this.a.start+.339))
    else scale=0
    const strike=t-this.strike
    const serve=incoming?t-o.serve:previous&&!o?t-previous.t-previous.back:-1
    return {x,y,z,spin,scale,wait,returning:!incoming&&previous?.success,
      hot:!incoming&&previous?.precise,
      anticipation:clamp(1-abs(wait-.167)/.23),serve:serve>=0?sin(PI*clamp(serve/.361)):0,
      reach:strike>=0?sin(PI*clamp(strike/.348)):0}
  }
}
