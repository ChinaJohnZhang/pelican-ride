import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.js'
import {invitation,readInvite,stationScore} from '../src/duel.js'
import {Career,tripFor,parseCareer} from '../src/career.js'
import {practice} from '../src/trial.js'
import {regatta} from '../src/tide.js'
import {pilot} from '../scripts/pilot.mjs'

function ride(p,control='best',dash=false){
  const r=new Ride(p.seed,p.style,p)
  const press=pilot(control,p.seed,dash)
  while(!r.dead){
    press(r);r.step()
    assert.ok(r.time<155)
  }
  return r
}
function open(ticket){
  return readInvite(ticket.token,ticket.score)
}
function conditions(i){
  const orders=[0,1,2,3,4,8,11,12,23,37,160,5732,1e9][i%13]
  const region=(i*5)%13
  const p=Object.assign(parseCareer(),{mileage:1800000,partial:i%3,orders,runs:i+23,stops:i,
    supply:i%6-1,pal:i%20,bike:i%17,style:(i*3)%17,region})
  p.marks[region]=i%5?39:0
  p.cups.fill(334000)
  return {...tripFor(p,null,{intro:i%41===0,seed:0x7fffffff+i*7491}),
    initial:210336,bag:7761,before:92270,life:1+i%3,leg:901,level:i%7}
}
test('same bike, course, order placement, rules and supplies reproduce the exact stage score and splits',()=>{
  for(let i=0;i<136;i++){
    const p=conditions(i)
    const control=i%10===3?'low':i%9===1?.16:'best'
    const first=ride(p,control,i%2)
    const ticket=invitation(first)
    assert.match(ticket.token,/^[a-zA-Z0-9_-]+$/)
    assert.ok(ticket.token.length<=121)
    const shared=open(ticket)
    for(const k of ['seed','style','bike','pal','level','life','region','supply'])assert.equal(shared[k],p[k])
    assert.equal(shared.initial+shared.before+shared.bag,0)
    assert.equal(shared.duel.score,first.score-p.initial)
    const second=ride(shared,control,i%2)
    assert.equal(second.score,stationScore(first),JSON.stringify({p,shared}))
    assert.equal(second.life,first.life)
    assert.equal(second.t,first.t)
    assert.equal(second.path,first.path)
    assert.equal(second.grade,first.grade)
    assert.deepEqual(second.splits,first.splits)
    assert.deepEqual(second.splits,shared.duel.splits)
    assert.equal(second.lead||0,0)
    assert.equal(invitation(second).token,ticket.token)
  }
})
test('a loaned ride never alters the record, travel, items or bank on this device',()=>{
  const p=new Career(()=>assert.fail('unexpected save'))
  p.data.travel=[11238,1492,95,0,2,43];p.data.partial=13;p.data.supply=4
  const before=JSON.stringify(p.data)
  const shared=open(invitation(ride(conditions(16))))
  const r=new Ride(shared.seed,shared.style,shared)
  const finger=pilot()
  assert.equal(r.bike,16)
  while(!r.dead){
    finger(r);r.step()
    if(!(r.meters%75))assert.equal(p.bank(r),null)
  }
  const result=p.finish(r)
  assert.equal(result.ride,r)
  assert.equal(result.newBest,false)
  assert.deepEqual(result.unlocks,[])
  assert.equal(JSON.stringify(p.data),before)
})
test('reject truncated, malformed and mismatched rematches',()=>{
  const ticket=invitation(ride(conditions(11)))
  const q=ticket.token
  const score=ticket.score
  for(const bad of [q.slice(0,-1),q+'a',q+'~','0'+q,'','A'.repeat(256),null]){
    assert.equal(readInvite(bad,score),null)
  }
  assert.equal(readInvite(q,score+1),null)
  assert.equal(readInvite(q,-1),null)
  assert.equal(invitation(ride(practice(0))),null)
  assert.equal(invitation(ride(regatta(parseCareer()))),null)
  assert.equal(invitation(new Ride(1)),null)
})
