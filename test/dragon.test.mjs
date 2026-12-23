import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {Loong} from '../src/loong.js'
import {Course} from '../src/course.js'
import {Ride} from '../src/ride.js'
import {parseCareer,tripFor} from '../src/career.js'
import {invitation,readInvite} from '../src/duel.js'
import {pilot} from '../scripts/pilot.mjs'
import {regions,bikes} from '../src/collection.js'
import {bankWidth} from '../src/procession.js'

const make=(region,orders=1,stops=5,bike=0)=>tripFor({
  ...parseCareer(),region,stops,runs:stops,orders,bike,mileage:850000,stars:Array(17).fill(3)
})
test('Every sixth stamp features the dragon without displacing an order, the local theme or the fork',()=>{
  const counts=new Set()
  for(const {id} of regions){
    for(let stops=0;stops<24;stops++)for(let i=0;i<18;i++){
      const a=make(id,i,stops)
      a.visited=!!(stops%2)
      a.intro=false;a.level=i%7
      const c=new Course(1+i*53+stops,a)
      const story=c.acts.filter(v=>!v.bonusRoute)
      const kinds=story.map(v=>v.kind)
      assert.equal(story.length,4)
      assert.equal(c.acts.length,5)
      assert.equal(new Set(kinds).size,4)
      if(id&&id<12)assert.ok(kinds.includes(regions[id].rule))
      if(['chase','post','sky','surf'].includes(a.focus))assert.ok(kinds.includes(a.focus))
      const part=story.find(v=>v.kind==='dragon')
      assert.equal(!!part,(stops+1)%6===0)
      if(part){
        counts.add(part.n)
        assert.equal(part.n-2,part.goal)
        assert.ok(part.steps[0].open-part.start>1.511)
        for(const s of [-1,1])assert.ok(part.steps.filter(o=>o.side===s).length<part.goal)
      }
    }
  }
  assert.deepEqual([...counts],[7,8,9])
})

function play(trip,seed,delay=.226,strategy='cues'){
  const r=new Ride(seed,trip.style,trip)
  const stage=r.course.acts.find(a=>a.kind==='dragon')
  const pilotRun=pilot('best',seed,true)
  let at=-10,was='',hits=0,finished=false,guards=0
  while(!r.dead){
    const m=r.local
    if(m?.id==='dragon'){
      const q=m.prompt
      if(q!==was){was=q;at=r.t+delay}
      if(strategy==='left'||strategy==='right')r.hold(strategy==='right')
      else if(r.t>=at){
        if(q==='按住往右'||q==='按住回中')r.hold(true)
        if(q==='松手往左'||q==='松手回中')r.hold(false)
      }
      assert.ok(Math.abs(r.z)<=bankWidth+.00001)
      assert.ok(Number.isFinite(r.y+r.vy+r.z+m.bank+m.pos))
    }else pilotRun(r)
    r.step()
    for(const e of r.takeEvents()){
      if(e.type==='act'&&e.act.kind==='dragon')guards=r.guards
      if(e.type==='sunstone')hits++
      if(e.type==='depart'&&e.act.kind==='dragon'){
        assert.equal(e.n,hits)
        assert.equal(r.guards,guards+Number(hits>=e.act.goal))
        assert.equal(r.z,0)
        assert.ok(!r.local)
        finished=true
      }
    }
    if(r.time>148)assert.fail('practice failed to finish')
  }
  assert.ok(finished)
  return {r,hits,stage}
}
test('All 17 chassis succeed on all 3 patterns using delayed cue responses and share a faithful return challenge',()=>{
  for(const region of [0,5,12])for(const {id} of bikes){
    const trip={...make(region,1,5,id),level:id%7}
    const seed=33+768*id+19*region
    const {r,hits,stage}=play(trip,seed)
    assert.equal(hits,stage.n)
    const invite=invitation(r)
    const response=readInvite(invite.token,invite.score)
    assert.ok(response.dragon)
    const second=play(response,response.seed)
    assert.equal(second.r.score,invite.score)
    assert.equal(second.r.meters,r.meters)
    assert.equal(second.hits,hits)
    assert.deepEqual(r.splits,second.r.splits)
  }
})
test('Staying on one side cannot win a shield, and no lost pearls cost hearts',()=>{
  for(const id of [0,5,10])for(const side of ['left','right']){
    const trip=make(id)
    const out=play(trip,4490,.3,side)
    assert.ok(out.hits<out.stage.goal)
    assert.equal(out.r.arrived,true)
  }
})
test('The animated loong carries a connected spine with finite unit normals throughout the whole flight',()=>{
  const l=new Loong(new Group())
  for(let i=0;i<=480;i++){
    const t=i/27
    l.animate(t,2.863,Math.max(0,Math.sin(t*4)),t>16?1:0,.8*Math.cos(t),t<.4?1:0)
    const p=l.skin.p,n=l.skin.n
    for(let j=0;j<n.count;j+=14){
      assert.ok(Math.abs(Math.hypot(n.getX(j),n.getY(j),n.getZ(j))-1)<1e-6)
      assert.ok(Number.isFinite(p.getX(j)+p.getY(j)+p.getZ(j)))
    }
  }
})
