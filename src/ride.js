import {recordSplit} from './duel.js'
import {deliveryGrade,grades} from './awards.js'
import {perform} from './parade.js'
import {Festival} from './festivals.js'
import {Tide} from './tide.js'
import {Trial} from './trial.js'
import {Swing} from './sling.js'
import {Relay} from './relay.js'
import {Feast,chooseCourse} from './byway.js'
import {Order} from './orders.js'
import {AirRoute} from './air-route.js'
import {Surf} from './surf.js'
import {Course,road,velocity,METRES,LEG,ISLANDS,EVENTS,FLIGHT_CENTER} from './course.js'
import {sin,abs,min,max,floor,clamp,lerp,ramp,spring} from './math.js'

export const STEP=1/120
export const CHARGE=20
export const RUSH=2.631
export const LIMIT=16777215
export function itemHeight(o,time){
  if(o.type==='crate'||o.type==='pad')return o.y
  return o.y+(o.type==='puff'?.127:.074)*sin(time*3.7+o.id*1.45)
}
export class Ride{
  constructor(seed=1,style=0,trip=null){
    this.trip=trip
    this.course=new Course(seed,trip)
    this.initial=trip?.initial||0
    this.before=trip?.before||0
    this.bag=trip?.bag||0
    this.leg=trip?.leg||0
    this.pal=trip?.pal||0
    this.bike=trip?.bike||0
    this.bikeUses=0
    this.trial=trip?.trial?new Trial(this):null
    this.wake=this.relaunchAt=this.spark=this.ice=0
    this.bankedCharge=false
    this.gravity=this.scoop=this.extraSteam=0
    this.landingShield=this.flutter=this.flutterY=this.quake=0
    this.primed=false
    this.struck=null
    this.skimmed=null
    this.region=trip?.region||0
    this.supply=trip?.supply??-1
    this.splits=[]
    this.order=trip?.orderSpec&&!trip.duel&&!trip.daily?new Order(trip.orderSpec):null
    this.arrived=false
    this.grade=this.prizePoints=0
    this.perfects=this.stamps=this.smashed=this.precise=0
    this.received=0
    this.seed=seed
    this.style=style
    this.clockRate=1
    this.activeTime=this.time=this.t=this.x=this.y=this.vy=0
    this.age=this.buffer=this.coyote=this.protect=this.rebound=0
    this.base=0
    this.ground=true
    this.extraFlap=style===10
    this.canFlap=true
    this.down=this.gliding=this.dead=false
    this.life=trip?.life||3
    this.speed=velocity(0)
    this.score=this.bonus=this.fish=this.combo=this.bestCombo=this.rushes=0
    this.score=this.initial
    this.meters=this.zone=this.rush=this.jumps=this.flaps=0
    this.reason=''
    this.events=[]
    this.hot=0
    this.need=this.bike===1?16:CHARGE
    this.charge=style===2||style===16||this.supply===0?this.need:0
    this.rushBase=this.duration=RUSH+Number(style===13)+.5*Number(this.pal===8)+Number(this.supply===4)
    this.guards=Number(style===5||style===16)+Number(this.supply===1)+Number(this.pal===15)
    this.waterGuards=(style===1?1:style===7?2:0)+Number(this.pal===16)
    this.act=null
    this.flying=false
    this.local=this.post=this.surf=this.feast=null
    this.path=null
    this.pathWin=false
    this.pathWinAt=Infinity
    this.pathHaul=0
    this.pathMissed=false
    this.stumbleUntil=0
    this.z=this.deliveries=0
    this.sprays=this.timed=0
    this.haul=this.letters=this.hoops=this.parcels=this.crowns=0
    this.railTime=0
    this.hits=0
    this.tide=trip?.tide?new Tide(this):null
  }
  get totalMeters(){return this.before+this.meters}
  get totalFish(){return this.bag+this.fish}
  get shield(){return this.guards>0||this.waterGuards>0}
  send(type,data={}){
    const e={type,...data}
    this.events.push(e)
    if(type==='miss'&&this.act)this.act.missed=true
    if(this.order&&!this.order.done&&type!=='order')this.order.event(this,e)
  }
  takeEvents(){
    if(!this.events.length)return this.events
    const events=this.events
    this.events=[]
    return events
  }
  hold(pressed){
    if(this.dead||pressed===this.down)return
    this.down=pressed
    if(this.tide)return this.tide.input(this,pressed)
    if(this.feast)return
    if(this.local)this.local.input(this,pressed)
    else if(pressed&&this.post)this.post.change(this)
    else if(pressed&&this.surf)this.surf.input(this.t)
    else if(pressed&&!this.flying)this.buffer=.142
  }
  get steering(){return this.bike===16&&this.rush>0}
  get charged(){return this.charge===this.need&&!this.tide&&!this.feast&&this.local?.id!=='relay'&&this.local?.id!=='sling'&&this.local?.id!=='dragon'&&!this.rush&&!this.dead}
  dash(){
    if(!this.charged)return false
    this.charge=0
    if(this.bike===1)this.bikeUses++
    this.rushes++
    this.extraSteam=0
    const tight=!this.post&&!this.flying&&!this.surf&&(
      this.course.traps.some(o=>!o.off&&o.x>this.x&&o.x<this.x+3.843&&this.y<o.y+.46&&o.y<this.y+3.462)||
      this.y<.492&&this.course.holes.some(o=>o.left>this.x-.36&&o.left<this.x+2.41)
    )
    if(tight){this.precise++;this.bonus+=140}
    const extra=tight&&this.bike===7?2:0
    if(extra)this.bikeUses++
    this.rush=this.duration=this.rushBase+extra
    this.send('rush',{tight,extra})
    return true
  }
  jump(flap=false,launch=0){
    this.coyote=this.age=this.buffer=this.rebound=0
    this.y=max(this.y,this.base)
    if(flap){
      this.canFlap=this.extraFlap
      this.extraFlap=false
      this.flaps++
      if(this.bike===13)this.primed=true
      if(this.pal===9)this.earn(15)
      if(this.bike===8){
        const bolt=this.course.traps.find(o=>!o.off&&o.x>=this.x-.153&&o.x<this.x+9.5)
        if(bolt){
          this.spark=.391
          this.struck=bolt
          this.bikeUses++
          this.smash(bolt,'spark')
        }
      }
      // Even a quick second tap, before the first jump peaks, gives
      // enough lift to reach the upper deck. Holding extends the arc.
      this.vy=max(9.26,Math.sqrt(max(0,2*30.81*(min(8.47,this.base+5.78)-this.y))))
    }else this.vy=launch||11.9
    this.ground=false
    this.jumps++
    this.send('jump',{flap,launch})
  }
  recover(water){
    this.primed=false
    this.protect=2.048
    this.rebound=water?.854:.318
    this.vy=water?13:8.3
    this.y=max(this.y,-.52)
    this.age=this.buffer=this.coyote=0
    this.canFlap=true
    this.ground=false
  }
  hurt(reason){
    if(this.protect>0||this.rush>0||this.dead)return
    if(this.bike===6&&reason==='water'&&this.activeTime>=this.relaunchAt){
      this.relaunchAt=this.activeTime+20
      this.bikeUses++
      this.protect=this.wake=1.774
      this.y=this.base=this.age=this.vy=this.buffer=this.coyote=0
      this.ground=this.canFlap=true
      this.extraFlap=this.style===10
      this.send('rescue',{reason,whale:true})
      return
    }
    const water=reason==='water'&&this.waterGuards>0
    if(water||this.guards>0){
      if(water)this.waterGuards--
      else this.guards--
      this.recover(reason==='water')
      this.send('rescue',{reason})
      return
    }
    this.life--
    if(this.act?.kind==='race')this.stumbleUntil=this.t+.508
    this.hits++
    this.combo=0
    this.send('hit',{reason})
    if(this.life===0){
      this.dead=true;this.down=false;this.reason=reason
      this.send('over',{reason})
    }else this.recover(reason==='water')
  }
  earn(pts){const added=this.rush>0?pts*2:pts;this.bonus+=added;return added}
  energize(count){
    if(!this.rush&&this.charge<this.need){
      this.charge=min(this.need,this.charge+count)
      if(this.charge===this.need)this.send('ready')
    }
  }
  collect(o){
    o.off=true
    const heart=o.type==='heart'&&this.life<3
    if(heart)this.life++
    const parcel=o.type==='parcel',letter=o.type==='letter'
    const count=letter||heart?0:parcel?(this.pal===2?8:5):o.type==='fish'?1:3
    const hot=this.rush>0
    let streak=0,gain=0,restored=false
    if(count){
      this.combo++
      if(this.combo%5===0)streak=min(50,2*this.combo)
      this.bestCombo=max(this.combo,this.bestCombo)
      if(this.pal===1)this.earn(30*(floor((this.fish+count)/10)-floor(this.fish/10)))
      this.fish+=count
      gain+=this.earn((this.supply===3?20:10)*count)
      if(this.pal===7&&this.combo%20===0)streak+=200
      if(!this.bike&&this.combo%10===0){streak+=40;this.bikeUses++}
      if(this.bike===10&&this.combo%10===0){
        this.gravity=5
        this.bikeUses++
      }
      if(this.style===8)streak*=2
      this.bonus+=streak
      if(this.pal===17&&this.gliding&&o.type==='gold')gain+=this.earn(60)
    }
    if(parcel){
      this.parcels++
      if(this.bike===2&&this.parcels%2===0&&this.life<3){this.life++;this.bikeUses++;restored=true}
      gain+=this.earn(75+(this.style===6?150:0)+(this.pal===11?100:0))
    }
    if(letter){
      this.letters++
      if(this.pal===3)this.energize(3)
      gain+=this.earn(this.style===0?150:100)
      this.claim(o)
    }
    this.send('eat',{item:o,heart,count,hot,gain,chain:this.combo,streak})
    if(o.duel&&this.act?.kind==='race')this.claim(o)
    if(restored)this.send('restore')
    const more=this.style===9&&o.type==='gold'?2:0
    this.energize(count+more+(this.pal===14&&count&&this.combo%10===0?2:0))
  }
  claim(item){
    if(!this.act)return
    const evt=EVENTS[this.act.kind]
    this.haul++
    if(this.act.bonusRoute)this.pathHaul=this.haul
    this.send('claim',{item,kind:this.act.kind,haul:this.haul,goal:this.act.goal})
    if(this.haul===this.act.goal){
      if(this.act.bonusRoute){
        this.pathWin=true
        this.pathWinAt=this.t
        if(this.act.kind==='race')this.guards++
      }else this.stamps++
      const gain=evt.bonus+(this.pal===13?150:0)
      this.bonus+=gain
      const heal=this.act.kind==='chase'||this.style===14
      const healed=heal&&this.life<3
      if(this.act.kind==='chase')this.crowns++
      if(heal)this.life=min(3,this.life+1)
      this.send('success',{kind:this.act.kind,healed,gain})
    }
    if(this.haul===this.act.n){
      if(!this.act.bonusRoute)this.perfects++
      const gain=evt.perfect+(this.style===15?500:0)
      this.bonus+=gain
      if(this.pal===19&&this.life<3){this.life++;this.send('restore')}
      if(this.bike===11){
        if(this.rush)this.bankedCharge=true
        else this.energize(this.need)
        this.bikeUses++
      }
      this.send('perfect',{kind:this.act.kind,gain})
    }
  }
  stage(){
    chooseCourse(this)
    if(this.act&&this.t>=this.act.end){
      this.send('depart',{act:this.act,n:this.haul})
      if(this.flying){
        this.vy=-3.3
        this.buffer=this.age=0
        this.protect=max(.813,this.protect)
        this.canFlap=true
        this.base=0
      }
      if(this.surf||this.post||this.local||this.feast){
        this.local=this.post=this.surf=this.feast=null
        this.z=0
        this.ground=this.canFlap=true
        this.y=this.vy=this.age=this.buffer=this.base=0
        this.gliding=false
        this.send('land',{fall:8.714})
      }
      this.flying=false
      this.act=null
      this.haul=0
    }
    if(!this.act){
      const a=this.course.acts.find(v=>v.start<=this.t&&this.t<v.end)
      if(!a)return
      if(a.kind!=='chase')this.primed=false
      this.act=a;this.haul=0
      this.flying=a.kind==='sky'
      if(a.kind==='sling')this.local=new Swing(a,this)
      if(a.kind==='relay')this.local=new Relay(a,this)
      if(a.kind==='feast')this.feast=new Feast(this,a)
      if(a.local)this.local=new Festival(a,this)
      if(a.show)this.local=perform(a,this)
      if(a.kind==='post'||a.kind==='garden')this.post=new AirRoute(a,this)
      if(a.kind==='surf'){this.surf=new Surf(a);this.buffer=0}
      if(this.flying){
        this.ground=false
        this.canFlap=false
        this.base=this.buffer=this.coyote=this.rebound=0
        this.vy=4.32
      }
      this.send('act',{act:a})
    }
  }
  fly(dt){
    this.gliding=true
    const takeoff=this.t-this.act.start
    const ring=this.steering&&this.course.hoops.find(o=>!o.off&&o.owner===this.act.id&&o.x>this.x-.711)
    const target=ring?clamp((ring.y-FLIGHT_CENTER-this.y)*8.376,-13,13):takeoff<.515?5.163:this.down?6.83:-5.31
    this.vy=spring(this.vy,target,ring?19:11,dt)
    this.y+=this.vy*dt
    const bottom=.604*ramp(.0,.324,takeoff)
    if(this.y<=bottom){this.y=bottom;this.vy=max(0,this.vy)}
    if(this.y>5.989){this.y=5.989;this.vy=min(0,this.vy)}
    for(const o of this.course.hoops){
      if(o.off)continue
      const dx=o.x-this.x
      if(dx<-.72){o.off=true;this.combo=0;this.send('miss',{item:o});continue}
      if(dx>.756)break
      if(this.steering||abs(this.y+FLIGHT_CENTER-o.y)<1.473){
        if(this.steering)this.bikeUses++
        o.off=true
        this.hoops++
        this.earn((this.style===4?200:100)+(this.pal===10?80:0))
        this.claim(o)
      }
    }
  }
  cycle(dt){
    const {course,x}=this
    const water=course.holes.find(h=>x>h.left+.516&&x<h.right-.648)
    if(this.bike===5&&this.ground&&!this.base&&!this.rush&&!this.protect&&water&&water!==this.skimmed){
      this.ice=.5
      this.bikeUses++
      this.skimmed=water
    }
    if(!water)this.ice=0
    const deck=course.decks.find(h=>x>=h.left-.394&&x<=h.right+.357)
    const solid=!water||this.protect>0||this.rush>0||this.ice>0
    if(this.ground){
      if(this.base>0?deck==null:!solid){
        this.coyote=.138
        this.ground=false
        this.age=0
      }else if(this.base>0)this.railTime+=dt
    }
    if(this.coyote<=0&&!this.ground&&this.y<this.base-.03)this.base=0
    this.coyote=max(0,this.coyote-dt/this.clockRate)
    for(const o of course.springs){
      if(!o.auto&&!o.off&&abs(o.x-x)<.866&&this.y<.39&&this.vy<=0){
        o.off=true
        this.y=.273
        this.jump(false,o.power)
        this.rebound=.896
        break
      }
    }
    if(this.buffer>0){
      if(this.ground||this.coyote>0)this.jump()
      else if(this.canFlap&&this.age>.109){
        const nearFloor=this.vy<0&&((this.y<.306&&solid)||(deck&&this.y>=deck.h&&this.y-deck.h<.277))
        if(!nearFloor)this.jump(true)
      }
    }
    if(this.bike===3&&this.ground&&!this.rush&&course.traps.some(o=>o.type==='crab'&&!o.off&&
      (o.base||0)===this.base&&o.x>x&&o.x-x<min(3.61,1.011+this.speed*.223))){
      this.jump(false,12.3)
      this.bikeUses++
    }
    this.buffer=max(0,this.buffer-dt/this.clockRate)
    this.gliding=false
    if(this.ground)return
    this.age+=dt
    const held=this.down||this.rebound>0
    const glide=held&&this.age>.106&&!this.coyote
    const lastY=this.y
    if(this.vy>0)this.vy-=dt*(held?22.5:31.2)
    else if(glide&&this.y>.01){
      if(this.bike===4&&this.vy> -1.49&&this.vy-9.8*dt<=-1.49)this.bikeUses++
      this.vy=max(this.bike===4?-1.49:-2.98,this.vy-9.8*dt)
    }
    else{
      // At the tutorial fork one tap should clear the crab even when the
      // player changes their mind about the second tap. Ease only the fall
      // of a ground jump made at this bridge. A flap still flies normally.
      const fork=this.trip?.intro&&this.course.crossing
      const entry=fork&&this.canFlap&&this.t-this.age>=fork.fork-1.23&&this.t>fork.fork-.937&&this.t<fork.fork-.08
      this.vy-=dt*(entry?9.8:31.2)
    }
    this.gliding=glide&&this.y>.012
    this.y+=this.vy*dt
    if(this.y>8.918){this.y=8.918;this.vy=min(0,this.vy)}
    const above=deck&&lastY>=deck.h-.001&&this.y<=deck.h
    if(this.vy<=0&&(above||this.y<=0&&solid)){
      this.base=above?deck.h:0
      const airtime=this.age
      this.y=this.base
      if(airtime>.16)this.send('land',{fall:-this.vy,top:!!above,deck:deck?.id})
      if(this.primed){
        this.protect=max(this.protect,1)
        this.landingShield=1
        this.bikeUses++
        this.primed=false
      }
      if(this.bike===15&&airtime>.248){
        this.quake=.519
        let result=false
        for(const o of this.course.traps){
          if(o.x>x+6.136)break
          if(o.off||o.x<x-.573||o.type==='puff'||(o.base||0)!==this.base)continue
          this.smash(o,'quake')
          result=true
        }
        if(result)this.bikeUses++
      }
      this.vy=this.coyote=this.age=0
      this.ground=this.canFlap=true
      this.extraFlap=this.style===10
      this.gliding=false
      if(this.buffer>0)this.jump()
    }else if(this.y<-.46)this.hurt('water')
  }
  salvage(){
    for(const o of this.course.traps){
      const d=o.x-this.x
      if(d>11.832||this.bikeUses>=2)break
      if(o.off||o.type!=='crate'||d<0)continue
      o.off=true
      this.bikeUses++
      this.scoop=.92
      const item=this.course.item('parcel',o.t,(o.base||0)+1.865)
      this.course.pickups.push(item)
      this.course.pickups.sort((a,b)=>a.t-b.t)
      this.send('convert',{item})
    }
  }
  smash(o,source='dash'){
    this.smashed++
    this.earn((o.type==='crate'?45:25)+(this.style===11?100:0)+(this.pal===5?60:0))
    let extra=0
    if(this.bike===9&&source==='dash'&&this.rush&&this.extraSteam<2){
      extra=.5
      this.extraSteam+=extra
      this.rush+=extra
      this.duration+=extra
      this.bikeUses++
    }
    this.send('smash',{item:o,source,extra})
    o.off=true
  }
  hazards(){
    for(const o of this.course.traps){
      const d=o.x-this.x
      if(d>3)break
      if(o.off||d< -1.622)continue
      const a=abs(d)
      const crate=o.type==='crate',crab=o.type==='crab',base=o.base||0
      // The overhead track is one-way. Pass under a crab on that track
      // without a head strike when jumping over the lower obstacle.
      const high=!base||this.base>0||this.y>=base-.481
      const hit=o.training?a<.968&&this.y<.712-.213*(a/.968)**3:
        crab?high&&a<1.305&&this.y<base+.908-.279*(a/1.305)**3:
        crate?high&&a<1.486&&this.y<base+o.height-.117-.164*(a/1.486)**3:
        abs(d-.135)<1.11&&this.y+3.18>itemHeight(o,this.time)-.563&&this.y<itemHeight(o,this.time)+.538
      if(this.rush>0&&a<1.815&&high){
        this.smash(o)
      }else if(hit){
        o.off=true
        this.hurt(o.type)
        if(this.dead)return
      }
    }
  }
  grab(){
    for(const o of this.course.pickups){
      const dx=o.x-this.x
      if(dx>(this.gravity?5.6:3.648))break
      if(o.off)continue
      if(o.duel&&this.t<this.stumbleUntil&&!this.rush){
        // A crash bounces the rider into the arc of fish. Those catches
        // belong to the rival during the brief recoil, never to the player.
        if(dx<1.84){
          o.off=true
          this.pathMissed=true
          this.send('snatch',{item:o})
        }
        continue
      }
      const branch=this.course.decks.find(d=>d.h>1&&o.t>=d.start&&o.t<=d.end)
      const otherTrack=branch&&((this.y>=branch.h-.541)!==(o.y>branch.h+.5))
      if(dx< -1.145){
        if(this.bike===14&&o.type==='parcel'){
          this.flutter=1
          this.flutterY=clamp(o.y-this.y-2,-1.139,1.789)
          this.bikeUses++
          this.collect(o)
          continue
        }
        o.off=true
        if(o.duel)this.pathMissed=true
        if(o.type==='letter'&&this.act?.kind==='chase')this.act.missed=true
        if(!branch&&o.type!=='letter')this.combo=0
        continue
      }
      if(otherTrack||o.side&&this.post?.direction!==o.side)continue
      const dy=itemHeight(o,this.time)-this.y-1.981
      const bonus=o.type==='letter'||o.type==='parcel'
      const extra=this.gravity&&!bonus?3.213:!bonus?min(1.453,Number(this.style===3)*.624+Number(this.pal===6)*.387+Number(this.supply===2)*.914):0
      const near=((dx-.532)/(1.711+extra))**2+(dy/(1.437+extra+(bonus?.231:0)))**2<=1
      if(near||this.rush>0&&(!bonus||abs(dy)<2.231))this.collect(o)
    }
  }
  step(dt=STEP){
    if(this.dead)return
    if(this.tide)return this.tide.step(this,dt)
    this.time+=dt
    // A second of an earned ability remains a real second.
    const real=dt/this.clockRate
    this.activeTime+=real
    if(this.wake>0)this.wake=max(0,this.wake-real)
    if(this.ice>0)this.ice=max(0,this.ice-real)
    if(this.spark>0)this.spark=max(0,this.spark-dt)
    if(this.landingShield>0)this.landingShield=max(0,this.landingShield-real)
    if(this.flutter>0)this.flutter=max(0,this.flutter-dt*1.414)
    if(this.quake>0)this.quake=max(0,this.quake-dt)
    if(this.gravity>0)this.gravity=max(0,this.gravity-real)
    if(this.scoop>0)this.scoop=max(0,this.scoop-dt*1.337)
    // Collision recovery covers the same piece of road at every pace.
    // The comet's one-second shield is timed independently.
    this.protect=max(0,this.protect-dt,this.landingShield,this.wake)
    this.rebound=max(0,this.rebound-dt)
    if(this.rush>0){
      this.rush=max(0,this.rush-real)
      if(!this.rush){
        this.protect=max(this.protect,.741)
        this.send('coast')
        if(this.bankedCharge){
          this.bankedCharge=false
          this.energize(this.need)
        }
      }
    }
    this.hot=ramp(0,.35,min(this.rush,this.duration-this.rush))
    const factor=1+(this.surf||this.local||this.feast?0:this.post?.176:this.flying?.116:.485)*this.hot
    this.t+=factor*dt
    this.speed=factor*velocity(this.t)
    this.x=road(this.t)
    this.meters=floor(this.x*METRES)
    if(floor(this.meters/LEG)!==this.zone){
      this.zone=floor(this.meters/LEG)
      const lap=this.zone%ISLANDS.length===0
      if(lap&&!this.trip){
        if(this.zone===4)this.life=min(3,this.life+1)
        if(this.style===5)this.guards=1
      }
      this.send('island',{zone:this.zone,lap,name:ISLANDS[this.zone%ISLANDS.length]})
    }
    this.course.extend(this.t)
    if(this.bike===12&&this.bikeUses<2)this.salvage()
    this.stage()
    if(this.feast)this.feast.step(this,dt)
    else if(this.local)this.local.step(this,dt)
    else if(this.post)this.post.step(this,dt)
    else if(this.flying)this.fly(dt)
    else if(!this.surf?.step(this,dt))this.cycle(dt)
    if(!this.dead)this.hazards()
    if(!this.dead)this.grab()
    this.score=min(LIMIT,this.initial+this.meters+this.bonus)
    this.order?.tick(this,real)
    if(this.trip&&!this.trial)recordSplit(this)
    if(!this.dead&&this.trial)this.trial.step(this)
    if(!this.dead&&this.t>=this.course.finish){
      this.arrived=this.dead=true
      this.grade=deliveryGrade(this)
      if(this.grade){
        this.prizePoints=min(LIMIT-this.score,grades[this.grade].bonus)
        this.bonus+=this.prizePoints
        this.score+=this.prizePoints
        this.order?.tick(this,0)
      }
      this.down=false
      this.reason='port'
      this.send('over',{reason:'port'})
    }
  }
}
