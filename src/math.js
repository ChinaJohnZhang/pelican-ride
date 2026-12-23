export const PI = Math.PI, TAU = PI*2
export const {sin,cos,sqrt,atan2,abs,min,max,floor,round,pow,hypot,exp} = Math
export const clamp = (a,lo=0,hi=1) => Math.max(lo,Math.min(a,hi))
export const lerp = (a,b,k) => a + (b-a)*k
export const smooth = x => (x=clamp(x), x*x*(3-2*x))
export const ramp = (from,to,x) => smooth((x-from)/(to-from))
export const mod = (v,d) => ((v % d)+d)%d
export const spring = (a,b,k,dt) => lerp(a,b,1-Math.exp(-k*dt))
export const rng = seed => () => {
  seed = seed + 0x6d2b79f5 | 0
  let x = Math.imul(seed ^ seed >>> 15, 1 | seed)
  x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x
  return ((x ^ x >>> 14) >>> 0) / 4294967296
}
export const easeOut = t => 1 - (1 - clamp(t))**3
export function damped(t,speed,decay=1) {
  return Math.exp(-decay*t)*Math.sin(speed*t)
}
export function hash(x) {
  x=Math.imul(x^x>>>16,0x45d9f3b)
  x=Math.imul(x^x>>>16,0x45d9f3b)
  return ((x^x>>>16)>>>0)/4294967296
}
