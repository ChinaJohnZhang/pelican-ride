import {min,max,abs,clamp,lerp,cos,sin,PI,TAU,ramp,floor,spring,rng} from './math.js'

// A regatta is one self-contained, repeatable race. A number stores both the
// highest cup won in a region and the personal time for that course (in ms).
export const medals=['铜杯','银杯','金杯']
export const rivals=['冲浪龟','飞毯鳐','追光豚']
export const cupsWon=p=>(p.cups||[]).reduce((n,v)=>n+cupTier(v),0)
export const cupTier=record=>clamp(floor((record||0)/100000),0,3)
export const cupBest=record=>(record||0)%100000
export const clockTime=(ms,places=2)=>(ms*.001).toFixed(places)+' 秒'
export function regatta(data,region=data.region,gear=data,requested=null){
  const tier=clamp(requested??cupTier(data.cups?.[region]),0,2)
  const medalled=gear.medalled??(data.stars?.[gear.bike]===3)
  const tuned=gear.tuned??(medalled&&!((gear.stock??data.stock)&1<<gear.bike))
  return {tide:true,medalled,tuned,seed:31757+1091*region+4691*tier,level:0,leg:0,journey:0,
    intro:false,region,tier,style:gear.style,bike:gear.bike,stock:gear.stock,pal:0,life:3,supply:-1}
}

// Ten ramp shapes, expressed as horizontal length and vertical drop/lift.
// Each location has a rhythm, with breathers, long ramps and double crests.
// Different tiers have different layouts, but a rematch is deterministic.
const shapes=[
  [10.6,8.8,2.88], [9,7.9,2.61], [7.8,7.7,1.97], [10.6,7.4,3.37], [8.3,8.8,2.75],
  [13.2,9.7,4.02], [7.1,6.7,1.73], [11.5,6.8,2.63], [9.4,9.1,3.42], [8.3,6.9,2.33]
]
const tracks=[
  '0101132100301210', '0141041284135281', '0322032623326220', '5515850815582855',
  '3429347734923170', '0386758235736251', '2632631571571212', '5556039356052375',
  '0745088455517460', '1616263697635630', '5733285944225977', '8833115665122890', '3074652189765443'
]
export const courses=tracks.length
function waveHeight(o,x){
  if(x<o.low){
    const k=clamp((x-o.start)/(o.low-o.start))
    return o.floor+o.drop*.5*(1+cos(PI*k))
  }
  const k=clamp((x-o.low)/(o.end-o.low))
  return o.floor+o.rise*.5*(1-cos(PI*k))
}

export class TideTrack{
  constructor(trip){
    const {tier,region,seed}=trip
    this.separation=trip.echo?5.521:4.123
    const roll=rng(seed)
    const n=12+tier*3+(region>3?1:0)
    const source=tracks[region]
    const sequence=Array.from({length:n+1},(_,i)=>{
      const offset=tier===1?3:tier===2?8:0
      let j=Number(source[(i+offset)%source.length])
      if(i===0)j=0
      if(tier>0&&i>1&&i%5===2)j=tier===1?9:6
      if(tier>0&&i>1&&i%5===3)j=tier===1?0:5
      const [down,up,drop]=shapes[j]
      return [down*(1+(roll()-.5)*.078),up*(1+(roll()-.5)*.062),drop]
    })
    const waves=this.waves=[]
    let x=8.375
    this.summit=sequence[0][2]
    for(let i=0;i<n;i++){
      const [down,up,drop]=sequence[i]
      const rise=sequence[i+1][2]
      const low=x+down,end=low+up
      const lip=low+up*.187
      const ring=!!(i%3===1||i===n-1||tier&&i%3===2)
      waves.push({id:i,start:x,low,end,drop,rise,lip,floor:0,ring})
      x=end
    }
    this.last=waves[n-1].rise
    this.finish=x+8.73
    // A fixed opponent clock is independent of the player's performance.
    const target=[9.753,11.35,12.062][tier]+.0341*region
    this.target=Math.round(1000*this.finish/target)
    this.tier=tier
  }
  at(x){
    const w=this.waves
    let lo=0,hi=w.length-1
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(w[mid].end>x)hi=mid
      else lo=mid+1
    }
    return w[lo]
  }
  height(x){
    return waveHeight(this.at(x),x)
  }
  slope(x){
    const o=this.at(x)
    if(x<o.start||x>o.end)return 0
    if(x<o.low){
      const d=o.low-o.start
      return -o.drop*PI*.5/d*sin(PI*(x-o.start)/d)
    }
    const d=o.end-o.low
    return o.rise*PI*.5/d*sin(PI*(x-o.low)/d)
  }
  rival(time){
    const q=time*1000/this.target
    const a=TAU*q
    const acceleration=ramp(0,.135,q)*ramp(1,.932,q)
    const start=clamp((.37-q)*3)*ramp(0,.037,q)
    return this.finish*q+(1.136*sin(a*2)+.517*sin(a*5)+.215*sin(a*9))*acceleration-start*(1.75+this.tier*2.58)
  }
}

