import test from 'node:test'
import assert from 'node:assert/strict'
import {Career,KEY,SOUND,tripFor,parseCareer} from '../src/career.js'
import {sealCount,stampBits,unlocked} from '../src/stamps.js'
import {exportCareer,readBackup,restoreCareer,backupLimit} from '../src/backup.js'
import {waveRun} from '../scripts/wave.mjs'
import {keepWave,addRecord,waveToken} from '../src/wave-invite.js'
import {regatta} from '../src/tide.js'
import {Ride} from '../src/ride.js'
import {invitation,readInvite} from '../src/duel.js'
import {practice} from '../src/trial.js'
import {pilot} from '../scripts/pilot.mjs'

function storage(t){
  const values=new Map()
  const before=globalThis.window
  globalThis.window={localStorage:{
    setItem:(k,v)=>values.set(k,String(v)),
    getItem:k=>values.get(k)??null,
    removeItem:k=>values.delete(k)
  }}
  t.after(()=>{if(before)globalThis.window=before;else delete globalThis.window})
  return values
}
function play(trip,assist=true){
  const r=new Ride(trip.seed,trip.style,trip)
  const finger=pilot('best',trip.seed,true)
  while(!r.dead){
    if(assist)finger(r)
    r.step()
    assert.ok(r.time<160)
  }
  return r
}

test('a first trial unlocks the courier, even with no stars, and rest is persistent',t=>{
  storage(t)
  const a=new Career()
  assert.equal(a.data.mail,0)
  a.finish(play(practice(0),false))
  assert.equal(a.data.mail,2)
  a.update({mail:3})
  const b=new Career()
  assert.equal(b.data.mail,3)
  b.finish(play(practice(1)))
  assert.equal(b.data.mail,3)
  assert.equal(b.data.mileage,0)
  assert.ok(stampBits(b.data)&1)
})

test('four different milestones unlock the saucer, and all eight are attainable',t=>{
  storage(t)
  const p=new Career()
  assert.equal(stampBits(p.data),0)
  p.update({orbit:2})
  assert.equal(p.data.orbit,0)
  p.finish(play(practice(0)))
  assert.equal(sealCount(stampBits(p.data)),2)
  p.finish(play(practice(0)))
  assert.equal(sealCount(stampBits(p.data)),2)
  for(let i=0;i<10;i++)p.finish(play(p.dispatch(null,301+i,{intro:true})))
  assert.ok(unlocked(p.data))
  const r=waveRun()
  p.finish(r)
  assert.equal(stampBits(p.data),255)
  const before=p.data.bike
  p.update({orbit:2})
  const restored=new Career()
  assert.equal(restored.data.orbit,2)
  assert.equal(restored.data.bike,before)
  const trip=restored.dispatch(null,155)
  assert.equal(trip.orbit,2)
  const result=play(trip)
  const ticket=invitation(result)
  const duel=readInvite(ticket.token,ticket.score)
  assert.equal(duel.orbit,2)
  assert.equal(play(duel).score,ticket.score)
  restored.update({orbit:1})
  assert.equal(new Career().data.orbit,0)
  assert.equal(restored.data.bike,before)
})

test('a portable save restores the stopover, unlocked items and a matching cup replay only',t=>{
  const values=storage(t)
  const p=new Career()
  p.finish(play(tripFor(p.data,null,{seed:716})))
  p.volume(false)
  const r=waveRun()
  p.finish(r)
  keepWave(p,r,waveToken(r))
  assert.ok(p.data.travel)
  values.set('unrelated','not-game-data')
  const text=exportCareer(p)
  assert.ok(text.length<backupLimit)
  assert.ok(!text.includes('not-game-data'))
  const copy=readBackup(text)
  values.clear()
  const b=new Career()
  assert.ok(restoreCareer(b,copy))
  const next=new Career()
  assert.deepEqual(next.data,p.data)
  assert.equal(next.dispatch().leg,1)
  assert.equal(values.has(SOUND),false)
  const trip=regatta(b.data,0,undefined,0)
  addRecord(next,trip)
  assert.equal(trip.echo.time,r.tide.elapsedMs)
  assert.ok(trip.echo.personal)
  copy.replays[0]='invalid'
  assert.ok(restoreCareer(next,copy))
  const clean=regatta(next.data,0,undefined,0)
  addRecord(next,clean)
  assert.equal(clean.echo,undefined)
})

test('invalid or partial saves cannot replace local progress',t=>{
  const values=storage(t)
  const career=new Career()
  career.finish(play(practice(0)))
  const text=exportCareer(career)
  const fixture=JSON.parse(text)
  assert.ok(readBackup(text))
  for(const content of ['',null,'{}','[1,2]','{bad',' '.repeat(backupLimit+1),
      text.slice(0,-1), JSON.stringify({...fixture,format:'unsupported'}),
      JSON.stringify({...fixture,data:{v:2}}),
      JSON.stringify({...fixture,data:{...fixture.data,mileage:-1}}),
      JSON.stringify({...fixture,data:{...fixture.data,bike:100}})]){
    assert.equal(readBackup(content),null)
  }
  assert.equal(values.get(KEY),JSON.stringify(career.data))
})

test('storage denial leaves play available and refuses destructive restore',t=>{
  storage(t)
  const a=new Career()
  const empty=readBackup(exportCareer(a))
  globalThis.window.localStorage.setItem=()=>{throw Error('full')}
  a.finish(play(practice(0)))
  assert.equal(a.available,false)
  const before=structuredClone(a.data)
  assert.equal(restoreCareer(a,empty),false)
  assert.deepEqual(a.data,before)
  globalThis.window.localStorage.getItem=()=>{throw Error('unavailable')}
  assert.deepEqual(new Career().data,parseCareer())
})

test('resuming after a pause never counts the same meters twice',t=>{
  storage(t)
  const p=new Career()
  const trip=p.dispatch(null,928,{intro:true})
  const r=new Ride(trip.seed,trip.style,trip)
  for(let i=0;i<135;i++)r.step()
  p.bank(r)
  p.bank(r)
  assert.equal(p.data.mileage,r.meters)
  while(!r.dead)r.step()
  p.finish(r)
  p.finish(r)
  assert.equal(new Career().data.mileage,r.meters)
  assert.equal(p.data.runs,1)
})
