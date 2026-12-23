import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Ride,STEP} from '../src/ride.js'
import {Career,parseCareer,applyRecord} from '../src/career.js'
import {regatta,cupTier,cupBest,cupsWon} from '../src/tide.js'
import {seaTeam,catalog,owned,activeSlot,route} from '../src/collection.js'
import {pilot} from '../scripts/pilot.mjs'

function race(p,region,tier,finger='best',gear=p){
  const trip=regatta(p,region,gear,tier)
  const r=new Ride(trip.seed,trip.style,trip),auto=pilot(finger,trip.seed)
  let previous=0
  for(let i=0;i<10000&&!r.dead;i++){
    if(finger==='hold')r.hold(true)
    else auto(r)
    r.step()
    assert.ok(Number.isFinite(r.y)&&r.y>=r.base-.001)
    assert.ok(r.tide.rivalX>=previous,'the rival may not move backwards')
    assert.ok(r.x>=0&&r.speed<15)
    previous=r.tide.rivalX
    for(const event of r.takeEvents())if(event.type==='pump')assert.ok(event.quality>=0&&event.quality<=2)
  }
  assert.ok(r.arrived)
  return r
}
test('all 39 tide courses have continuous surfaces, ordered opponents and attainable perfect outcomes',()=>{
  const p=parseCareer()
  const layouts=new Set()
  for(const region of catalog.region){
    for(const tier of [0,1,2]){
      const r=race(p,region.id,tier),{track,perfect,rings,won,elapsedMs}=r.tide
      assert.ok(won)
      assert.ok(elapsedMs<track.target)
      assert.equal(perfect,track.waves.length)
      assert.equal(rings,track.waves.filter(w=>w.ring).length)
      assert.ok(Math.abs(track.rival(track.target/1000)-track.finish)<1e-6)
      assert.ok(Math.abs(r.time-elapsedMs/1000)<STEP+.001)
      for(const w of track.waves)for(const x of [w.start,w.low,w.end]){
        assert.ok(Math.abs(track.height(x-.001)-track.height(x+.001))<.0001)
        assert.ok(Math.abs(track.slope(x-.001)-track.slope(x+.001))<.004)
      }
      layouts.add(track.waves.map(w=>w.rise).join(' '))
      assert.equal(race(p,region.id,tier,'idle').tide.won,false)
      assert.equal(race(p,region.id,tier,'hold').tide.won,false)
    }
  }
  assert.equal(layouts.size,39)
})
test('all bikes, including automatic protection, use the same Cup physics and opponent clock',()=>{
  const p=parseCareer()
  const expected=race(p,4,2)
  for(const bike of catalog.bike){
    const r=race(p,4,2,'best',{bike:bike.id,style:16,pal:15})
    assert.equal(r.tide.elapsedMs,expected.tide.elapsedMs)
    assert.equal(r.tide.track.target,expected.tide.track.target)
    assert.equal(r.charged,false)
    assert.equal(r.guards,0)
    assert.equal(r.score,0)
  }
})
test('independent cup stamps, personal records and four pets never replace a main trip',()=>{
  const saved=new Career()
  saved.data=parseCareer(JSON.stringify({v:2,travel:[12987,1324,310,3,2,1385],orders:16,supply:4,partial:2,mileage:800000,region:2,style:4,stars:[1,2,3]}))
  const p=saved.data
  const base={...p}
  assert.equal(route.length,59)
  assert.equal(cupsWon(p),0)
  for(const item of seaTeam)assert.ok(!owned(p,item))
  const loss=saved.finish(race(p,1,0,'idle'))
  assert.equal(loss.newBest,false)
  assert.equal(cupsWon(p),0)
  for(const area of catalog.region){
    for(let tier=0;tier<3;tier++){
      const r=race(p,area.id,tier)
      assert.equal(saved.bank(r),null)
      const first=saved.finish(r)
      const n=3*area.id+tier+1
      assert.equal(cupsWon(p),n)
      assert.equal(first.unlock,seaTeam.find(v=>v.cups===n))
      assert.equal(saved.finish(r),first)
      assert.equal(cupBest(p.cups[area.id]),r.tide.elapsedMs)
      for(const item of seaTeam)assert.equal(owned(p,item),n>=item.cups)
      const second=saved.finish(race(p,area.id,tier))
      assert.ok(!second.newBest&&!second.unlock)
      assert.equal(cupsWon(p),n)
    }
    assert.equal(cupTier(p.cups[area.id]),3)
  }
  assert.deepEqual({...p,cups:null},{...base,cups:null})
  assert.deepEqual(parseCareer(JSON.stringify(p)),p)
  saved.equip('pal',19)
  assert.equal(activeSlot(parseCareer(JSON.stringify(p)),'pal'),19)
})
test('cup transaction replay retains the fastest time and refuses out-of-sequence awards',()=>{
  const p=parseCareer()
  const win=(tier,time)=>applyRecord(p,{cup:{region:0,tier,time}})
  win(2,13000)
  assert.equal(p.cups[0],0)
  win(0,21673);win(0,22031)
  assert.equal(p.cups[0],121673)
  win(0,19232)
  assert.equal(p.cups[0],119232)
  win(1,22692);win(0,18677)
  assert.equal(p.cups[0],222692)
  assert.equal(cupsWon(p),2)
})
test('Tide companions have separate career abilities',()=>{
  const p=parseCareer()
  const ride=pal=>new Ride(3,0,{level:1,region:0,bike:0,pal,initial:0,style:0,supply:-1,intro:true})
  const turtle=ride(16)
  turtle.hurt('water')
  assert.equal(turtle.life,3)
  assert.equal(turtle.waterGuards,0)
  const ray=ride(17)
  ray.gliding=true
  ray.collect({type:'gold'})
  assert.equal(ray.bonus,90)
  const orca=ride(19)
  orca.life=1
  orca.act={kind:'sky',n:1,goal:1}
  orca.claim({})
  assert.equal(orca.life,2)
  const dolphin=ride(18),go=pilot('best')
  let success=false
  while(!dolphin.dead&&!success){
    go(dolphin)
    if(dolphin.surf)dolphin.charge=0
    dolphin.step()
    if(dolphin.takeEvents().some(e=>e.type==='bounce'&&e.power===2)){
      success=true;assert.equal(dolphin.charged,true)
    }
  }
  assert.ok(success)
})
