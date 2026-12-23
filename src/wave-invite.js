import {encode,decode,check} from './race-code.js'
import {catalog} from './collection.js'
import {regatta,TideReplay,maxInputs,cupTier,cupBest} from './tide.js'
import {read,write,remove} from './local.js'

// A compact replay holds equipment, elapsed time and input ticks at 120 Hz.
// The course itself is determined by the region and medal tier.
const edition=1
const maxFrames=12000
export function waveToken(r){
  const cup=r?.tide,p=r?.trip
  if(!cup?.finished||!cup.inputAt||cup.inputAt.length>maxInputs||cup.ticks>maxFrames)return ''
  const n=cup.elapsedMs
  const flags=cup.region|cup.tier<<4|Number(!!p.medalled)<<6|Number(!!p.tuned)<<7
  const bytes=[edition,flags,p.bike,p.style,n&255,n>>8&255,n>>16]
  let last=0
  for(const tick of cup.inputAt){
    const d=tick-last
    if(d>=128)bytes.push(128|d>>7)
    bytes.push(d&127)
    last=tick
  }
  const crc=check(0,bytes)
  bytes.push(crc&255,crc>>8)
  return encode(bytes)
}
export function decodeWave(token){
  if(typeof token!=='string'||token.length<12||token.length>652)return null
  const b=decode(token)
  const end=b.length-2
  if(end<7||b[0]!==edition||check(0,b.slice(0,end))!==(b[end]|b[end+1]<<8))return null
  const flags=b[1],region=flags&15,tier=flags>>4&3,bike=b[2],style=b[3]
  const medalled=!!(flags&64),tuned=!!(flags&128)
  if(!catalog.region[region]||tier>2||!catalog.bike[bike]||!catalog.style[style]||tuned&&!medalled)return null
  const time=b[4]|b[5]<<8|b[6]<<16
  if(!time||time>99999)return null
  const keys=[]
  let tick=0
  for(let i=7;i<end;i++){
    let delta=b[i]
    if(delta>=128){
      if(delta===128||i+1>=end||b[i+1]>=128)return null
      delta=((delta&127)<<7)+b[++i]
    }
    tick+=delta
    if(tick>=maxFrames||keys.length>=maxInputs)return null
    keys.push(tick)
  }
  const gear={bike,style,tuned,medalled}
  const trip=regatta(gear,region,gear,tier)
  trip.duel=true
  trip.echo={keys,time,...gear}
  // Determine the result from the inputs, before offering a race. A stale
  // replay after a physics change, partial input or edited time is discarded.
  const checkRide=new TideReplay(trip)
  for(let i=0;i<maxFrames&&!checkRide.body.dead;i++)checkRide.step(1/120)
  const ran=checkRide.body.tide.elapsedMs
  if(!ran||Math.abs(ran-time)>1||checkRide.index!==keys.length)return null
  trip.echo.time=ran
  return trip
}
// Keep one verified replay for the current medal on each route.
function pbSlot(career,region){
  if(!career.localKey||career.noReplays)return null
  return career.localKey+'.wave.'+region
}
export function keepWave(career,ride,token){
  if(!token||ride.trip.duel||!ride.tide.won)return
  const {tier,region,elapsedMs}=ride.tide
  if(career.data.cups[region]!==100000*(tier+1)+elapsedMs)return
  const key=pbSlot(career,region)
  if(key)write(key,token)
}
export function addRecord(career,trip){
  const key=pbSlot(career,trip.region)
  const held=career.data.cups[trip.region]
  if(!key||trip.tier+1!==cupTier(held)||!cupBest(held))return
  const race=decodeWave(read(key))
  if(!race||race.seed!==trip.seed||race.echo.time!==cupBest(held))return
  trip.echo={...race.echo,personal:true}
}

function matchingReplay(data,region,token){
  const score=data.cups[region]
  if(!score||!token)return false
  const trip=decodeWave(token)
  return trip?.region===region&&trip.tier+1===cupTier(score)&&trip.echo.time===cupBest(score)
}
export function copyReplays(career){
  return career.data.cups.map((score,region)=>{
    const key=pbSlot(career,region)
    const token=score&&key&&read(key)
    return matchingReplay(career.data,region,token)?token:''
  })
}
export function restoreReplays(career,tokens){
  for(let region=0;region<career.data.cups.length;region++){
    const key=pbSlot(career,region)
    if(!key)continue
    const token=tokens[region]
    if(matchingReplay(career.data,region,token))write(key,token)
    else remove(key)
  }
}
