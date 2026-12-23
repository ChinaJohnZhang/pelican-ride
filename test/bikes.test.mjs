import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride,STEP,CHARGE,RUSH} from '../src/ride.js'
import {parseCareer,tripFor} from '../src/career.js'
import {bikes} from '../src/collection.js'

const race=(bike,style=0,pal=0,region=0,seed=3)=>{
  const progress=parseCareer(JSON.stringify({v:2,bike,style,pal,region,mileage:900000}))
  const route=tripFor(progress,null,{seed,journey:234,intro:true})
  const r=new Ride(seed,style,route)
  assert.equal(r.bike,bike)
  return r
}
function collect(r,t,n=1){for(let i=0;i<n;i++)r.collect({type:t})}
function empty(r){
  for(const k of ['traps','holes','decks','springs','pickups','acts','moves','hoops'])r.course[k].length=0
  return r
}
const ticks=(r,n)=>{for(let i=0;i<n;i++)r.step(STEP);return r}
test('海风号 rewards a sustained chain, without changing fish count',()=>{
  const classic=race(0),orange=race(1)
  for(const r of [classic,orange])collect(r,'fish',20)
  assert.equal(classic.fish,orange.fish)
  assert.equal(classic.bonus-orange.bonus,80)
  assert.equal(classic.bikeUses,2)
  assert.equal(classic.need,CHARGE)
})
test('橙子汽水 needs 16 on the first and all subsequent charges',()=>{
  const r=empty(race(1))
  for(let i=0;i<3;i++){
    collect(r,'fish',15)
    assert.equal(r.charged,false)
    collect(r,'fish')
    assert.equal(r.dash(),true)
    ticks(r,Math.ceil(RUSH/STEP)+1)
  }
  const hot=race(1,2)
  assert.ok(hot.charged)
  assert.equal(hot.charge,16)
  assert.equal(hot.dash(),true)
})
test('樱桃餐车 heals once per pair of parcels and never exceeds three hearts',()=>{
  const r=race(2)
  r.life=1
  collect(r,'parcel')
  assert.equal(r.life,1)
  collect(r,'parcel')
  assert.equal(r.life,2)
  collect(r,'parcel',6)
  assert.equal(r.life,3)
  assert.equal(r.events.filter(e=>e.type==='restore').length,2)
  assert.equal(r.parcels,8)
})
test('蜂蜜高轮 clears the same crab as the reference rider hits, ignores upper deck and boxes',()=>{
  for(const id of [0,3]){
    const r=empty(race(id))
    r.course.traps.push({type:'crab',x:5,y:.413})
    ticks(r,177)
    assert.equal(r.life,id===3?3:2)
    assert.equal(r.bikeUses,id===3?1:0)
  }
  const r=empty(race(3))
  r.course.traps.push({type:'crab',x:5,y:4.51,base:4.34},{type:'crate',height:1.8,x:9,y:1})
  ticks(r,172)
  assert.equal(r.bikeUses,0)
  assert.equal(r.life,2)
})
test('海燕号 halves the terminal fall rate only while gliding',()=>{
  for(const id of [0,4]){
    const r=empty(race(id))
    r.hold(true)
    ticks(r,112)
    assert.equal(r.gliding,true)
    assert.equal(r.vy,id===4?-1.49:-2.98)
    r.hold(false)
    ticks(r,10)
    assert.ok(r.vy< -3.9)
  }
})

test('雪夜邮车 skims a narrow gap and can still jump at the edge of the ice',()=>{
  const gap=(id,length=15)=>{
    const r=empty(race(id))
    r.course.holes.push({left:.3,right:length,start:0,end:2})
    return r
  }
  for(const [bike,life] of [[0,2],[5,3]])assert.equal(ticks(gap(bike,4.31),105).life,life)
  const r=gap(5)
  ticks(r,66)
  assert.ok(r.ground&&r.ice>0)
  r.hold(true);r.step()
  assert.equal(r.jumps,1)
  assert.equal(r.flaps,0)
  const fall=gap(5)
  ticks(fall,134)
  assert.equal(fall.life,2)
  assert.equal(fall.bikeUses,1)
})
test('青瓷小鲸 resurfaces on water only, at most once every 20 s',()=>{
  const r=empty(race(6))
  r.hurt('water')
  assert.ok(r.wake>0&&r.ground&&r.life===3)
  ticks(r,391)
  assert.equal(r.wake,0)
  r.hurt('water')
  assert.equal(r.life,2)
  ticks(r,2012)
  r.hurt('water')
  assert.equal(r.life,2)
  assert.equal(r.bikeUses,2)
  const other=race(6)
  other.hurt('crate')
  assert.equal(other.life,2)
})
test('绯红流星 extends this rush, never the next one, stacks with existing time bonuses',()=>{
  const r=empty(race(7,13,8))
  r.course.traps.push({x:3,y:.514,type:'crab'})
  r.energize(20)
  assert.ok(r.dash())
  assert.equal(r.duration,RUSH+1+.5+2)
  ticks(r,780)
  assert.equal(r.rush,0)
  r.energize(20)
  assert.ok(r.dash())
  assert.equal(r.duration,RUSH+1+.5)
})
test('紫电独轮 discharges once on a double jump and hits only the nearest obstacle',()=>{
  const r=empty(race(8))
  const a={x:8,type:'puff',y:4.7},b={x:9,type:'crab',y:.47}
  r.course.traps.push(a,b)
  r.hold(true)
  ticks(r,19)
  assert.equal(r.smashed,0)
  r.hold(false);r.hold(true);r.step()
  assert.equal(r.flaps,1)
  assert.ok(a.off&&!b.off&&r.spark>0)
  assert.equal(r.smashed,1)
  assert.equal(r.events.filter(e=>e.type==='smash')[0].source,'spark')
  ticks(r,56)
  assert.equal(r.spark,0)
})

