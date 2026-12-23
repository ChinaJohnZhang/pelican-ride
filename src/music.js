import {themes,phrase} from './score.js'
import {mechanics,ring} from './bells.js'
import { min,max,sin,exp,PI,TAU,rng,clamp } from './math.js'

// Original loop in D. Each bar is scored in swung eighths. A second
// instrument answers the melody in the second phrase and during tailwinds.
const charts=[
  [38,57,62,66,69], [37,57,61,64,71], [35,54,59,62,66], [33,57,62,64,69],
  [31,55,59,62,69], [30,54,57,62,64], [28,55,59,62,66], [33,55,61,64,69],
  [38,57,62,66,69], [42,54,61,64,69], [43,55,59,62,69], [38,57,62,64,66],
  [40,55,59,62,66], [33,55,61,64,69], [38,54,57,62,71], [33,55,61,64,69]
]
const motif=[
  [0,69,74,78,0,76,0,74], [73,0,71,0,0,69,0,0], [71,74,0,78,0,81,0,78], [76,0,74,0,0,0,0,66],
  [67,0,71,74,0,69,0,71], [69,0,66,0,0,64,62,0], [64,67,0,71,0,74,0,76], [73,0,69,0,0,0,66,69],
  [74,0,78,0,0,81,78,0], [76,0,73,0,69,0,0,73], [74,0,79,0,0,78,0,74], [71,0,69,0,66,0,0,62],
  [64,0,67,71,0,74,0,78], [76,0,69,0,73,0,0,76], [74,0,0,69,71,0,66,0], [64,0,69,73,0,0,0,0]
]
const plucks=[74,78,81,83,86,90,93,95,98]
const hz=m=>440*2**((m-69)/12)
const step=.238095

function sample({sampleRate},duration,fn){
  const len=Math.ceil(duration*sampleRate)
  let pos=0,pcm,buffer
  function fill(count){
    if(pos===len)return true
    pcm??=new Float32Array(len)
    const end=min(len,pos+count)
    for(;pos<end;pos++){
      const t=pos/sampleRate
      pcm[pos]=fn(t)*min(1,(duration-t)*90,t*500)
    }
    return pos===len
  }
  return {fill,read(c){
    if(buffer)return buffer
    fill(len)
    buffer=c.createBuffer(1,len,sampleRate)
    buffer.getChannelData(0).set(pcm)
    pcm=fn=null
    return buffer
  }}
}

// Decaying sinusoid. Advancing two samples preserves the original
// frequency and decay without re-evaluating sin and exp for each point.
function tone(c,frequency,volume,decay){
  const w=TAU*frequency/c.sampleRate,d=exp(-decay/c.sampleRate)
  const k=2*Math.cos(w)*d,h=d*d
  let now=0,next=volume*d*sin(w)
  return ()=>{
    const v=now
    now=next
    next=k*now-h*v
    return v
  }
}
function chord(c,seconds,partials){
  const [fundamental,second,third,fourth]=partials.map(p=>tone(c,...p))
  return sample(c,seconds,fourth?()=>fundamental()+second()+third()+fourth():()=>fundamental()+second()+third())
}
function nylonString(c,noise){
  const factor=rate=>exp(-rate/c.sampleRate)
  const bend=factor(25),m1=factor(4.2),m2=factor(7.9),m3=factor(8),m4=factor(13),fade=factor(80)
  let shift=.004,a=.65,b=.21,d=.16,e=.086,hiss=.057
  return sample(c,1.14,t=>{
    const x=TAU*t*220*(1+shift)
    const v=a*sin(x)+b*sin(x*2.008)+d*sin(x*3.01)+e*sin(x*4.973)+noise()*hiss
    shift*=bend;a*=m1;b*=m2;d*=m3;e*=m4;hiss*=fade
    return v
  })
}

