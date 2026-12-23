// Original scores for three sides of the route. The islands keep the same
// eighth-note clock, allowing a local event to enter on the very next beat.
export const themes=[0,1,0,1,3,2,2,3,2,3,1,1,0]
const hills=[
  [43,55,59,62,69],[42,54,57,62,66],[40,55,59,64,67],[38,54,57,62,69],
  [36,55,60,64,67],[35,55,59,62,71],[33,57,60,64,69],[38,54,57,60,66],
  [43,55,59,62,71],[47,59,62,66,69],[40,55,59,64,71],[38,54,57,62,66],
  [36,55,60,64,67],[33,57,60,64,72],[38,57,60,66,69],[43,55,59,62,67]
]
const reeds=[
  [71,0,69,67,0,74],[0,69,66,0,0,0],[67,0,69,71,76,0],[74,0,0,69,0,0],
  [67,0,72,0,76,79],[78,0,74,71,0,0],[69,0,0,72,71,69],[66,0,0,0,0,62],
  [67,0,71,74,0,76],[78,0,0,74,71,0],[76,0,71,0,67,69],[69,0,66,0,0,0],
  [72,0,74,76,0,79],[81,0,76,72,0,69],[74,0,72,0,69,66],[67,0,0,0,0,0]
]
const stars=[
  [35,54,59,62,69],[31,55,59,62,66],[38,54,57,62,64],[33,52,57,61,64],
  [40,55,59,64,66],[38,54,57,62,66],[31,55,59,62,69],[42,54,58,61,64]
]
const lantern=[
  [0,66,71,0,0,74,0,69],[0,0,71,0,66,0,0,0],[62,0,66,69,0,0,74,0],[0,76,0,73,0,0,0,0],
  [76,0,0,78,0,71,74,0],[0,69,0,66,0,62,0,0],[67,0,71,0,0,74,0,81],[78,0,0,0,73,0,0,0]
]
const high=[
  [38,57,62,66,69],[38,57,62,66,69],[31,55,59,62,67],[33,57,61,64,69],
  [35,54,59,62,66],[40,55,59,64,67],[33,55,57,62,64],[33,57,61,64,67]
]
const air=[
  [62,0,69,71,74,0,0,69],[66,0,62,0,69,0,66,0],[67,0,74,78,79,0,74,0],[73,0,0,69,0,0,0,0],
  [71,0,71,74,0,78,0,81],[79,0,76,0,71,0,67,0],[69,0,0,74,73,0,69,0],[64,0,66,0,69,0,61,0]
]
export function phrase(m,t,beat,theme,act,hot,voice,coast){
  const a=beat%8,j=(beat>>3)%8
  const hit=(n,v,p,d=0)=>m.play(n,t+d,v,p,m.song)
  if(act==='dragon'){
    // Drum and reed trade four-bar phrases. Each caught pearl answers
    // with a pitched bell in the same pentatonic scale.
    const k=j%4,root=[38,45,43,38][k]
    if(!a||a===4||a===6){
      voice('low',root+(a===6?12:0),110,.142)
      hit('tom',a?.151:.209,a===4?1.252:.88)
    }
    if(a%2)hit('sand',.041,.939)
    if(a===3||a===7)hit('tap',.127,1.08,.067)
    const phrase=[
      [74,0,76,81,78,0,76,74],[71,74,0,76,69,0,0,0],
      [76,0,78,81,86,83,0,81],[78,81,0,76,74,0,0,0]
    ][k][a]
    const note=[62,69,74,81,69,74,76,69][a]
    voice('pluck',note,440,.139)
    if(phrase){
      voice('reed',phrase-12,220,.117)
      voice('nylon',phrase-12,220,.06,t+.035)
    }
    return true
  }
  if(act==='octo'){
    // A short shanty in six. The lower voices answer the whistle.
    const b=beat%6,k=Math.floor(beat/6)%16,c=hills[k]
    if(!b||b===3){voice('low',c[0]+(b?7:0),110,.124);hit('shoe',.119,.94)}
    if(b===2||b===5){
      for(let i=1;i<=3;i++)voice('nylon',c[i],220,.055,t+.011*i)
      hit('sand',.046,1.32)
    }
    const lead=reeds[k][b]
    if(lead)voice(k%2?'wood':'reed',lead-(k%2?12:0),k%2?220:440,.112)
    return true
  }
  if(act==='orbit'){
    const c=stars[j]
    voice('low',c[0]+(a%2?12:0),110,.128)
    if(!a)for(let i=1;i<5;i++)voice('pad',c[i],440,.073)
    const key=[1,2,3,4,3,4,2,3][a]
    voice('pluck',c[key]+(a>4?12:0),440,.113)
    if(a%2===0)hit('shoe',.119,.818)
    if(a%4===2)hit('sand',.049,.71,.101)
    return true
  }
  if(act==='acrobat'||act==='volley'){
    const i=act==='volley'?1:0
    if([0,3,4,7].includes(a)){
      voice('low',coast[0]+(a===4?7:0),110,.133)
      hit(i?'tick':'tom',.153,a===4?1.358:.961)
    }
    if(a%2)hit('sand',.039,1.327,.054)
    if(a===2||a===6){
      hit('tap',.124,.617)
      for(let k=1;k<=3;k++)voice('nylon',coast[k],220,.058,t+.017*k)
    }
    if(a===1||a===2||a===5||a===7)voice(i?'wood':'reed',coast[1+(a+j)%4]+(i?12:0),i?440:220,.124)
    return true
  }
  if(theme===1){
    const b=beat%6,k=Math.floor(beat/6)%16,c=hills[k]
    if(!b){voice('low',c[0],110,.163);hit('tom',.067,.826)}
    if(b===3)voice('low',c[0]+7,110,.081)
    if(b===2||b===4)for(let n=1;n<5;n++)voice('nylon',c[n],220,.049,t+n*.013)
    if(b===1||b===5)hit('sand',.037,.971)
    const lead=reeds[k][b]
    if(lead){
      voice('reed',lead-12,220,.133)
      if(hot||k>7&&b===0)voice('wood',lead,440,.071,t+.012)
    }
    return true
  }
  if(theme===2){
    const c=stars[j]
    if(a===0||a===4)voice('low',c[0]+(a===4?7:0),110,.124)
    if(a===0||a===5){
      for(const k of [2,3,4])voice('pad',c[k],440,.074,t+.019*k)
      hit('surf',.049,.942)
    }
    if(a===2||a===6)hit('tick',.074,.77)
    voice('nylon',c[[1,3,2,4,2,3,4,2][a]]+(hot?12:0),220,.062)
    const key=lantern[j][a]
    if(key){
      voice('pluck',key,440,.146)
      if(j%2)voice('chime',key+12,880,.049,t+.061)
    }
    return true
  }
  if(theme===3){
    const c=high[j]
    voice('low',c[0]+[0,12,0,7,12,7,0,12][a],110,a%2?.061:.154)
    if(!a||a===3||a===4)hit('tom',.107,a===3?1.58:.882)
    if(a===2||a===6){hit('tap',.072,.862);hit('sand',.059,.723)}
    if(a%2===1||hot)voice('nylon',c[1+((j+a)%4)],220,.083,t+.041)
    if(air[j][a]){
      voice('brass',air[j][a]-12,220,.132)
      voice('wood',air[j][a]-12,440,.066,t+.017)
    }
    return true
  }
  return false
}
