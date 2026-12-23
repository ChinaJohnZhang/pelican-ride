import assert from 'node:assert/strict'
import test from 'node:test'
import {beijingDay,dailyTrip,dailyRecord,dailyBike,saveDay} from '../src/daily.js'
import {Career,applyRecord,parseCareer} from '../src/career.js'
import {Ride} from '../src/ride.js'
import {invitation,readInvite,packSplits,unpackSplits} from '../src/duel.js'
import {pilot} from '../scripts/pilot.mjs'

function play(day,p={},mood='best',dash=true){
  const trip=dailyTrip(p,day)
  const ride=new Ride(trip.seed,trip.style,trip),auto=pilot(mood,trip.seed,dash)
  assert.equal(ride.order,null)
  while(!ride.dead){
    auto(ride)
    ride.step()
    if(ride.time>=152)assert.fail('Daily route could not finish')
  }
  return ride
}
test('Beijing day rolls at 16:00 UTC and a complete rotation covers every vehicle and island',()=>{
  const cutoff=Date.UTC(2026,11,13,16)
  const base=beijingDay(cutoff)
  assert.equal(beijingDay(cutoff-1),base-1)
  assert.equal(beijingDay(cutoff+86399999),base)
  assert.equal(beijingDay(cutoff+86400000),base+1)
  const fleet=new Set(),routes=new Set(),appearances=new Set()
  const pro=Object.assign(parseCareer(),{style:15,bike:16,region:12,pal:19,stops:1829,orders:703,supply:3,mileage:2000000,best:29999})
  const dates=[]
  for(let j=-18;j<203;j++){
    const day=base+j,t=dailyTrip(pro,day)
    assert.deepEqual(t,dailyTrip(null,day))
    assert.equal(t.bike,dailyBike(day).id)
    fleet.add(t.bike);routes.add(t.region);dates.push(t)
    appearances.add(t.region+'/'+t.bike)
    assert.ok(t.tuned&&t.medalled&&t.level>0&&t.seed>0)
    assert.equal(t.life,3)
    assert.equal(t.initial+t.bag+t.before,0)
    assert.equal(t.supply,-1)
  }
  assert.equal(fleet.size,17)
  assert.equal(routes.size,13)
  assert.equal(appearances.size,221)
  assert.equal(new Set(dates.map(t=>t.seed)).size,221)
  for(let j=0;j<204;j++){
    assert.equal(new Set(dates.slice(j,j+17).map(s=>s.bike)).size,17)
    assert.equal(new Set(dates.slice(j,j+13).map(s=>s.region)).size,13)
  }
})
test('the next 221 daily stages can be completed, with a replayable local challenge',()=>{
  const day=beijingDay()
  for(let i=0;i<221;i++){
    const r=play(day+i)
    assert.ok(r.arrived,'day '+(day+i)+' failed with bike '+r.bike+' at '+r.t)
    assert.ok(r.grade>0)
    assert.ok(r.splits.length&&r.splits.length<=34)
    assert.deepEqual(unpackSplits(packSplits(r.splits),r.score),r.splits)
    if(i%3)continue
    const ticket=invitation(r)
    const trip=readInvite(ticket.token,ticket.score)
    assert.ok(trip.duel&&!trip.daily)
    const copy=new Ride(trip.seed,trip.style,trip),auto=pilot('best',trip.seed,true)
    while(!copy.dead){auto(copy);copy.step()}
    assert.equal(r.score,copy.score)
    assert.deepEqual(r.splits,copy.splits)
  }
})
test('today has its own best replay. Pausing, retrying or leaving a daily result retains the career and its stopover',()=>{
  const progress=new Career()
  const day=beijingDay()
  const p=progress.data
  Object.assign(p,{runs:21,travel:[58647,5765,721,4,2,9785],daily:[day-1,90000,''],supply:4,partial:8,orders:34,mileage:240083})
  const {daily,...original}=structuredClone(p)
  const r=play(day,p)
  assert.equal(progress.bank(r),null)
  assert.equal(p.daily[1],90000)
  const won=progress.finish(r)
  assert.equal(won.newBest,true)
  assert.equal(progress.finish(r),won)
  assert.deepEqual(dailyRecord(p),{score:r.score,splits:r.splits})
  const saved=parseCareer(JSON.stringify(p))
  assert.deepEqual(saved.daily,p.daily)
  const again=play(day,saved)
  assert.equal(again.lead,0)
  assert.equal(again.score,r.score)
  const lower=play(day,p,'idle',false)
  assert.equal(lower.trip.paceRecord.score,r.score)
  assert.ok(!progress.finish(lower).newBest)
  assert.deepEqual(dailyRecord(p),{score:r.score,splits:r.splits})
  const {daily:after,...remaining}=p
  assert.deepEqual(remaining,original)
  assert.equal(dailyRecord(p,day+1),null)
  const stale=play(day-1,p)
  assert.ok(!progress.finish(stale).newBest)
  assert.equal(p.daily,after)
  const fresh=parseCareer()
  applyRecord(fresh,{daily:after})
  assert.deepEqual(fresh.daily,p.daily)
})
test('malformed split records and expired results cannot replace the eligible score',()=>{
  const p=parseCareer(),day=beijingDay()
  for(const record of [null,{},[day-1,123,''],[day,999,'&'],[day,1,'00'],[day,102,packSplits([103])],[day,120,{}],[day,0,''],[day,1e9,'']]){
    assert.equal(saveDay(p,record),false)
    assert.equal(dailyRecord(p),null)
  }
})
