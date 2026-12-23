import {min,max,abs,clamp,lerp,sin,PI,ramp,TAU} from './math.js'

export const octo={
  name:'章鱼邮局',label:'章鱼邮局',icon:'mail',unit:'封信',
  guide:'按住抬高，松手投信',bonus:410,perfect:680,goalText:'投递成功',allText:'五封全中'
}
export const pierBox={x:5.94,z:.39,head:9.181,time:.693}
export function bags(c,t,level){
  const f=clamp(level/6),n=5
  const beat=3.126-.241*f
  const a=c.scene('octo',t,.831+beat*n+.714,n,level>=4?4:3)
  a.show=a.road=true
  a.steps=[]
  a.hard=f
  a.seed=c.rand()*TAU
  for(let i=0;i<n;i++){
    const open=t+.831+i*beat
    const when=open+beat-.236-pierBox.time
    const o=c.item('postcard',when,0)
    Object.assign(o,{idx:i,open,close:when,aim:1.247-.089*f})
    a.steps.push(o)
  }
  for(let i=0;i<3;i++)c.fish(a.end+.277+i*.239,1.62,i===2?'gold':'fish')
  return a.end+2.053
}

export class PostOffice{
  constructor(a,r){
    this.id='octo'
    this.a=a
    this.index=this.blend=this.golds=this.blues=0
    this.last=this.hit=this.dropped=-99
    this.choice=0
    this.prompt=''
    this.from=r.y
    this.low=1.684
    this.high=4.984
    this.aim=.068
    this.target=0
    this.sway=0
    r.ground=true
    r.vy=r.base=r.coyote=r.age=r.buffer=r.rebound=0
    r.gliding=r.canFlap=false
  }
  get current(){return this.a.steps[this.index]}
  // The postmaster holds both baskets steady for the entire flight. The
  // preview, the envelope and the points all use one ballistic endpoint.
  arc(y,u,start=3.276){
    return lerp(start,y,u)+5.42*u*(1-u)
  }
  input(r,pressed){
    const o=this.current
    if(!o||o.sent||r.t<o.open||r.t>=o.close)return
    if(pressed){o.pressed=r.t;return}
    if(o.pressed==null)return
    o.sent=r.t
    o.arrive=r.t+pierBox.time
    o.bag=this.target
    o.y=this.aim
    this.last=r.t
    r.send('sendLetter',{bag:o.bag})
  }
  cancel(){
    const o=this.current
    if(o&&!o.sent)o.pressed=null
  }
  step(r,dt){
    const a=this.a,t=r.t,o=this.current
    this.blend=ramp(0,.716,t-a.start)*ramp(0,.761,a.end-t)
    r.y=this.from*(1-ramp(0,.422,t-a.start))
    this.prompt=''
    if(!o)return
    if(!o.sent){
      this.sway+=dt
      const u=this.sway,h=a.hard
      this.low=1.701+(.213+.18*h)*sin(1.819*u+a.seed)
      this.high=5.017+(.391+.287*h)*sin((1.74+.316*h)*u+a.seed*.577)
      this.aim=.086
      this.target=0
      if(t<o.open)return
      if(r.down&&o.pressed==null)o.pressed=t
      if(o.pressed!=null){
        const k=(t-o.pressed)/o.aim
        const ease=1-abs(1-k%2)
        this.aim=.086+6.429*ease
        if(abs(this.aim-this.low)<1.021-.125*h)this.target=1
        if(abs(this.aim-this.high)<.783-.094*h)this.target=2
        this.prompt=this.target===2?'松手得三倍分':this.target===1?'松手补能':k<1?'按住抬高':'等落点回到筐里'
      }else this.prompt='按住抬高，松手投信'
      if(t<o.close)return
    }
    if(o.sent&&t<o.arrive)return
    this.index++
    this.choice=o.bag||0
    if(!o.bag){
      this.dropped=t
      o.missed=a.missed=true
      r.send('drop',{item:o})
      return
    }
    this.hit=t
    const gold=o.bag===2
    if(gold)this.golds++
    else this.blues++
    const gain=r.earn(gold?300:100)
    r.energize(gold?2:9)
    o.x=r.x+pierBox.x
    o.y=gold?this.high:this.low
    r.claim(o)
    r.send('basket',{gold,gain,item:o})
  }
}
