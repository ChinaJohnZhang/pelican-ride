import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride,STEP} from '../src/ride.js'
import {tripFor,parseCareer} from '../src/career.js'
import {pilot} from '../scripts/pilot.mjs'

function run(type,sideInput=null,end=140,extras={}){
  const trip={...tripFor(parseCareer(),null,{intro:true,seed:5}),...extras}
  const r=new Ride(trip.seed,trip.style,trip)
  const player=pilot(type)
  while(!r.dead&&r.t<end){
    if(r.act?.bonusRoute&&sideInput)sideInput(r)
    else player(r)
    r.step(STEP)
  }
  return r
}
test('single and double jumps reach genuinely different games at the same fork',()=>{
  const top=run('best'),lower=run('low')
  for(const r of [top,lower]){
    assert.equal(r.arrived,true)
    assert.equal(r.life,3)
    assert.equal(r.stamps,4)
    assert.equal(r.perfects,4)
    assert.ok(r.pathWin)
    const a=r.course.crossing
    assert.equal(r.pathHaul,a.n)
    assert.ok(a.decision<a.start&&a.end<r.course.finish)
    assert.equal(r.events.filter(e=>e.type==='act'&&e.act.bonusRoute).length,1)
    for(const name of ['success','perfect'])assert.equal(r.events.filter(e=>e.type===name&&e.kind===r.path).length,1)
    assert.equal(r.events.filter(e=>e.type==='act').length,5)
    assert.equal(r.act,null)
    assert.equal(r.feast,null)
  }
  assert.equal(top.path,'feast')
  assert.equal(top.events.filter(e=>e.type==='eat'&&e.item.duel).length,0)
  assert.equal(top.events.filter(e=>e.type==='dodge').length,4)
  assert.equal(top.guards,0)
  assert.equal(lower.path,'race')
  assert.equal(lower.guards,1)
  assert.equal(lower.events.filter(e=>e.type==='eat'&&e.item.duel).length,18)
  assert.equal(lower.events.filter(e=>e.type==='eat'&&e.item.feast).length,0)
  assert.equal(top.meters,lower.meters)
  assert.equal(top.t,lower.t)
  assert.ok(top.score>lower.score)
})
test('holding through the puffer loses the combo, never a heart. Charge survives until landing',()=>{
  const r=run('best',r=>{
    assert.equal(r.dash(),false)
    r.hold(true)
  },24)
  assert.equal(r.path,'feast')
  assert.equal(r.pathWin,false)
  assert.equal(r.pathHaul,8)
  assert.equal(r.events.filter(e=>e.type==='spicy').length,4)
  assert.equal(r.life,3)
  assert.ok(r.charged&&r.dash())
  const dry=run('best',r=>r.hold(false),24)
  assert.equal(dry.pathHaul,0)
  assert.equal(dry.life,3)
})
test('the rival takes the arc after a collision, standing still loses the race',()=>{
  const r=run('low',r=>r.hold(false),24)
  assert.equal(r.path,'race')
  assert.equal(r.guards,0)
  assert.equal(r.pathWin,false)
  assert.ok(r.events.some(e=>e.type==='snatch'))
  assert.ok(r.pathHaul<r.course.crossing.goal)
  assert.equal(r.pathHaul,8)
})
test('a race guard is banked once and absorbed before a heart',()=>{
  const r=run('low',null,24)
  assert.equal(r.guards,1)
  r.hurt('crab')
  assert.equal(r.guards,0)
  assert.equal(r.life,3)
  assert.equal(r.events.filter(e=>e.type==='rescue').length,1)
})
test('each generated menu can be read and cleared, including the late double puffer',()=>{
  let doubled=0
  for(let i=0;i<33;i++){
    const r=run('best',null,19.19,{intro:false,focus:'fork',level:i%7,seed:451+i,region:0})
    const a=r.course.crossing
    assert.equal(r.path,'feast')
    assert.ok(r.pathWin)
    assert.equal(r.pathHaul,a.n)
    assert.equal(a.waves.filter(o=>o.type!=='puff').length,a.n)
    assert.ok(a.waves.every((o,j,arr)=>o.t>a.start&&o.t<a.end&&(!j||arr[j-1].t<o.t)))
    assert.ok(!r.events.some(e=>e.type==='spicy'))
    if(a.waves.some((o,j)=>o.type==='puff'&&a.waves[j-1]?.type==='puff'))doubled++
  }
  assert.ok(doubled>0)
})
