import {parseCareer} from './career.js'
import {copyReplays,restoreReplays} from './wave-invite.js'
import {write} from './local.js'

export const backupLimit=65536
const format='pelican-ride/1'

// Only the game data and matching local replays belong in a portable save.
export function exportCareer(progress){
  const data=parseCareer(JSON.stringify(progress.data))
  return JSON.stringify({format,data,replays:copyReplays(progress)})
}

export function readBackup(text){
  if(typeof text!=='string'||text.length>backupLimit)return null
  try{
    const input=JSON.parse(text)
    if(input?.format!==format||input.data?.v!==2)return null
    const p=parseCareer(JSON.stringify(input.data))
    // A previous day's race is allowed to expire. Reject malformed counters,
    // missing fields and invalid vehicle selections before asking to replace a save.
    for(const key of Object.keys(p)){
      if(JSON.stringify(p[key])!==JSON.stringify(input.data[key]))return null
    }
    if(!Array.isArray(input.replays)||input.replays.length!==p.cups.length)return null
    return {data:p,replays:input.replays.map(t=>typeof t==='string'&&t.length<=652?t:'')}
  }catch{return null}
}

export function restoreCareer(progress,backup){
  // A disabled or full local store must leave the current game untouched.
  if(!write(progress.localKey,JSON.stringify(backup.data)))return false
  progress.data=backup.data
  progress.available=true
  progress.seen=new WeakMap()
  restoreReplays(progress,backup.replays)
  progress.changed()
  return true
}
