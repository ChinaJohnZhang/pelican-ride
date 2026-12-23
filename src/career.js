import {fleetAt} from './sling.js'
import {nextCourier} from './relay.js'
import {saveDay,dailyFinish} from './daily.js'
import {cupsWon,cupTier,cupBest} from './tide.js'
import {max,min,floor} from './math.js'
import {read,write} from './local.js'
import {unlocked} from './stamps.js'
import {safeInt} from './storage.js'
import {activeSlot,catalog,owned,threshold,legacyOutfit,route,regions,seaTeam} from './collection.js'
import {makeOrder,orderSpec,supplies} from './orders.js'

export const KEY='pelican-ride.career',SOUND='pelican-ride.sound'
const large=n=>safeInt(n,2000000000)
const stockMask=(1<<catalog.bike.length)-1
function transit(ticket){
  if(!Array.isArray(ticket)||ticket.length!==6)return null
  const [score,meters,fish,leg,life,journey]=ticket.map(large)
  if(!score||!meters||!life||!journey||life>3)return null
  return [safeInt(score),meters,fish,leg,life,journey]
}
function stopover(p){
  if(!p.travel)return null
  const [score,totalMeters,totalFish,leg,life,journey]=p.travel
  return {arrived:true,score,totalMeters,totalFish,leg,life,trip:{journey}}
}
export function parseCareer(text){
  let v
  try{v=JSON.parse(text)}catch{}
  const history=(Array.isArray(v?.history)?v.history:[]).filter(s=>Array.isArray(s)&&s.length>=3)
    .map(s=>[safeInt(s[0]),large(s[1]),large(s[2]),large(s[3]),large(s[4])])
    .filter(s=>s[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,6)
  const legacy=v?.v!==2
  const fish=large(v?.fish),orders=large(v?.orders)
  const p={
    v:2,travel:transit(v?.travel),best:max(safeInt(v?.best),history[0]?.[0]||0),fish,history,
    legacy:legacy?legacyOutfit(fish):safeInt(v?.legacy,5),
    mileage:legacy?history.reduce((s,r)=>s+r[1],0):large(v?.mileage),
    runs:legacy?history.length:large(v?.runs),
    stops:large(v?.stops),orders,partial:safeInt(v?.partial,orderSpec(orders).goal-1),
    lease:Number.isInteger(v?.lease)&&catalog.bike[v.lease]?v.lease:0,
    supply:Number.isInteger(v?.supply)&&supplies[v.supply]?v.supply:-1,
    cups:regions.map((_,i)=>safeInt(v?.cups?.[i],399999)),
    stock:safeInt(v?.stock,stockMask),
    stars:catalog.bike.map((_,i)=>safeInt(v?.stars?.[i],3)),
    marks:regions.map((_,i)=>safeInt(v?.marks?.[i],39)),
    mail:[2,3].includes(v?.mail)?v.mail:0,
    // Orbit is a spare custom vehicle. Keep the previous garage choice
    // intact so the rider can always switch back in one tap.
    orbit:0,
    style:0,pal:0,bike:0,region:0
  }
  saveDay(p,v?.daily)
  if(!p.mail&&(p.runs||p.stars.some(Boolean)))p.mail=2
  if(v?.orbit===2&&unlocked(p))p.orbit=2
  for(const k in catalog){
    const i=safeInt(v?.[k],catalog[k].length-1)
    if(owned(p,catalog[k][i]))p[k]=i
  }
  return p
}

export function tripFor(data,previous=null,options={}){
  const spec=makeOrder(data)
  const leg=previous?.arrived?previous.leg+1:0
  const region=activeSlot(data,'region')
  const loan=options.loan?data.lease||0:0
  const orbit=!loan&&data.orbit===2
  const bike=loan||(orbit?0:activeSlot(data,'bike'))
  const medalled=!orbit&&(!!loan||data.stars?.[bike]===3)
  const show=data.stops+max(0,floor((data.runs-data.stops)/2))
  const level=min(6,leg+min(2,floor(data.stops/4)))
  const journey=leg?previous.trip.journey:options.journey||Math.ceil(Math.random()*1900000000)
  return {
    seed:options.seed,leg,region,journey,level,show,dragon:data.stops%6===5,guest:nextCourier(data,show),fleet:fleetAt(data,show),loan,visited:!!data.marks[region],focus:spec.focus,order:spec.index,
    orderSpec:spec,intro:options.intro??(data.orders===0&&data.runs<2),
    initial:leg?previous.score:0,before:leg?previous.totalMeters:0,
    bag:leg?previous.totalFish:0,life:leg?previous.life:3,
    pal:activeSlot(data,'pal'),supply:data.supply,
    style:activeSlot(data,'style'),bike,medalled,tuned:!!loan||medalled&&!(data.stock&1<<bike),
    ...(orbit?{orbit:2}:{})
  }
}

// Apply one local change. Running checkpoints use deltas so a pause
// and a subsequent finish never count the same distance twice.
export function applyRecord(p,entry){
  if(entry.orbit){
    if(unlocked(p))p.orbit=entry.orbit===2?2:0
    return
  }
  if(entry.mail){
    if(p.mail&&(entry.mail===2||entry.mail===3))p.mail=entry.mail
    return
  }
  if(entry.daily){saveDay(p,entry.daily);return}
  if(entry.cup){
    const {region,tier,time}=entry.cup
    const before=p.cups[region]
    const score=cupTier(before)
    if(!Number.isSafeInteger(before)||tier>score||tier+1<score||time<=0||time>99999)return
    if(tier===score||!cupBest(before)||time<cupBest(before))p.cups[region]=(tier+1)*100000+time
    return
  }
  if(entry.trial){
    if(!p.mail)p.mail=2
    const {bike,stars}=entry.trial
    if(catalog.bike[bike])p.stars[bike]=max(p.stars[bike],safeInt(stars,3))
    return
  }
  if(entry.loadout){
    if(p.orbit===2&&(entry.loadout.regular||entry.loadout.bike!==p.bike))p.orbit=0
    for(const kind of Object.keys(catalog)){
      const id=entry.loadout[kind]
      if(owned(p,catalog[kind][id]))p[kind]=id
    }
    if(Number.isInteger(entry.loadout.stock)){
      for(const {id} of catalog.bike)if(p.stars[id]===3){
        const mask=1<<id
        p.stock=(p.stock&~mask)|(entry.loadout.stock&mask)
      }
    }
    return
  }
  if(entry.equip){
    const {kind,id}=entry.equip
    if(kind==='bike'&&p.orbit===2&&owned(p,catalog.bike[id]))p.orbit=0
    if(owned(p,catalog[kind]?.[id]))p[kind]=id
    return
  }
  const before=p.mileage
  p.fish=large(p.fish+entry.fish)
  p.mileage=large(before+entry.meters)
  for(const gate of regions)if(threshold(gate)>before&&owned(p,gate))p.region=gate.id
  if(entry.first){
    if(entry.loan&&p.lease===entry.loan)p.lease=0
    if(entry.supply===p.supply)p.supply=-1
    p.travel=null
  }
  if(entry.goal?.index===p.orders){
    const a=entry.goal
    if(a.done){
      p.orders++
      p.partial=0
      p.supply=a.reward
    }else p.partial=max(p.partial,a.value)
  }
  if(!entry.final)return
  if(!p.mail)p.mail=2
  if(entry.delivered&&!p.lease&&catalog.bike[entry.delivered])p.lease=entry.delivered
  p.runs++
  if(entry.arrived){
    p.stops++
    p.travel=entry.travel||null
    const previous=p.marks[entry.region]
    const stamps=(previous&7)|1|(entry.clean?2:0)|(entry.star?4:0)
    p.marks[entry.region]=stamps+(max(previous>>3,entry.grade||0)<<3)
  }
  if(!entry.record)return
  const r=entry.record
  p.best=max(r[0],p.best)
  p.history=p.history.filter(h=>!h[4]||h[4]!==r[4])
  p.history.push(r)
  p.history.sort((a,b)=>b[0]-a[0])
  p.history.length=min(p.history.length,6)
}

export class Career{
  constructor(changed=()=>{}){
    this.changed=changed
    this.localKey=KEY
    this.data=parseCareer(read(KEY))
    this.audio=read(SOUND)!=='0'
    this.available=true
    this.seen=new WeakMap()
  }
  volume(on){
    this.audio=on
    write(SOUND,on?'1':'0')
  }
  dispatch(previous,seed,extras){
    return tripFor(this.data,previous===undefined?stopover(this.data):previous,{seed,...extras})
  }
  wear(loadout){
    if(this.data.orbit===2&&loadout.regular||Object.keys(catalog).some(k=>this.data[k]!==loadout[k])||loadout.stock!=null&&loadout.stock!==this.data.stock)this.update({loadout:{...loadout}})
  }
  equip(kind,id){
    if(!owned(this.data,catalog[kind]?.[id])||this.data[kind]===id&&!(kind==='bike'&&this.data.orbit===2))return
    this.update({equip:{kind,id}})
  }
  bank(r,final=false,record=false){
    if(r?.trial||r?.tide||r?.trip?.duel||r?.trip?.daily)return null
    const p=this.data
    const cached=this.seen.get(r)
    if(cached?.final)return cached.outcome
    if(!r||!r.trip||!final&&r.meters<1)return null
    const prev=cached||{meters:0,fish:0,start:p.mileage,unlocks:[]}
    if(!final&&prev.meters===r.meters&&prev.fish===r.fish)return null
    const old=p.mileage,high=p.best
    const spec=r.order
    const entry={
      first:!cached,meters:max(0,r.meters-prev.meters),fish:max(0,r.fish-prev.fish),supply:r.supply,
      goal:spec?{index:spec.index,value:spec.value,reward:spec.reward,done:spec.done}:null,
      loan:r.trip.loan,delivered:final&&r.pathWin&&r.path==='relay'?r.course.crossing.guest:0,
      final,arrived:r.arrived,clean:!r.hits,star:r.stamps>=4,grade:r.grade,
      travel:r.arrived?[r.score,r.totalMeters,r.totalFish,r.leg,r.life,r.trip.journey]:null,
      region:r.region,record:record&&r.score>0?[r.score,r.totalMeters,r.totalFish,r.bestCombo,r.trip.journey]:null
    }
    this.update(entry)
    const unlocked=prev.unlocks
    for(const obj of route){
      if(threshold(obj)<=old||threshold(obj)>p.mileage||obj.kind==='style'&&obj.id<=p.legacy)continue
      unlocked.push(obj)
    }
    const outcome={ride:r,newBest:record&&r.score>high,unlocks:unlocked,
      unlock:unlocked[unlocked.length-1]||null,oldMileage:prev.start,mileage:p.mileage,previousBest:high}
    this.seen.set(r,{meters:r.meters,fish:r.fish,final,start:prev.start,unlocks:unlocked,outcome})
    return outcome
  }
  finishCup(ride){
    const cached=this.seen.get(ride)
    if(cached?.final)return cached.outcome
    const {region,tier,won,elapsedMs:time}=ride.tide
    const record=this.data.cups[region],prior=cupTier(record)
    const earned=cupsWon(this.data)
    const previousBest=prior===tier+1?cupBest(record):0
    const newBest=won&&(tier===prior||tier+1===prior&&(!previousBest||time<previousBest))
    if(newBest)this.update({cup:{region,tier,time}})
    const count=cupsWon(this.data)
    const unlock=seaTeam.find(p=>p.cups>earned&&p.cups<=count)
    const outcome={ride,newBest,prior,previousBest,count,unlock,unlocks:unlock?[unlock]:[]}
    this.seen.set(ride,{final:true,outcome})
    return outcome
  }
  finish(ride){
    if(ride.trip?.duel)return {ride,newBest:false,unlocks:[],previousBest:0,unlock:null}
    if(ride.trip?.daily){
      const held=this.seen.get(ride)
      if(held?.final)return held.outcome
      const outcome=dailyFinish(this.data,ride)
      if(outcome.record)this.update({daily:outcome.record})
      this.seen.set(ride,{final:true,outcome})
      return outcome
    }
    if(ride.tide)return this.finishCup(ride)
    if(!ride.trial)return this.bank(ride,true,true)
    const cached=this.seen.get(ride)
    if(cached?.final)return cached.outcome
    const bike=ride.bike,prior=this.data.stars[bike]
    const stars=ride.trial.rating(ride.arrived)
    if(stars>prior||!this.data.mail)this.update({trial:{bike,stars}})
    const outcome={ride,stars,prior,newBest:stars>prior,unlocks:[]}
    this.seen.set(ride,{final:true,outcome})
    return outcome
  }
  update(e){
    applyRecord(this.data,e)
    this.available=write(this.localKey,JSON.stringify(this.data))
    this.changed()
  }
}