test('乌金快线 gives .5 s per hit, capped at two seconds per rush',()=>{
  const r=empty(race(9))
  r.energize(20)
  const span=r.duration
  r.dash()
  for(let n=0;n<5;n++)r.smash({type:'crate',x:1,y:1})
  assert.equal(r.duration,span+2)
  assert.equal(r.rush,span+2)
  assert.equal(r.smashed,5)
  ticks(r,610)
  r.energize(20);r.dash()
  assert.equal(r.rush,span)
  assert.equal(r.extraSteam,0)
})
test('新月摇篮 attracts far fish for five seconds, but not remote parcels',()=>{
  const r=empty(race(10))
  collect(r,'fish',9)
  const fish={type:'fish',id:12,t:4,x:4.16,y:3.21},gift={...fish,type:'parcel'}
  r.course.pickups.push(fish,gift)
  r.grab();assert.equal(r.fish,9)
  collect(r,'fish')
  r.grab();assert.equal(r.fish,11)
  assert.ok(fish.off&&!gift.off)
  ticks(r,602)
  assert.equal(r.gravity,0)
})
test('太阳神 pays a full bar on perfect even if the rider is still rushing',()=>{
  for(const hot of [false,true]){
    const r=empty(race(11))
    r.act={start:0,end:3,kind:'sky',goal:1,n:2}
    if(hot){r.energize(20);r.dash()}
    r.claim({})
    assert.equal(r.charged,false)
    r.claim({})
    if(hot){
      assert.equal(r.charged,false)
      ticks(r,331)
    }
    assert.ok(r.charged)
    assert.equal(r.bikeUses,1)
  }
})
test('星云漫游 exchanges the first two crates, including on a deck, no duplicate rewards',()=>{
  const r=empty(race(12))
  r.course.block(.52)
  r.course.block(.84,4.34,true)
  r.course.block(1.23)
  r.step()
  assert.deepEqual(r.course.traps.map(o=>o.off),[true,true,false])
  assert.deepEqual(r.course.pickups.map(o=>o.type),['parcel','parcel'])
  assert.ok(r.course.pickups[1].y>6)
  ticks(r,185)
  assert.equal(r.parcels,1)
  assert.equal(r.bikeUses,2)
  assert.equal(r.life,2)
})

test('白昼彗星 shields a double-jump landing for one second, not a single jump',()=>{
  for(const double of [false,true]){
    const r=empty(race(13))
    r.hold(true);ticks(r,20);r.hold(false)
    if(double){r.hold(true);r.step();r.hold(false)}
    ticksUntil(r,()=>r.ground,280)
    assert.equal(r.landingShield,double?1:0)
    r.hurt('crab')
    assert.equal(r.life,double?3:2)
    ticks(r,121)
    assert.equal(r.landingShield,0)
    if(double){r.hurt('crab');assert.equal(r.life,2)}
  }
})
function ticksUntil(r,condition,max){
  for(let j=0;j<max&&!condition();j++)r.step()
  assert.ok(condition())
}
test('花园舞会 recovers missed parcels once, without changing uncollected fish',()=>{
  const r=empty(race(14))
  r.course.fish(.218,7.83,'parcel');r.course.fish(.271,7.986)
  ticks(r,68)
  assert.equal(r.parcels,1)
  assert.equal(r.fish,5)
  assert.equal(r.bikeUses,1)
  assert.ok(r.flutter>0)
  ticks(r,94)
  assert.equal(r.flutter,0)
  assert.equal(r.parcels,1)
})
test('雷雨之后 strikes the road in front on landing, not another tier or aerial objects',()=>{
  const r=empty(race(15))
  const targets=[
    {type:'crab',x:2},{type:'crate',x:4},{type:'crate',base:4.34,x:4.17},
    {type:'puff',x:4.3,y:4.736},{type:'crate',x:8}
  ]
  r.course.traps.push(...targets)
  r.ground=false;r.y=.02;r.vy=-9;r.age=.6;r.step()
  assert.equal(r.smashed,2)
  assert.equal(r.bikeUses,1)
  assert.ok(r.quake>0)
  assert.deepEqual(targets.map(x=>!!x.off),[true,true,false,false,false])
})
test('虹鳞龙舟 steers to rings and delivery sides only during a dash',()=>{
  for(const id of [0,16]){
    for(const kind of ['sky','post']){
      const r=empty(race(id))
      if(kind==='sky')r.course.airshow(.341,1)
      else r.course.express(.341,1)
      const next=kind==='sky'?r.course.hoops[0]:r.course.acts[0].posts[0]
      if(kind==='sky')next.y=7.678
      ticksUntil(r,()=>r.t>next.t-1.149,570)
      r.energize(20)
      r.dash()
      ticksUntil(r,()=>r.t>next.t+.238,207)
      assert.equal(r.steering,id===16)
      assert.equal(r.hoops+r.deliveries,id===16?1:0)
      assert.equal(r.bikeUses,id===16?1:0)
      ticks(r,297)
      assert.equal(r.steering,false)
    }
  }
})
test('Every vehicle unlocks with mileage and the initial vehicle remains selectable',()=>{
  for(const {id,name,km,perk} of bikes){
    const mileage=Math.round(km*1000)
    assert.ok(perk&&name)
    const p=parseCareer(JSON.stringify({v:2,mileage,bike:id}))
    assert.equal(tripFor(p).bike,id)
    if(id>0){
      const early=parseCareer(JSON.stringify({v:2,mileage:mileage-1,bike:id}))
      assert.equal(tripFor(early).bike,0)
    }
  }
})
