import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {prepareModel} from '../src/mesh.js'
import {Rival} from '../src/rival.js'
import {MatchArt} from '../src/match-art.js'
import {PostArt} from '../src/octo-art.js'
import {Courier} from '../src/relay-art.js'
import {GoldWheels} from '../src/trial-art.js'

const visibleMeshes=scene=>{
  let total=0
  scene.traverseVisible(o=>{if(o.isMesh)total++})
  return total
}
test('the prepared scooter and flag stay hidden until a lower route race starts',()=>{
  const scene=new Group(),penguin=new Rival(scene)
  prepareModel(penguin,true)
  const crossing={kind:'race',start:12,end:21,goal:7,moves:[]}
  const ride={course:{crossing},pathHaul:0,x:0,time:0,speed:9}
  const draw=t=>{
    ride.t=t
    penguin.update(ride,{units:8,aspect:.5},{put(){}},1/60)
    return visibleMeshes(scene)
  }
  assert.equal(draw(2),0)
  assert.equal(draw(11.9),0)
  crossing.decided=true
  assert.equal(draw(11),0)
  assert.ok(draw(12)>0)
  assert.equal(draw(22),0)
  crossing.kind='feast'
  assert.equal(draw(12),0)
  ride.course.crossing={kind:'race',start:12,end:21}
  assert.equal(draw(0),0)
})
test('a missed trial wheel disappears, collected wheels finish their animation',()=>{
  const scene=new Group(),prizes=new GoldWheels(scene)
  const gears=[{x:1,y:1},{x:34,y:1},{x:49,y:2}]
  const draw=(time,x)=>{
    prizes.update({time,x,trial:{gears}},{post:0,yaw:0},{shine(){}},true)
    return visibleMeshes(scene)
  }
  assert.ok(draw(1,0)>0)
  gears[0].off=true
  assert.equal(draw(1.3,3),0)
  gears[0].got=1.3
  assert.ok(draw(1.4,4)>0)
  assert.equal(draw(1.7,5),0)
})

const count=root=>{
  const meshes=[]
  root.traverse(o=>{if(o.isMesh)meshes.push(o.geometry.attributes.position.count)})
  return meshes
}
test('partial preparation can finish in one frame and never doubles a model',()=>{
  for(const Actor of [Rival,MatchArt,PostArt]){
    const a=new Group(),b=new Group()
    const gradual=new Actor(a),instant=new Actor(b)
    assert.equal(prepareModel(gradual),false)
    const initial=count(a)
    assert.ok(initial.length)
    assert.ok(prepareModel(gradual,true))
    const full=count(a)
    assert.ok(full.length>initial.length)
    assert.ok(prepareModel(instant,true))
    assert.deepEqual(full,count(b))
    assert.ok(prepareModel(gradual))
    assert.deepEqual(count(a),full)
    assert.equal(gradual.buildJob,null)
  }
})
test('a change of route keeps the courier body and equips only the latest guest bike',()=>{
  const scene=new Group(),courier=new Courier(scene)
  courier.vehicleFor(1)
  assert.equal(courier.prepare(1),false)
  const old=courier.bike.root
  assert.ok(courier.prepare(3,true))
  assert.equal(old.parent,null)
  assert.equal(courier.bike.id,3)
  assert.equal(courier.bike.tuned,true)
  assert.equal(courier.root.visible,false)
  const prior=count(scene)
  assert.ok(courier.prepare(3))
  assert.deepEqual(count(scene),prior)
  const fresh=new Courier(new Group())
  assert.ok(fresh.prepare(3,true))
  assert.deepEqual(count(scene).sort(),count(fresh.root).sort())
})
