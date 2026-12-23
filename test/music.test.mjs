import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Music} from '../src/music.js'
import {rng,TAU} from '../src/math.js'

test('the opening bar and the first fish are ready without waiting for an idle frame or opening audio',t=>{
  const queue=[]
  const idle=globalThis.requestIdleCallback
  try{
    globalThis.requestIdleCallback=()=>{}
    t.mock.method(globalThis,'setTimeout',work=>queue.push(work))
    const muted=new Music(false)
    muted.prepare()
    assert.equal(queue.length,0)
    const music=new Music()
    music.prepare()
    music.prepare()
    assert.equal(queue.length,1)
    let turns=0
    while(queue.length){
      assert.ok(++turns<500)
      queue.shift()()
    }
    for(const name of ['bell','gust','low','shoe','sand','nylon','wood','chime']){
      assert.ok(music.bank[name].fill(0),name)
    }
    assert.ok(!music.ctx&&!music.device)
  }finally{
    if(idle===undefined)delete globalThis.requestIdleCallback
    else globalThis.requestIdleCallback=idle
  }
})

test('chunked instrument samples preserve the pitch, envelope and phase of every original note',()=>{
  const music=new Music()
  music.prepare()
  music.enabled=false
  const rate=44100,random=rng(5331)
  const context={createBuffer(channels,length,sampleRate){
    assert.equal(channels,1)
    assert.equal(sampleRate,rate)
    const data=new Float32Array(length)
    return {getChannelData:()=>data}
  }}
  const wave=(t,f,k,gain)=>gain*Math.sin(TAU*t*f)*Math.exp(-k*t)
  const notes={
    nylon:[1.14,t=>{
      const f=220*(1+.004*Math.exp(-25*t))
      return wave(t,f,4.2,.65)+wave(t,f*2.008,7.9,.21)+wave(t,f*3.01,8,.16)+wave(t,f*4.973,13,.086)
        +(2*random()-1)*.057*Math.exp(-80*t)
    }],
    wood:[1.13,t=>wave(t,440,5.86,.89)+wave(t,1765,19,.21)+wave(t,2752,28,.054)],
    low:[.84,t=>wave(t,110,4,.66)+wave(t,220,6,.283)+wave(t,331,8,.1)],
    chime:[1.095,t=>wave(t,880,6,.73)+wave(t,1761,9,.245)+wave(t,3151,18,.09)],
    bell:[1.31,t=>wave(t,1654,4,.48)+wave(t,1659,3,.214)+wave(t,4430,5,.161)+wave(t,2682,9,.085)]
  }
  for(const [name,[duration,original]] of Object.entries(notes)){
    const sound=music.bank[name]
    for(const n of [1,1023,7,4096,1919])sound.fill(n)
    const buffer=sound.read(context),data=buffer.getChannelData(0)
    assert.strictEqual(buffer,sound.read(context))
    assert.equal(data.length,Math.ceil(rate*duration))
    let peak=0
    for(let i=0;i<data.length;i++){
      const t=i/rate
      const target=Math.fround(original(t)*Math.min(1,(duration-t)*90,t*500))
      peak=Math.max(peak,Math.abs(data[i]-target))
    }
    assert.ok(peak<1e-6,name+' maximum sample error '+peak)
  }
})
