import {FLIGHT_CENTER} from '../src/course.js'
import {rng} from '../src/math.js'

// Deterministic finger inputs for balance tests, screenshots and regression replays.
// Never imported in a release. Every result still goes through the Ride simulation.
export function pilot(kind='best',seed=1,dash=false,under=kind==='low'){
  const random=rng(seed+111)
  const windows=new Map()
  let jitter=0
  const offset=()=>jitter*(random()*2-1)
  return r=>{
    // Numeric input scatter is measured on a player's clock. The moves
    // below are anchored to course time, even during a fast opening.
    if(typeof kind==='number')jitter=kind*(r.clockRate||1)
    if(kind==='idle')return r.hold(false)
    if(kind==='mash')return r.hold(r.time%.333<.21)
    if(r.tide){
      const o=r.tide.current
      return r.hold(!!o&&o.start<r.x&&r.x<o.low)
    }
    if(r.trial){
      const shot=r.trial.boosts.find(t=>t<=r.t&&t>=r.t-.281)
      if(shot&&r.charged)r.dash()
    }else if(dash&&r.charged)r.dash()
    if(r.feast){
      const o=r.feast.current
      if(!o)return r.hold(false)
      const danger=r.feast.items.some(o=>o.type==='puff'&&o.t>r.t-.193&&o.t<r.t+.204)
      return r.hold(!danger)
    }
    if(r.local){
      const m=r.local,next=m.current
      if(!next)return r.hold(false)
      const distance=next.t-r.t
      if(!windows.has(next.id+2e6))windows.set(next.id+2e6,offset())
      const wait=windows.get(next.id+2e6)
      switch(m.id){
        case 'dragon':return r.hold(next.side===0?m.pos<0:next.side>0)
        case 'sling':return r.hold(m.returning?m.index<2:!m.flight&&!(m.lit&&m.forecast.dy>=-.187+wait*2.11))
        case 'relay':return r.hold(next.center?m.pos<next.position+wait:next.position>0)
        case 'acrobat':return r.hold(!m.locked&&r.t>=next.start-.561&&(!m.air||m.turn<(next.double?2:1)-.051+wait*.343))
        case 'orbit':return r.hold(!!m.need&&r.t>m.a.start+1.478&&r.t-m.last>.293+wait)
        case 'octo':{
          if(next.sent||r.t<next.open)return r.hold(false)
          const reward=kind==='low'?m.low:m.high
          return r.hold(m.aim<reward+wait*4.26)
        }
        case 'volley':return r.hold(distance<.061+wait)
        case 'breeze':return r.hold(next.high)
        case 'mill':return r.hold(!!m.tier!==next.high&&distance<.928+wait)
        case 'cloud':return r.hold(next.high&&distance<.89)
        case 'dive':return r.hold(r.y+.123*r.vy>next.height)
        case 'ice':return r.hold(distance>Math.max(.004,.064+wait))
        case 'beat':return r.hold(distance<.067+wait)
        case 'storm':return r.hold(next.thunder)
        case 'frost':return r.hold(distance<.462+wait)
        case 'vault':return r.hold(next.high)
        case 'moon':{
          const rise=Math.max(0,r.vy)**2/22.22
          const short=r.y+rise<next.height-.036
          return r.hold(distance<1.418&&r.t-m.last>.288&&short&&r.vy<1.927&&(r.y<next.height-1.782||distance<.353))
        }
      }
    }
    if(r.post){
      const next=r.act.posts[r.post.index]
      if(!next||next.side===r.post.direction)return r.hold(false)
      return r.hold(next.t-r.t<1.13)
    }
    if(r.surf){
      const wave=r.surf
      if(wave.beat<0||wave.beat>=r.act.n)return r.hold(false)
      const mark=r.act.pod[wave.beat]
      if(!windows.has(mark.id+1e6))windows.set(mark.id+1e6,wave.next-.077+offset())
      const press=windows.get(mark.id+1e6)
      return r.hold(r.t>=press&&r.t<press+.092)
    }
    if(r.flying){
      const next=r.course.hoops.find(o=>!o.off&&o.owner===r.act.id&&o.t>r.t-.09)
      return r.hold(r.y+.086*r.vy<(next?next.y-FLIGHT_CENTER:1.15))
    }
    const down=r.course.moves.some(m=>{
      if(m.jumpAt==null||m.jumpAt<r.t-Math.max(2.17,m.release+.081)||m.jumpAt>r.t+.38)return false
      if((m.pattern==='choice'||m.pattern==='under')&&r.base>1)return false
      if(m.pattern==='top'&&r.base<1)return false
      let marks=windows.get(m.serial)
      if(!marks){
        const first=(under&&m.pattern==='fork'?m.at-.564:m.jumpAt)+offset()
        const release=kind==='tap'?.069:kind==='hold'?1.327:Math.max(.04,m.release+offset()*.59)
        const second=m.again!=null&&!(under&&m.pattern==='fork')&&kind!=='single'&&kind!=='hold'
        const again=second?Math.max(m.again+offset(),first+.119):Infinity
        const hold=kind==='tap'?.065:Math.max(.04,m.hold+offset()*.59)
        marks=[first,Math.min(first+release,again-.063),again,again+hold]
        if(windows.size>60)windows.clear()
        windows.set(m.serial,marks)
      }
      const [a,b,c,d]=marks
      return (r.t>a&&r.t<b)||(r.t>c&&r.t<d)
    })
    r.hold(down)
  }
}
