import {min,max,clamp,floor,lerp,PI,sin,abs,ramp,mod,spring} from './math.js'

// Local games belong to the island. The first visit always leads with the
// local event. Later visits combine it with two or three other activities.
const list=[
  ['breeze','花瓣风','接花','朵','按住乘风 · 松开接花','blossom'],
  ['mill','风车桥','捡麦穗','束','轻点切换上下桥','grain'],
  ['cloud','云间弹床','摘星','颗','按住大跳 · 松开小跳','badge'],
  ['ice','冰上漂移','穿冰门','座','按住蓄力 · 绿灯松手','ice'],
  ['dive','珊瑚潜游','捞珍珠','颗','按住下潜 · 松开上浮','pearl'],
  ['beat','灯火节','点花灯','盏','圆环合拢时点一下','lamp'],
  ['storm','雷云急件','护送急件','次','按住挡雷 · 松开接信','bolt'],
  ['moon','月球漫步','接星星','颗','轻点上升 · 连点飞高','badge'],
  ['vault','古城探宝','过金门','座','按住走上层 · 松开走下层','arch'],
  ['frost','冰峰之巅','登冰阶','阶','冰阶前轻点起跳','ice'],
  ['garden','花园接力','送花','束','轻点换边 · 接同色花','blossom']
]
export const festivals=Object.fromEntries(list.map(([id,name,label,unit,guide,icon])=>[
  id,{id,name,label,unit,guide,icon,bonus:350,perfect:600,goalText:name+'达标',allText:'完美'+name}
]))
const close=1.789
export function section(c,kind,t,level){
  if(kind==='garden'){
    const after=c.express(t,min(4,level+1))
    const a=c.acts[c.acts.length-1]
    a.kind=kind
    for(let j=0;j<a.n;j++){
      const gate=a.posts[j]
      gate.hazard=false
      gate.red=c.rand()>.49
    }
    return after
  }
  const player=c.rand
  const n={breeze:6,cloud:5,ice:5,frost:6,beat:9,storm:8}[kind]||7
  const gap={cloud:1.61,breeze:1.347,beat:.79,ice:1.757,frost:1.267,storm:1.122,mill:1.169,moon:1.412}[kind]||1.381
  const start=t+({ice:2.064,beat:1.932,cloud:1.572,frost:1.836}[kind]||1.763)
  const difficulty=min(1,level/6)
  const goal=max(3,n-(level>4?1:2))
  const a=c.scene(kind,t,0,n,goal)
  a.local=true
  a.road=['ice','beat','storm','frost'].includes(kind)
  a.steps=[]
  let cursor=start,last=false,repeat=0
  let ring=0
  for(let j=0;j<n;j++){
    const k=player()
    if(j){
      if(kind==='beat')cursor+=gap*(k<.37&&j>2?.736:1)
      else if(kind==='cloud')cursor+=gap
      else if(kind==='breeze')cursor+=gap+(j%2?-.104:.104)
      else cursor+=gap*(.95+.2*player()-.145*difficulty)
    }
    const high=kind==='breeze'?j%2===0:kind==='frost'?true:
      j===0?kind!=='ice'&&kind!=='storm'&&kind!=='beat':repeat>=1?!last:k>.515
    repeat=last===high?repeat+1:0
    last=high
    const h=kind==='frost'?(j+1)*.879:kind==='cloud'?high?5.304:2.342:
      kind==='dive'||kind==='moon'?high?4.157+.738*player():1.09+1.106*player():
      kind==='breeze'?high?4.817:1.183:high?4.309:.254
    const y=a.road&&kind!=='frost'?0:h
    const token=c.item(kind,cursor,y+close)
    Object.assign(token,{j,high,height:y,from:ring})
    a.steps.push(token)
    ring=y
    if(kind==='breeze'){
      if(high)token.gust={from:cursor-1.289,until:cursor+.05}
    }else if(kind==='frost'){
      c.move('steps',cursor,cursor-.467,.107)
    }else if(kind==='storm'){
      token.thunder=j?high:true
    }
    if(['breeze','dive','moon','cloud'].includes(kind)){
      for(let i=-1;i<=1;i++)c.fish(cursor+.224*i,y+close-.227*abs(i),i===0?'gold':'fish')
    }else if(kind!=='frost'){
      c.fish(cursor-.281,y+close,'fish')
      if(kind!=='beat')c.fish(cursor+.258,y+close,'fish')
    }
  }
  a.end=cursor+(kind==='frost'?2.051:1.519)
  a.right=c.item(kind,a.end,0).x
  if(!a.road)c.hole((t+a.end)*.5,a.end-t-.579)
  if(kind==='mill'){
    // The rail height is visual. The local controller owns the two levels.
    c.terrace(a.start+.391,a.end-.376,4.273,3)
    c.terrace(a.start+.241,a.end-.314,.173,3)
  }
  for(let i=0;i<3;i++)c.fish(a.end+.475+i*.211,1.573,i===2?'gold':'fish')
  return a.end+2.289
}

