import {max,min,abs,sin,cos,PI,TAU,clamp,ramp,lerp,floor} from './math.js'

export const acrobat={
  name:'特技跳台',label:'空翻落地',icon:'bike',unit:'次',
  guide:'按住空翻 · 车正松手',bonus:380,perfect:680,goalText:'空翻达标',allText:'完美落地'
}
export const height=1.827,length=5.444
const gravity=9.72
export function slope(u){return height*clamp(u)**2}
export function grade(u){return Math.atan(height*2*clamp(u)/length)}
const peg=grade(1)
export function ramps(c,t,rank){
  const a=c.scene('acrobat',t,0,4,3)
  a.show=a.road=true
  const seq=c.rand()<.5?[1.876,2.399,1.812,2.639]:[1.94,2.53,1.871,2.514]
  a.steps=[]
  let time=t+1.819
  for(let i=0;i<4;i++){
    const hang=seq[i]-.023*min(rank,6)
    const o=c.item('ramp',time+hang,height)
    c.hole(time+hang*.5,hang)
    const edge=c.holes[c.holes.length-1]
    Object.assign(o,{left:edge.left,right:edge.right,start:time,hang,i,
      double:hang>2.21,window:.195-.005*rank})
    a.steps.push(o)
    time=o.t+1.863-.031*min(rank,6)
  }
  a.end=a.steps[3].t+1.372
  a.right=c.item('mark',a.end,0).x
  for(let i=0;i<3;i++)c.fish(a.end+.396+i*.239,1.56,i===1?'gold':'fish')
  return a.end+1.949
}

// Translation follows a parabola with fixed gravity. Pitch follows the
// surface normal on the ramps, plus an independent player-controlled roll
// in open air. A lift while the pointer is in the gold arc locks the trick.
export class Acrobat{
  constructor(a,r){
    this.id='acrobat'
    this.a=a
    this.index=0
    this.turn=this.speed=this.pitch=this.blend=0
    this.from=r.y
    this.locked=this.landed=null
    this.air=null
    this.streak=0
    this.prompt=''
    this.bail=-20
    this.takeoff=-20
    this.sharp=false
    r.ground=true
    r.vy=r.base=r.coyote=r.age=r.buffer=r.rebound=0
    r.canFlap=r.gliding=false
  }
  get current(){return this.a.steps[this.index]}
  get count(){return Math.round(this.turn)}
  get lined(){return !!this.air&&this.count>0&&abs(this.turn-this.count)<=this.air.window}
  input(r,pressed){
    if(!this.air||this.locked||pressed||!this.lined||r.t>this.air.t-.067)return
    this.sharp=abs(this.turn-this.count)<.073
    this.locked={t:r.t,from:this.turn,n:this.count}
    r.send('snap',{twice:this.count>=2})
  }
  step(r,dt){
    const {a,current:o}=this
    const t=r.t,age=t-a.start,left=a.end-t
    this.blend=ramp(.011,.757,age)*ramp(0,.799,left)
    this.prompt=''
    if(o&&t>=o.start&&!this.air){
      this.air=o
      this.landed=this.locked=null
      this.takeoff=t
      this.turn=this.speed=0
      this.sharp=false
      r.ground=false
      r.send('jump',{launch:14})
    }
    if(this.air){
      const u=clamp((t-o.start)/o.hang),f=o.t-t
      r.y=height+.5*gravity*o.hang**2*u*(1-u)
      r.vy=gravity*o.hang*(.5-u)
      if(!this.locked&&f>.067){
        this.speed=lerp(this.speed,r.down?1.033:0,1-Math.exp(-dt*(r.down?17.8:11.39)))
        this.turn+=this.speed*dt
        if(this.lined)this.prompt='松手！'
        else if(!r.down)this.prompt='按住空翻'
        else if(this.turn<.72&&o.double)this.prompt='长跳台 · 能翻两圈'
      }
      const spin=this.locked?lerp(this.locked.from,this.locked.n,ramp(0,.277,t-this.locked.t)):
        lerp(this.turn,Math.round(this.turn),ramp(.228,.029,f))
      this.pitch=peg*(1-2*u)+TAU*spin
      this.pitch=lerp(this.pitch,Math.round(spin)*TAU-peg,ramp(.119,.014,f))
      if(f>0)return
      this.air=null
      this.landed=o
      this.index++
      o.off=true
      r.ground=true
      r.vy=0
      r.send('land',{fall:9.141})
      if(this.locked){
        this.streak++
        const n=this.locked.n
        const gain=r.earn((n===2?605:165)+(this.sharp?85:0)+20*(this.streak-1))
        o.rotations=n
        r.claim(o)
        r.energize(n===2?8:4)
        r.send('trick',{gain,turns:n,sharp:this.sharp})
      }else{
        this.streak=0
        this.bail=t
        r.combo=0
        r.send('miss',{item:o})
      }
    }
    const next=this.current
    const take=next?clamp(1-(next.left-r.x)/length):0
    const land=this.landed?clamp(1-(r.x-this.landed.right)/length):0
    r.y=slope(max(take,land))+this.from*(1-ramp(0,.679,age))
    this.pitch=grade(take)-grade(land)
    if(t-this.bail<.816)this.prompt='圆弧变绿时松手'
    else if(next&&next.start-t<.726)this.prompt=r.down?(next.double?'长跳台 · 能翻两圈':'按住别松'):'按住空翻'
  }
}
