import {Ride} from '../src/ride.js'
import {regatta} from '../src/tide.js'
import {waveToken,decodeWave} from '../src/wave-invite.js'
import {pathToFileURL} from 'node:url'

export function waveRun({region=0,tier=0,bike=16,style=14,delay=.074,tuned=true,miss=[4,9]}={}){
  const gear={style,bike,tuned,medalled:tuned}
  const trip=regatta(gear,region,gear,tier)
  const r=new Ride(trip.seed,trip.style,trip)
  while(!r.dead){
    const w=r.tide.current
    const d=delay+.062*Math.sin(2.38*r.tide.index)
    r.hold(!!w&&!miss.includes(w.id)&&r.x>w.start+Math.abs(d)*r.speed&&r.x<w.low+d*r.speed)
    r.step()
    r.takeEvents()
  }
  return r
}
export function ghostRecording(options){
  const r=waveRun(options)
  const token=waveToken(r)
  if(decodeWave(token)?.echo?.time!==r.tide.elapsedMs)throw Error('Replay did not finish at the recorded time')
  return {token,time:r.tide.elapsedMs,perfect:r.tide.perfect}
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const [region=0,tier=0,bike=16,style=14,delay=.074]=process.argv.slice(2).map(Number)
  console.log(JSON.stringify(ghostRecording({region,tier,bike,style,delay})))
}
