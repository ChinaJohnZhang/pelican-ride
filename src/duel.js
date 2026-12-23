import {encode,decode,check} from './race-code.js'
import {makeOrder} from './orders.js'
import {catalog} from './collection.js'

// A local challenge reuses the previous course and equipment.
// Only the score gained on this leg and the 75 m splits are compared.
export const splitLength=75
const version=1,maxSplits=34
// One replay stores up to 34 split deltas.
function splitBytes(scores){
  const bytes=[]
  let last=0
  for(const v of scores.slice(0,maxSplits)){
    const d=v-last
    if(!Number.isInteger(d)||d<0||d>65535)break
    bytes.push(d&255,d>>8)
    last=v
  }
  return bytes
}
export const packSplits=scores=>encode(splitBytes(scores))
export function unpackSplits(value,limit){
  if(typeof value!=='string'||value.length>91)return null
  const bytes=decode(value)
  if((value.length&&!bytes.length)||bytes.length%2||bytes.length>maxSplits*2)return null
  return readSplits(bytes,limit)
}
function readSplits(bytes,limit){
  const splits=[]
  let n=0
  for(let i=0;i<bytes.length;i+=2){
    n+=bytes[i]|(bytes[i+1]<<8)
    if(n>limit)return null
    splits.push(n)
  }
  return splits
}
export const stationScore=r=>Math.min(16777215,Math.max(0,r.meters+r.bonus))
export function invitation(r){
  const p=r?.trip,score=r&&stationScore(r)
  if(!p||p.trial||p.tide||!score||!r.dead||!Number.isSafeInteger(r.seed))return null
  const bytes=[version]
  function push(n,width){
    for(let i=0;i<width;i++){bytes.push(n&255);n>>>=8}
  }
  push(r.seed,4);push(p.order||0,4)
  const show=(p.show||0)>4?5+(p.show-1)%4:p.show||0
  const flags=Number(!!p.intro)|Number(!!p.visited)<<1|Number(!!p.orderSpec?.start)<<2|
    Number(!!p.tuned)<<3|Number(!!p.medalled)<<4|Number(!p.legacyShows&&show>0&&show%4===0)<<5|(p.fleet||0)<<6
  // The spare bit after the level preserves the flying vehicle on replay.
  bytes.push(flags,(p.level||0)|(p.orbit===2?8:0)|(p.dragon?128:0),show+9*(p.guest||0),p.region,p.bike,p.style,p.pal,p.life,1+p.supply)
  bytes.push(...splitBytes(r.splits||[]))
  push(check(score,bytes),2)
  return {token:encode(bytes),score}
}
export function readInvite(token,score){
  if(!Number.isSafeInteger(score)||score<=0||score>16777215)return null
  if(typeof token!=='string'||!token||token.length>121)return null
  const bytes=decode(token)
  if(bytes.length<20||bytes.length%2||bytes.length>20+2*maxSplits||bytes[0]!==version)return null
  const end=bytes.length-2
  if(check(score,bytes.slice(0,end))!==(bytes[end]|bytes[end+1]<<8))return null
  const int=i=>(bytes[i]|bytes[i+1]<<8|bytes[i+2]<<16|bytes[i+3]<<24)>>>0
  const seed=int(1),order=int(5)
  const [flags,challenge,plan,region,bike,style,pal,life,power]=bytes.slice(9,18)
  const level=challenge&7,dragon=!!(challenge&128),orbit=!!(challenge&8)
  const guest=Math.floor(plan/9),show=plan%9
  if((challenge&112)||orbit&&bike!==0||order>2e9||(flags&8)&&!(flags&16)||level>6||!catalog.bike[guest]||life<1||life>3||power>5)return null
  if(!catalog.region[region]||!catalog.bike[bike]||!catalog.style[style]||!catalog.pal[pal])return null
  const splits=readSplits(bytes.slice(18,end),score)
  if(!splits)return null
  const spec=makeOrder({orders:order,partial:flags&4?1:0})
  const duel={score,splits}
  return {seed,order,...(orbit?{orbit:2}:{}),orderSpec:spec,focus:spec.focus,visited:!!(flags&2),intro:!!(flags&1),leg:0,initial:0,
    legacyShows:!(flags&32),medalled:!!(flags&16),tuned:!!(flags&8),before:0,bag:0,journey:0,level,show,dragon,guest,fleet:flags>>6,region,bike,style,pal,life,supply:power-1,duel}
}
export function recordSplit(r){
  const i=r.splits.length
  if(i>=maxSplits||r.meters<(i+1)*splitLength)return
  const now=stationScore(r)
  r.splits.push(now)
  const pace=r.trip.duel||r.trip.paceRecord
  if(pace){
    const opponent=pace.splits[i]??pace.score
    r.lead=now-opponent
    r.splitUntil=r.time+2.531
  }
}
