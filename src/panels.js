import {hatchling,nextChallenge} from './finale.js'
import {beijingDay,dailyBike,dailyRecord} from './daily.js'
import {grades,gradeHint,secondChance,remainingTask} from './awards.js'
import {Course,EVENTS} from './course.js'
import {icon} from './art.js'
import {miniature,shelf} from './shelf.js'
import {medals,rivals,cupsWon,cupTier,clockTime} from './tide.js'
import {catalog,labels,regions,owned,threshold,distance,progressWindow,seaTeam} from './collection.js'
import {supplies,makeOrder} from './orders.js'
import { $,number,roundButton,cta } from './ui.js'
import {seals} from './stamps.js'

const trophies=n=>[0,1,2].map(i=>icon('top',i<n?'lit cup'+i:'unlit')).join('')
const stars=n=>[0,1,2].map(i=>icon('badge',i<n?'lit':'unlit')).join('')
function tabBtn(id,img,text){
  return '<button type="button" class="tab" id="'+id+'">'+icon(img)+'<span>'+text+'</span></button>'
}
const giftButton=id=>'<button type="button" class="bubble star-entry" id="'+id+'" hidden>'+icon('parcel')+'<span>星星邮差</span></button>'
const orbitButton=screen=>'<button type="button" class="orbit" id="'+screen+'-orbit" hidden>'+icon('saucer')+'<span>星环飞碟</span></button>'
export function installPanels(view){
  view.safe.insertAdjacentHTML('beforeend',`
    <section id="dress" class="screen has-orbit" hidden>
      <div class="nav">
        <div class="balance">${icon('map')}<b id="lifetime"></b></div>
        <div class="row">${orbitButton('dress')}${giftButton('dress-star')}${roundButton('wardrobe-back','close','返回')}</div>
      </div>
      <div id="categories" role="group" aria-label="选择类别">
        ${Object.keys(catalog).map(key=>'<button type="button" class="category" id="cat-'+key+'">'+labels[key]+'</button>').join('')}
      </div>
      <div id="style-choice">
        <div class="rail">
          ${roundButton('previous','back','上一个')}
          <h2 id="hat"></h2>
          ${roundButton('forward','next','下一个')}
        </div>
        <div id="perk"></div>
      </div>
      <button id="compare" type="button" hidden></button>
      <div id="wear-box">
        <div id="page-index" role="group"></div>
        <div id="seals" hidden></div>
        <div id="ride-actions">
          <button type="button" id="practice" hidden><span>试骑挑战</span><i></i></button>
          ${cta('wear','play','出发')}
          <div id="locked" hidden></div>
        </div>
      </div>
    </section>
    <section id="result" class="screen" hidden>
      <div class="nav">
        <div class="row home-gift">${roundButton('result-back','home','返回首页')}${orbitButton('result')}${giftButton('result-star')}
          <button id="result-book" class="bubble star-entry" type="button" hidden>${icon('mail')}<span>集章册</span></button>
        </div>
        <div class="row">${roundButton('result-board','top','骑行记录')}</div>
      </div>
      <div id="shipment" hidden><div><i>新车</i><b></b></div><span></span></div>
      <div id="ticket" class="card">
        <h2 id="verdict"></h2>
        <div class="result-content">
          <div id="score-line"><h3 id="report-score"></h3><div id="grade" hidden></div></div>
          <div id="numbers"><span id="report-distance"></span><i></i><span id="report-haul"></span></div>
          <div id="report-best"></div>
          <div id="duel-score" hidden></div>
          <div id="receipts">
            <div id="commission"></div>
            <div id="prizes" hidden></div>
            <button type="button" id="next-prize">
              <span id="next-label"></span>
              <span id="progress-track"><span id="progress-fill"></span></span>
            </button>
          </div>
        </div>
        <div class="actions">
          ${cta('again','retry','再骑一局')}
          <div class="tabs">
            ${tabBtn('my-route','home','我的航线')}
            ${tabBtn('repack','shirt','换装')}
            ${tabBtn('cup-now','wave','潮汐杯')}
            ${tabBtn('rematch','flag','同车对决')}
            ${tabBtn('save-card','save','保存战报')}
          </div>
        </div>
      </div>
    </section>
    <section id="medals" class="screen" hidden>
      <div class="nav">${orbitButton('trial')}${giftButton('trial-star')}
        <button id="trial-book" class="bubble star-entry" type="button" hidden>${icon('mail')}<span>集章册</span></button>
      </div>
      <div id="trial-card" class="card">
        <h2 id="trial-verdict"></h2>
        <div id="trial-rating"></div>
        <div id="trial-name"></div>
        <div id="trial-stats"></div>
        <div id="trial-award" hidden></div>
        ${cta('trial-next','play','下一辆')}
        <div class="tabs">
          ${tabBtn('trial-back','bike','回车库')}
          ${tabBtn('trial-again','retry','再试一次')}
          <button type="button" class="tab" id="wave-rematch" hidden>${icon('flag')}<span>同车对决</span></button>
        </div>
      </div>
    </section>
    <section id="star-gift" class="screen" role="dialog" aria-modal="true" aria-labelledby="star-name" hidden>
      <button id="album" type="button" hidden>${icon('mail')}<span>集章册</span></button>
      <div id="star-head"><b id="star-label"></b><h2 id="star-name">星星邮差</h2></div>
      <div id="star-foot">
        <p id="star-hint" role="status"></p>
        <div class="row">
          <button type="button" id="star-toggle" hidden></button>
          <button type="button" id="gift-action" class="cta" hidden></button>
          <button type="button" id="star-dismiss" class="cta">知道了</button>
        </div>
      </div>
    </section>
    <section id="stamp-book" class="screen" role="dialog" aria-modal="true" aria-labelledby="book-title" hidden>
      <div class="album-page card">
        <div class="album-nav"><h2 id="book-title">战报集章册</h2><b id="collected"></b>${roundButton('album-back','close','返回')}</div>
        <div class="seal-grid">${seals.map(([mark,name,hueText,hue],i)=>'<div class="seal" id="seal-'+i+'" style="--ink:'+hue+'"><i>'+icon(mark)+'</i><b>'+name+'</b><span>'+hueText+'</span></div>').join('')}</div>
        <p id="book-perk"></p>
      </div>
    </section>
    <section id="rest" class="screen overlay" role="dialog" aria-modal="true" aria-label="已暂停" hidden>
      <div class="card pause-card">
        <h2>已暂停</h2>
        <p id="pause-hint" class="pause-hint"></p>
        ${cta('resume','play','继续骑行')}
        <div class="row">
          ${roundButton('pause-home','home','返回首页')}
          ${roundButton('restart','retry','重新开始')}
          ${roundButton('pause-volume','sound','关闭声音')}
        </div>
      </div>
    </section>
    <section id="board" class="screen overlay" role="dialog" aria-modal="true" aria-label="骑行记录" hidden>
      <div class="card board-card">
        <div class="board-head">${icon('top')}<h2 id="board-title"></h2>${roundButton('board-back','close','关闭')}</div>
        <div id="board-tabs">
          <button id="best-list" type="button">骑行记录</button>
          <button id="day-list" type="button">今日同车赛</button>
        </div>
        <div id="scores" role="list" tabindex="0"></div>
        <div class="standing">
          <div id="standing-info"></div>
          <div id="saves">
            <button id="export-save" type="button">导出存档</button>
            <button id="import-save" type="button">导入存档</button>
            <input id="save-file" type="file" accept=".json,application/json" hidden>
          </div>
        </div>
      </div>
    </section>`)
}
export function compareLabel(item,earned,on){
  const button=$('compare')
  const title=earned?(on?'已装'+item.upgrade:'装上'+item.upgrade):(on?'三星解锁'+item.upgrade:'预览三星改装')
  button.innerHTML=icon(earned&&on?'check':'spark')+'<span>'+title+'</span>'+(on?icon('close'):'')
  button.setAttribute('aria-label',on?'切回原装，'+title:title)
  button.setAttribute('aria-pressed',String(on))
}
export function preview(item,p,draft){
  const {id,kind}=item,can=owned(p,item)
  for(const k of Object.keys(catalog)){
    const b=$('cat-'+k)
    b.setAttribute('aria-pressed',String(k===kind))
    b.classList.toggle('edited',draft[k]!==p[k])
  }
  $('lifetime').textContent=distance(p.mileage)
  $('compare').hidden=kind!=='bike'
  $('hat').textContent=item.name
  $('perk').textContent=item.perk
  const practice=$('practice')
  const competition=can&&kind==='region'
  practice.hidden=kind!=='bike'&&!competition
  practice.classList.toggle('tides',competition)
  if(!practice.hidden){
    practice.firstElementChild.textContent=competition?'潮汐杯':'试骑挑战'
    practice.lastElementChild.innerHTML=competition?trophies(cupTier(p.cups[id])):stars(p.stars[id])
    practice.setAttribute('aria-label',competition?'潮汐杯，已夺 '+cupTier(p.cups[id])+' 杯':'试骑挑战，已获 '+p.stars[id]+' 星')
  }
  $('wear').hidden=!can
  $('locked').hidden=can
  $('wear').lastElementChild.textContent=p.travel?'继续骑行':kind==='region'?'从这里出发':'带上出发'
  shelf($('page-index'),item,p)
  if(!can)$('locked').innerHTML=icon('lock')+(item.cups?'潮汐杯再赢 '+(item.cups-cupsWon(p))+' 杯解锁':'再骑 '+distance(threshold(item)-p.mileage)+' 解锁')
  const seals=$('seals')
  seals.hidden=kind!=='region'||!can
  if(!seals.hidden){
    const best=grades[p.marks[id]>>3]
    seals.innerHTML=(best?'<strong>'+best.label+'</strong>':'')+['抵达','无伤','四项达标'].map((title,j)=>
      '<span class="'+(p.marks[id]&(1<<j)?'done':'')+'">'+icon('badge')+title+'</span>').join('')
  }
}
export function award(ticket){
  $('trial-card').classList.remove('podium','friendly')
  $('trial-again').hidden=false
  $('wave-rematch').hidden=true
  $('trial-back').innerHTML=icon('bike')+'<span>回车库</span>'
  const {ride:r,prior,stars:rating}=ticket
  const t=r.trial,full=rating===3
  const bike=catalog.bike[r.bike]
  $('trial-name').textContent=bike.name
  $('trial-verdict').textContent=full?'三星车手！':r.arrived?'试骑完成':'再来一次！'
  $('trial-rating').innerHTML=stars(rating)
  $('trial-rating').setAttribute('aria-label','获得 '+rating+' 星')
  const line=(symbol,caption,result,ok)=>'<div class="'+(ok?'done':'')+'"><span>'+icon(symbol)+caption+'</span><b>'+result+'</b></div>'
  const left=Math.ceil((r.course.destination-r.x)*1.5)
  $('trial-stats').innerHTML=line('pennant','抵达终点',r.arrived?'已抵达':'还差 '+left+' 米',r.arrived)+
    line('bike',t.spec.title,t.value+' / '+t.spec.goal,t.mastered)+
    line('wheel','收集金轮',t.collect+' / 3',t.complete)
  $('trial-award').hidden=!full||prior>=3
  $('trial-award').innerHTML=icon('spark')+'解锁'+bike.upgrade+'和星光尾迹'
  $('trial-next').innerHTML=icon(full?'play':'retry')+'<span>'+(full?'挑战下一辆':'再试一次')+'</span>'
  $('trial-again').innerHTML=icon(full?'retry':'next')+'<span>'+(full?'再试一次':'下一辆')+'</span>'
}
function loan(p,short=false){
  const bike=catalog.bike[p.lease]
  return miniature(bike)+(short?'借'+bike.name:'借'+bike.name+'骑一站')+icon('play')
}
export function brief(p,duel=null,day=beijingDay()){
  $('borrow').hidden=!!duel||!p.lease
  if(!duel&&p.lease)$('borrow').innerHTML=loan(p)
  const bike=dailyBike(day)
  const chip=$('today')
  if(!duel&&chip.dataset.bike!==String(bike.id)){
    chip.innerHTML=icon('flag')+'<span>今日<em>同车</em>赛</span><b>'+bike.name+'</b>'
    chip.dataset.bike=bike.id
    chip.setAttribute('aria-label','今日同车赛，借你'+bike.name+'骑一站')
    chip.title='同一辆'+bike.name+'，同一站比高分'
  }
  const label=$('start').lastElementChild
  if(duel){
    label.textContent=duel.tide?'潮汐对决':'同车挑战'
    $('up-next').hidden=true
    $('how').hidden=false
    return
  }
  const stage=regions[p.region]
  if(p.travel)label.textContent='继续 · '+stage.name
  else label.textContent=p.region?stage.name+'出发':'开始骑行'
  const info=$('up-next')
  info.hidden=!!p.lease||!p.runs&&!p.partial&&p.supply<0
  $('how').hidden=!!p.lease||!info.hidden
  if(!info.hidden){
    const order=makeOrder(p)
    info.innerHTML=p.travel?icon('top')+number(p.travel[0])+' 分 <i></i> 第 '+number(p.travel[3]+2)+' 站':
      icon('mail')+order.label+' '+number(order.start)+' / '+number(order.goal)
  }
}
export function report(ticket,progress){
  const {ride:r,newBest,target,parcel}=ticket
  const display=$('shipment')
  display.hidden=!parcel
  if(parcel){
    display.querySelector('i').textContent=parcel.hatch?'740 公里':'新车'
    display.querySelector('b').textContent=parcel.item.name
    display.querySelector('span').textContent=parcel.item.perk
  }
  const p=progress.data
  const cleared=r.arrived
  const success=target&&r.score>target
  const close=!cleared&&r.course.destination&&r.course.destination-r.x<104
  const distanceLeft=Math.ceil((r.course.destination-r.x)*1.5)
  const caption=success?'挑战成功！':cleared?'第 '+number(r.leg+1)+' 站抵达':
    newBest&&ticket.previousBest?'新纪录！':close?'还差 '+distanceLeft+' 米到港':'骑行结束'
  $('verdict').textContent=caption
  $('report-score').textContent=number(r.score)
  $('report-score').classList.toggle('long',r.score>=1e6)
  $('report-distance').textContent=distance(r.totalMeters)
  $('report-haul').innerHTML=icon('fish')+number(r.totalFish)+' 条'
  const stamp=$('grade')
  const rank=grades[r.grade]
  stamp.hidden=!rank
  if(rank){
    stamp.className='grade'+r.grade
    stamp.innerHTML='<strong>'+rank.label+'</strong><span>+'+number(r.prizePoints)+'</span>'
    stamp.setAttribute('aria-label',rank.label+' 级，奖励 '+number(r.prizePoints)+' 分')
  }
  const medal=newBest&&r.score===p.best
  const chasing=target&&!success
  const near=!medal&&p.best>r.score&&r.score>p.best*.934
  const advice=!chasing&&!cleared&&!near&&(!medal||!ticket.previousBest)
  const high=chasing?'再得 '+number(target-r.score+1)+' 分超越上局':
    cleared?gradeHint(r):advice?secondChance(r):
    near?'再得 '+number(p.best-r.score+1)+' 分破纪录':'超出纪录 '+number(r.score-ticket.previousBest)+' 分'
  $('report-best').innerHTML=icon(advice?'wing':cleared?'badge':'top')+high
  const {duel,daily}=r.trip
  $('my-route').hidden=!duel&&!daily
  $('duel-score').hidden=!duel&&!daily
  $('duel-score').classList.toggle('daily',!!daily)
  $('receipts').hidden=!!(duel||daily)
  if(daily){
    dayResult(ticket,progress)
  }else if(duel){
    const lead=r.score-duel.score
    $('verdict').textContent=lead>0?'挑战成功！':lead===0?'打成平手！':'再来一局！'
    $('report-best').innerHTML=icon(lead>0?'badge':'top')+(lead>0?'领先上局 '+number(lead)+' 分':'再得 '+number(1-lead)+' 分超越上局')
    const scale=Math.max(r.score,duel.score)
    const bar=(title,v)=>'<div><strong>'+title+'</strong><span><i style="width:'+(100*v/scale)+'%"></i></span><b>'+number(v)+'</b></div>'
    $('duel-score').innerHTML=bar('你',r.score)+bar('上局',duel.score)
    $('again').innerHTML=icon('retry')+'<span>再战一局</span>'
    $('cup-now').hidden=$('repack').hidden=$('result-board').hidden=true
  }else receipt(r,ticket,progress)
  $('rematch').hidden=!!duel||!r.score
}
function dayResult(ticket,progress){
  const {ride:r,newBest,previousBest}=ticket
  const day=r.trip.daily
  const fresh=day===beijingDay()
  const best=Math.max(r.score,dailyRecord(progress.data,day)?.score||0)
  const record=newBest&&best===r.score
  const action=fresh?'同车再战':'挑战新赛道'
  $('verdict').textContent=!fresh?'本场已结束':record&&previousBest?'刷新今日纪录！':'今日同车赛'
  const extra=record&&previousBest?'超过旧纪录 '+number(r.score-previousBest)+' 分':r.score<best?'再得 '+number(best-r.score+1)+' 分破纪录':
    r.arrived?gradeHint(r):secondChance(r)
  $('report-best').innerHTML=icon(record?'badge':'wing')+extra
  const ride=catalog.bike[r.bike]
  $('duel-score').innerHTML='<div><strong>'+miniature(ride)+ride.name+'</strong><b>'+regions[r.region].name+'</b></div>'+
    '<div><strong>'+icon('top')+(fresh?'今日最佳':'本场得分')+'</strong><b>'+number(fresh?best:r.score)+'</b></div>'
  $('again').innerHTML=icon('retry')+'<span>'+action+'</span>'
  $('cup-now').hidden=$('repack').hidden=true
  $('result-board').hidden=!fresh
}
function receipt(r,ticket,progress){
  const {unlocks,oldMileage}=ticket,p=progress.data,cleared=r.arrived
  const order=r.order
  const orderLine=$('commission')
  orderLine.classList.toggle('cleared',order.done)
  const task=order.done?icon('check')+'委托完成':icon('mail')+remainingTask(order)
  const prize=order.done?'下站获得 '+supplies[order.reward].name:
    '得 '+supplies[order.reward].name
  orderLine.innerHTML='<span>'+task+'</span><b>'+prize+'</b>'
  const gifts=$('prizes')
  gifts.hidden=!unlocks.length&&!p.lease
  const packed=unlocks.length+Number(!!p.lease)>2
  gifts.classList.toggle('many',packed)
  gifts.innerHTML=unlocks.map((a,i)=>{
    const label='新'+labels[a.kind]+' · '+a.name
    const bike=a.kind==='bike'
    const action=bike?'骑上'+a.name:a===hatchling?'带上'+a.name:label
    const title=a===hatchling?(p.lease?'带上幼龙':action)+icon('next'):packed?(bike?'骑新车':''):(bike?(unlocks.length>1||p.lease?'骑新车':action):unlocks.length===1?label:a.name)+icon('next')
    return '<button type="button" aria-label="'+action+'" title="'+action+'" id="prize-'+i+'"'+(bike||a===hatchling?' class="ride-new"':'')+'>'+miniature(a)+title+'</button>'
  }).join('')
  if(p.lease){
    const button=document.createElement('button')
    button.type='button';button.id='ride-loan'
    button.innerHTML=loan(p,unlocks.length===1||packed&&!!ticket.parcel)
    button.setAttribute('aria-label','借'+catalog.bike[p.lease].name+'骑一站')
    gifts.append(button)
  }
  const {next,fraction,remaining}=progressWindow(p)
  const goal=!next&&nextChallenge(p)
  $('next-prize').disabled=!next&&!goal
  $('next-label').innerHTML=next?'<span>'+miniature(next)+next.name+'</span><b>再骑 '+distance(remaining)+icon('next')+'</b>':
    goal?'<span>'+miniature(goal.item)+goal.item.name+'</span><b>'+goal.label+' '+goal.count+'/'+goal.total+goal.unit+icon('next')+'</b>':
    '<span>'+icon('badge')+'全航线 S+</span><b>51 星 · 39 杯</b>'
  const fill=$('progress-fill')
  const old=progressWindow({...p,mileage:oldMileage})
  const progressValue=goal?goal.count/goal.total:fraction
  const before=goal?progressValue:old.next===next?old.fraction:0
  fill.style.setProperty('--from',String(before))
  fill.style.setProperty('--to',String(progressValue))
  let action='再骑一局'
  if(cleared&&p.travel){
    const trip=progress.dispatch(undefined,ticket.nextSeed)
    const next=new Course(ticket.nextSeed,trip).acts[0]
    const first=next.bonusRoute?'上下岔路':(EVENTS[next.kind].name||EVENTS[next.kind].label)
    action='下站 · '+(p.region!==r.region?regions[p.region].name:trip.dragon?'追金龙':first)
  }
  if(ticket.parcel?.hatch)action=cleared?'继续原搭配':'原搭配再骑一局'
  else if(ticket.parcel)action=cleared?'继续骑'+catalog.bike[p.bike].name:'用原车再骑一局'
  $('again').innerHTML=icon(cleared?'play':'retry')+'<span>'+action+'</span>'
  const offer=(cleared||!!p.marks[r.region])&&!(goal?.kind==='cup'&&goal.item.id===r.region)
  $('cup-now').hidden=!offer
  $('repack').hidden=offer
  $('result-board').hidden=false
}
export function populate(progress,day=0){
  const list=$('scores'),info=$('standing-info')
  const current=day?dailyRecord(progress.data,day)?.score||0:progress.data.best
  $('board-title').textContent=day?dailyBike(day).name+' · 今日赛':'我的骑行记录'
  $('board-tabs').hidden=!current&&!dailyRecord(progress.data)&&!day
  info.parentElement.hidden=!!day
  $('best-list').setAttribute('aria-pressed',String(!day))
  $('day-list').setAttribute('aria-pressed',String(!!day))
  list.replaceChildren()
  const row=(rank,subject,score)=>{
    const r=document.createElement('div')
    r.className='score-row'
    r.setAttribute('role','listitem')
    const no=document.createElement('b'),title=document.createElement('span'),total=document.createElement('strong')
    no.textContent=String(rank)
    title.textContent=subject
    total.textContent=number(score)
    r.append(no,title,total)
    list.appendChild(r)
  }
  const msg=text=>{
    const p=document.createElement('p')
    p.className='empty-message'
    p.textContent=text
    list.replaceChildren(p)
  }
  info.textContent=(day?'今日最佳  ':'最高分  ')+number(current)
  if(day){
    if(!current)msg('还没参赛，回首页点「今日赛」')
    else row(1,'我的今日最佳',current)
  }else if(!progress.data.history.length)msg('完成第一次骑行，看看你能跑多远')
  else progress.data.history.forEach(([score,m,f],i)=>row(i+1,number(m)+' 米 · '+number(f)+' 条鱼',score))
}

