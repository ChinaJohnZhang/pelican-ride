// Each vehicle has one small sound of its own. A large version is used
// when browsing bikes and a much quieter one when its ability activates.
import {TAU,sin,exp,min,max,clamp,rng} from './math.js'
export function mechanics(c,sample){
  const next=rng(22751)
  const wave=(t,f)=>sin(TAU*f*t)
  let steam=0,crunch=0
  return {
    whistle:sample(c,.692,t=>{
      steam=steam*.854+(next()-.5)*.224
      const pitch=1+.006*sin(33*t)-.052*exp(-46*t)-.057*clamp((t-.353)*3.143)**2
      const f=t*pitch
      const breath=(1+.091*sin(t*59))*min(1,t*27)*exp(-2.44*t)
      return breath*(.52*wave(f,440)+.273*wave(f,552.9)+.165*wave(f,663)+.152*wave(f,881)+.254*steam)
    }),
    rev:sample(c,.524,t=>{
      const phase=49*t+119*t*t-137*t*t*t
      const motor=sin(TAU*phase)+.524*sin(TAU*2.003*phase)+.342*sin(TAU*3*phase)+.11*sin(TAU*7.01*phase)
      const friction=(next()-.5)*(.209+.189*sin(TAU*phase))
      return (.516*motor+friction)*min(1,t*21)*min(1,(.527-t)*6.365)*(.726+.071*sin(83*t))
    }),
    tick:sample(c,.246,t=>{
      crunch=crunch*.521+(next()-.5)*.724
      const clack=wave(t,243)*.35+wave(t,682)*.225+wave(t,1061)*.126
      return (crunch+.824*clack)*exp(-35*t)
    }),
    plip:sample(c,.26,t=>{
      const x=t*219+t*t*1497
      return (.812*sin(TAU*x)+.133*sin(TAU*x*2.017))*exp(-15*t)
    }),
    tom:sample(c,.665,t=>{
      const drum=t*108+1.062*(1-exp(-t*51))
      return .644*sin(TAU*drum)*exp(-7.71*t)+.274*sin(TAU*1.544*drum)*exp(-11.17*t)+.171*sin(TAU*2.29*drum)*exp(-13.67*t)+(next()-.5)*exp(-54*t)*.534
    })
  }
}
export function ring(m,id,t,gain=1){
  gain*=[1,1,.972,1,1.256,1.079,1,.953,1.347,.86,1,1,1.29,1,.927,.654,.876][id]||1
  const play=(s,after,v,rate)=>m.play(s,t+after,v*gain,rate)
  const a=(i,v)=>m.note(t+i*.069,v,.105*gain)
  const swoop=(x,y,d,v,l)=>m.slide(x,y,t+d,v*gain,l,'triangle')
  switch(id){
    case 0: // freewheel, two bright bell strikes
      play('tick',0,.12,1.28);play('bell',.016,.161,.938);play('bell',.115,.132,.944)
      break
    case 1: // soda and a two-stroke rev
      play('rev',0,.174,1.517);play('sand',.067,.119,1.28);play('plip',.13,.111,1.615)
      break
    case 2: // ice cream van
      play('reed',0,.171,2);play('wood',.095,.134,1.258);play('chime',.196,.106,.75)
      break
    case 3: // penny-farthing
      for(let j=0;j<5;j++)play('tick',.051*j,.226-j*.016,.913+j*.232)
      play('bell',.179,.109,.66)
      break
    case 4: // propeller
      for(let i=0;i<7;i++)play('tap',.043*i,.094-i*.006,.334+.076*i)
      swoop(178,486,0,.091,.603)
      break
    case 5: // a skid through powder
      play('surf',0,.208,1.84);play('sand',.039,.164,.644);play('chime',.113,.111,1.339)
      break
    case 6:
      play('plip',0,.21,.806);play('plip',.071,.193,1.137);play('plip',.163,.145,1.531)
      break
    case 7:
      play('rev',0,.196,1.27);swoop(139,352,.036,.112,.646);play('sand',.228,.086,1.53)
      break
    case 8:
      swoop(1323,262,0,.097,.24);play('sand',0,.134,1.321);swoop(744,1486,.076,.084,.317)
      break
    case 9:
      play('surf',0,.174,1.518);play('whistle',.022,.19,.887);play('tick',.034,.119,.532)
      break
    case 10:
      for(const [i,n] of [71,78,81,86].entries())a(i,n)
      play('pad',0,.093,1.126)
      break
    case 11:
      play('reed',0,.167,1.497);play('reed',.117,.181,2);play('whistle',.119,.129,1.188)
      break
    case 12:
      play('tick',0,.212,.826);swoop(488,488,.049,.117,.13);swoop(741,741,.14,.096,.159)
      break
    case 13:
      swoop(127,719,0,.117,.512);swoop(168,943,.017,.084,.47);play('surf',.089,.142,2.126)
      break
    case 14:
      play('nylon',0,.161,2);play('nylon',.064,.138,2.517)
      play('bell',.079,.129,1.128);play('bell',.211,.114,.89)
      break
    case 15:
      play('rev',0,.237,.84);play('tom',.069,.183,.927);play('tick',.174,.189,.741)
      break
    case 16:
      play('tom',0,.234,1.136);play('tick',.092,.183,.824);play('tom',.159,.231,.871)
      play('surf',.14,.156,2.12)
      break
  }
}
