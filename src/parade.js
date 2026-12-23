import {dragon,procession,Procession} from './procession.js'
import {octo,bags,PostOffice} from './octo.js'
import {acrobat,ramps,Acrobat} from './acrobat.js'
import {orbit,tunnel,Orbit} from './orbit.js'
import {volley,match,Rally} from './match.js'

export const shows={volley:match,orbit,acrobat,octo}
export const headliners={...shows,dragon}
export function feature(trip){
  if(trip.dragon)return 'dragon'
  if(!trip.show||trip.legacyShows&&trip.show%4===0)return null
  return Object.keys(shows)[(trip.show-1)%4]||null
}
export function program(c,kind,t,rank){
  if(kind==='dragon')return procession(c,t,rank)
  if(kind==='octo')return bags(c,t,rank)
  if(kind==='acrobat')return ramps(c,t,rank)
  if(kind==='orbit')return tunnel(c,t,rank)
  return volley(c,t,rank)
}
export function perform(a,r){
  if(a.kind==='dragon')return new Procession(a,r)
  if(a.kind==='octo')return new PostOffice(a,r)
  if(a.kind==='acrobat')return new Acrobat(a,r)
  if(a.kind==='orbit')return new Orbit(a,r)
  return new Rally(a,r)
}
