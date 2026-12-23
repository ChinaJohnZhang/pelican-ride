import {backupLimit,exportCareer,readBackup,restoreCareer} from './backup.js'
import {shippingSpec} from './parcel.js'
import {hatchling,nextChallenge} from './finale.js'
import {beijingDay,dailyTrip} from './daily.js'
import {decodeWave,addRecord,waveToken,keepWave} from './wave-invite.js'
import {invitation,readInvite} from './duel.js'
import { EVENTS } from './course.js'
import { regatta } from './tide.js'
import { practice } from './trial.js'
import { Ride,STEP } from './ride.js'
import { pace,present } from './tempo.js'
import { Career } from './career.js'
import { catalog,activeSlot,owned,nextPrize,route,threshold } from './collection.js'
import { supplies } from './orders.js'
import { StarStage,primeGiftSky } from './star-art.js'
import {stampBits,sealCount,orbitGoal,unlocked} from './stamps.js'
import {showAlbum,updateMilestones,orbitText} from './stamp-view.js'
import { Bicycle } from './bike.js'
import { $,View } from './ui.js'
import { installPanels,preview,compareLabel,report,populate,brief,award,podium } from './panels.js'
import { Music } from './music.js'
import { Souvenir } from './postcard.js'
import { reveal } from './shelf.js'
import { bindControls } from './controls.js'
import { max,min,mod,lerp,ramp,spring,clamp } from './math.js'

const newSeed=()=>1+Math.floor(Math.random()*0x3fffffff)

