import test from 'node:test'
import assert from 'node:assert/strict'
import {Ride,STEP} from '../src/ride.js'
import {TideReplay,regatta,maxInputs} from '../src/tide.js'
import {Career} from '../src/career.js'
import {check,encode,decode} from '../src/race-code.js'
import {waveRun,ghostRecording} from '../scripts/wave.mjs'
import {waveToken,decodeWave,addRecord,keepWave} from '../src/wave-invite.js'

function play(trip){
  const r=new Ride(trip.seed,trip.style,trip)
  let i=0
  while(!r.dead){
    while(trip.echo.keys[i]===r.tide.ticks){r.hold(!r.down);i++}
    r.step()
    const other=r.tide.echo.body
    if(r.x!==other.x||r.y!==other.y||r.speed!==other.speed||r.down!==other.down)throw Error('Replay drift at tick '+r.tide.ticks)
  }
  return r
}
test('Tide invitations fully reproduce wheel position, velocity and inputs on all 39 courses',()=>{
  const bikes=new Set()
  for(let region=0;region<13;region++)for(let tier=0;tier<3;tier++){
    const bike=(3*region+tier)%17
    bikes.add(bike)
    const original=waveRun({region,tier,bike,style:16-bike,tuned:!!(bike%2),delay:(tier-1)*.121})
    const token=waveToken(original)
    assert.match(token,/^[a-zA-Z0-9_-]{12,96}$/)
    const invite=decodeWave(token)
    assert.equal(invite.seed,original.seed)
    assert.equal(invite.bike,bike)
    assert.equal(invite.tuned,original.trip.tuned)
    assert.equal(invite.echo.time,original.tide.elapsedMs)
    assert.deepEqual(invite.echo.keys,original.tide.inputAt)
    assert.equal(invite.duel,true)
    const r=play(invite)
    assert.equal(r.tide.elapsedMs,original.tide.elapsedMs)
    assert.equal(r.tide.perfect,original.tide.perfect)
    assert.equal(r.tide.rings,original.tide.rings)
    assert.equal(r.tide.ahead,false)
    assert.equal(waveToken(r),token,'a return match encodes the new player alone')
    const again=play(invite)
    assert.equal(again.tide.elapsedMs,r.tide.elapsedMs)
  }
  assert.equal(bikes.size,17)
})
test('Track timings survive a blur release on the exact same physics tick, big gaps, and a very late finish',()=>{
  const t=regatta({bike:7,style:3},4,undefined,2)
  const r=new Ride(t.seed,t.style,t)
  r.hold(true);r.hold(false);r.hold(true)
  for(let i=0;i<515;i++)r.step()
  r.hold(false);r.hold(true);r.hold(false)
  while(!r.dead)r.step()
  const invite=decodeWave(waveToken(r))
  assert.deepEqual(invite.echo.keys,[0,0,0,515,515,515])
  assert.equal(play(invite).tide.elapsedMs,r.tide.elapsedMs)
  const chase=new TideReplay(invite)
  for(let i=0;i<10000;i++)chase.step(STEP)
  assert.ok(chase.body.dead&&chase.body.x>chase.body.tide.track.finish)
  r.tide.inputAt=Array(maxInputs+1).fill(0)
  assert.equal(waveToken(r),'')
})
test('A replay cannot supply a false time, add a trailing key, use unknown equipment or address new tracks',()=>{
  const {token}=ghostRecording()
  const broken=new Set()
  for(let i=0;i<token.length;i++){
    broken.add(token.slice(0,i))
    broken.add(token.slice(0,i)+(token[i]==='b'?'a':'b')+token.slice(i+1))
  }
  for(const s of [...broken,null,undefined,{},'a'.repeat(18000)])assert.equal(decodeWave(s),null)
  const edit=mutate=>{
    const bytes=decode(token).slice(0,-2)
    mutate(bytes)
    const crc=check(0,bytes)
    return decodeWave(encode([...bytes,crc&255,crc>>8]))
  }
  for(const [i,v] of [[0,2],[1,13],[1,48],[1,128],[2,99],[3,91],[6,3]])assert.equal(edit(b=>b[i]=v),null)
  assert.equal(edit(b=>b[4]^=64),null)
  assert.equal(edit(b=>b.push(150,1)),null)
  assert.equal(edit(b=>b.push(129)),null)
  assert.equal(edit(b=>b[8]=128),null)
})
test('Invites do not advance trophies, report scores or touch a saved ride',()=>{
  const p=new Career(),t=decodeWave(ghostRecording().token)
  const state=JSON.stringify(p.data)
  const r=new Ride(t.seed,t.style,t)
  while(!r.dead){
    const w=r.tide.current
    r.hold(!!w&&r.x>=w.start&&r.x<w.low)
    r.step()
  }
  assert.ok(r.tide.won)
  assert.equal(p.bank(r),null)
  const affair=p.finish(r)
  assert.equal(affair.newBest,false)
  assert.equal(affair.unlock,null)
  assert.equal(JSON.stringify(p.data),state)
  const ret=decodeWave(waveToken(r))
  assert.equal(ret.echo.time,r.tide.elapsedMs)
  assert.ok(ret.echo.time<t.echo.time)
})
test('A personal replay is limited to its local save, recorded time and medal',()=>{
  const memory=new Map()
  const prior=globalThis.window
  globalThis.window={localStorage:{setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)}}
  try{
    const r=waveRun()
    const save={data:{cups:[100000+r.tide.elapsedMs]},localKey:'local-a'}
    const token=waveToken(r)
    keepWave(save,r,token)
    assert.equal(memory.size,1)
    const lookup=(c,tier=0)=>{
      const t=regatta({bike:1,style:5},0,undefined,tier)
      addRecord(c,t)
      assert.equal(t.bike,1)
      return t
    }
    assert.equal(lookup(save).echo.bike,16)
    assert.equal(lookup(save).echo.personal,true)
    assert.equal(lookup({...save,data:{cups:[100004]}}).echo,undefined)
    assert.equal(lookup({...save,localKey:'local-b'}).echo,undefined)
    assert.equal(lookup({...save,localKey:null}).echo,undefined)
    assert.equal(lookup({...save,noReplays:true}).echo,undefined)
    assert.equal(lookup(save,1).echo,undefined)
    const t=lookup(save)
    assert.ok(!t.duel)
    const replay=play(t)
    assert.equal(replay.tide.won,true)
    assert.equal(replay.tide.ahead,false)
    keepWave({...save,noReplays:true},r,token)
    assert.equal(memory.size,1)
  }finally{globalThis.window=prior}
})