// A tiny sample bank makes articulation consistent and avoids building a
// graph of oscillators for every string in every chord on an older phone.
function instruments(c){
  const rand=rng(5331)
  const wave=(t,f)=>sin(TAU*t*f)
  const noise=()=>2*rand()-1
  let brown=0,pink=0
  return {
    ...mechanics(c,sample),
    pluck:sample(c,1.18,t=>{
      const p=t*440+.041*exp(-28*t)
      return (.634*sin(TAU*p+.212*sin(p*TAU)*exp(-28*t))+.197*sin(TAU*2.002*p)+.125*sin(TAU*3.014*p))*exp(-5.835*t)+.037*noise()*exp(-61*t)
    }),
    brass:sample(c,.512,t=>{
      const v=t*220+.034*sin(31.6*t)+.136*exp(-28*t)
      const harmonics=sin(TAU*v)+.473*sin(TAU*v*2)*exp(-3.2*t)+.257*sin(TAU*v*3)+.13*sin(TAU*v*4)
      return .611*min(1,t*43)*harmonics*exp(-6.79*t)
    }),
    nylon:nylonString(c,noise),
    wood:chord(c,1.13,[[440,.89,5.86],[1765,.21,19],[2752,.054,28]]),
    low:chord(c,.84,[[110,.66,4],[220,.283,6],[331,.1,8]]),
    chime:chord(c,1.095,[[880,.73,6],[1761,.245,9],[3151,.09,18]]),
    bell:chord(c,1.31,[[1654,.48,4],[1659,.214,3],[4430,.161,5],[2682,.085,9]]),
    shoe:sample(c,.26,t=>.91*sin(TAU*(55*t+.88*(1-exp(-24*t))))*exp(-16*t)),
    reed:sample(c,.54,t=>{const f=220+sin(TAU*5.83*t)*1.634
      return (.51*wave(t,f)+.204*wave(t,3.001*f)+.081*wave(t,4.99*f))*min(1,t*71)*exp(-5.181*t)
    }),
    pad:sample(c,1.51,t=>(.32*wave(t,440)+.213*wave(t,442.41)+.117*wave(t,882.12))*min(1,t*7)*exp(-2.215*t)),
    tap:sample(c,.18,t=>.41*wave(t,677)*exp(-38*t)+.23*wave(t,1473)*exp(-34*t)+.33*noise()*exp(-47*t)),
    sand:sample(c,.17,t=>{const n=noise(),h=n-pink;pink=n;return .49*h*exp(-24*t)}),
    gust:sample(c,2.4,t=>{brown=(brown+.086*noise())*.979;return brown*1.52}),
    surf:sample(c,1.54,t=>{brown=(brown+.17*noise())*.937;return brown*exp(-2.78*t)+noise()*.106*exp(-4*t)})
  }
}