export class Festival{
  constructor(a,r){
    this.a=a
    this.id=a.kind
    this.index=0
    this.from=r.y
    this.tier=0
    this.press=-1
    this.last=-1
    this.energy=0
    this.activate=-1
    this.gust=false
    this.shield=0
    this.prompt=''
    this.taps=0
    this.launch=null
    this.early=false
    r.ground=a.road
    r.base=r.coyote=r.buffer=r.rebound=r.age=0
    r.vy=0
    r.canFlap=false
  }
  get current(){return this.a.steps[this.index]}
  input(r,down){
    const {id,current:o}=this
    if(!o)return
    const delta=r.t-o.t
    if(down){
      this.press=r.t
      this.taps++
      if(id==='mill'&&r.t-this.last>.143){
        this.tier=1-this.tier
        this.last=r.t
        r.send('swerve')
      }
      if(id==='moon'&&r.t-this.last>.13){
        r.vy=min(8.184,6.807+.274*max(0,r.vy))
        this.last=r.t
        r.send('jump',{flap:true})
      }
      if(id==='beat'&&delta>=-.467&&delta<=.154&&o.delta===undefined)o.delta=delta
      if(id==='frost'&&delta>=-.887&&delta<=.114&&o.delta===undefined){
        o.delta=delta
        this.launch={t:r.t,from:r.y}
        r.send('jump',{})
      }
    }else if(id==='ice'&&delta>=-.588&&delta<.164&&this.energy>.527){
      o.delta=delta
      this.energy=0
    }
  }
  step(r,dt){
    const {a,id,current:o}=this
    const t=r.t,y=r.y,age=t-a.start,left=a.end-t
    const land=ramp(.047,1.174,left)
    const begin=ramp(0,.751,age)
    r.gliding=!a.road
    let target=0
    this.prompt=''
    if(o){
      const until=o.t-t
      if(id==='ice')this.prompt=this.energy>.49&&until<.31?'松手！':''
      if(id==='beat'&&until<.273&&o.delta===undefined)this.prompt='现在点！'
      if(id==='frost'&&until<.649&&until>.175&&o.delta===undefined)this.prompt='现在跳！'
    }
    switch(id){
      case 'breeze':{
        this.gust=a.steps.some(p=>p.gust&&t>=p.gust.from&&t<p.gust.until)
        const vy=this.gust&&r.down?6.41:r.down?-.841:-6.232
        r.vy=spring(r.vy,vy,10.717,dt)
        r.y=clamp(y+r.vy*dt,.774*begin,5.293)*land
        if(r.y>=5.293&&r.vy>0||r.y<=.774&&r.vy<0)r.vy=0
        break
      }
      case 'dive':{
        const vy=r.down?-6.93:5.858
        r.vy=spring(r.vy,vy,7.076,dt)
        r.y=clamp(y+r.vy*dt,.667*begin,5.424)*land
        if(r.y>=5.424&&r.vy>0||r.y<=.667&&r.vy<0)r.vy=0
        break
      }
      case 'moon':
        r.vy=clamp(r.vy-dt*11.11,-5.951,8.63)
        r.y=clamp(y+r.vy*dt,.387*begin,6.883)*land
        if(r.y>=6.883||r.y<=.387&&r.vy<0)r.vy=0
        break
      case 'mill':
      case 'vault':{
        target=id==='mill'?(this.tier?4.31:.21):r.down?4.31:.21
        r.y=spring(y,target,13.96,dt)*land
        r.vy=(r.y-y)/dt
        r.gliding=abs(target-r.y)>.51
        r.ground=!r.gliding
        break
      }
      case 'cloud':{
        const u=(age-.767)/1.61
        const f=mod(u,1),height=4*f*(1-f)
        this.energy=spring(this.energy,r.down?1:0,8.152,dt)
        const h=2.071+3.026*this.energy
        r.y=lerp(this.from,.312+(u>0&&u<a.n?height*h:0),begin)*land
        r.vy=(r.y-y)/dt
        if(u>=0&&floor(u)>this.last&&floor(u)<a.n){
          this.last=floor(u)
          r.send('jump',{launch:15})
        }
        break
      }
      case 'frost':{
        const climb=this.index*.879
        const k=this.launch?clamp((t-this.launch.t)/.794):1
        const up=this.launch?.from??climb
        r.y=(lerp(up,climb,k)+6.246*k*(1-k))*ramp(0,1.997,left)
        r.vy=(r.y-y)/dt
        r.ground=k===1&&left>2.014
        r.gliding=left<2.014
        break
      }
      default:
        r.y=this.from*(1-begin)
        r.vy=(r.y-y)/dt
        if(id==='ice')this.energy=clamp(this.energy+dt*(r.down?2.46:-3.017))
        if(id==='storm')this.shield=spring(this.shield,r.down?1:0,12.27,dt)
    }
    if(!o)return
    const delay=id==='beat'?.151:id==='ice'?.149:id==='frost'?.097:0
    if(t<o.t||delay&&o.delta===undefined&&t<o.t+delay)return
    this.index++
    o.off=true
    let hit=false,perfect=false,risk=false
    const miss=abs(o.height-r.y)
    if(id==='beat'||id==='ice'){
      hit=o.delta!==undefined&&abs(o.delta)<(id==='beat'?.258:.324)
      perfect=hit&&abs(o.delta)<.106
    }else if(id==='storm'){
      hit=r.down===o.thunder
      perfect=hit&&o.thunder&&r.t-this.press<.338
      risk=o.thunder
    }else if(id==='mill'){
      hit=!!this.tier===o.high
      perfect=hit&&t-this.last<.477
      risk=o.j>0
    }else if(id==='frost'){
      hit=o.delta!==undefined&&o.delta>=-.717&&o.delta<=.097
      perfect=hit&&abs(o.delta+.443)<.111
      if(!hit)this.launch={from:y,t}
    }else if(id==='vault'){
      hit=miss<1.422
      perfect=hit&&miss<.3
      if(!hit&&abs(y-(o.high?.21:4.31))<1.212&&r.life<3){
        r.life++
        r.send('restore')
      }
    }else{
      hit=miss<1.374
      perfect=hit&&miss<.547
    }
    if(hit){
      o.delivered=true
      o.perfect=perfect
      const gain=r.earn((id==='vault'?185:105)+(perfect?75:0))
      r.energize(perfect?3:1)
      r.claim(o)
      r.send('festival',{kind:id,perfect,gain})
    }else{
      a.missed=true
      r.combo=0
      if(risk&&!r.rush)r.hurt(id)
      else r.send('miss',{item:o})
    }
  }
}