export class Tide{
  constructor(r){
    const track=this.track=new TideTrack(r.trip)
    this.tier=r.trip.tier
    this.region=r.region
    this.index=this.chain=this.peak=this.good=this.perfect=this.rings=this.press=this.boost=0
    this.gravity=22
    this.aim=null
    this.rivalX=this.lead=this.elapsedMs=0
    this.ticks=0
    this.inputAt=[]
    if(r.trip.echo){
      this.echo=new TideReplay(r.trip)
      this.opponentTime=r.trip.echo.time
    }else this.opponentTime=track.target
    this.won=false
    this.collected=new Set()
    r.y=r.base=track.summit
    r.speed=7.61
    r.course.destination=track.finish
    r.charge=r.guards=r.waterGuards=0
    r.canFlap=false
    this.current=track.waves[0]
  }
  input(r,pressed){
    if(this.inputAt&&this.inputAt.length<=maxInputs)this.inputAt.push(this.ticks)
    if(pressed||!this.current||this.judged||this.aim!=null)return
    const timing=(r.x-this.current.low)/r.speed
    if(this.press>.184&&timing>-.62)this.aim=timing
  }
  get prompt(){
    if(this.finished)return ''
    if(!this.current)return ''
    if(this.now)return '松手！'
    if(this.needPress)return '下坡按住'
    if(this.index<2)return this.judged?'下一道浪再按':'下坡按住 · 黄线松手'
    if(this.down&&this.judged)return '上坡松手'
    return ''
  }
  takeoff(r,o){
    this.judged=true
    const t=this.aim
    const precise=.152-this.tier*.016-this.region*.0013
    const lenient=precise*1.516+.103
    const quality=t==null?0:abs(t)<=precise&&this.press>=.502?2:abs(t)<=lenient&&this.press>=.32?1:0
    if(quality){
      this.good++
      if(quality===2)this.perfect++
      this.peak=max(this.peak,++this.chain)
      this.boost=quality===2?.743:.5
      r.speed=min(14.6,r.speed+(quality===2?2.788:1.516)+min(.637,this.chain*.137))
      const apex=max(.451,(o.end-r.x)/r.speed)
      const height=o.rise-r.y+(quality===2?2.197:1.143)
      this.gravity=clamp(2*height/(apex*apex),17,38)
      r.vy=height/apex+apex*this.gravity*.5
      r.ground=false;r.jumps++
      r.send('jump',{launch:r.vy})
    }else this.chain=0
    const early=t!=null&&t<-lenient
    const advice=quality?'':early?'松早了':this.press<.32?'下坡要按住':'再早一点松手'
    r.send('pump',{quality,timing:t,advice,chain:this.chain})
  }
  step(r,dt){
    const lane=this.track,o=this.current
    const prevX=r.x,fall=lane.slope(prevX)
    const v=r.speed
    r.time+=dt
    r.t=r.time
    this.down=r.down
    if(o&&r.down&&!this.judged&&r.x>=o.start&&r.x<o.low){
      this.press=clamp(this.press+v*dt/(o.low-o.start))
    }
    const incline=r.ground?fall:0
    const pedal=(r.ground?7.35:9.15)
    const drag=(pedal-v)*(r.ground?.881:.572)
    const gravity=-incline*(r.down?12.192:2.694)
    const friction=r.down&&incline>=0&&r.ground?2.659:0
    r.speed=clamp(v+dt*(gravity+drag-friction),5.18,14.6)
    r.x+=(v+r.speed)*.5*dt
    if(o&&!this.judged&&r.x>=o.lip)this.takeoff(r,o)
    if(!r.ground){
      r.vy-=dt*(this.gravity+(r.down?27.24:0))
      r.y+=r.vy*dt
      if(r.y<=lane.height(r.x)){
        r.ground=true
        r.send('land',{fall:Math.abs(r.vy)})
      }
      if(o?.ring&&!this.collected.has(o.id)&&prevX<o.end&&r.x>=o.end&&r.y>o.rise+1.641){
        this.collected.add(o.id)
        this.rings++
        r.speed=min(14.6,r.speed+1.991)
        this.boost=max(.411,this.boost)
        r.send('pearl',{wave:o})
      }
    }
    if(o&&r.x>=o.end){
      this.current=lane.waves[++this.index]
      this.aim=null
      this.judged=false
      this.press=0
    }
    r.base=lane.height(r.x)
    if(r.ground){
      r.y=r.base
      r.vy=0
    }
    this.boost=max(0,this.boost-dt)
    r.hot=spring(r.hot,clamp(this.boost*2.1),12,dt)
    r.gliding=!r.ground&&!r.down
    const wave=this.current
    const seconds=wave?(wave.low-r.x)/r.speed:10
    this.now=!!wave&&!this.judged&&r.down&&seconds<.211
    this.needPress=!!wave&&!this.judged&&!r.down&&this.aim==null&&wave.start-r.x<1.524&&seconds>.193
    this.ticks++
    if(this.echo){
      this.echo.step(dt)
      this.rivalX=this.echo.body.x
    }else this.rivalX=lane.rival(r.time)
    this.lead=(min(lane.finish,r.x)-min(lane.finish,this.rivalX))*1.5
    r.meters=floor(min(lane.finish,r.x)*1.5)
    r.zone=floor(r.meters/90)+r.region
    if(r.x<lane.finish)return
    this.elapsedMs=Math.round((r.time-(r.x-lane.finish)/r.speed)*1000)
    this.ahead=this.elapsedMs<this.opponentTime
    this.won=r.trip.duel?this.ahead:this.elapsedMs<lane.target
    this.finished=true
    r.arrived=r.dead=true
    r.down=false
    r.reason='finish'
    r.send('over',{reason:r.reason})
  }
}

// Keep edge transitions (including a release and a press in the same tick)
// so a replay handles pauses exactly as the live rider did. Rendering never
// changes the input clock. Each run gets its own completely fresh rival.
export const maxInputs=384
export class TideReplay{
  constructor(source){
    this.keys=source.echo.keys
    this.index=0
    const trip={...source,echo:null,duel:null}
    const r=this.body={trip,region:trip.region,course:{},ground:true,
      down:false,gliding:false,dead:false,t:0,time:0,x:0,y:0,vy:0,hot:0,jumps:0,
      land:100,jump:100,send(type){if(type==='land'||type==='jump')this[type]=0}}
    r.tide=new Tide(r)
    r.tide.inputAt=null
  }
  step(dt){
    const r=this.body
    if(r.dead){
      r.x=Math.min(r.tide.track.finish+9,r.x+r.speed*dt)
      r.y=r.base=r.tide.track.last
      r.ground=true
      return
    }
    const {keys}=this
    while(this.index<keys.length&&keys[this.index]===r.tide.ticks){
      r.down=!r.down
      r.tide.input(r,r.down)
      this.index++
    }
    r.land+=dt
    r.jump+=dt
    r.tide.step(r,dt)
  }
}