export function podium(ticket,from){
  const {ride:r,unlock,previousBest,count}=ticket
  const {tier,won,ahead,elapsedMs:time,perfect,track,opponentTime}=r.tide
  const self=r.trip.echo?.personal,friend=!!r.trip.duel
  const challenger=catalog.pal[16+tier]
  const other=r.trip.echo?icon('flag')+(self?'个人纪录':'上局用时'):miniature(challenger)+challenger.name
  const advance=won&&tier<2
  const primary=friend?'再赛一场':advance?'挑战'+medals[tier+1]:won?'继续骑行':'再赛一场'
  const more=seaTeam.find(a=>a.cups>count)
  const gap=Math.abs(time-opponentTime)
  const seconds=ms=>clockTime(ms,gap<100||r.trip.echo?3:2)
  const diff=gap?(ahead?'快了 ':'慢了 ')+seconds(gap):'同时到达！'
  const card=$('trial-card')
  card.classList.add('podium')
  card.classList.toggle('friendly',friend)
  $('trial-verdict').textContent=friend?ahead?'挑战成功！':diff:self?ahead?'新纪录！':diff:won?'赢得'+medals[tier]+'！':gap<10?'只差一步！':diff
  const rating=$('trial-rating'),n=Math.max(ticket.prior||0,won?tier+1:0)
  rating.innerHTML=friend?icon('wave')+miniature(catalog.bike[r.bike])+icon('flag'):trophies(n)
  rating.setAttribute('aria-label',friend?catalog.bike[r.bike].name:'已获 '+n+' 杯')
  $('trial-name').textContent=regions[r.region].name+(friend?' · 同车对决':' · 潮汐杯')
  $('trial-stats').innerHTML='<div class="'+(ahead?'done':'')+'"><span>'+icon('bike')+'我的用时</span><b>'+seconds(time)+'</b></div>'+
    '<div><span>'+other+'</span><b>'+seconds(opponentTime)+'</b></div>'+
    '<div><span>'+icon('wave')+'完美起跳</span><b>'+perfect+' / '+track.waves.length+'</b></div>'
  const badge=$('trial-award')
  badge.hidden=false
  if(friend){
    badge.innerHTML=ahead?icon('spark')+'比上局'+diff:icon('wave')+(perfect<track.waves.length?'轮子碰黄线时松手':'起跳后松手穿珍珠')
  }else{
    badge.innerHTML=unlock?'<button id="take-pal" type="button">'+miniature(unlock)+'带上新伙伴 · '+unlock.name+icon('next')+'</button>':
      ticket.newBest&&previousBest?icon('top')+'比上次快 '+clockTime(previousBest-time,3):
      more?miniature(more)+'再夺 '+(more.cups-count)+' 杯获得'+more.name:icon('top')+'39 杯全达成'
  }
  $('trial-next').innerHTML=icon(friend||!won?'retry':'play')+'<span>'+primary+'</span>'
  const again=$('trial-again')
  again.hidden=friend
  again.innerHTML=icon(won?'retry':'play')+'<span>'+(won?'再赛一场':'继续骑行')+'</span>'
  $('trial-back').innerHTML=friend?icon('home')+'<span>我的航线</span>':icon(from==='result'?'back':'map')+'<span>'+(from==='result'?'回结算':'换航线')+'</span>'
  $('wave-rematch').hidden=friend||!ticket.token
}
