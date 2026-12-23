import {hash,clamp,min,max,floor} from './math.js'

// Orders never expire. Every attempt contributes, including an early crash.
// The opening of a new course offers the activity needed by the current order.
export const supplies=[
  {name:'满格冲刺',label:'开局就能冲刺',id:'fuel'},
  {name:'护盾',label:'抵挡一次伤害',id:'guard'},
  {name:'吸鱼磁铁',label:'整站都能吸到远处的鱼',id:'pull'},
  {name:'双倍鱼分',label:'吃鱼得双倍分',id:'double'},
  {name:'彩虹冲刺',label:'每次冲刺延长一秒',id:'boost'}
]
const entries=[
  ['fish','吃到小鱼','条','intro',[18,54,96,143]],
  ['ring','穿过金环','个','sky',[3,4,6,9]],
  ['letter','追回信件','封','chase',[2,4,5,8]],
  ['whale','鲸背借力','次','surf',[2,3,4,6]],
  ['send','空中投递','封','post',[3,5,6,9]],
  ['gift','拿到礼物','份','fork',[1,2,3,4]],
  ['dash','发动冲刺','次','mixed',[1,3,5,6]],
  ['gold','吃到蓝鱼','条','sky',[4,7,10,16]],
  ['top','登上高架','次','fork',[1,2,2,3]],
  ['flap','使出二段跳','次','high',[2,4,6,8]],
  ['smash','冲破障碍','个','smash',[1,2,4,6]],
  ['chain','连吃五条鱼','次','mixed',[3,5,9,13]],
  ['land','平稳着陆','次','mixed',[4,7,11,15]],
  ['stamp','完成限时挑战','次','any',[1,2,3,4]],
  ['km','岛间骑行','米','any',[450,760,1130,1660]],
  ['timed','鲸背完美起跳','次','surf',[1,2,3,4]],
  ['soar','累计滑翔','秒','spring',[6,13,23,31]],
  ['score','积攒分数','分','any',[1200,3000,5500,10800]]
]
export const tasks=Object.fromEntries(entries.map(([id,label,unit,focus,goals])=>[id,{id,label,unit,focus,goals}]))
const intro=['fish','ring','letter','whale','send','gift','dash','flap','top','gold','chain','stamp','smash','land']
const cycle=[
  ['gold','gift','land','ring','timed','send','soar','letter','chain','km','whale','smash','flap','score','stamp','dash','top','fish'],
  ['dash','ring','fish','smash','send','top','km','timed','gold','flap','letter','gift','stamp','land','chain','whale','score','soar'],
  ['top','send','stamp','gold','whale','score','flap','smash','letter','land','gift','chain','ring','km','timed','dash','soar','fish']
]
export function orderSpec(orders){
  const i=max(0,floor(orders)),j=max(0,i-intro.length)
  const count=entries.length
  const type=intro[i]||cycle[floor(hash(1891+floor(j/count))*cycle.length)][j%count]
  const spec=tasks[type]
  const level=i<8?0:i<29?1:i<90?2:hash(821+i)>.341?3:2
  const reward=(i<5?[0,1,2,3,4][i]:floor(hash(117+floor(i/5))*4)+i)%supplies.length
  return {...spec,index:i,goal:spec.goals[level],reward}
}
export function makeOrder(data){
  const spec=orderSpec(data.orders||0)
  return {...spec,start:clamp(data.partial||0,0,spec.goal-1)}
}
export class Order{
  constructor(spec){
    Object.assign(this,spec)
    this.value=this.start
    this.done=false
    this.gliding=0
  }
  advance(r,by=1){
    if(this.done||by<=0)return
    this.value=min(this.goal,this.value+by)
    if(this.value>=this.goal){
      this.done=true
      r.send('order',{order:this})
    }
  }
  event(r,e){
    if(this.done)return
    const id=this.id
    switch(e.type){
      case 'eat':{
        if(id==='fish')this.advance(r,e.count)
        if(id==='letter'&&e.item.type==='letter')this.advance(r)
        if(id==='gift'&&e.item.type==='parcel')this.advance(r)
        if(id==='gold'&&e.item.type==='gold')this.advance(r)
        if(id==='chain'&&e.streak)this.advance(r)
        break
      }
      case 'jump':if(id==='flap'&&e.flap)this.advance(r);break
      case 'rush':if(id==='dash')this.advance(r);break
      case 'smash':if(id==='smash')this.advance(r);break
      case 'bounce':
        if(id==='timed'&&e.power===2||id==='whale'&&e.power)this.advance(r)
        break
      case 'claim':
        if(id==='ring'&&e.kind==='sky'||id==='send'&&e.kind==='post')this.advance(r)
        break
      case 'success':if(id==='stamp'&&!r.act?.bonusRoute)this.advance(r);break
      case 'land':
        if(id==='land')this.advance(r)
        if(id==='top'&&e.top&&this.deck!==e.deck){this.deck=e.deck;this.advance(r)}
        break
    }
  }
  tick(r,dt){
    if(this.done)return
    if(this.id==='soar'&&r.gliding)this.gliding+=dt
    // The journey score is capped. This station still earns
    // points for its order even when the previous station hit that ceiling.
    const v=this.id==='km'?r.meters:this.id==='score'?r.meters+r.bonus:this.id==='soar'?floor(this.gliding):0
    if(v>0)this.advance(r,v+this.start-this.value)
  }
}