export class Music{
  constructor(enabled=true){
    this.enabled=enabled
    this.mode='home'
    this.playing=false
    this.quiet=false
    this.beat=0
    this.uses=0;this.chirpAt=0
    this.lastNote=-10
    this.index=0
  }
  // Warm the first bell and rolling sounds first. No AudioContext or sound
  // output until a gesture. Tapping immediately only needs the voices used
  // by that tap, even on a phone that has barely painted the title screen.
  prepare(){
    if(this.bank||!this.enabled)return
    const bank=this.bank=instruments({sampleRate:44100})
    const pending=new Set(['bell','gust','low','shoe','sand','nylon','wood','chime',...Object.keys(bank)])
    // If the player starts immediately, audio for the first fish is due
    // before a busy display gets an idle callback. Give these few samples
    // short turns of their own and leave the rest for idle time.
    const queue=()=>{
      if(pending.has('chime'))setTimeout(work,0)
      else if(typeof requestIdleCallback==='function')requestIdleCallback(work,{timeout:80})
      else requestAnimationFrame(()=>work())
    }
    const work=deadline=>{
      if(!this.enabled)return
      const budget=deadline?max(.4,min(this.ctx?2.25:6,deadline.timeRemaining()-1)):(this.ctx?2.2:4)
      const until=performance.now()+budget
      for(const name of pending){
        while(!bank[name].fill(1024)){
          if(performance.now()>=until){queue();return}
        }
        pending.delete(name)
      }
    }
    queue()
  }
  // Called inside a pointer or keyboard event, never as part of boot.
  prime(){
    if(!this.enabled||this.ctx||this.device)return
    const AC=window.AudioContext||window.webkitAudioContext
    if(AC)try{this.device=new AC({latencyHint:'interactive'})}catch{}
  }
  unlock(){
    if(!this.enabled)return
    let c=this.ctx
    if(!c){
      try{
        this.prime()
        c=this.device
        if(!c)return
        this.init(c)
      }catch{this.enabled=false;return}
    }
    if(c.state!=='running')c.resume().catch(()=>{})
  }
  init(c){
    this.bank??=instruments(c)
    this.ctx=c
    this.out=c.createGain()
    this.out.gain.value=.63
    this.song=c.createGain()
    this.song.gain.value=.76
    this.song.connect(this.out)
    const compressor=c.createDynamicsCompressor()
    compressor.threshold.value=-9
    compressor.knee.value=8
    compressor.ratio.value=5
    compressor.attack.value=.003
    compressor.release.value=.15
    this.out.connect(compressor).connect(c.destination)
    const e=c.createDelay(.5),mix=c.createGain()
    e.delayTime.value=step*1.5
    mix.gain.value=.09
    this.song.connect(e).connect(mix).connect(this.out)
    this.wind=this.layer('gust')
    this.road=this.layer('gust',2.1)
    this.next=c.currentTime+.066
  }
  layer(name,rate=1){
    const b=this.ctx.createBufferSource(),g=this.ctx.createGain()
    b.buffer=this.bank[name].read(this.ctx)
    b.playbackRate.value=rate;b.loop=true
    g.gain.value=0
    b.connect(g).connect(this.out)
    b.start()
    return g.gain
  }
  mix(on){
    this.enabled=on
    if(on)this.unlock()
    if(this.ctx)this.out.gain.setTargetAtTime(on&&!this.quiet?.63:0,this.ctx.currentTime,.02)
  }
  silence(q){
    this.quiet=q
    const c=this.ctx
    if(!c)return
    this.out.gain.setTargetAtTime(this.enabled&&!q?.63:0,c.currentTime,.018)
  }
  play(name,t,vol=1,rate=1,dest=this.out){
    const c=this.ctx,b=c.createBufferSource(),g=c.createGain()
    b.buffer=this.bank[name].read(c);b.playbackRate.value=rate
    g.gain.value=vol
    b.connect(g).connect(dest)
    b.start(t)
  }
  slide(start,end,t,vol,duration,type='sine'){
    const c=this.ctx,b=c.createOscillator(),g=c.createGain()
    b.type=type
    b.frequency.setValueAtTime(start,t)
    b.frequency.exponentialRampToValueAtTime(end,t+duration)
    g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(vol,t+.009)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    b.connect(g).connect(this.out);b.start(t);b.stop(t+duration+.009)
  }
  note(t,n,amp=.16){
    this.play('chime',t,amp,hz(n)/880)
  }
  bar(t,beat,rush,zone,act,theme=0){
    const n=(beat>>3)%charts.length,a=beat%8,c=charts[n]
    const dest=this.song,loop=beat>>7
    const trans=[0,3,5,0][zone%4]
    const instrument=(name,note,base,gain,time=t)=>this.play(name,time,gain,hz(note+trans)/base,dest)
    // Windward passages open up the harmony. The king has a clipped,
    // syncopated reed figure instead, answered by the rider's chimes.
    if(act==='sky'||act==='post'){
      if(a===0||a===4){
        for(const i of [1,2,4])instrument('pad',c[i]+(a?12:0),440,.098,t+i*.01)
        instrument('low',c[0]+(a?7:0),110,.108)
      }
      const i=[1,2,4,3,2,3,4,1][a]
      instrument('nylon',c[i]+12,220,.071)
      if(a%2===0)instrument('chime',c[i]+12,880,.05)
      if(a%4===3)this.play('sand',t,.028,.634,dest)
      return
    }
    if(act==='cup'){
      instrument('low',c[0]+[0,12,7,12,0,7,12,5][a],110,a%2?.057:.175)
      if(a%2===0)this.play('shoe',t,.125,.91,dest)
      if(a===2||a===6)this.play('surf',t,.061,1.448,dest)
      if(a===0||a===3||a===4||a===6)instrument('reed',c[[1,3,2,1,4,1,2,3][a]],220,.071)
      if(a%2===1||a===0)instrument('nylon',c[[4,1,1,4,3,2,2,4][a]],220,.086,t+.073)
      this.play('sand',t+.113,.047,a%2?1.437:.933,dest)
      return
    }
    if(act==='chase'){
      const low=[0,12,7,12,0,12,7,10][a]
      instrument('low',c[0]+low,110,a%2?.072:.182)
      this.play('shoe',t,a%2?.049:.112,a%2?1.47:.9,dest)
      if(a%2===1||a===6)instrument('reed',c[[4,3,2,1,4,1,2,3][a]]-12,220,.118)
      if(a===2||a===6)this.play('tap',t,.126,.613,dest)
      if(a===0||a===3||a===6)instrument('nylon',c[3],220,.093)
      if(a%2===1)this.play('sand',t+.104,.074,1.12,dest)
      return
    }
    if(phrase(this,t,beat,theme,act,rush,instrument,c))return
    if(a===0||a===4){
      instrument('low',c[0]+(a===4?7:0),110,.172)
      this.play('shoe',t,.137,1,dest)
    }
    if(a===2||a===6||a===7&&n%2){
      for(let i=1;i<=4;i++)instrument('nylon',c[i],220,(a===7?.026:.054)*(5-i*.58)/4,t+.012*i)
      if(a!==7)this.play('tap',t,.085,1.03,dest)
    }else if(a===1||a===3||a===5)instrument('nylon',c[[0,2,4,3,0,1][a]],220,.055)
    const m=motif[n][a]
    if(m && (!(loop%2)||n>=8||a===0||rush)){
      instrument('wood',m-12,440,.095,t+.01)
      if(rush)instrument('chime',m+12,880,.051,t+.02)
    }
    if(rush||a%2||a===0)this.play('sand',t,a===0?.051:.024,1+.03*a,dest)
  }
  audition(id){
    this.unlock()
    if(!this.enabled||this.quiet||!this.ctx)return
    const now=this.ctx.currentTime
    if(this.auditionAt>now)return
    this.auditionAt=now+.097
    ring(this,id,now+.003)
  }
  tick(ride){
    const c=this.ctx
    if(!c||!this.enabled||this.quiet||!ride||ride.dead)return
    const t=c.currentTime
    if(ride.bikeUses>this.uses){
      this.uses=ride.bikeUses
      if(t>this.chirpAt){
        this.chirpAt=t+4.79
        ring(this,ride.bike,t+.014,.493)
      }
    }
    const hot=ride.hot
    this.wind.setTargetAtTime(.034+.059*hot+.027*Number(ride.gliding),t,.152)
    this.road.setTargetAtTime(ride.ground&&!hot?.019:0,t,.043)
    if(this.next<t-.067)this.next=t+.03
    while(this.next<t+.148){
      const i=this.beat++
      const theme=themes[ride.region]||0
      const start=((ride.trial?ride.bike:ride.leg)%4)*(theme===1?24:16)
      const act=ride.tide?'cup':ride.act?.kind
      this.bar(this.next+(i%2?.022:0),i+start,hot>.33,ride.zone,act,theme)
      const eighth=ride.tide||ride.trial?step:30/138
      this.next+=eighth*(ride.tide?.923:ride.flying?1.073:act==='chase'||act==='orbit'?.884:[1,.946,1.072,.954][theme])
    }
  }
  stop(){
    if(!this.ctx)return
    const t=this.ctx.currentTime
    this.song.gain.setTargetAtTime(0,t,.073)
    this.wind.setTargetAtTime(0,t,.14)
    this.road.setTargetAtTime(0,t,.06)
  }
  cue(kind,event={}){
    if(!this.ctx||!this.enabled||this.quiet)return
    const t=this.ctx.currentTime+.003
    switch(kind){
      case 'ui':this.play('wood',t,.16,1.42);this.play('tap',t,.073,1.65);break
      case 'begin':
        this.beat=0;this.next=t+.12;this.index=0
        this.uses=0;this.chirpAt=t+.528
        this.song.gain.setTargetAtTime(.76,t,.03)
        this.play('bell',t,.173);this.play('bell',t+.105,.129,1.012);break
      case 'act':
        if(event.act.kind==='dragon'){
          this.play('surf',t,.156,.694)
          this.play('tom',t,.242,.871)
          for(const [i,n] of [62,64,66,69,71,74].entries())this.play('nylon',t+.083*i,.216,hz(n)/220)
          this.play('tom',t+.617,.167,1.384)
          this.note(t+.648,81,.174)
        }else if(event.act.kind==='sky'||event.act.kind==='surf'||event.act.kind==='post'){
          this.slide(168,837,t,.169,1.17)
          this.play('surf',t,.127,.9)
        }else{
          for(const [i,n] of [50,57,62,61,59].entries())this.play('reed',t+.107*i,.213,hz(n)/220)
          this.play('shoe',t,.18,.77)
        }
        break
      case 'snap':
        this.play('wood',t,.143,1.631)
        this.note(t,event.twice?92:85,.15)
        break
      case 'trick':
        this.slide(124,637,t,.119,.361)
        if(event.turns===2)this.note(t+.073,95,.169)
        break
      case 'star':
        this.play('bell',t,.121,1.141+.176*(event.item.j%4))
        this.note(t+.102,82+event.item.j,.129)
        break
      case 'sendLetter':
        this.play('shoe',t,.146,1.123)
        this.slide(371,event.bag===2?1145:725,t,.213,.213)
        break
      case 'basket':
        this.play('wood',t,.26,event.gold?1.125:.94)
        this.note(t+.046,event.gold?83:76,.149)
        this.note(t+.111,event.gold?90:83,.181)
        if(event.gold)this.note(t+.177,95,.214)
        break
      case 'serve':
        this.play('shoe',t,.16,event.fast?1.54:1.18)
        this.slide(366,event.fast?814:571,t,.098,.126)
        break
      case 'drop':
        this.slide(260,78,t,.177,.232,'triangle')
        break
      case 'returnBall':
        this.play('wood',t,.253,event.precise?1.05:.81)
        this.slide(122,event.precise?688:383,t,.149,.271)
        break
      case 'pump':
        if(!event.quality){this.play('wood',t,.126,.661);break}
        this.play('surf',t,.183,1.39)
        this.note(t,72+Math.min(10,event.chain*2),.193)
        if(event.quality===2)this.note(t+.063,81+event.chain%5,.166)
        break
      case 'pearl':
        this.play('bell',t,.156,1.738)
        this.note(t+.076,89,.182)
        break
      case 'swerve':
        this.play('surf',t,.137,2.715)
        this.slide(173,413,t,.116,.35)
        break
      case 'bounce':
        this.play('surf',t,.224,1.846)
        this.slide(87,event.power?527:264,t,.165,.594)
        this.play('shoe',t,.114,1.62)
        if(event.power===2)this.note(t+.018,91,.142)
        break
      case 'spicy':
        this.play('shoe',t,.166,.65)
        this.slide(431,128,t,.354,.873,'triangle')
        break
      case 'green':
        this.play('bell',t,.137,1.41)
        this.note(t+.038,90,.126)
        break
      case 'detach':
        this.slide(event.lit?279:378,event.lit?839:166,t,.173,.487,'triangle')
        this.play('surf',t,.111,2.03)
        break
      case 'wheel':
        this.play('bell',t,.176,1.21)
        this.note(t+.048,81,.172)
        this.note(t+.142,88,.162)
        break
      case 'dodge':
        this.play('tap',t,.172,1.592)
        this.slide(218,818,t,.115,.406)
        break
      case 'claim':{
        if(event.kind==='feast'||event.kind==='race')break
        if(event.kind==='dragon'){
          const note=[62,66,69,71,74,78,81,83,86][event.haul-1]
          this.play('bell',t,.144,hz(note+5)/880)
          this.note(t+.077,note+7,.122)
          this.play('wood',t,.123,hz(note)/440)
          break
        }
        const base=[69,74,78,81,86,88][(event.haul-1)%6]
        this.play('bell',t,.127,hz(base)/880)
        this.note(t+.065,base+7,.183)
        if(event.kind==='chase')this.slide(94,384,t+.073,.11,.238,'triangle')
        break
      }
      case 'perfect':
      case 'rescue':
      case 'success':
        ;(kind==='perfect'?[74,78,81,86,90,93]:[62,69,74,78]).forEach((n,i)=>this.note(t+.079*i,n,.208))
        this.play('bell',t+.315,.136,.712)
        break
      case 'master':
      case 'order':
        ;[69,76,81,86,88].forEach((n,i)=>this.note(t+.068*i,n,.235))
        this.play('bell',t+.36,.166,.801)
        break
      case 'ready':
        this.note(t+.014,74);this.note(t+.114,86)
        this.play('bell',t+.137,.126,1.242)
        break
      case 'jump':
        if(event.launch){
          this.slide(153,1232,t,.263,.639,'triangle')
          this.slide(77,617,t+.084,.151,.434)
          this.play('shoe',t,.185,1.61)
          break
        }
        if(event.flap){
          this.slide(579,1771,t,.161,.285)
          this.play('surf',t,.184,2.378)
          this.note(t+.091,81,.12)
          break
        }
        this.play('tap',t,.112,.651)
        this.slide(310,934,t,.163,.33)
        this.slide(457,1120,t+.05,.09,.243)
        break
      case 'land':this.play('shoe',t,min(.15,.035+.009*event.fall),1.35)
        this.play('sand',t,.087,.468);break
      case 'eat':{
        if(event.item?.type==='letter'||t-this.lastNote<.066)return
        if(t-this.lastNote>.78)this.index=0
        this.lastNote=t
        const m=plucks[this.index++%plucks.length]
        this.play('wood',t,.113,hz(m-12)/440)
        this.note(t+.007,m,.178)
        if(event.count>1||event.heart)this.note(t+.064,m+7,.139)
        break
      }
      case 'hit':
        this.play('shoe',t,.22,.93)
        if(event.reason==='water'){
          this.play('surf',t,.399,1.315)
          for(let i=0;i<6;i++)this.slide(312+73*i,636+92*i,t+.063*i,.133,.099)
        }else{
          this.slide(251,48,t,.186,.38,'triangle')
          this.play('tap',t,.274,.437);this.play('sand',t+.027,.124,.602)
        }
        break
      case 'smash':this.play('shoe',t,.186,1.43);this.play('tap',t,.16,.726);this.note(t+.046,89);break
      case 'rush':
        ;[62,69,74,78,81,86].forEach((x,i)=>this.note(t+.059*i,x,.198))
        this.play('surf',t,.193,.85);break
      case 'island':
        this.play('bell',t,.126,.796);this.play('bell',t+.153,.123,1.194);break
      case 'hatch':
        this.play('bell',t,.139,.958)
        this.slide(622,1244,t+.122,.151,.105)
        this.slide(1148,907,t+.289,.132,.074)
        ;[74,81,86,90,93].forEach((x,i)=>this.note(t+.273+i*.102,x,.134))
        break
      case 'record':
      case 'finish':{
        const seq=kind==='record'?[62,66,69,74,0,78,81,86]:[69,66,62,0,57,62]
        seq.forEach((x,i)=>{
          if(x){this.play('nylon',t+i*.103,.186,hz(x)/220);this.note(t+i*.103+.018,x+12,.1)}
        })
        break
      }
    }
  }
}
