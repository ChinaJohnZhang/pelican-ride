import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Group,Box3} from 'three'
import {Bicycle} from '../src/bike.js'
import {bikes,upgrades} from '../src/collection.js'
import {applyRecord,parseCareer,tripFor} from '../src/career.js'
import {invitation,readInvite} from '../src/duel.js'
import {Ride} from '../src/ride.js'
import {pilot} from '../scripts/pilot.mjs'

test('each three-star attachment adds its own animated geometry and can be completely removed',()=>{
  const vehicle=new Bicycle(new Group())
  const sizes=new Set()
  assert.equal(new Set(upgrades).size,bikes.length)
  for(const {id,name} of bikes){
    vehicle.set(id)
    const frame=vehicle.spec
    assert.equal(vehicle.tuned,false)
    vehicle.tuned=true
    const {root,moves,spec}=vehicle.extra
    assert.ok(moves.length)
    assert.equal(spec.stance,frame.stance)
    assert.equal(spec.drive,frame.drive)
    assert.equal(spec.hands,frame.hands)
    let count=0
    root.traverse(o=>{
      if(!o.geometry)return
      count+=o.geometry.index.count
      for(const [key,v] of Object.entries(o.geometry.attributes)){
        assert.ok(!v.array.some(n=>!Number.isFinite(n)),name+' '+key)
      }
    })
    assert.ok(count>3300)
    sizes.add(count)
    const state=()=>{const a=[];root.traverse(o=>a.push(...o.matrixWorld.elements,...(o.instanceMatrix?.array||[])));return a}
    let preview
    for(let j=0;j<29;j++){
      vehicle.update(1/30,1-j/16,j/13,{menu:0,air:j>14?1:0,boost:j/29,glide:.1,parked:j<4,
        land:j*.025,jump:1,ride:{spark:.047,wake:.057,bikeUses:j>15?1:0}})
      vehicle.root.updateMatrixWorld(true)
      const pose=state()
      if(j===0)preview=pose
      if(j===27)assert.notDeepEqual(pose,preview,name+' articulation')
      assert.ok(pose.every(Number.isFinite))
      const box=new Box3().setFromObject(root,true)
      assert.ok(box.min.y>-.23&&box.max.y<4.3,name+' height')
      assert.ok(box.max.x<4&&box.min.x> -3.93,name+' width')
    }
    for(let trial=0;trial<5;trial++){
      vehicle.tuned=false
      assert.equal(vehicle.spec,frame)
      assert.equal(root.visible,false)
      vehicle.tuned=true
      assert.equal(vehicle.extra.root,root)
      assert.equal(vehicle.spec,spec)
    }
  }
  assert.equal(sizes.size,bikes.length)
})
test('stock preferences are per-bike, independent of mileage and locked until mastery',()=>{
  const p=parseCareer()
  applyRecord(p,{loadout:{bike:15,stock:1<<15}})
  assert.equal(p.bike,0);assert.equal(p.stock,0)
  applyRecord(p,{trial:{bike:15,stars:3}})
  assert.equal(p.mileage,0)
  p.mileage=800000
  applyRecord(p,{loadout:{bike:15}})
  assert.equal(tripFor(p).tuned,true)
  applyRecord(p,{loadout:{bike:15,stock:131071}})
  assert.equal(p.stock,1<<15)
  applyRecord(p,{trial:{bike:16,stars:3}})
  applyRecord(p,{loadout:{bike:16}})
  assert.equal(tripFor(p).tuned,true)
  const v=parseCareer(JSON.stringify(p))
  assert.equal(v.stock,p.stock)
  applyRecord(v,{loadout:{bike:15}})
  assert.equal(tripFor(v).tuned,false)
  assert.equal(tripFor(v).medalled,true)
})
test('shared runs show the original equipment and award exactly the same score with or without the extra parts',()=>{
  const p=parseCareer()
  p.mileage=900000;p.stars.fill(3)
  for(let i=0;i<bikes.length;i++){
    p.bike=i
    const play=trip=>{
      const ride=new Ride(trip.seed,trip.style,trip),press=pilot('best',trip.seed,true)
      while(!ride.dead){press(ride);ride.step()}
      return ride
    }
    const a=tripFor(p,null,{seed:737+13*i})
    const first=play(a)
    const plain=play({...a,medalled:false,tuned:false})
    assert.deepEqual([first.score,first.meters,first.time,first.life],[plain.score,plain.meters,plain.time,plain.life])
    const ticket=invitation(first)
    const loan=readInvite(ticket.token,ticket.score)
    assert.equal(loan.tuned,true)
    assert.equal(loan.medalled,true)
    assert.equal(loan.bike,i)
  }
  const old=readInvite('0jkw000100000w0300Yc1Mc03w4h0TY8hg7H0940gMeJM0',5512)
  assert.equal(old.bike,15)
  assert.equal(old.tuned,false)
})
