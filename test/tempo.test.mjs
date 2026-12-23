import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ride,STEP,RUSH,LIMIT} from '../src/ride.js'
import {pace,present} from '../src/tempo.js'
import {tripFor,parseCareer} from '../src/career.js'
import {pilot} from '../scripts/pilot.mjs'

function begin(opts={}){
  const trip={...tripFor(parseCareer(),null,{seed:5,journey:1,intro:true}),...opts}
  const r=new Ride(5,trip.style,trip)
  r.clockRate=pace(r)
  return r
}
function tick(r){
  r.step()
  r.clockRate=pace(r,STEP)
}
function run(r,time,input=()=>{}){
  while(!r.dead&&r.activeTime<time){
    input(r)
    tick(r)
  }
  return r
}
test('opening always moves, offers a tap at two seconds and catches idle play at the original crate',()=>{
  const r=begin()
  let v=0,first=0
  while(!r.dead){
    const forward=r.speed*r.clockRate
    assert.ok(forward>=v-1e-8,'no sudden slow motion near a crab or the fork')
    v=forward
    tick(r)
    if(!first&&r.fish)first=r.activeTime
  }
  assert.ok(first>.18&&first<.34)
  assert.equal(r.meters,118)
  assert.equal(r.reason,'crate')
  assert.equal(r.hits,3)
  assert.ok(r.activeTime>7.5&&r.activeTime<8)
})
test('a short tap in response to the opening cue clears the crab at different frame rates',()=>{
  for(const hz of [30,60,90,120])for(const delay of [.086,.13,.18,.23,.28,.31]){
    const r=begin()
    let cue=-1,acc=0,at=0,land=0
    for(let i=0;i<3*hz;i++){
      const now=i/hz
      if(cue<0&&r.course.moves[0].jumpAt-r.t<.248)cue=now
      r.hold(cue>=0&&now-cue>=delay&&now-cue<delay+.062)
      acc+=1/hz
      while(acc+1e-10>=STEP/r.clockRate){
        acc-=STEP/r.clockRate
        tick(r)
        if(!at&&r.jumps)at=r.activeTime
        if(at&&!land&&r.ground)land=r.activeTime
      }
    }
    const key=[hz,delay,cue,at,land].join('/')
    assert.ok(cue>1.93&&cue<2.04,key)
    assert.equal(r.hits,0,key)
    assert.ok(land-at>.50&&land-at<.61,key)
  }
})
test('the same first tap takes the lower fork alone or the upper fork with a second tap',()=>{
  for(const hz of [30,60,90,120])for(const delay of [.016,.08,.15,.24,.327,.392]){
    for(const double of [false,true]){
      const r=begin()
      run(r,4.98,pilot('best'))
      const fork=r.course.moves.find(m=>m.pattern==='fork')
      let cue=-1,acc=0
      for(let i=0;i<2.5*hz;i++){
        const t=i/hz
        if(cue<0&&fork.jumpAt-r.t<.186)cue=t
        const age=t-cue-delay
        r.hold(cue>=0&&(age>=0&&age<.041||double&&age>=.214&&age<.326))
        acc+=1/hz
        while(acc>=STEP/r.clockRate){
          acc-=STEP/r.clockRate
          tick(r)
        }
      }
      const key=[hz,delay,double].join('/')
      assert.equal(r.hits,0,key)
      assert.equal(r.path,double?'feast':'race',key)
    }
  }
})
test('an optional upper-deck hop earns the parcel and skipping it is safe',()=>{
  const branch=tap=>{
    const r=begin(),player=pilot('best')
    run(r,9.53,r=>{
      if(!tap&&r.t>9.715)r.hold(false)
      else player(r)
    })
    assert.equal(r.path,'feast')
    assert.equal(r.hits,0)
    return {score:r.score,n:r.events.filter(e=>e.type==='eat'&&e.item.type==='parcel').length}
  }
  const a=branch(true),b=branch(false)
  assert.equal(a.n,b.n+1);assert.ok(a.score>b.score)
})
test('boost, magnet, landing shield, and whale cooldown keep real seconds',()=>{
  const r=begin({bike:7,pal:8,style:13,supply:1})
  run(r,2.11)
  r.charge=r.need
  assert.ok(r.dash())
  assert.equal(r.duration,RUSH+1+.5+2)
  const at=r.activeTime
  r.gravity=5
  r.landingShield=r.protect=1
  run(r,at+.96)
  assert.ok(r.protect>0)
  run(r,at+1.015)
  assert.equal(r.protect,0)
  run(r,at+4.97)
  assert.ok(r.gravity>0)
  run(r,at+5.015)
  assert.equal(r.gravity,0)
  run(r,at+r.duration-.025)
  assert.ok(r.rush)
  run(r,at+r.duration+.016)
  assert.equal(r.rush,0)
  const w=begin({bike:6})
  w.hurt('water')
  w.course.traps.length=w.course.holes.length=0
  run(w,16)
  assert.ok(w.time>20)
  w.hurt('water')
  assert.equal(w.bikeUses,1)
  run(w,20.03)
  w.hurt('water')
  assert.equal(w.bikeUses,2)
})
test('draws interpolate the road between ticks without modifying score, physics or hit boxes',()=>{
  const r=begin(),pose=Object.create(r)
  let acc=0,last=0
  for(let i=0;i<124;i++){
    acc+=1/60
    while(acc+1e-10>=STEP/r.clockRate){
      acc-=STEP/r.clockRate
      tick(r)
    }
    const before=[r.x,r.time,r.score,r.y,r.meters]
    const visible=present(r,pose,acc)
    const dx=visible.x-last
    assert.ok(dx>.16&&dx<.17,dx)
    assert.deepEqual(before,[r.x,r.time,r.score,r.y,r.meters])
    assert.ok(visible.x-r.x<r.speed*STEP+1e-6)
    last=visible.x
  }
})
test('measured races stay real time, precision activities ease in, no rate flicker',()=>{
  assert.equal(pace({tide:true}),1)
  assert.equal(pace({trial:true}),1.08)
  for(const path of ['best','low']){
    const r=begin(),finger=pilot(path)
    let last=r.clockRate,saw=false
    while(!r.dead){
      finger(r)
      tick(r)
      assert.ok(Math.abs(last-r.clockRate)<.005)
      if(r.act&&r.clockRate<=1.16)saw=true
      last=r.clockRate
    }
    assert.ok(saw&&r.arrived)
    assert.ok(r.activeTime>72&&r.activeTime<89)
    assert.ok(r.activeTime<r.time)
  }
})
test('orders can still advance after a long streak reaches the score limit',()=>{
  for(const initial of [0,LIMIT-50,LIMIT]){
    const r=begin({initial,orderSpec:{id:'score',start:0,goal:1200}})
    run(r,1.1)
    assert.equal(r.order.value,r.meters+r.bonus)
    run(r,19,pilot('best'))
    assert.ok(r.order.done)
    assert.equal(r.events.filter(e=>e.type==='order').length,1)
    assert.ok(r.score<=LIMIT)
    if(initial===LIMIT)assert.equal(r.score,LIMIT)
  }
})
test('one second of gliding is one real second towards the order',()=>{
  const r=begin({orderSpec:{id:'soar',start:0,goal:6}})
  r.hold(true)
  run(r,.95)
  assert.ok(r.time>1&&r.gliding)
  assert.equal(r.order.value,0)
  run(r,1.15)
  assert.equal(r.order.value,1)
})