export class Game{
  constructor(){
    this.daily=this.boardDay=0
    this.calendar=beijingDay()
    this.target=0
    this.duel=null
    this.view=new View()
    installPanels(this.view)
    this.progress=new Career(()=>this.changed())
    this.music=new Music(this.progress.audio)
    this.music.prepare()
    this.souvenir=new Souvenir()
    this.mode='home'
    this.trying=this.racing=null
    this.ready=false
    this.lost=false
    this.ride=this.pose=this.outcome=null
    this.elapsed=this.acc=this.turn=this.lastFrame=0
    this.menu=1
    this.result=0
    this.fps=[]
    this.tutorial=new Set()
    this.reduce=matchMedia('(prefers-reduced-motion:reduce)')
    this.changed()
    this.view.sound(this.progress.audio)
    this.resize()
  }
  get outfit(){return activeSlot(this.progress.data,'style')}
  async attach(world){
    this.world=world
    await world.sky.ready
    // Recheck the viewport after the first background has decoded.
    this.resize()
    this.apply()
    this.ready=true
    bindControls(this)
    if(!world.renderer.software&&window.requestIdleCallback){
      let attempts=0
      const prepare=deadline=>{
        if(document.hidden||!this.ready||this.lost||this.mode!=='home'||this.shipStage||this.starStage)return
        if(deadline.timeRemaining()<4){
          if(++attempts<3)requestAnimationFrame(()=>requestIdleCallback(prepare))
          return
        }
        try{primeGiftSky(world)}catch{} // The normal render path remains available.
      }
      requestAnimationFrame(()=>requestIdleCallback(prepare))
    }
  }
  resize(){
    const w=max(1,innerWidth),h=max(1,innerHeight)
    this.world?.resize(w,h)
    this.view.resize(w,h)
    if(this.mode==='dress')reveal($('page-index'),false)
    if(this.mode==='result')this.sizeParcel()
    this.repaint=true
  }
  changed(){
    const p=this.progress.data
    updateMilestones(this)
    this.view.record(p.best,this.target,!!this.duel,this.duel?.echo)
    brief(p,this.duel,this.calendar)
    if(this.mode==='home'&&this.world)this.apply()
    if(this.mode==='dress'){
      preview(this.item,p,this.draft)
      this.previewVehicle()
    }
    if(this.mode==='result'&&this.outcome){
      report(this.outcome,this.progress)
      this.sizeParcel()
    }
  }
  giftText(){
    $('star-gift').classList.toggle('ship',this.shipView)
    $('album').hidden=false
    $('album').classList.toggle('new',!!this.outcome?.newStamps)
    if(this.shipView)return orbitText(this)
    const on=this.progress.data.mail===2
    $('star-name').textContent='星星邮差'
    $('star-label').textContent='初航奖励'
    $('star-hint').textContent=on?'正在跟随骑行':'正在休息'
    $('gift-action').hidden=true
    $('star-toggle').hidden=false
    $('star-toggle').textContent=on?'休息':'跟随'
    $('star-dismiss').textContent='返回'
  }
  showGift(ship=false){
    if(!ship&&!this.progress.data.mail||!['result','medals','dress'].includes(this.mode))return
    this.shipView=ship
    if(ship)this.shipStage??=new StarStage(Bicycle)
    else this.starStage??=new StarStage()
    this.clearInput()
    const stage=ship?this.shipStage:this.starStage
    stage.time=0
    const newlyEarned=ship?this.outcome?.newOrbit:this.outcome?.newStamps&1
    if(newlyEarned)this.music.cue('record')
    stage.flash=!!newlyEarned
    this.view.show('star-gift')
    this.giftText()
  }
  giftAction(){
    if(!this.shipView||this.view.shown!=='star-gift')return
    const p=this.progress.data
    if(!unlocked(p))return showAlbum(this)
    const mount=p.orbit!==2
    this.progress.update({orbit:mount?2:1})
    this.closeGift()
    if(this.mode==='dress')this.closeDress()
    else if(this.mode==='result')this.apply(this.displaySet())
    this.view.tip(mount?'已换上星环飞碟':'已换回'+catalog.bike[p.bike].name)
  }
  stampBook(){showAlbum(this)}
  leaveBook(){
    if(this.view.shown!=='stamp-book')return
    this.view.show(this.bookFrom)
    updateMilestones(this)
    if(this.bookFrom==='star-gift')this.giftText()
    if(this.bookFrom==='result')this.sizeParcel()
    this.repaint=true
  }
  toggleGift(){
    const mail=this.progress.data.mail
    if(!mail||this.shipView||this.view.shown!=='star-gift')return
    this.progress.update({mail:mail===2?3:2})
    this.giftText()
  }
  closeGift(){
    if(this.view.shown!=='star-gift')return
    if(this.outcome){
      if(this.shipView)this.outcome.newOrbit=false
      else this.outcome.newStamps&=~1
    }
    this.shipView=false
    this.view.show(this.mode)
    updateMilestones(this)
    if(this.mode==='result')this.sizeParcel()
    if(this.mode==='dress')reveal($('page-index'),false)
    this.repaint=true
  }
  setStyle(i){
    if(this.world.rider.style!==i)this.world.rider.dress(i)
  }
  apply(set=this.duel||this.progress.data){
    const {rider}=this.world
    this.setStyle(set.style)
    rider.pal.set(set.pal)
    const orbit=set.orbit===2
    rider.bike.set(orbit?0:set.bike,orbit)
    rider.bike.medalled=set.medalled??(this.progress.data.stars[set.bike]===3)
    rider.bike.tuned=set.tuned??(rider.bike.medalled&&!((set.stock??this.progress.data.stock)&1<<set.bike))
    this.world.region=set.region
    this.world.sky.prepare(set.region)
  }
  mute(){
    const on=!this.progress.audio
    this.progress.volume(on)
    this.view.sound(on)
    this.music.mix(on)
    if(on)this.music.cue('ui')
  }
  leaveDuel(){
    this.duel=null
    this.target=0
    this.home()
    this.changed()
  }
  home(){
    if(!this.duel?.echo)this.world.tideArt.echo(null)
    this.daily=0
    this.clearInput()
    this.music.stop()
    this.music.silence(false)
    this.ride=this.pose=this.outcome=null
    this.mode='home'
    this.trying=this.racing=null
    this.world.focus=null
    this.apply()
    this.targetTurn=0
    this.view.show('home')
  }
  hold(on){
    if(this.mode==='ride')this.ride.hold(on)
  }
  dash(){
    if(this.mode==='ride'&&this.ride.dash())this.view.hud.dash.hidden=true
  }
  enterDaily(){
    if(this.duel||this.mode!=='home'||this.view.shown!=='home')return
    this.daily=beijingDay()
    this.start()
  }
  start(seed,options={}){
    if(this.daily&&!options.practice){
      this.daily=beijingDay()
      const route=dailyTrip(this.progress.data,this.daily)
      seed=route.seed
      options={practice:route}
    }
    const borrowed=this.duel&&!options.practice
    seed=borrowed?this.duel.seed:seed??((!options.fresh&&this.outcome?.nextSeed)||newSeed())
    this.clearInput()
    this.music.unlock()
    this.music.silence(false)
    this.music.cue('begin')
    const trip=options.practice||this.duel||this.progress.dispatch(options.fresh?null:undefined,seed,options)
    if(trip.duel&&trip.tide)this.racing={from:'friend',tier:trip.tier,region:trip.region}
    this.world.focus=null
    this.apply(trip)
    this.mode='ride'
    this.targetTurn=0
    this.ride=new Ride(seed,trip.style,trip)
    this.world.start(this.ride)
    this.ride.clockRate=pace(this.ride)
    this.pose=Object.create(this.ride)
    this.priorStamps=stampBits(this.progress.data)
    this.origin=this.progress.data.mileage
    this.unlocks=trip.trial||trip.tide||trip.duel||trip.daily?[]:route.filter(item=>!owned(this.progress.data,item))
    this.acc=this.elapsed=0
    this.resumeTime=1
    this.lastFrame=0
    this.outcome=null
    this.targetPassed=!!(trip.trial||trip.tide||trip.daily)||trip.initial>this.target
    this.view.begin()
    this.view.stats(this.ride)
    if(!trip.tide&&!trip.trial)this.souvenir.prepare()
  }
  borrow(){
    if(!this.progress.data.lease||this.duel||this.daily||!['result','home'].includes(this.view.shown))return
    this.start(undefined,{loan:true})
  }
  race(tier=null){
    if(this.duel?.tide)return this.start()
    const p=this.progress.data
    if(!this.racing){
      const from=this.mode
      const region=from==='result'?this.outcome.ride.region:this.item?.id
      if(!owned(p,catalog.region[region]))return
      const draft=from==='dress'?{...this.draft}:null
      this.racing={from,region,draft,outcome:this.outcome}
    }
    const {region,draft}=this.racing
    const trip=regatta(p,region,draft||p,tier)
    addRecord(this.progress,trip)
    this.racing.tier=trip.tier
    this.start(trip.seed,{practice:trip})
  }
  chooseRace(primary){
    if(this.duel?.tide)return primary?this.start():this.leaveDuel()
    const {tier,won}=this.outcome.ride.tide
    if(primary&&won&&tier<2)return this.race(tier+1)
    if(primary!==won)return this.race(tier)
    this.racing=null
    this.start()
  }
  leaveRace(){
    if(this.duel?.tide)return this.leaveDuel()
    this.world.tideArt.echo(null)
    const {from,draft,region,outcome}=this.racing
    this.racing=null
    this.outcome=outcome
    this.ride=this.pose=null
    if(from==='result'&&outcome)return this.closeDress()
    this.dress(catalog.region[region])
    if(draft){this.draft=draft;this.category('region',region)}
  }
  takePal(){
    const pal=this.outcome?.unlock
    if(!this.racing||!pal||pal.kind!=='pal')return
    this.progress.equip('pal',pal.id)
    if(this.racing.draft)this.racing.draft.pal=pal.id
    this.apply({...this.outcome.ride.trip,pal:pal.id})
    $('trial-award').textContent='已带上'+pal.name
  }
  practice(bike=this.item?.id){
    if(this.mode==='dress'&&this.item?.kind==='region')return this.race()
    if(!catalog.bike[bike])return
    this.trying??={draft:this.draft,outcome:this.outcome}
    this.trying.bike=bike
    const trip=practice(bike)
    this.start(trip.seed,{practice:trip})
  }
  chooseTrial(primary){
    if(this.racing)return this.chooseRace(primary)
    if(!this.trying)return
    const advance=(this.outcome?.stars===3)===primary
    this.practice((this.trying.bike+Number(advance))%catalog.bike.length)
  }
  leavePractice(){
    if(this.racing)return this.leaveRace()
    if(!this.trying)return this.home()
    const {draft,bike,outcome}=this.trying
    this.trying=null
    this.outcome=outcome
    this.dress(catalog.bike[bike])
    if(draft){this.draft=draft;this.category('bike',bike)}
  }
  pause(){
    if(this.mode!=='ride')return
    this.clearInput()
    this.music.silence(true)
    this.mode='rest'
    this.progress.bank(this.ride)
    $('pause-home').setAttribute('aria-label',this.duel?.tide?'我的航线':this.racing?this.racing.from==='result'?'回结算':'回航线':this.trying?'返回车库':'返回首页')
    $('pause-hint').textContent=this.ride.tide?'下坡按住，骑到黄线松手':this.ride.trial?.hint(this.ride)||EVENTS[this.ride.act?.kind]?.guide||(this.ride.post?'轻点换边，穿过金环':this.ride.surf?'落在鲸背时点一下':this.ride.flying?'按住上升，松开下降':this.ride.charged?'连点二段跳，冲刺能撞开障碍':'连点二段跳，按住滑翔')
    this.view.show('rest')
  }
  resume(){
    if(this.mode!=='rest')return
    this.music.unlock()
    this.mode='ride'
    this.view.show('hud')
    this.music.silence(false)
    this.lastFrame=this.resumeTime=0
  }
  dress(item=null){
    this.clearInput()
    this.music.stop()
    this.ride=this.pose=null
    this.mode='dress'
    this.view.show('dress')
    const p=this.progress.data
    this.draft={style:p.style,bike:p.bike,pal:p.pal,region:p.region,stock:p.stock}
    this.category(item?.kind||'style',item?.id)
  }
  closeDress(){
    if(!this.outcome)return this.home()
    this.mode='result'
    this.world.focus=null
    this.targetTurn=0
    this.apply(this.displaySet())
    this.view.show('result')
    this.changed()
  }
  category(kind,id=this.draft[kind]){
    this.item=catalog[kind][id]||catalog[kind][0]
    this.world.focus=kind
    this.choose(0)
  }
  orbit(turn){
    this.targetTurn=turn??0
  }
  choose(by){
    const {kind,id}=this.item
    const options=catalog[kind]
    const chosen=this.item=options[mod(id+by,options.length)]
    if(kind==='bike'&&by)this.music.audition(chosen.id)
    if(owned(this.progress.data,chosen))this.draft[kind]=chosen.id
    this.peek=false
    this.apply({...this.draft,[kind]:chosen.id})
    this.targetTurn=0
    if(by&&!this.reduce.matches)this.turn=-.245*Math.sign(by)
    preview(this.item,this.progress.data,this.draft)
    this.previewVehicle()
  }
  previewVehicle(){
    if(this.item?.kind!=='bike'||this.mode!=='dress')return
    const {id}=this.item,earned=this.progress.data.stars[id]===3
    const bike=this.world.rider.bike
    bike.medalled=earned
    bike.tuned=earned?!(this.draft.stock&1<<id):!!this.peek
    compareLabel(this.item,earned,bike.tuned)
  }
  compare(){
    if(this.mode!=='dress'||this.item.kind!=='bike')return
    const id=this.item.id
    if(this.progress.data.stars[id]===3)this.draft.stock^=1<<id
    else this.peek=!this.peek
    this.previewVehicle()
    if(this.world.rider.bike.tuned){
      this.music.audition(id)
      if(!this.reduce.matches)this.world.rider.bike.assemble(true)
    }
    if(!this.reduce.matches)this.turn=-.164
  }
  chooseGoal(){
    if(this.mode!=='result'||this.view.shown!=='result'||this.duel||this.daily)return
    const p=this.progress.data
    const next=nextPrize(p)
    if(next)return this.dress(next)
    const target=nextChallenge(p)
    if(!target)return
    this.dress(target.item)
    if(target.kind==='trial'||target.kind==='cup')this.practice()
  }
  reward(i){
    const item=this.outcome?.unlocks[i]
    if(!item||this.mode!=='result')return
    if(item.kind!=='bike'&&item!==hatchling)return this.dress(item)
    if(!owned(this.progress.data,item))return this.dress(item)
    this.progress.equip(item.kind,item.id)
    this.start()
  }
  wear(){
    if(!owned(this.progress.data,this.item))return
    this.draft[this.item.kind]=this.item.id
    if(this.item.kind==='bike')this.draft.regular=true
    this.progress.wear(this.draft)
    this.start()
  }
  board(day=this.daily){
    this.boardDay=day?beijingDay():0
    this.view.show('board')
    populate(this.progress,this.boardDay)
    $('saves').hidden=this.mode!=='home'
  }
  exportSave(){
    if(this.mode!=='home'||this.view.shown!=='board')return
    const link=document.createElement('a')
    link.download='鹈鹕飞车-'+this.progress.data.mileage+'米.json'
    link.href=URL.createObjectURL(new Blob([exportCareer(this.progress)],{type:'application/json'}))
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  async importSave(file){
    if(!file)return
    let backup
    try{if(file.size<=backupLimit)backup=readBackup(await file.text())}catch{}
    if(this.mode!=='home'||this.view.shown!=='board')return
    if(!backup)return this.view.tip('无法读取，请选择游戏导出的存档')
    const from=this.progress.data.mileage,to=backup.data.mileage
    if(!confirm('用 '+to+' 米的存档替换本机记录（'+from+' 米）？'))return
    if(!restoreCareer(this.progress,backup))return this.view.tip('无法写入，已保留原进度')
    this.departure=null
    this.dismiss()
    this.view.tip('已导入存档')
  }
  dismiss(){
    this.view.show(this.mode)
    this.changed()
  }
  displaySet(){
    const packet=this.outcome?.parcel
    if(packet&&!packet.hatch)return {...this.progress.data,bike:packet.item.id,orbit:0}
    if(this.mode==='medals'||this.mode==='result'&&(this.daily||this.outcome?.ride.trip.loan))return this.outcome.ride.trip
    return this.duel||this.progress.data
  }
  sizeParcel(){
    const p=this.outcome?.parcel
    if(p&&this.view.shown==='result')p.frame=this.view.parcelFrame()
  }
  photo(ride){
    if(this.lost||!this.world.photo)return null
    const set=this.displaySet()
    try{
      this.apply(ride.trip)
      return this.world.photo()
    }finally{
      this.apply(set)
      this.repaint=true
    }
  }
  // Pass the controls to a friend or try to beat this leg yourself.
  // A rematch never replaces the main ride or writes a new personal best.
  rematch(){
    const ticket=this.outcome
    if(!ticket||this.duel)return
    let trip
    if(ticket.ride.tide)trip=decodeWave(ticket.token)
    else{
      const leg=invitation(ticket.ride)
      if(leg)trip=readInvite(leg.token,leg.score)
    }
    if(!trip)return this.view.tip('本局无法回放')
    this.duel=trip
    this.target=trip.duel?.score||0
    this.daily=0
    this.racing=this.trying=null
    if(trip.echo)this.world.tideArt.echo(trip.echo)
    this.start()
  }
  async saveCard(){
    if(!this.outcome||this.saving)return
    const ticket=this.outcome
    this.saving=$('save-card').disabled=true
    try{
      await this.souvenir.save(ticket.ride,()=>this.photo(ticket.ride))
    }catch{
      if(this.outcome===ticket)this.view.tip('战报保存失败，请重试')
    }finally{this.saving=$('save-card').disabled=false}
  }
  finish(){
    if(this.mode!=='ride')return
    this.clearInput()
    this.mode='over'
    this.elapsed=0
    this.music.stop()
    const result=this.progress.finish(this.ride)
    const bits=stampBits(this.progress.data)
    this.outcome={...result,target:this.target,nextSeed:newSeed(),newStamps:bits&~this.priorStamps,
      newOrbit:sealCount(this.priorStamps)<orbitGoal&&sealCount(bits)>=orbitGoal}
    if(this.ride.tide){
      this.outcome.token=waveToken(this.ride)
      keepWave(this.progress,this.ride,this.outcome.token)
    }
    this.view.hud.order.hidden=true
    this.view.hud.guide.hidden=this.view.hud.pop.hidden=this.view.hud.goal.hidden=this.view.hud.dash.hidden=true
    $('pause').hidden=true
  }
  showScore(){
    const {outcome}=this
    this.mode=outcome.ride.trial||outcome.ride.tide?'medals':'result'
    this.ride=this.pose=null
    this.world.reset()
    updateMilestones(this)
    if(outcome.ride.tide){
      const {ride,unlock}=outcome
      this.apply({...ride.trip,pal:unlock?.id||0})
      this.music.cue(ride.tide.won?'record':'finish')
      podium(outcome,this.racing?.from)
      this.view.show('medals')
      if(!this.duel&&!this.progress.available)this.view.tip('成绩仅保留到关闭页面')
      return
    }
    if(outcome.ride.trial){
      this.apply(outcome.ride.trip)
      this.music.cue(outcome.newBest?'record':'finish')
      if(!this.reduce.matches&&outcome.stars===3&&outcome.prior<3)this.world.rider.bike.assemble()
      award(outcome)
      this.view.show('medals')
      if(!this.progress.available)this.view.tip('星级仅保留到关闭页面')
      return
    }
    const item=outcome.unlocks.find(a=>a.kind==='bike'||a===hatchling)
    if(item)outcome.parcel={item,hatch:item===hatchling,clock:0,sounded:false}
    this.apply(this.displaySet())
    if(item)outcome.parcel.size=item===hatchling?{center:0,width:3.36,height:3.144}:shippingSpec(this.world.rider.bike.spec)
    this.music.cue(outcome.newBest?'record':'finish')
    report(outcome,this.progress)
    this.view.show('result')
    this.sizeParcel()
    if(!this.duel&&!this.progress.available)this.view.tip('成绩仅保留到关闭页面')
  }
  onEvent(e){
    const r=this.ride
    this.world.event(e,r)
    this.music.cue(e.type,e)
    switch(e.type){
      case 'pump':
        if(!e.quality)this.view.announce(e.advice,r.time+.659)
        else this.view.announce((e.quality===2?'完美起跳':'顺利起跳')+(e.chain>=2?' ×'+e.chain:''),r.time+.51,'gold')
        break
      case 'snare':
        if(r.haul===1)this.view.announce((e.center?'正中星心':'摘星')+' +'+e.gain,r.time+.733,'gold')
        break
      case 'pearl':
        this.view.announce('珍珠加速！',r.time+.471,'gold')
        break
      case 'wheel':
        this.view.announce('金轮 '+r.trial.collect+' / 3',r.time+.754,'gold')
        break
      case 'master':
        this.view.announce(r.trial.spec.title+'达标！',r.time+.834,'gold')
        break
      case 'hit':
        if(!this.reduce.matches){
          this.view.root.classList.remove('hurt')
          void this.view.root.offsetWidth
          this.view.root.classList.add('hurt')
        }
        if(!r.dead){
          const advice={storm:'按住挡雷',mill:'轻点切换上下桥',crab:'轻点跳过螃蟹',water:'按住飞过断桥',puff:'从河豚下面过',crate:'连点两次跳高箱',lane:'轻点换到金环那边'}
          this.view.announce(r.act?.kind==='race'?'撞车了，鱼被抢走啦':advice[e.reason],r.time+1.09)
        }
        break
      case 'claim':
        if(e.haul!==e.goal&&e.haul!==r.act.n&&e.kind==='chase')this.view.announce('追回一封！',r.time+.63,'gold')
        break
      case 'success':
        if(e.kind==='relay'&&!this.duel)break
        if(e.kind==='dragon'){
          this.view.announce(e.healed?'护盾 +1 · 爱心 +1':'护盾 +1',r.time+.872,'gold')
          break
        }
        this.view.announce(e.healed?'爱心 +1':EVENTS[e.kind].goalText+' +'+e.gain,r.time+.941,'gold')
        break
      case 'perfect':
        this.view.announce(EVENTS[e.kind].allText+' +'+e.gain,r.time+1.154,'gold')
        break
      case 'depart':{
        if(e.n<e.act.goal){
          const count=e.act.goal-e.n
          this.view.announce('还差 '+count+' '+EVENTS[e.act.kind].unit,r.time+.917)
        }
        break
      }
      case 'bounce':
        if(e.power&&r.haul!==r.act.goal&&r.haul!==r.act.n){
          const earned=e.gain
          this.view.announce((e.power===2?'完美':'借力')+' +'+earned,r.time+.701,'gold')
        }
        break
      case 'trick':
        if(e.turns===2||r.haul!==r.act.goal&&r.haul!==r.act.n)this.view.announce((e.turns>1?'双圈！':e.sharp?'完美一圈':'空翻落地')+' +'+e.gain,r.time+.917,'gold')
        break
      case 'drop':
        if(r.act?.kind==='octo')this.view.announce(!e.item.sent?'筐亮就松手':e.item.y<r.local.low?'多按一会儿':e.item.y>r.local.high?'早点松手':'等筐亮了松手',r.time+.873)
        break
      case 'basket':
        if(r.haul!==r.act.goal&&r.haul!==r.act.n)this.view.announce((e.gold?'金筐 ×3':'补能')+' +'+e.gain,r.time+.764,e.gold?'gold':'')
        break
      case 'returnBall':
        if(e.precise&&r.haul!==r.act.goal&&r.haul!==r.act.n)this.view.announce('扣球！ +'+e.gain,r.time+.546,'gold')
        break
      case 'festival':
        if(e.perfect&&r.haul!==r.act.goal&&r.haul!==r.act.n)this.view.announce('完美 +'+e.gain,r.time+.497,'gold')
        break
      case 'restore':
        this.view.announce('爱心 +1',r.time+.781,'pink')
        break
      case 'rescue':
        this.view.announce(e.whale?'小鲸托住你了！':e.reason==='water'?'落水获救！':'挡住了！',r.time+1.044,'gold')
        break
      case 'jump':
        if(e.flap)this.tutorial.add('flap')
        break
      case 'eat':
        if(e.streak&&(!r.trial||!r.bike))this.view.streak(e,r.time)
        if(e.item.type==='parcel'&&!e.item.relay)this.view.announce('礼物 +'+e.gain,r.time+.799,'gold')
        if(e.heart)this.view.announce('爱心 +1',r.time+.81,'pink')
        break
      case 'smash':
        if(e.extra)this.view.announce('续冲 +0.5 秒',r.time+.53,'gold')
        break
      case 'rush':
        this.view.announce(e.extra?'极限冲刺 +2 秒':r.trial?'无敌冲刺！':e.tight?'极限冲刺 +140':'无敌冲刺 ×2',r.time+.826,'gold')
        break
      case 'order':
        this.view.announce('委托完成 · '+supplies[e.order.reward].name,r.time+1.386,'gold')
        break
      case 'island':
        if(this.view.hud.pop.hidden&&!r.act&&!r.region&&!e.lap)this.view.announce(e.name,r.time+1.15,'gold')
        break
      case 'over':this.finish();break
    }
  }
  upcoming(){
    const r=this.ride
    if(!r||r.rush>0||r.protect>.27||r.dead)return
    return r.course.moves.find(m=>m.at+.17>r.t&&m.at-r.t<1.64)
  }
  guide(){
    const r=this.ride
    if(!r||r.dead)return ''
    if(r.tide)return r.tide.prompt
    if(r.trial){
      const cue=r.trial.hint(r)
      if(cue)return cue
      if(!r.act)return ''
    }
    if(r.local?.id==='dragon'||r.local?.id==='relay'||r.local?.id==='sling')return r.local.prompt
    if(r.feast){
      if(r.feast.prompt)return r.feast.prompt
      return r.feast.avoids<2&&r.feast.current?EVENTS.feast.guide:''
    }
    if(r.steering&&(r.flying||r.post))return '龙舟领航中'
    if(r.act&&EVENTS[r.act.kind].guide){
      if(r.local?.prompt)return r.local.prompt
      if(r.local?.id==='acrobat'&&r.local.locked)return ''
      if(r.local?.id==='octo')return r.local.current?'金筐三倍分 · 蓝筐补能':''
      return r.t-r.act.start<3.616||r.haul<2?EVENTS[r.act.kind].guide:''
    }
    if(r.post)return r.post.switches<1||r.t<r.act.start+3.168?'轻点换边 · 穿过金环':''
    if(r.flying)return r.t<r.act.start+3.48||r.haul===0?'按住上升 · 松开下降':''
    if(r.surf){
      const b=r.surf
      if(b.beat===r.act.n)return ''
      if(b.beat>=0&&b.next-r.t<.329&&b.attempt===null)return '现在点！'
      if(b.beat<1||!r.haul)return '落在鲸背时点一下'
      return ''
    }
    const branch=r.course.crossing
    if(branch&&!branch.decided&&!r.act&&r.t>=branch.fork-2.432&&r.t<branch.fork-1.209)return (branch.fleet?'上桥荡索':'上桥吃大餐')+' · '+(branch.guest?r.trip.duel?'下路接包裹':'下路借单车':'下路赢护盾')
    const m=this.upcoming()
    if(!m)return ''
    const when=(m.jumpAt??m.at)-r.t
    const p=m.pattern
    if(p==='fork'&&!this.tutorial.has('flap')&&when<(r.trip?.intro ? .186 : .287)&&when>-.648)return r.ground?'连点两次上桥':'空中再点一次'
    if(p==='high'&&r.bike===12&&!r.course.traps.some(o=>o.type==='crate'&&!o.off&&Math.abs(o.t-m.at)<.38))return ''
    if(p==='high'&&m.serial<18&&when<.352&&when>-.612&&r.canFlap)return r.charged&&r.ground?'二段跳或冲刺':r.ground?'连点两次跳高箱':'空中再点一次'
    if(p==='spring'&&when<1.15&&when>.06&&m.serial<21)return '骑上弹跳垫'
    if(this.progress.data.best>=1300)return ''
    const gap=['short','flight','bridge','long'].includes(m.pattern)
    const key=m.pattern==='single'?'tap':m.pattern==='low'?'low':gap||m.pattern==='duo'||m.pattern==='arc'?'hold':''
    if(!key||this.tutorial.has(key)||r.bike===3&&key==='tap')return ''
    if(key==='low'){
      if(when<.08)this.tutorial.add(key)
      return when<1.06?'从下方骑过':''
    }
    if(!r.ground){
      if(when<.021&&r.age>.14&&(key==='tap'||r.gliding))this.tutorial.add(key)
      return when<.13&&key==='hold'&&!r.gliding&&r.down?'按住滑翔':''
    }
    if(when<-.23){this.tutorial.add(key);return ''}
    return when<(key==='tap'?.248:.328)?(key==='tap'?'轻点跳跃':'按住滑翔'):''
  }
  step(dt){
    if(this.mode==='over'){
      this.elapsed+=dt
      if(this.elapsed>(this.reduce.matches?.1:.235))this.showScore()
      return
    }
    if(this.mode!=='ride')return
    const r=this.ride
    this.elapsed+=dt
    this.resumeTime+=dt
    // Only soften the return from an explicit pause, never a new start.
    this.acc+=lerp(.52,1,ramp(0,.265,this.resumeTime))*dt
    while(this.acc+1e-10>=STEP/r.clockRate&&!r.dead){
      this.acc-=STEP/r.clockRate
      r.step()
      r.clockRate=pace(r,STEP)
      for(const e of r.takeEvents())this.onEvent(e)
    }
    const reward=this.unlocks[0]
    if(!r.dead&&reward&&this.origin+r.meters>=threshold(reward)&&this.view.hud.pop.hidden){
      this.unlocks.shift()
      this.view.announce('解锁 · '+reward.name,r.time+1.218,'gold')
    }
    if(this.target&&r.score>this.target&&!this.targetPassed&&!r.dead){
      this.targetPassed=true
      this.view.announce('超越上局！',r.time+1.15,'gold')
    }
    this.view.stats(r,this.guide())
    this.music.tick(r)
  }
  draw(dt){
    const reduced=this.reduce.matches
    const page=this.view.shown
    if(page==='star-gift'){
      const stage=this.shipView?this.shipStage:this.starStage
      stage.draw(this.world,dt,reduced,stage.flash)
      return
    }
    if(this.view.shown==='stamp-book')return
    this.world.rider.starOn=this.progress.data.mail===2
    const frozen=this.mode==='rest'||this.view.shown==='board'
    if(frozen&&!this.repaint)return
    if(frozen)dt=0
    this.repaint=false
    const dress=this.mode==='dress'?1:0
    const home=this.mode==='home'||dress?1:0
    const score=this.mode==='result'||this.mode==='medals'?1:0
    const settle=(v,to,rate)=>{
      if(reduced||Math.abs(v-to)<.0005)return to
      return spring(v,to,rate,dt)
    }
    this.menu=settle(this.menu,home,home?7.9:9.65)
    this.result=settle(this.result,score,score?9.3:10.6)
    this.turn=settle(this.turn,this.targetTurn||0,this.targetTurn?22:6.85)
    const bike=this.world.rider.bike
    if(reduced&&bike.assembly)bike.settle()
    const fit=bike.assembly
    const parcel=this.mode==='result'?this.outcome?.parcel:null
    if(parcel){
      parcel.clock=reduced?4:parcel.clock+dt
      if(!parcel.sounded&&parcel.clock>.579){
        parcel.sounded=true
        if(!reduced&&this.music.ctx){
          if(parcel.hatch)this.music.cue('hatch')
          else this.music.audition(parcel.item.id)
        }
      }
    }
    const ride=present(this.ride,this.pose,this.acc)
    this.world.tick(dt,{ride,menu:this.menu,result:this.result,parcel,turn:this.turn+(fit?.turn||0),dress,reduced})
    if(!ride&&!this.duel&&(page==='home'||page==='result')){
      const data=this.progress.data
      if(this.departureData!==data||this.departureRuns!==data.runs){
        this.departureData=data
        this.departureRuns=data.runs
        // Fixed preview values leave the real route seed and save untouched.
        this.departure=this.progress.dispatch(null,1,{journey:1})
      }
      if(this.departure&&this.world.atPort(this.departure))this.departure=null
    }
    if(fit&&!fit.quick&&!fit.latched&&fit.time>=.751){
      fit.latched=true
      if(this.music.ctx)this.music.audition(bike.id)
    }
  }
  frame(now){
    if(document.hidden||this.lost){this.lastFrame=0;return}
    const delta=this.lastFrame?(now-this.lastFrame)*.001:0
    const staticScreen=this.mode==='home'||this.mode==='result'||this.mode==='medals'||this.mode==='dress'&&!this.targetTurn
    const idle=staticScreen&&this.view.shown!=='star-gift'&&!this.world.rider.bike.assembly&&this.result%1===0&&this.menu%1===0
    const minInterval=idle?1/42:1/90
    if(delta>0&&delta<minInterval-.001)return
    this.lastFrame=now
    if(delta>1&&this.mode==='ride'){this.pause();return}
    if(this.mode!=='ride'&&this.calendar!==beijingDay()){
      this.calendar=beijingDay()
      this.changed()
      if(this.view.shown==='board'&&this.boardDay)this.board(this.calendar)
    }
    // A long browser task can span a tap. Show a short first step after
    // the interruption so an obstacle cannot skip over the input window.
    const dt=this.mode==='ride'&&delta>.18?1/30:clamp(delta,0,.076)
    this.step(dt)
    this.draw(dt)
    if(this.mode==='ride'&&this.elapsed>1&&delta>0)this.performance(delta)
  }
  performance(dt){
    if(this.world.quality<=.59)return
    this.fps.push(dt)
    if(this.fps.length<36)return
    const sorted=this.fps.sort((a,b)=>a-b)
    if(sorted[18]>.025||sorted[30]>.034){
      this.world.quality=this.world.quality>.9?.775:.58
      this.resize()
    }
    this.fps.length=0
  }
}
