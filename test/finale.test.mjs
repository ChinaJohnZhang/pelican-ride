import test from 'node:test'
import {strict as assert} from 'node:assert'
import {nextChallenge,hatchling} from '../src/finale.js'
import {catalog,nextPrize,route,threshold} from '../src/collection.js'
import {parseCareer,tripFor} from '../src/career.js'
import {Ride} from '../src/ride.js'

test('milestone and after-route tasks meet at the same earned metre',()=>{
  const p=parseCareer()
  assert.equal(route.at(-1),hatchling)
  assert.equal(threshold(hatchling),740000)
  for(const item of route){
    p.mileage=threshold(item)-1
    assert.equal(nextPrize(p),item)
    assert.equal(nextChallenge(p),null)
  }
  p.mileage++
  assert.equal(nextPrize(p),null)
  assert.equal(nextChallenge(p).item,catalog.bike[0])
})

test('all 17 starting vehicles and 13 routes find remaining stars, trophies and S+ without loops',()=>{
  for(const b of catalog.bike)for(const r of catalog.region){
    const p=parseCareer()
    p.mileage=752000;p.bike=b.id;p.region=r.id
    const before=JSON.stringify(p)
    assert.equal(nextChallenge(p).item,b)
    assert.equal(JSON.stringify(p),before)
    for(let i=0;i<51;i++){
      const goal=nextChallenge(p)
      assert.equal(goal.kind,'trial')
      assert.equal(goal.total,51)
      assert.equal(goal.count,i)
      assert.equal(goal.item.id,(b.id+Math.floor(i/3))%17)
      ++p.stars[goal.item.id]
    }
    for(let i=0;i<39;i++){
      const goal=nextChallenge(p)
      assert.equal(goal.kind,'cup')
      assert.equal(goal.total,39)
      assert.equal(goal.count,i)
      assert.equal(goal.item.id,(r.id+Math.floor(i/3))%13)
      p.cups[goal.item.id]=(1+i%3)*100000+20115
    }
    p.marks.fill((3<<3)|7)
    for(let i=0;i<13;i++){
      const goal=nextChallenge(p)
      assert.equal(goal.kind,'grade')
      assert.equal(goal.total,13)
      assert.equal(goal.count,i)
      assert.equal(goal.item.id,(r.id+i)%13)
      p.marks[goal.item.id]=(4<<3)|7
    }
    assert.equal(nextChallenge(parseCareer(JSON.stringify(p))),null)
  }
})
test('baby dragon is optional, persists after the last award and protects once per station',()=>{
  const p=parseCareer(JSON.stringify({v:2,mileage:740000,pal:hatchling.id,bike:16}))
  assert.equal(p.pal,hatchling.id)
  const earlier=parseCareer(JSON.stringify({...p,mileage:739999}))
  assert.equal(earlier.pal,0)
  for(let i=1;i<=3;i++){
    const r=new Ride(i,0,tripFor(p,null,{seed:i}))
    const life=r.life
    assert.equal(r.bike,16)
    assert.equal(r.guards,1)
    r.hurt('crate')
    assert.equal(r.life,life)
    assert.equal(r.guards,0)
    r.protect=0
    r.hurt('crate')
    assert.equal(r.life,life-1)
  }
})
