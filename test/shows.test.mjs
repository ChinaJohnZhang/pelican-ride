import test from 'node:test'
import assert from 'node:assert/strict'
import {Course} from '../src/course.js'
import {Ride} from '../src/ride.js'
import {parseCareer,tripFor} from '../src/career.js'
import {regions} from '../src/collection.js'
import {shows} from '../src/parade.js'
import {pilot} from '../scripts/pilot.mjs'

function makeTrip(orders=1,stops=1,region=0,leg=0){
  const p=parseCareer()
  Object.assign(p,{orders,stops,region,runs:stops,mileage:846100})
  return {...tripFor(p,null,{intro:false}),level:leg}
}
function sample(seed,opts={},input){
  const trip={...makeTrip(),...opts}
  const r=new Ride(seed,0,trip)
  const auto=pilot()
  // Stop before the next activity. Some upper forks now also use r.local.
  const until=Math.min(27,r.course.crossing.start-.039)
  while(!r.dead&&r.t<until){
    if(r.act?.show&&input)input(r)
    else auto(r)
    r.step()
    assert.ok(Number.isFinite(r.y+r.z+r.x+r.score))
  }
  return r
}
test('special events leave 4 scored activities, an optional fork, island feature and requested delivery',()=>{
  for(let region=0;region<regions.length;region++)for(let orders=1;orders<=37;orders++){
    for(let show=1;show<=4;show++){
      const seed=1249+1497*region+651*show+orders
      const trip=makeTrip(orders,show,region,orders%7)
      trip.visited=orders%2===1
      const c=new Course(seed,trip)
      const story=c.acts.filter(a=>!a.bonusRoute)
      const kinds=story.map(a=>a.kind)
      assert.equal(story.length,4,JSON.stringify({seed,trip,kinds}))
      assert.equal(new Set(kinds).size,4)
      assert.equal(c.acts.length,5)
      assert.equal(c.acts.filter(a=>a.bonusRoute).length,1)
      if(region&&region!==12){
        assert.ok(kinds.includes(regions[region].rule))
        if(!trip.visited)assert.equal(kinds[0],regions[region].rule)
      }
      if(['post','sky','surf','chase'].includes(trip.focus))assert.ok(kinds.includes(trip.focus))
      for(let i=1;i<c.acts.length;i++)assert.ok(c.acts[i].start>c.acts[i-1].end)
      assert.ok(c.finish<150)
    }
  }
})
test('volleyball rewards 6 contacts, mere holding scores zero and a drop is recoverable',()=>{
  const hits=r=>r.events.filter(e=>e.type==='returnBall')
  for(let i=0;i<12;i++){
    const full=sample(100+i,{level:i%7})
    assert.equal(hits(full).length,6)
    assert.ok(hits(full).every(o=>o.precise))
    assert.equal(full.life,3)
    const still=sample(100+i,{},r=>r.hold(true))
    assert.equal(hits(still).length,0)
    assert.equal(still.events.filter(e=>e.type==='drop').length,6)
    assert.equal(still.life,3)
    const partial=sample(100+i,{},r=>{
      const o=r.local.current
      r.hold(!!o&&o.idx>0&&r.local.prompt==='现在点！')
    })
    assert.equal(hits(partial).length,5)
    assert.equal(partial.events.filter(e=>e.type==='drop').length,1)
    assert.ok(partial.events.some(e=>e.type==='success'&&e.kind==='volley'))
    assert.ok(!partial.events.some(e=>e.type==='perfect'&&e.kind==='volley'))
  }
})
test('early showcase is reachable with each vehicle and a cargo order',()=>{
  for(const [i,kind] of Object.keys(shows).entries()){
    for(let bike=0;bike<17;bike++){
      const seed=173331+i*379+bike
      const trip={...makeTrip(1,i+1,0,bike%7),bike}
      const r=new Ride(seed,0,trip),auto=pilot()
      assert.equal(r.course.acts[0].kind,kind)
      while(!r.dead){auto(r);r.step()}
      assert.ok(r.arrived,kind+' bike '+bike+' '+r.reason)
      assert.ok(r.events.some(e=>e.type==='perfect'&&e.kind===kind),kind+' bike '+bike)
      assert.ok(r.order.done)
    }
  }
})

test('orbit wheels remain on the tunnel through taps, hold, boosts and the final return',()=>{
  for(let i=0;i<16;i++){
    const r=new Ride(i+58,0,{...makeTrip(1,2,0,i%7),supply:0})
    const a=r.course.acts[0]
    assert.equal(a.kind,'orbit')
    const auto=pilot()
    let turns=0,holding=false
    while(r.t<=a.end+.35){
      if(!r.local)auto(r)
      else{
        const m=r.local
        if(!i)r.hold(false)
        else if(i%2)auto(r)
        else{
          if(!m.need||!m.current)holding=false
          else if(r.t-m.last>.293)holding=true
          r.hold(holding)
        }
        if(m.index===2&&r.charged)r.dash()
        const dist=Math.hypot(r.y-5.373,r.z)
        assert.ok(Math.abs(dist-5.373)<.00001)
        turns=m.turns
      }
      r.step()
    }
    if(i)assert.ok(turns>4)
    else assert.ok(!turns)
    assert.ok(i?r.events.filter(e=>e.type==='star').length===a.n:r.events.some(e=>e.type==='miss'))
    assert.equal(r.local,null)
    assert.equal(r.y+r.z,0)
    assert.equal(r.hits,0)
  }
})
test('single rotations pay safely and a second rotation earns more on the long jumps',()=>{
  const action=r=>r.events.filter(e=>e.type==='trick')
  for(let i=0;i<14;i++){
    const options={show:3,level:i%7}
    const one=sample(37+i,options,r=>{
      const m=r.local
      r.hold(!!m.current&&!m.locked&&(!m.air||m.turn<.98))
    })
    const two=sample(37+i,options)
    const hang=sample(37+i,options,r=>r.hold(true))
    assert.deepEqual(action(one).map(e=>e.turns),[1,1,1,1])
    assert.deepEqual(action(two).map(e=>e.turns),[1,2,1,2])
    assert.ok(two.score>one.score)
    assert.equal(action(hang).length,0)
    for(const r of [one,two,hang]){
      assert.equal(r.life,3)
      assert.equal(r.local,null)
    }
  }
})
