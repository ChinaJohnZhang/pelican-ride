import {bikes,regions,pals,threshold} from './collection.js'
import {cupTier,cupsWon} from './tide.js'

export const hatchling=pals.find(x=>x.model==='dragon')

// The same result slot that pointed to the next mileage reward now points
// at a playable challenge. Start from the player's actual equipment or route.
function unfinished(items,start,done){
  for(let i=0;i<items.length;i++){
    const item=items[(start+i)%items.length]
    if(!done(item.id))return item
  }
}
export function nextChallenge(p){
  if(p.mileage<threshold(hatchling))return null
  const car=unfinished(bikes,p.bike,i=>p.stars[i]===3)
  if(car)return {kind:'trial',item:car,label:'试骑',count:p.stars.reduce((a,b)=>a+b,0),total:bikes.length*3,unit:'星'}
  const port=unfinished(regions,p.region,i=>cupTier(p.cups[i])===3)
  if(port)return {kind:'cup',item:port,label:'潮汐杯',count:cupsWon(p),total:regions.length*3,unit:''}
  const perfect=i=>p.marks[i]>>3===4
  const stop=unfinished(regions,p.region,perfect)
  if(stop)return {kind:'grade',item:stop,label:'冲 S+',count:regions.filter(o=>perfect(o.id)).length,total:regions.length,unit:'站'}
  return null
}
