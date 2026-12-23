import {clamp,floor} from './math.js'
import {LIMIT} from './ride.js'

export function safeInt(value,maxValue=LIMIT) {
  return typeof value==='number' && Number.isFinite(value)?clamp(floor(value),0,maxValue):0
}
