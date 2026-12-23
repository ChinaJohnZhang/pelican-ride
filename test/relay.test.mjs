import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.js'
import {Career,parseCareer,tripFor,applyRecord} from '../src/career.js'
import {catalog,owned} from '../src/collection.js'
import {nextCourier} from '../src/relay.js'
import {invitation,readInvite} from '../src/duel.js'
import {pilot} from '../scripts/pilot.mjs'
import {dailyTrip} from '../src/daily.js'
import {practice} from '../src/trial.js'

function ride(p,kind='low',guestInput,cut=false){
  const r=new Ride(p.seed,p.style,p)
  const play=pilot(kind,p.seed)
  while(!r.dead){
    if(guestInput&&r.local?.id==='relay')guestInput(r)
    else play(r)
    r.step()
    if(cut&&r.t>=r.course.crossing.end)break
    assert.ok(r.time<146)
  }
  return r
}
test('every loan is a current model. The courier avoids owned bikes and never replaces an unused offer',()=>{
  const p=parseCareer()
  for(let i=0;i<4;i++){
    assert.equal(nextCourier(p,i*3+2),1+i)
    assert.equal(nextCourier(p,i*3+1),0)
    assert.equal(nextCourier(p,i*3+3),0)
  }
  p.lease=12
  assert.equal(nextCourier(p,5),0)
  p.lease=0
  p.mileage=321000
  for(let i=0;i<22;i++)assert.equal(owned(p,catalog.bike[nextCourier(p,3*i+2)]),false)
  p.mileage=800000;p.bike=10
  for(let i=0;i<22;i++)assert.notEqual(nextCourier(p,3*i+2),10)
})
test('lower deck switches to a moving handoff. Upper deck still offers the feast, with identical road timings',()=>{
  for(let i=0;i<16;i++){
    const p={...tripFor(parseCareer(),null,{seed:818+i}),guest:i+1}
    const lower=ride(p),upper=ride(p,'best')
    assert.equal(lower.path,'relay')
    assert.equal(upper.path,'feast')
    assert.equal(lower.pathHaul,5)
    assert.ok(lower.pathWin&&lower.arrived&&upper.arrived)
    assert.equal(lower.meters,upper.meters)
    assert.equal(lower.time,upper.time)
    assert.equal(lower.guards,0)
    assert.equal(lower.stamps,4)
    assert.equal(lower.perfects,4)
    assert.equal(lower.events.filter(e=>e.item?.relay&&e.type==='eat').length,5)
    assert.equal(lower.events.filter(e=>e.type==='success'&&e.kind==='relay').length,1)
    const ticket=invitation(lower)
    const q=readInvite(ticket.token,ticket.score)
    assert.equal(q.guest,i+1)
    const invited=ride(q)
    assert.equal(invited.score,lower.score)
    assert.equal(invitation(invited).token,ticket.token)
    const other=new Career()
    other.finish(invited)
    assert.equal(other.data.lease,0)
  }
})
test('5 parcels give two chances to miss. Constant input loses, following only the words still wins',()=>{
  for(let i=0;i<50;i++){
    const p={...tripFor(parseCareer(),null,{seed:i}),intro:false,guest:1+i%16,level:i%7,focus:'fork'}
    let last,since
    const react=ride(p,'low',r=>{
      const prompt=r.local.prompt
      if(last!==prompt){last=prompt;since=r.time}
      if(r.time-since<.27)return
      if(last.includes('按住'))r.hold(true)
      else if(last.includes('退后'))r.hold(false)
      assert.equal(r.dash(),false)
    },true)
    assert.equal(react.path,'relay')
    assert.ok(react.pathHaul>=4&&react.pathWin)
    for(const control of [()=>true,()=>false,r=>r.time%.32<.16]){
      const lost=ride(p,'low',r=>r.hold(control(r)),true)
      assert.ok(!lost.pathWin&&lost.pathHaul<3)
      assert.equal(lost.life,3)
    }
  }
})
test('a loan survives reload, daily and free practice. It is a single regular stop, independent of the equipped bike',()=>{
  const c=new Career()
  c.data.runs=c.data.stops=2
  c.data.mileage=3000
  c.data.bike=1
  c.data.travel=[8315,1331,112,0,3,21]
  const trip=c.dispatch(undefined,141)
  assert.ok(trip.guest>1)
  const r=ride(trip)
  assert.equal(r.path,'relay')
  assert.ok(r.pathWin)
  c.finish(r)
  assert.equal(c.data.lease,trip.guest)
  const p=parseCareer(JSON.stringify(c.data))
  assert.ok(!owned(p,catalog.bike[p.lease]))
  const next=new Career()
  next.data=p
  next.finish(ride(practice(4),'best'))
  next.finish(ride(dailyTrip(p),'best'))
  assert.equal(p.lease,trip.guest)
  assert.equal(p.bike,1)
  assert.equal(next.dispatch(undefined,55).bike,1)
  const loan=next.dispatch(undefined,55,{loan:true})
  assert.equal(loan.bike,trip.guest)
  assert.equal(loan.guest,0)
  assert.ok(loan.tuned&&loan.medalled)
  assert.equal(loan.initial,r.score)
  const sample=new Ride(loan.seed,loan.style,loan)
  for(let j=0;j<60;j++)sample.step()
  next.bank(sample)
  assert.equal(p.lease,0)
  assert.equal(p.bike,1)
  assert.equal(p.stars[trip.guest],0)
  assert.equal(next.dispatch(undefined,66,{loan:true}).bike,1)
  const before=p.mileage
  const input=pilot()
  while(!sample.dead){input(sample);sample.step()}
  next.finish(sample)
  assert.ok(p.mileage>before)
  assert.equal(p.bike,1)
  assert.equal(p.lease,0)
  const after=next.dispatch(undefined,77)
  assert.equal(after.bike,1)
  assert.ok(!after.tuned)
  const unrelated=parseCareer('{"v":2,"lease":17}')
  assert.equal(unrelated.lease,0)
  const later=parseCareer('{"v":2,"lease":9}')
  applyRecord(later,{first:true,loan:2,fish:0,meters:21})
  assert.equal(later.lease,9)
})
