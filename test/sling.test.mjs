import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride,STEP} from '../src/ride.js'
import {parseCareer,tripFor} from '../src/career.js'
import {invitation,readInvite} from '../src/duel.js'
import {fleetAt,connect,Swing,swingX,swingY,targetY} from '../src/sling.js'
import {pilot} from '../scripts/pilot.mjs'

function run(trip,input=null,complete=false,lower=false){
  const r=new Ride(trip.seed,trip.style,trip)
  const auto=pilot(lower?'low':'best',r.seed)
  while(!r.dead&&(complete||r.t<r.course.crossing.end+.02)){
    if(input&&r.local?.id==='sling')input(r.local,r)
    else auto(r)
    r.step()
    assert.ok(Number.isFinite(r.score+r.y+r.x))
    if(r.local?.id==='sling')assert.ok(Number.isFinite(r.local.x+r.local.lean))
  }
  return r
}
test('upper routes alternate by progress, rare balloons arrive in stages, early riders keep the feast',()=>{
  for(const [mileage,max] of [[0,0],[12499,0],[12500,1],[119999,1],[120000,2],[419999,2],[420000,3]]){
    const p=Object.assign(parseCareer(),{stops:5,runs:5,mileage})
    const trip=tripFor(p,null,{seed:129})
    assert.equal(trip.fleet,max)
    assert.equal(fleetAt(p,6),0)
    const upper=run(trip)
    assert.equal(upper.path,max?'sling':'feast')
    if(max){
      const list=upper.course.crossing.ropes
      assert.equal(list[0].make,max)
      assert.ok(list.every(o=>o.make>0&&o.make<=max))
    }
  }
})
test('2,700 swings have a single readable release window. Trajectory and input agree at 120 Hz',()=>{
  for(let seed=1;seed<=900;seed++){
    const a={start:0,end:9.814,fleet:seed%3+1,id:7}
    connect(a,seed)
    for(let j=0;j<3;j++){
      const o=a.ropes[j]
      const events=[]
      const r={t:o.t-STEP,y:swingY(o,o.from),down:true,send:type=>events.push(type)}
      const s=new Swing(a,r)
      s.index=j
      s.reset(r,r.t,swingX(o,o.from),r.y)
      let last=false,bands=0,lit=0
      for(let i=0;i<224&&!s.flight;i++){
        r.t+=STEP
        s.step(r,STEP)
        if(s.lit){
          if(!last)bands++
          lit+=STEP
          const {duration:d,vx,vy}=s.forecast
          assert.ok(Math.abs(s.x+vx*d-o.reach)<1e-6)
          const height=r.y+vy*d-.5*o.gravity*d*d
          assert.ok(Math.abs(height-targetY(o,r.t+d))<=o.clearance+1e-6)
        }
        last=s.lit
      }
      assert.equal(bands,1)
      assert.ok(lit>=.387&&lit<.662)
      assert.deepEqual(events,['green','detach'])
      assert.equal(s.flight.valid,false)
    }
  }
})
test('a prompt-only rider can collect all three stars. Holding, early release and no input never pass for a launch',()=>{
  for(let i=0;i<45;i++){
    const trip={...tripFor(parseCareer(),null,{seed:815+i}),fleet:1+i%3,bike:i%17}
    let since=null
    const r=run(trip,(m,r)=>{
      assert.equal(r.dash(),false)
      if(m.prompt==='松手摘星！'){
        if(since===null)since=r.t
        if(r.t-since>.273)r.hold(false)
      }else{
        since=null
        if(m.prompt.includes('按住'))r.hold(true)
      }
    })
    assert.equal(r.pathHaul,3)
    assert.ok(r.pathWin&&r.charged)
    assert.equal(r.stamps,0)
    assert.equal(r.events.filter(e=>e.type==='perfect'&&e.kind==='sling').length,1)
    assert.equal(r.events.filter(e=>e.type==='snare').length,3)
    for(const press of [()=>true,()=>false,(m,r)=>r.t-m.current.t<.387]){
      const missed=run(trip,(m,r)=>r.hold(press(m,r)))
      assert.equal(missed.pathHaul,0)
      assert.equal(missed.pathWin,false)
      assert.equal(missed.life,3)
      assert.equal(missed.local,null)
    }
  }
})
test('a canceled touch causes no detach. Regrabbing works, the last flight lands on the pier',()=>{
  const trip={...tripFor(parseCareer(),null,{seed:41}),fleet:2}
  const canceled=new Set()
  const r=run(trip,(m,r)=>{
    if(!m.active||m.flight||m.returning)return r.hold(!m.flight)
    if(!canceled.has(m.index)&&m.lit){
      m.cancel()
      r.hold(false)
      assert.equal(m.flight,null)
      assert.equal(m.prompt,'按住继续')
      canceled.add(m.index)
    }else r.hold(!m.lit||!r.down)
  })
  assert.equal(canceled.size,3)
  assert.equal(r.pathHaul,3)
  assert.equal(r.local,null)
  assert.equal(r.ground,true)
})
test('both forks, fleet and courier survive sharing. A perfect bonus never adds a fifth stamp',()=>{
  for(let i=1;i<=9;i++){
    const trip={...tripFor(parseCareer(),null,{seed:546+i}),guest:i,fleet:i%3+1}
    const upper=run(trip,null,true),lower=run(trip,null,true,true)
    assert.equal(upper.path,'sling')
    assert.equal(lower.path,'relay')
    assert.ok(upper.arrived&&lower.arrived)
    assert.equal(upper.meters,lower.meters)
    assert.equal(upper.stamps,4)
    assert.equal(upper.perfects,4)
    const ticket=invitation(upper)
    const replay=readInvite(ticket.token,ticket.score)
    assert.equal(replay.fleet,trip.fleet)
    assert.equal(replay.guest,trip.guest)
    const friend=run(replay,null,true)
    assert.equal(friend.score,upper.score)
    assert.equal(invitation(friend).token,ticket.token)
  }
})
