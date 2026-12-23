import test from 'node:test'
import assert from 'node:assert/strict'
import {Career,applyRecord,parseCareer,tripFor} from '../src/career.js'
import {deliveryGrade,grades,gradeHint,remainingTask} from '../src/awards.js'
import {tasks} from '../src/orders.js'
import {Ride,LIMIT} from '../src/ride.js'
import {pilot} from '../scripts/pilot.mjs'

test('arrival, undamaged delivery, 4 goals and 4 perfects earn four distinct grades',()=>{
  for(const [hits,stamps,perfects,value] of [[2,3,3,1],[0,2,2,2],[1,4,4,2],[0,4,3,3],[0,4,4,4]]){
    const run={hits,stamps,perfects,arrived:true}
    assert.equal(deliveryGrade(run),value)
    assert.ok(gradeHint({...run,grade:value}).includes(value===4?'全程无伤':grades[value+1].label))
    for(const skip of [{arrived:false},{trial:{}},{tide:{}}])assert.equal(deliveryGrade({...run,...skip}),0)
  }
  for(const task of Object.values(tasks))assert.match(remainingTask({...task,goal:8,value:6}),/ 2 /)
})
test('arrival score is credited once, transferred to next leg, bounded by the local score cap',()=>{
  for(const initial of [0,LIMIT-15900,LIMIT]){
    const p=parseCareer()
    const trip=tripFor(p,null,{intro:true,seed:5})
    const r=new Ride(trip.seed,trip.style,{...trip,initial})
    const auto=pilot('best')
    while(!r.dead){auto(r);r.step()}
    assert.ok(r.arrived)
    assert.equal(r.grade,4)
    assert.equal(r.score,Math.min(LIMIT,r.meters+initial+r.bonus))
    if(!initial)assert.equal(r.prizePoints,1800)
    else assert.equal(r.score,LIMIT)
    if(initial===LIMIT)assert.equal(r.prizePoints,0)
    const game=new Career()
    const outcome=game.finish(r)
    r.step()
    assert.equal(game.finish(r),outcome)
    assert.equal(game.data.history.length,1)
    assert.equal(game.data.best,r.score)
    assert.equal(game.dispatch(undefined,77).initial,r.score)
    assert.equal(game.data.marks[0],39)
    assert.equal(parseCareer(JSON.stringify(game.data)).marks[0],39)
  }
})
test('a clean run and a later run with 4 goals do not combine into an S',()=>{
  const p=parseCareer(JSON.stringify({v:2,marks:[7]}))
  assert.equal(p.marks[0]>>3,0)
  const a={region:2,first:true,arrived:true,final:true,meters:75,fish:12,grade:2}
  applyRecord(p,{...a,clean:true})
  applyRecord(p,{...a,star:true})
  assert.equal(p.marks[2],23)
  applyRecord(p,{...a,star:true,clean:true,grade:3})
  applyRecord(p,a)
  assert.equal(p.marks[2],31)
})
