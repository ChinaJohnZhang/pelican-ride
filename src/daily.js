import {catalog} from './collection.js'
import {makeOrder} from './orders.js'
import {rng,mod} from './math.js'
import {packSplits,unpackSplits} from './duel.js'

// A fixed UTC+8 boundary keeps daily courses stable across time zones.
const period=86400000
const opening=Date.UTC(2026,11,14)/period
const bikes=[9,15,16,4,8,14,1,6,12,2,7,13,3,10,5,11,0]
const islands=[7,0,6,3,10,1,2,5,8,11,4,12,9]
const crew=[[0,3],[1,1],[6,11],[0,2],[15,3],[12,5],[2,4],[11,7],[8,8],
  [11,5],[10,9],[5,13],[7,12],[13,10],[9,14],[0,8],[16,15]]
export const beijingDay=(now=Date.now())=>Math.floor((now+28800000)/period)
export function dailyBike(day=beijingDay()){
  return catalog.bike[bikes[mod(day-opening,bikes.length)]]
}
export function dailyRecord(p,day=beijingDay()){
  const v=p?.daily
  if(!Array.isArray(v)||v[0]!==day||!Number.isSafeInteger(v[1])||v[1]<1||v[1]>16777215)return null
  const splits=unpackSplits(v[2],v[1])
  return splits?{score:v[1],splits}:null
}
export function saveDay(p,record,now=beijingDay()){
  if(!Array.isArray(record)||!dailyRecord({daily:record},now))return false
  if(p.daily?.[0]===now&&p.daily[1]>=record[1])return false
  p.daily=record.slice(0,3)
  return true
}
export function dailyFinish(p,r){
  const day=r.trip.daily
  const previousBest=dailyRecord(p,day)?.score||0
  const newBest=day===beijingDay()&&r.score>previousBest
  const record=newBest?[day,r.score,packSplits(r.splits)]:null
  return {ride:r,previousBest,newBest,record,unlocks:[],unlock:null}
}
export function dailyTrip(p,day=beijingDay()){
  const n=day-opening
  const bike=dailyBike(day).id
  const region=islands[mod(n,islands.length)]
  const [style,pal]=crew[bike]
  const roll=rng(day^0x5beff)
  const seed=1+Math.floor(roll()*0x3fffffff)
  const show=[2,3,4,1][mod(n,4)]
  const order=[1,2,3,4][Math.floor(roll()*4)]
  const spec=makeOrder({orders:order})
  // Only the split comparison reads the rider's own data. No bonuses, life,
  // outfits or distance from the saved journey can enter this stage.
  return {daily:day,paceRecord:dailyRecord(p,day),
    seed,level:1+Math.floor(roll()*3),show,visited:mod(n,3)===1,region,
    order,orderSpec:spec,focus:spec.focus,leg:0,journey:0,intro:false,life:3,initial:0,bag:0,before:0,
    supply:-1,bike,style,pal,tuned:true,medalled:true}
}
