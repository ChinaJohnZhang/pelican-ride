import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride} from '../src/ride.js'
import {tripFor,parseCareer} from '../src/career.js'
import {invitation,readInvite} from '../src/duel.js'
import {pierBox} from '../src/octo.js'
import {pilot} from '../scripts/pilot.mjs'

function ride(i=1,flags={}){
  const p=Object.assign(parseCareer(),{mileage:876543,runs:4,stops:4,orders:1})
  return new Ride(71+313*i,0,{...tripFor(p,null,{intro:false}),level:i%7,...flags})
}
test('the landing spot stays locked through flight, and reaching either basket is possible at every difficulty',()=>{
  for(let i=0;i<35;i++)for(const level of ['low','best']){
    const r=ride(i),input=pilot(level)
    let first=null,lock=null
    const a=r.course.acts[0]
    assert.equal(a.kind,'octo')
    while(r.t<a.end){
      input(r)
      const m=r.local
      if(m?.current?.sent){
        const o=m.current
        if(lock!==o){
          lock=o
          first=[m.high,m.low]
          assert.equal(o.bag,level==='low'?1:2)
          assert.ok(Math.abs(o.arrive-o.sent-pierBox.time)<1e-9)
          assert.equal(m.arc(o.y,1),o.y)
          assert.equal(m.arc(o.y,0,3.889),3.889)
          assert.ok(m.arc(o.y,.5)>o.y-.1)
        }
        assert.equal(m.high,first[0]);assert.equal(m.low,first[1])
      }
      const n=r.haul,energy=r.charge
      r.step()
      if(n===0&&r.haul)assert.equal(r.charge-energy,level==='low'?9:2)
    }
    const hits=r.events.filter(e=>e.type==='basket')
    assert.equal(hits.length,5)
    assert.ok(hits.every(e=>e.gold===(level==='best')&&e.gain===(level==='low'?100:300)))
    assert.equal(r.stamps,1)
    assert.equal(r.perfects,1)
    assert.equal(r.life,3)
  }
})
test('timeout, a short toss and cancellation each leave the following throws playable',()=>{
  for(const form of ['held','idle','short','pause']){
    const r=ride(),a=r.course.acts[0],input=pilot()
    let cancel=false
    while(r.t<a.end){
      if(!r.local)input(r)
      else if(form==='held')r.hold(true)
      else if(form==='idle')r.hold(false)
      else if(form==='short'&&!r.local.index)r.hold(r.t<a.steps[0].open+.025)
      else if(form==='pause'&&!cancel&&r.local.target){
        cancel=true
        r.local.cancel()
        r.hold(false)
        assert.equal(a.steps[0].sent,undefined)
      }else input(r)
      r.step()
    }
    const count=form==='pause'?5:form==='short'?4:0
    assert.equal(r.events.filter(e=>e.type==='basket').length,count,form)
    assert.equal(r.events.filter(e=>e.type==='drop').length,5-count,form)
    assert.equal(r.life,3)
    assert.equal(r.perfects,Number(count===5))
  }
})
test('both pre-post-office and current race tokens preserve the original fourth route',()=>{
  for(const legacyShows of [true,false])for(const show of [4,8,60]){
    const r=ride(413,{legacyShows,show}),input=pilot()
    while(!r.dead){input(r);r.step()}
    const ticket=invitation(r)
    const shared=readInvite(ticket.token,ticket.score)
    assert.equal(shared.legacyShows,legacyShows)
    const other=new Ride(shared.seed,shared.style,shared),auto=pilot()
    while(!other.dead){auto(other);other.step()}
    assert.equal(other.course.chartStops.includes('octo'),!legacyShows)
    assert.deepEqual(other.course.chartStops,r.course.chartStops)
    assert.equal(other.score,r.score)
    assert.deepEqual(other.splits,r.splits)
  }
})
