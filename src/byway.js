import {sling,connect} from './sling.js'
import {relay,arrange} from './relay.js'
import {clamp,lerp,hash,max,min,ramp,sin,floor} from './math.js'

// The first fork offers two equally long games. It is chosen on the deck,
// with the ordinary jumps. The later route keeps the same times and RNG
// state, so changing lanes never moves a jump that the rider already saw.
export const sideGames={
  relay,sling,
  race:{label:'企鹅竞速',bonus:240,perfect:300,goalText:'赢得护盾',allText:'全收集',icon:'top',unit:'条鱼',guide:'吃鱼超车 · 赢护盾'},
  feast:{label:'大嘴开饭',bonus:430,perfect:750,goalText:'吃饱啦',allText:'一条不漏',icon:'fish',unit:'条鱼',guide:'按住吃鱼 · 松开躲刺'}
}

export function byway(course,t,deck,end){
  const level=course.trip.level||0
  const a=course.crossing=course.scene('race',end+1.275,9.814,0,0)
  a.guest=course.trip.guest||0
  a.fleet=course.trip.fleet||0
  a.fork=t
  a.decision=t+1.325
  a.deck=deck
  a.bonusRoute=true
  a.road=true
  const variants=[
    ['hop','low','hop','arc'],
    ['hop','arc','single','low'],
    ['low','duo','low','hop'],
    ['arc','hop','arc','twins'],
    ['hop','twins','low','arc'],
    ['duo','low','hop','duo']
  ]
  const set=course.trip.intro?variants[0]:variants[floor(hash(course.seed+8739)*min(6,3+level))]
  const first=course.pickups.length
  const start=course.traps.length
  const idx=course.moves.length
  set.forEach((pattern,j)=>course.add(pattern,a.start+1.614+j*2.071))
  const targets=course.pickups.slice(first)
  for(const o of targets)o.duel=true
  a.targets=targets
  a.parts=[...course.traps.slice(start),...targets]
  a.moves=course.moves.slice(idx)
  a.n=targets.length
  a.goal=Math.round(a.n*min(.863,.704+level*.027))
  return a.end+1.893
}

export function chooseCourse(r){
  const a=r.course.crossing
  if(!a||a.decided||r.t<a.decision)return
  a.decided=true
  const upper=r.base>=a.deck.h-.18||r.y>=a.deck.h-.282
  if(upper||a.guest){
    for(const item of a.parts)item.off=true
    r.course.moves=r.course.moves.filter(m=>!a.moves.includes(m))
  }
  if(upper){
    a.kind='feast'
    a.road=false
    r.course.holes.push({id:++r.course.id,t:a.start,start:a.start,end:a.end,left:a.left+.529,right:a.right-.683,banquet:true})
    r.course.holes.sort((a,b)=>a.left-b.left)
    if(a.fleet)connect(a,r.seed)
    else{
      a.waves=banquetMenu(r.seed,a,r.trip.level||0,r.trip.intro)
      a.n=a.waves.filter(o=>o.type!=='puff').length
      a.goal=Math.round(a.n*min(.833,.581+.042*(r.trip.level||0)))
    }
  }else if(a.guest)arrange(a,r.seed,r.trip.level||0)
  r.path=a.kind
}

function banquetMenu(seed,a,level,intro){
  const groups=intro?5:level>=4?6:5
  const pace=8.131/groups
  const menu=[]
  let serial=0
  const add=(type,t,j)=>menu.push({type,t,id:++serial,feast:true,j,off:false,frame:0})
  for(let j=0;j<groups;j++){
    const n=intro?4:hash(seed+13*j+678)>.496?5:4
    const first=a.start+1.284+j*pace
    for(let i=0;i<n;i++){
      const t=first+pace*.442*i/(n-1)
      add(i===n-1?'gold':'fish',t,j)
    }
    if(j+1<groups){
      const thorn=first+pace*.735
      add('puff',thorn,j)
      if(level>=3&&hash(314+j+seed)>.641)add('puff',thorn+.142,j)
    }
  }
  return menu
}

export class Feast{
  constructor(r,a){
    this.a=a
    this.items=a.waves
    this.index=0
    this.blend=this.open=this.burn=this.swallow=this.avoids=0
    this.from=r.y
    r.base=r.buffer=r.coyote=r.rebound=r.age=0
    r.ground=r.canFlap=false
  }
  get current(){return this.items[this.index]}
  get prompt(){
    if(this.burn>.217)return '扎嘴啦！'
    const o=this.current
    if(!o)return ''
    if(o.type==='puff'&&o.t-this.t<.387&&this.avoids<2)return '松开！'
    if(o.type!=='puff'&&this.index<5)return '按住吃鱼'
    return ''
  }
  step(r,dt){
    const t=this.t=r.t,{start,end}=this.a
    this.blend=ramp(0,.785,t-start)*ramp(.006,.949,end-t)
    this.burn=max(0,this.burn-dt)
    this.swallow=max(0,this.swallow-dt*3.9)
    this.open=clamp(this.open+(r.down&&!this.burn?1:-1)*dt*11.98)
    const y=lerp(this.from,2.124+.124*sin(r.time*3.125),ramp(0,.651,t-start))*ramp(.021,.901,end-t)
    r.vy=(y-r.y)/dt
    r.y=y
    r.gliding=true
    const o=this.current
    if(!o||t<o.t)return
    o.off=true
    o.x=r.x+1.967
    o.y=r.y+2.715
    this.index++
    if(o.type==='puff'){
      if(r.down&&!this.burn){
        this.burn=.953
        this.open=0
        r.combo=0
        o.spicy=true
        r.send('spicy',{item:o})
      }else{
        this.avoids++
        r.send('dodge',{item:o})
      }
    }else if(r.down&&!this.burn){
      o.eaten=true
      this.swallow=1
      r.collect(o)
      r.earn(o.type==='gold'?58:28)
      r.claim(o)
    }else{r.pathMissed=true;r.combo=0}
  }
}
