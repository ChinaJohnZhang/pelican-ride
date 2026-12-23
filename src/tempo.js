import {clamp,exp} from './math.js'

// Course coordinates and jump arcs are authored in simulation seconds.
// Price each fixed physics step in real seconds. The same inputs at 30 and
// 60 Hz then see the same obstacles, including at activity boundaries.
export function pace(r,dt=0){
  if(r.tide)return 1
  if(r.trial)return 1.08
  // Warm start at 9.72 road units/s instead of 6.7. The boost fades as
  // the road accelerates, so actual speed keeps rising throughout a leg.
  const road=1.21+.24*exp(-r.t/22)
  const goal=r.surf||r.local||r.feast?1.105:r.post||r.flying?1.16:road
  if(!dt)return goal
  const amount=.59*dt/r.clockRate
  return r.clockRate+clamp(goal-r.clockRate,-amount,amount)
}

// Keep the extra fraction of a tick on screen, never in the collision
// model. All parts of the world see the same pose; no per-frame copies.
export function present(r,pose,remainder){
  if(!r||r.dead||r.tide||!pose)return r
  const dt=Math.max(0,remainder)*r.clockRate
  pose.x=r.x+r.speed*dt
  pose.y=r.ground||r.post||r.surf||r.local||r.feast?r.y:Math.max(0,r.y+r.vy*dt)
  pose.time=r.time+dt
  return pose
}
