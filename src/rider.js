import {group,disposeTree,clearShapes} from './mesh.js'
import {castRider} from './caster.js'
import {Bicycle} from './bike.js'
import {Head} from './head.js'
import {Companion} from './companion.js'
import {StarCourier} from './star-art.js'
import {Scarf} from './scarf.js'
import {torso,Wing,Leg} from './plumage.js'
import {sides} from './sculpt.js'
import {TAU,PI,sin,cos,lerp,clamp,spring,damped} from './math.js'
import {outfits} from './collection.js'
export {outfits}
export class Pelican{
  constructor(parent,style=0,bike=0){
    this.root=group(parent)
    this.mount=group(this.root,0,.856)
    const p=this.rig=group(this.mount,0,-.856)
    this.phase=3.924;this.time=this.spread=0
    this.bike=new Bicycle(p,bike)
    this.pal=new Companion(this.root)
    const passenger=this.passenger=group(p)
    this.legs=sides.map(s=>new Leg(passenger,s))
    this.body=group(passenger,-.302,1.912)
    this.fuzz=torso(this.body)
    this.wings=sides.map(s=>new Wing(this.body,s))
    this.head=new Head(this.body)
    this.head.node.scale.setScalar(1.057)
    castRider(this)
    this.dress(style)
  }
  dress(style){
    this.style=style
    if(this.scarf)disposeTree(this.scarf.wrap)
    this.scarf=new Scarf(this.body,outfits[style].scarf)
    this.head.wear(style)
    this.root.traverse(o=>{if(o.isMesh&&o.layers.isEnabled(0))o.layers.enable(2)})
    clearShapes()
  }
  tick(dt,pose) {
    const {speed=3.15,air=0,glide=0,menu=1,hit=0,boost=0,jump=100,land=100,eat=100,end=0,turn=0,detail=true}=pose
    const t=this.time+=dt
    const spec=this.bike.spec
    this.phase=(this.phase-(speed*.733+.701)*spec.drive*(1-air*.614)*dt)%TAU
    const fit=this.bike.assembly
    const salute=fit&&!fit.quick?Math.max(0,Math.sin(PI*clamp((fit.time-.681)/.764))):0
    const stroke=(spec.suspension?clamp(damped(land,23,11)*.218,-.043,.138):0)+(fit?.kick||0)*.069
    this.mount.position.y=.856-stroke
    pose.stroke=stroke
    this.bike.update(dt,this.phase,t,pose)
    this.passenger.visible=!pose.parked
    if(this.pal.g)this.pal.g.visible=!pose.parked
    if(this.starOn&&!this.courier)this.courier=new StarCourier(this.root,true)
    if(this.courier){
      this.courier.root.visible=!!this.starOn&&!pose.parked
      if(this.courier.root.visible)this.courier.follow(t,pose,!!this.pal.g)
    }
    if(pose.parked)return
    this.spread=spring(this.spread,clamp(.69*salute+.485*air+.58*glide+hit*.74+boost*.55),14,dt)
    const flying=this.spread,flap=sin(t*12.3+.067)*flying
    const nod=sin(this.phase*2+.75)
    const landBob=damped(land,18,9)*.161,jumpBob=damped(jump,15,9)*.129
    const bob=nod*.027+.016*sin(t*3.8)-landBob+jumpBob+hit*.082+salute*.094-(fit?.kick||0)*.087
    for(const leg of this.legs)leg.update(this.phase,bob,spec)
    const b=this.body
    b.position.x=spec.seat[0]+.142-.452*spec.lean
    b.position.y=spec.seat[1]+.502+bob
    b.rotation.x=sin(this.phase)*.062
    b.rotation.z=spec.lean+.016*nod-.106*boost+.014*sin(t*3.22)+flying*.046+end*.086
    for(const w of this.wings)w.update(b,flying,flap,turn,spec.hands)
    const head=this.head.node
    head.position.set(.486,.991+.019*cos(t*3.8)-.018*nod,.014)
    head.rotation.z=.038-spec.lean*.57+.02*sin(t*2.73)+.012*nod+.096*flying+.059*boost+hit*.157*sin(t*19)-end*.115+salute*.175
    head.rotation.y=lerp(-.561,-.424,menu)-menu*(.129*sin(t*1.473)+.072*sin(t*.77))-.011*end+.109*turn
    const feast=pose.feast||0,meal=pose.ride?.feast,sting=meal?.burn||0
    if(feast){
      b.rotation.z+=feast*(-spec.lean*.56+.038)
      head.rotation.y=lerp(head.rotation.y,-.197,feast)
      head.rotation.z+=feast*(.095+.187*meal.open+.163*sting*sin(35*t))
      head.position.y+=feast*(.194+meal.swallow*.042)
    }
    const rally=pose.ride?.local
    if(rally?.id==='volley'){
      const t=pose.ride.t,k=rally.blend,p=rally.pose(t)
      b.rotation.z+=k*(-.462*spec.lean+.041*p.reach-.078*p.anticipation)
      head.rotation.y=lerp(head.rotation.y,-.247,k)
      head.rotation.z+=k*(.127+.346*p.reach-.16*p.anticipation)
      head.position.y+=k*(.073+.158*p.reach-.107*p.anticipation)
    }
    let throwLetter=0
    if(rally?.id==='octo'){
      const t=pose.ride.t,k=rally.blend
      throwLetter=clamp(1-(t-rally.last)/.277)**2
      const letter=rally.current
      const angle=letter&&(letter.sent||letter.pressed!=null)?(rally.aim-2.546)*.096:.049
      b.rotation.z+=k*(-.542*spec.lean+.061*angle-.056*throwLetter)
      head.rotation.y=lerp(head.rotation.y,-.158,k)
      head.rotation.z+=k*(.083+angle+.257*throwLetter)
      head.position.x+=k*(.153*throwLetter-.11*angle)
    }
    const mood=clamp(hit+sting*.97)
    this.head.update(dt,t,{menu,air,eat,hit:mood,boost,detail,look:cos(t*1.542)*menu+feast,gust:flying,smile:end})
    const jaw=this.head.jaw
    if(salute)jaw.rotation.z-=salute*.237
    if(feast)jaw.rotation.z=lerp(jaw.rotation.z,-.041-.817*meal.open+.027*meal.swallow-.106*sting,feast)
    if(rally?.id==='octo')jaw.rotation.z=lerp(jaw.rotation.z,-.09-throwLetter*.531,rally.blend)
    jaw.scale.y=feast?1+.263*meal.swallow*feast:1
    this.pal.tick(t,pose)
    this.scarf.update(t,speed,flying,hit,this.bike)
    this.fuzz.visible=detail
  }
}
