import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.js'
import {bikes} from '../src/collection.js'
import {Career,parseCareer} from '../src/career.js'
import {practice,trials} from '../src/trial.js'
import {pilot} from '../scripts/pilot.mjs'

function start(bike,kind='best',observe){
  const spec=practice(bike)
  const r=new Ride(spec.seed,spec.style,spec)
  const finger=pilot(kind)
  while(!r.dead){
    assert.ok(r.t<45)
    finger(r);r.step()
    if(observe)observe(r)
  }
  return r
}
for(const item of bikes){
  test(item.name+' can finish with three stars through finger input alone',()=>{
    const r=start(item.id),test=r.trial
    assert.equal(trials[item.id].bike,item.id)
    assert.equal(test.gears.length,3)
    assert.equal(new Set(test.gears.map(o=>o.id)).size,3)
    assert.ok(r.arrived)
    assert.equal(r.hits,0)
    assert.equal(test.value,test.spec.goal)
    assert.equal(test.collect,3)
    assert.equal(test.rating(true),3)
    assert.equal(r.events.filter(e=>e.type==='master').length,1)
    assert.equal(r.events.filter(e=>e.type==='wheel').length,3)
    const idle=start(item.id,'idle')
    assert.ok(idle.trial.rating(idle.arrived)<3)
    assert.ok(!r.order)
  })
}
test('locked trials retain best stars without changing route progress',()=>{
  const writes=[]
  const save=new Career(()=>writes.push(JSON.stringify(save.data)))
  save.data=parseCareer(JSON.stringify({v:2,style:1,region:1,bike:1,pal:1,mileage:4213,fish:718,runs:4,orders:20,partial:1,
    supply:2,travel:[48181,2014,431,2,1,123],best:48181,history:[[48181,2014,431,14,123]]}))
  const base=structuredClone(save.data)
  for(const b of bikes){
    const r=start(b.id,'best',r=>{if(Math.round(r.t*120)%900===0)assert.equal(save.bank(r),null)})
    const record=save.finish(r)
    assert.equal(record.stars,3)
    assert.equal(record.prior,0)
    assert.equal(save.finish(r),record)
    assert.equal(save.data.stars[b.id],3)
    const another=save.finish(start(b.id,'idle'))
    assert.equal(another.prior,3)
    assert.equal(save.data.stars[b.id],3)
    assert.equal(writes.length,b.id+1)
  }
  assert.deepEqual(save.data,{...base,stars:bikes.map(()=>3)})
  assert.deepEqual(parseCareer(writes.at(-1)),save.data)
  assert.ok(Buffer.byteLength(writes.at(-1))<=1024)
})
