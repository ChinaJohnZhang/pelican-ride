import {logo,icon} from './art.js'
import { EVENTS } from './course.js'
import {supplies} from './orders.js'
import {max,min,clamp} from './math.js'
import {medals,rivals,clockTime} from './tide.js'
import {bikes,regions,pals} from './collection.js'
import {miniature} from './shelf.js'

export const $=id=>document.getElementById(id)
export function number(n){return String(n|0).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
export function roundButton(id,key,title,cls=''){
  return '<button type="button" class="bubble '+cls+'" id="'+id+'" aria-label="'+title+'" title="'+title+'">'+icon(key)+'</button>'
}
export function cta(id,key,text,cls=''){
  return '<button id="'+id+'" class="cta '+cls+'" type="button">'+icon(key)+'<span>'+text+'</span></button>'
}
const hint='<span>轻点跳跃</span><i></i><span>按住滑翔</span>'

export class View{
  constructor(){
    this.root=$('play')
    this.root.insertAdjacentHTML('beforeend',`
    <div id="safe">
      <section id="home" class="screen">
        <div class="nav">
          <button id="exit-duel" class="bubble" type="button" hidden>${icon('home')}我的航线</button>
          <button id="records" aria-label="本机骑行记录" type="button">${icon('top')}<span id="record-label">最高分</span><b id="best">0</b></button>
          <button class="bubble" id="today" type="button"></button>
          <div class="row"><button class="bubble" id="closet" type="button" aria-label="车库，试骑和换装">${icon('bike')}<span>车库</span></button>${roundButton('volume','sound','关闭声音')}</div>
        </div>
        <h1 id="brand" aria-label="鹈鹕飞车">${logo()}</h1>
        <div id="start-box">
          ${cta('start','play','开始骑行')}
          <p id="how">${hint}</p>
          <p id="up-next" hidden></p>
          <button id="borrow" type="button" hidden></button>
        </div>
        <div id="challenge" hidden></div>
      </section>
      <section id="hud" class="screen" hidden>
        <div id="cup-bar" hidden>
          <div id="cup-gift"></div>
          <div id="cup-rail">
            <i id="cup-fill"></i><i id="cup-self"></i><i id="cup-foe"></i>
          </div>
          <b id="cup-gap"></b>
        </div>
        <div id="meters"><span>0</span> 米</div><div id="difference" hidden></div>
        <div id="points">0</div>
        <div id="wheels" hidden>${[0,1,2].map(()=>icon('wheel')).join('')}</div>
        <div id="vitals">
          <div id="hp">${[1,2,3].map(()=>icon('heart')).join('')}</div>
          <div id="power">${icon('fish')}<div class="track"><div id="fill"></div></div></div>
          <div id="guard" hidden>${icon('shield')}<b></b></div>
          <div id="streak" hidden></div>
        </div>
        ${roundButton('pause','pause','暂停')}
        <div id="lesson">
          <div id="dispatch" hidden></div>
          <div id="goal" hidden><i></i><span></span><b></b></div>
          <div id="guide" hidden></div>
        </div>
        <button id="dash" type="button" aria-label="无敌冲刺" title="无敌冲刺 (Shift)" hidden>${icon('bolt')}<span>冲刺</span></button>
        <div id="pop" aria-live="polite" hidden></div>
      </section>
      <div id="tip" hidden role="status"></div>
    </div>`)
    this.safe=$('safe')
    this.shown='home'
    this.hud={}
    this.hud.cup=$('cup-bar')
    this.hud.gift=$('cup-gift')
    this.hud.gap=$('cup-gap')
    this.hud.foe=$('cup-foe')
    this.hud.self=$('cup-self')
    this.hud.bar=$('cup-fill')
    this.hud.points=$('points')
    this.hud.wheels=$('wheels')
    this.hud.meters=$('meters').firstElementChild
    this.hud.hearts=[...$('hp').children]
    this.hud.guards=$('guard')
    this.hud.fill=$('fill')
    this.hud.pop=$('pop')
    this.hud.streak=$('streak')
    this.hud.guide=$('guide')
    this.hud.order=$('dispatch')
    this.hud.goal=$('goal')
    this.hud.dash=$('dash')
  }
  resize(w,h,safe={}){
    const {left=0,top=0,right=0,bottom=0}=safe
    const x=w-left-right,y=h-top-bottom,r=x/y
    const wide=this.wide=r>=1.08
    const u=min(wide?min(x/1160,y/684):min(x/390,y/762),1.7)
    document.documentElement.style.fontSize=max(.31,u)+'px'
    this.root.classList.toggle('wide',wide)
    this.root.classList.toggle('tall',!wide)
    this.root.classList.toggle('narrow',x<343)
    this.root.classList.toggle('short',wide&&y<440)
    this.root.classList.toggle('compact',!wide&&y<605)
    this.root.classList.toggle('tiny',!wide&&y<485)
    this.safe.style.cssText='left:'+left+'px;top:'+top+'px;width:'+x+'px;height:'+y+'px;--sw:'+x+'px;--sh:'+y+'px;--title-x:'+(wide?.258+min(.087,max(0,r-1.95)*.12):.5)*100+'%'
  }
  parcelFrame(){
    // Measure layout before CSS animations so the lid never covers a choice.
    const card=$('ticket'),label=$('shipment')
    const w=this.safe.clientWidth||1,h=this.safe.clientHeight||1
    const wide=this.wide
    const gap=wide?card.offsetLeft-card.offsetWidth*.5:w
    const x=wide?gap*.5:w*.5
    label.style.left=x+'px'
    label.style.setProperty('--stage',max(64,gap-16)+'px')
    label.classList.toggle('small-stage',wide&&gap<200)
    label.classList.toggle('mini-stage',wide&&gap<160)
    const compact=this.root.classList.contains('compact')
    const y2=wide?h*.917:card.offsetTop-(compact?0:card.offsetHeight*.5)-max(24,$('verdict').offsetHeight*.91)
    const y1=label.offsetTop+label.offsetHeight+3
    return {x:x/w,y:(y1+y2)*.5/h,w:max(.15,gap*.92/w),h:max(.108,(y2-y1)/h)}
  }
  record(best,target=0,duel=false,echo=null){
    const how=$('how')
    if(!!echo!==how.classList.contains('surfing')){
      how.innerHTML=echo?'<span>下坡按住</span><i></i><span>黄线松手</span>':hint
      how.classList.toggle('surfing',!!echo)
    }
    $('today').hidden=$('records').hidden=$('closet').hidden=duel
    $('exit-duel').hidden=!duel
    $('best').textContent=number(best)
    $('records').classList.toggle('long',best>=100000)
    $('challenge').hidden=!target&&!echo
    if(echo)$('challenge').textContent='上局用时 · '+clockTime(echo.time,3)
    if(target)$('challenge').textContent='上局成绩 · '+number(target)+' 分'
  }
  sound(enabled){
    const label=enabled?'关闭声音':'开启声音'
    for(const id of ['volume','pause-volume']){
      const b=$(id)
      if(!b)continue
      b.title=label
      b.setAttribute('aria-label',label)
      b.innerHTML=icon(enabled?'sound':'silent')
    }
  }
  show(id){
    for(const page of this.safe.querySelectorAll('.screen'))page.hidden=id!==page.id
    this.shown=id
    $('tip').hidden=true
    if(id!=='hud')this.root.classList.remove('hurt')
  }
  tip(value,ms=2350){
    clearTimeout(this.timer)
    $('tip').textContent=value
    $('tip').hidden=false
    this.timer=setTimeout(()=>{$('tip').hidden=true},ms)
  }
  begin(){
    $('pause').hidden=false
    $('difference').hidden=true
    $('difference').textContent=''
    $('meters').hidden=false
    this.hud.guide.hidden=this.hud.pop.hidden=this.hud.streak.hidden=true
    this.root.classList.remove('hurt','chase','surf','rushing','relay','sling','dragon')
    this.hud.goal.hidden=this.hud.order.hidden=this.hud.dash.hidden=true
    this.hud.guide.textContent=''
    this.noticeUntil=0
    this.orderUntil=2.573
    this.last={}
    this.show('hud')
  }
  announce(label,until,kind=''){
    const pop=this.hud.pop
    pop.className=kind
    pop.textContent=label
    pop.hidden=false
    this.noticeUntil=until
    pop.getAnimations?.().forEach(a=>a.cancel())
    pop.animate?.([{transform:'translate(-50%,15%) scale(.68)',opacity:0},{transform:'translate(-50%,0%) scale(1.09)',opacity:1,offset:.65},{transform:'translate(-50%,0%) scale(1)',opacity:1}],{duration:205})
  }
  streak(e,at){
    const tag=this.hud.streak
    tag.textContent=number(e.chain)+' 连吃  +'+e.streak
    if(!tag.hidden)for(const a of tag.getAnimations?.()||[])a.currentTime=0
    tag.hidden=false
    this.streakUntil=at+.886
  }
  regatta(ride,text){
    const cup=ride.tide,h=this.hud,l=this.last
    const left=Math.ceil(max(0,cup.track.finish-ride.x)*1.5)
    const echo=ride.trip.echo
    const lead=cup.lead
    const early=ride.time<1.523
    const token=Math.floor(Math.abs(lead))
    if(l.ready!==cup){
      l.ready=cup
      h.gift.innerHTML=echo?icon('wave')+(echo.personal?'纪录':'上局'):icon('top')+medals[cup.tier]
      h.gift.className='cup'+cup.tier
      h.self.innerHTML=icon('bike')
      h.foe.classList.toggle('echo',!!echo)
      h.foe.innerHTML=echo?icon('bike'):miniature(pals[16+cup.tier])
    }
    const label=early?(echo?echo.personal?'挑战纪录':'追上上局':'追上'+rivals[cup.tier]):token>=1?(lead>0?'领先 ':'落后 ')+token+' 米':'并驾齐驱'
    if(l.gap!==label){
      h.gap.textContent=l.gap=label
      h.gap.className=early?'':lead>0?'ahead':'behind'
    }
    const pos=clamp(ride.x/cup.track.finish)
    h.bar.style.transform='scaleX('+pos+')'
    h.foe.style.left=(100*clamp(cup.rivalX/cup.track.finish))+'%'
    h.self.style.left=(100*pos)+'%'
    if(l.meters!==left)h.meters.textContent='终点 '+number(l.meters=left)
    h.order.hidden=true
    if(ride.time>this.noticeUntil)h.pop.hidden=true
    if(l.text!==text||l.now!==cup.now){
      h.guide.classList.toggle('now',l.now=cup.now)
      h.guide.textContent=l.text=text
      h.guide.hidden=!text
    }
  }
  stats(ride,text=''){
    const h=this.hud,l=this.last||(this.last={})
    const trial=ride.trial
    if(l.tide!==ride.tide){
      l.tide=ride.tide
      const playing=!!ride.tide
      this.root.classList.toggle('pursuit',!!ride.trip?.echo)
      h.cup.hidden=!playing
      $('vitals').hidden=playing
      this.root.classList.toggle('racing',playing)
      h.points.hidden=h.wheels.hidden=true
    }
    if(ride.tide)return this.regatta(ride,text)
    if(l.trial!==trial){
      h.wheels.hidden=!trial;h.points.hidden=!!trial;l.trial=trial
    }
    if(trial){
      if(l.collect!==trial.collect){
        l.collect=trial.collect
        for(const [j,el] of Array.from(h.wheels.children).entries())el.classList.toggle('found',j<l.collect)
      }
      if(l.value!==trial.value){
        l.value=trial.value
        h.order.className=trial.mastered?'done':''
        h.order.innerHTML=icon(trial.mastered?'check':'bike')+trial.spec.title+' <b>'+trial.value+' / '+trial.spec.goal+'</b>'
      }
      h.order.hidden=!!ride.act||ride.dead||trial.mastered
    }else if(l.score!==ride.score){
      h.points.textContent=number(l.score=ride.score)
      const size=ride.score>=1e7?'seven':ride.score>=1e5?'six':ride.score>=1e4?'five':''
      if(l.size!==size)h.points.className=l.size=size
    }
    if(l.meters!==ride.totalMeters){
      l.meters=ride.totalMeters
      h.meters.textContent=trial?'终点 '+number(max(0,Math.ceil((ride.course.destination-ride.x)*1.5))):number(ride.totalMeters)
    }
    if(ride.trip?.duel||ride.trip?.paceRecord){
      const showing=ride.splitUntil>ride.time
      if(l.ahead!==showing||l.split!==ride.splits.length){
        l.split=ride.splits.length
        l.ahead=showing
        const box=$('difference')
        box.hidden=!showing
        $('meters').hidden=showing
        if(showing){
          const lead=ride.lead
          box.className=lead<0?'trailing':lead>0?'leading':''
          const what=ride.trip.daily?'纪录':'上局'
          box.textContent=lead?(lead<0?'落后':'领先')+(ride.trip.daily?'纪录 ':' ')+number(Math.abs(lead))+' 分':'与'+what+'持平'
        }
      }
    }
    if(l.life!==ride.life){
      l.life=ride.life
      for(let i=0;i<3;i++)h.hearts[i].classList.toggle('empty',i>=ride.life)
    }
    if(l.guards!==ride.guards){
      h.guards.hidden=!(l.guards=ride.guards)
      h.guards.lastElementChild.textContent=ride.guards>1?ride.guards:''
      h.guards.setAttribute('aria-label','护盾 '+ride.guards)
    }
    const level=ride.rush>0?ride.rush/ride.duration:ride.charge/ride.need
    if(!h.streak.hidden&&(ride.time>this.streakUntil||!ride.combo))h.streak.hidden=true
    if(l.level!==level)h.fill.style.transform='scaleX('+(l.level=level)+')'
    if(l.hot!==(ride.rush>0))this.root.classList.toggle('rushing',l.hot=ride.rush>0)
    if(!h.pop.hidden&&ride.time>this.noticeUntil)h.pop.hidden=true
    // A newly charged dash must not appear under the second tap on the
    // bridge. Already-visible controls stay put, including a full start.
    const double=text==='连点两次上桥'||text==='空中再点一次'||text==='连点两次跳高箱'
    const ready=ride.charged&&(!double||l.ready===true)
    if(l.ready!==ready)h.dash.hidden=!(l.ready=ready)
    if(l.act!==ride.act||l.haul!==ride.haul||l.pathMissed!==ride.pathMissed||l.missed!==ride.act?.missed){
      l.act=ride.act;l.haul=ride.haul;l.pathMissed=ride.pathMissed;l.missed=ride.act?.missed
      const a=ride.act,el=h.goal
      el.hidden=!a||ride.dead
      this.root.classList.toggle('chase',a?.kind==='chase')
      this.root.classList.toggle('surf',a?.kind==='surf')
      this.root.classList.toggle('relay',a?.kind==='relay')
      this.root.classList.toggle('sling',a?.kind==='sling')
      this.root.classList.toggle('dragon',a?.kind==='dragon')
      if(a){
        const type=EVENTS[a.kind],won=ride.haul>=a.goal
        el.className=(a.kind==='sky'?'rings':a.kind)+(won?' cleared':'')
        el.querySelector('i').innerHTML=icon(type.icon)
        const possible=!a.missed&&(!a.bonusRoute||!ride.pathMissed)
        el.querySelector('span').textContent=won?(ride.haul===a.n?'全中！':possible?'全中加奖':type.goalText):type.label
        if(a.kind==='relay'&&!ride.trip.duel)el.querySelector('span').textContent=won?'借到'+bikes[a.guest].name:'接包裹借车'
        el.querySelector('b').textContent=ride.haul+'/'+(won?a.n:a.goal)
      }
    }
    const task=ride.order
    if(ride.trip?.daily){
      if(!l.day){
        h.order.className='day'
        h.order.innerHTML=icon('flag')+(ride.trip.paceRecord?'挑战纪录 · '+number(ride.trip.paceRecord.score)+' 分':'今日赛 · '+regions[ride.region].name+' · '+bikes[ride.bike].name)
        l.day=true
      }
      h.order.hidden=!!text||!!ride.act||ride.dead||ride.time>2.779
    }
    if(task){
      const supply=supplies[ride.supply]
      const status=task.done?'done':supply&&ride.time<1.64?'supply':'order'
      const value=task.value
      if(l.order!==value||l.status!==status){
        const fresh=l.status==='supply'&&status!=='supply'
        if(fresh||status==='done')this.orderUntil=ride.time+1.889
        l.order=value;l.status=status
        h.order.className=status
        h.order.innerHTML=status==='done'?icon('check')+'委托完成':status==='supply'?icon('parcel')+supply.label:
          icon('mail')+task.label+' <b>'+number(value)+' / '+number(task.goal)+'</b>'
      }
      h.order.hidden=!!text||!!ride.act||ride.dead||ride.time>this.orderUntil
    }
    const now=!!trial?.now||['现在点！','轻点跳跃','空中再点一次','冲刺！','按住起跳！','松手！','松手得三倍分','松手补能','松手摘星！'].includes(text)
    if(l.text!==text||l.now!==now){
      h.guide.classList.toggle('now',l.now=now)
      h.guide.textContent=l.text=text
      h.guide.hidden=!text
    }
  }
}
