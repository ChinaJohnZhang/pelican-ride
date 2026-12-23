import {group} from '../mesh.js'
import {sin,cos,max,ramp,clamp,damped} from '../math.js'

// Assembly pivots on the actual frame, in the same units as the crank and
// wheels. Each small tuple below is an approach vector and an initial tilt.
// A mount and its payload do not travel together until the latch closes.
const fittings=[
  [-1.14,1.17,.52,  -1.67,.47,-.46], // mail panniers and hinged wings
  [-1.29,1.37,.41,  -1.63,1.45,.52], // twin bottles
  [ 1.21,1.27,.64,       0,0,0], // poles and striped canopy
  [-1.27,1.29,.39,  -1.41,.93,.79], // honeycomb wings
  [  .96,1.21,1.18,  1.83,.24,.41], // propellers
  [ 1.74, .56,.51,   2.29,.16,-.37], // plough
  [ 1.25,1.69,.27,      0,0,0], // fountain
  [-1.48,1.57,.54,  -1.49,1.69,.41], // spoiler
  [  .03, .92,.39,      0,.41,2.19], // stator
  [-1.87, .49,.27,  -5.41,0,0], // rail coupling
  [-2.18,1.98,.14,  -1.49,1.89,-1.73], // orrery
  [-1.95,2.03,.29,  -1.77,1.33,2.41], // sun disk
  [ 1.34,1.05,.45,   1.41,.63,-1.14], // scoop and telescoping wrist
  [-1.27,1.25,.64,  -1.63,.71,.61], // six flight surfaces
  [-1.42,2.19,.59,  -1.68,1.41,.33], // silk curtains
  [    0, .74,1.06,    .17,.64,.11], // track carriers
  [ 2.65,1.51,.33,   2.57,1.55,2.31] // pearl and twin pennants
]
function bindParts(id,{root,frame}){
  const [x,y,,vx,vy,spin]=fittings[id]
  return [...root.children].map((piece,index)=>{
    const holder=group(root)
    holder.add(piece)
    const side=Math.sign(id===15?piece.scale.z:piece.position.z)
    const support=frame===piece
    let px=x,py=y,dx=vx,dy=vy,dz=side*.81,angle=spin
    let begin=side<0?.028:.181,end=side<0?.552:.751
    if(support){
      begin=0;end=.376
      dx=0;dy=.557;angle=.147
      if(id===9){dx=-.721;dy=0;angle=0}
      if(id===14||id===4){begin=.019;end=.524;dy=1.69}
    }else if(id===1&&piece.isInstancedMesh){
      begin=.55;dx=dy=angle=0
    }else if(id===2){
      begin=.044
    }else if(id===5&&index===1){
      px=-1.207;py=1.737;dx=0;dy=.82;angle=.32;begin=.04;end=.376
    }else if(id===6){
      begin=.326
    }else if(id===7&&index===0){
      begin=.048;end=.497
    }else if(id===8&&index>=2){
      px=-.68;py=1.29;dx=-.96;dy=.32;angle=-.163
      begin=.258+.045*(index-2)
    }else if(id===9){
      begin=.001
    }else if(id===13){
      angle=.925-.382*(index%3)
      begin+=.058*(index%3)
    }else if(id===15){
      dz=side*1.518;dx=side>0?-.707:.707;dy=.444
    }else if(id===16&&side){
      px=-1.06;py=1.12;dx=-.56;dy=2.124;angle=.64;begin=side<0?.009:.113;end-=.092
    }
    return {holder,px,py,dx,dy,dz,angle,begin,end,roll:id===9&&!support,extend:id===2||id===6}
  })
}

export class Assembly{
  constructor(bike,quick){
    const {id,extra}=bike
    this.quick=quick
    this.start=quick?0:-.314
    this.rate=quick?2.163:1.06
    this.time=this.start
    this.anchor=fittings[id]
    this.parts=extra.fitting??=bindParts(id,extra)
    this.pose(this.time)
  }
  pose(t){
    this.time=t
    const impact=max(0,t-.751)
    this.kick=damped(impact,24,10)
    this.turn=-.373*ramp(-.031,.609,t)*(1-ramp(.798,1.576,t))
    this.coupling=0
    for(const {holder:m,px,py,dx,dy,dz,angle,begin,end,roll,extend} of this.parts){
      if(t>=end+.358){
        m.visible=true
        m.position.set(0,0,0)
        m.rotation.z=0
        m.scale.setScalar(1)
        continue
      }
      const u=clamp((t-begin)/(end-begin))
      m.visible=u>0
      const inFlight=1-u
      const recoil=t<=end?0:damped(t-end,29,15)*(1-ramp(.18,.35,t-end))
      const f=roll?inFlight**2-.009*recoil:inFlight**2-.044*recoil
      const a=angle*f
      const k=roll?1:.045+.955*ramp(0,extend?.538:.376,u)+.022*recoil
      const height=extend?.031+.969*ramp(.256,1,u)+.046*recoil:k
      // Rotate around the bolt, rather than around the world origin. Keep
      // the van on the rails and let its wheels roll the extra distance.
      const x=dx*f,y=dy*f
      if(roll)this.coupling=x
      m.position.set(x+px-(k*px*cos(a)-height*py*sin(a)),y+py-(k*px*sin(a)+height*py*cos(a)),dz*f)
      m.scale.set(k,height,k)
      m.rotation.z=a
    }
  }
  tick(dt){
    this.pose(this.time+dt*this.rate)
    return this.time<1.598
  }
  finish(){
    this.pose(2)
  }
}
