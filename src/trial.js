import {abs,clamp} from './math.js'

// Each practice course is a short standalone ride. Normal progress, supplies,
// score and stopover ticket are never given to a practice rider.
export const trials=[
  ['十连吃',3,0],['发动冲刺',3,1],['礼物回血',2,2],['自动跳蟹',4,2],
  ['展翼滑翔',3,3],['冰上滑行',3,4],['小鲸托举',1,5],['贴身冲刺',2,6],
  ['闪电清障',3,7],['撞障续冲',6,7],['新月吸鱼',3,8],['挑战全中',1,9],
  ['捡到礼物',3,8],['落地护盾',3,10],['蝴蝶捡礼',3,11],['落地震击',3,7],
  ['龙舟领航',3,12]
].map(([title,goal,region],bike)=>({title,goal,region,bike}))
export function practice(bike){
  const {region}=trials[bike]
  return {trial:true,level:0,leg:0,style:0,pal:0,region,bike,supply:-1,
    life:bike===2?1:3,seed:67231+1663*bike,journey:0,intro:true}
}
export function buildTrial(c,bike){
  const gears=c.gears=[],tips=c.tips=[],tanks=c.tanks=[],boosts=c.boosts=[]
  const tip=(from,to,text)=>tips.push({from,to,text})
  const cue=(t,text,lead=.785,follow=.22)=>tips.push({from:t-lead,to:t+follow,at:t,text})
  const gear=(t,y)=>gears.push(c.item('wheel',t,y))
  const ribbon=(t,n=5,dt=.234,y=1.62)=>{for(let j=0;j<n;j++)c.fish(t+j*dt,y,j%4===3?'gold':'fish')}
  const jump=(t,kind='hop',text)=>{
    c.add(kind,t)
    const move=c.moves[c.moves.length-1]
    const held=move.release>.24
    cue(move.jumpAt,text||(held?'按住滑翔':'轻点跳过'),.59,held?.674:.172)
  }
  const low=t=>{c.add('low',t);cue(t,'从下面通过',.873,.173)}
  const high=t=>{
    c.block(t,0,true)
    c.run(t,[2.44,4.128,5.917,7.028,6.361,5.064,3.337],.227,3)
    c.move('high',t,t-.805,.193,t-.476,.31)
    cue(t-.805,'连点两次跳高箱',.614,.519)
  }
  const rocket=(t,n=3,gap=.912,tight=false,free=true)=>{
    if(free)tanks.push(t-1.683)
    const fire=t-(tight?.294:.621)
    boosts.push(fire)
    if(tight){
      tip(t-1.566,t-.505,'靠近再冲刺')
      tip(t-.505,t-.061,'冲刺！')
    }else cue(fire,'点冲刺撞开路障',.563,.324)
    for(let j=0;j<n;j++){
      if(j%2)c.crab(t+j*gap)
      else c.block(t+j*gap)
    }
    ribbon(t+.186,4,.301,2.579)
  }
  const parcel=(t,y=1.59)=>c.fish(t,y,'parcel')
  const pack=(t,high=false)=>{
    if(high)c.add('hop',t)
    else ribbon(t-.592,5)
    parcel(t+.036,high?4.478:1.61)
    cue(t-(high?.46:.032),high?'跳起拿礼物':'收下礼物',.654,.275)
  }
  const empty=(t,len)=>c.hole(t+len*.5,len)
  const pedestal=(t,y)=>{for(let j=0;j<4;j++)c.fish(t+j*.259,y-.011*j)}
  const feather=t=>{
    empty(t,2.24)
    c.move('sail',t+.935,t-.272,2.562)
    c.run(t+.878,[2.74,4.313,4.861,4.557,4.147,3.644,3.12,2.751,2.29],.297,6)
    tip(t-1.044,t+1.927,'长按飞过宽海峡')
  }
  const skim=(t,long=true)=>{
    empty(t,long?1.551:.524)
    if(long){
      c.move('skim',t+.79,t+.348,1.301)
      c.run(t+.721,[1.584,1.774,2.622,4.477,5.14,4.383,3.41],.259,3)
      tip(t-1.276,t+.084,'滑到海面上再跳')
      tip(t+.084,t+.59,'按住起跳！')
    }else{
      ribbon(t-.269,6,.174,1.537)
      cue(t,'不跳，滑过去',1.097,.448)
    }
  }
  const spark=t=>{
    c.block(t,0,true)
    c.move('spark',t,t-1.041,.174,t-.737,.12)
    c.run(t-.202,[2.435,4.476,5.754,7.153,7.522,6.473,5.16],.217,4)
    cue(t-1.056,'二段跳放电',.49,.486)
  }
  const land=(t,protect=false)=>{
    const start=protect?t-1.813:t-1.219
    if(protect){
      c.move('power',t,start,.156,start+.278,.106)
      c.run(t-1.218,[2.681,4.825,6.469,7.481,6.484,4.427,2.971],.179,3)
      c.block(t,0,true)
      cue(start,'连点两次，落地挡箱子',.472,.411)
    }else{
      c.move('stomp',t,start,.063)
      c.run(t-.835,[1.711,3.229,4.406,4.202,3.083],.185,2)
      c.crab(t);c.block(t+.211)
      cue(start,'轻点起跳，落地震开',.497,.221)
    }
  }
  let finish=21.77
  ribbon(.792,4,.241)
  switch(bike){
    case 0:
      jump(3.068);jump(5.289,'arc');low(7.672);jump(9.934,'duo');jump(12.386,'bridge')
      high(15.269);jump(18.149,'arc');ribbon(19.675)
      gear(5.293,5.345);gear(12.301,4.72);gear(15.371,7.849)
      break
    case 1:
      ribbon(1.914,8,.204);rocket(4.992,2,1.021,false,false)
      ribbon(8.883,12,.174);rocket(12.401,3,.936,false,false)
      ribbon(16.316,12,.183);rocket(20.049,3,.962,false,false)
      jump(24.32,'bridge');high(27.157)
      gear(4.072,1.57);gear(24.31,5.144);gear(27.23,7.825);finish=29.798
      break
    case 2:
      pack(2.553);pack(4.879,true);low(7.046);jump(9.125,'duo');pack(11.391,true)
      pack(13.504);jump(15.642,'short');high(18.608);pack(20.836)
      gear(7.079,1.673);gear(9.214,5.121);gear(18.693,7.374);finish=22.569
      break
    case 3:
      for(const t of [3.131,5.144,10.118,14.73,17.068,19.191]){
        c.crab(t)
        c.move('auto',t)
        c.run(t,[2.358,4.148,4.424,3.765],.219,2)
      }
      tip(.12,3.361,'别跳，让高轮自己过螃蟹')
      jump(7.671,'short');high(12.464)
      tip(13.598,14.886,'交给高轮')
      high(21.661);finish=24.918
      gear(7.683,4.894);gear(12.544,7.812);gear(17.133,4.486)
      break
    case 4:
      feather(3.417);low(7.764);feather(10.721);jump(14.974,'hop');feather(17.895)
      gear(4.431,4.416);gear(12.428,3.315);gear(18.586,4.65);finish=22.339
      break
    case 5:
      skim(2.938,false);skim(6.584);low(10.721);skim(13.64);skim(18.281)
      gear(3.169,1.527);gear(14.572,5.305);gear(19.148,5.159);finish=22.167
      break
    case 6:
      empty(2.973,1.671)
      tip(.211,3.027,'试着落水，等小鲸托起')
      ribbon(3.455,5,.234,1.656)
      jump(6.563,'bridge');jump(9.428,'duo');low(11.745);high(14.381);jump(17.241,'flight')
      jump(20.285,'hop');empty(24.747,1.351);ribbon(25.137,5)
      cue(24.647,'小鲸回来啦',1.01,.523)
      gear(3.662,1.721);gear(14.442,7.273);gear(17.314,4.954);finish=27.461
      break
    case 7:
      rocket(3.972,5,1.198,true);jump(11.718,'bridge');rocket(15.769,5,1.118,true)
      jump(23.639,'flight');high(26.305)
      gear(7.311,2.442);gear(11.709,4.846);gear(26.461,7.397);finish=29.185
      break
    case 8:
      spark(3.892);low(6.457);spark(9.722);spark(13.031)
      jump(15.527,'short');spark(18.633);ribbon(19.771)
      gear(3.759,7.349);gear(12.871,6.986);gear(18.376,7.398)
      break
    case 9:
      rocket(3.82,6,.816);jump(11.018,'duo');rocket(14.667,6,.909)
      high(22.866);low(25.029)
      gear(6.338,2.314);gear(10.953,4.919);gear(22.911,7.233);finish=27.448
      break
    case 10:
      ribbon(1.989,7,.21)
      for(const t of [4.184,8.497,12.913,17.345]){
        pedestal(t,4.644);pedestal(t+.718,1.589);pedestal(t+1.659,4.971)
      }
      tip(.167,2.862,'吃满十条，吸住鱼群')
      jump(6.404);jump(10.944,'duo');high(15.162);jump(19.383,'long')
      gear(5.283,3.618);gear(15.206,7.362);gear(19.457,5.443);finish=22.027
      break
    case 11:{
      jump(3.557,'hop')
      tip(.004,1.645,'金环全中就能冲刺')
      const b=c.airshow(5.891,0)
      rocket(b+1.091,3,.892,false,false)
      const e=c.whales(b+5.819,0)
      gear(3.61,4.699)
      const a=c.acts[0]
      for(const n of [1,3]){
        const hoop=c.hoops.filter(h=>h.owner===a.id)[n]
        gear(hoop.t+.24,hoop.y)
      }
      finish=e+1.126
      break
    }
    case 12:
      c.block(3.647);c.block(6.043)
      tip(.184,3.451,'不跳，等货箱变礼物')
      ribbon(4.166,5,.212)
      pack(8.678,true);high(11.117);pack(13.818);jump(15.963,'bridge');pack(18.851,true)
      gear(4.827,1.646);gear(11.197,7.768);gear(16.038,4.916)
      break
    case 13:
      land(4.996,true);low(7.322);land(11.453,true);jump(13.553,'arc')
      land(17.719,true);land(21.766,true)
      gear(3.869,7.017);gear(13.557,4.934);gear(20.676,6.989);finish=24.308
      break
    case 14:
      for(const t of [2.674,7.215,11.83,16.765]){
        parcel(t,7.804);ribbon(t-.583,5)
      }
      tip(.342,2.722,'错过高处礼物，蝴蝶帮你捡')
      jump(4.892,'bridge');jump(9.572,'duo');high(14.407);jump(19.112,'short')
      gear(4.916,4.997);gear(9.67,5.141);gear(14.607,6.996)
      break
    case 15:
      land(4.21);land(7.248);low(9.433);land(13.047);jump(15.609,'long');land(19.557)
      gear(3.419,4.639);gear(12.244,4.526);gear(15.634,5.126)
      break
    case 16:{
      high(3.163)
      const b=c.airshow(5.844,1),e=c.express(b+1.692,0)
      for(const a of c.acts){
        const t=a.kind==='sky'?a.start+1.113:a.start+2.669
        tanks.push(t-.959);boosts.push(t)
        tip(t-.696,t+.254,'点冲刺，龙舟会领航')
      }
      jump(e+.683,'duo')
      gear(3.221,7.067);gear(b+.386,1.571);gear(e+.732,5.012);finish=e+2.731
      break
    }
  }
  // No fish pokes through the wheel. Adjacent fish still draw the jump arc.
  c.pickups=c.pickups.filter(o=>!gears.some(g=>(o.type==='fish'||o.type==='gold')&&abs(o.x-g.x)<1.128&&abs(o.y-g.y)<1.123))
  c.finish=finish
  c.destination=c.item('finish',finish,0).x
  c.next=Infinity
}
export class Trial {
  constructor(r){
    this.spec=trials[r.bike]
    this.gears=r.course.gears
    this.boosts=r.course.boosts
    this.collect=0
    this.now=false
    this.mastered=false
    this.tank=0
    this.value=0
  }
  get complete(){return this.collect===3}
  rating(arrived){return Number(arrived)+Number(this.mastered)+Number(this.complete)}
  hint(r){
    const tip=r.course.tips.find(h=>r.t>=h.from&&r.t<h.to)
    this.now=!!tip&&!!tip.at&&r.t>=tip.at-.198&&r.t<tip.at+.107&&!tip.text.includes('下面')&&!tip.text.includes('不跳')
    if(!tip)return ''
    if((r.rush||!r.charged)&&tip.text.includes('冲刺')&&!tip.text.includes('金环'))return ''
    if(r.rush&&tip.text.includes('靠近'))return ''
    return tip.text
  }
  step(r){
    if(r.t>=r.course.tanks[this.tank]){
      this.tank++
      r.energize(r.need)
    }
    const value=r.bike===12?r.parcels:r.bikeUses
    this.value=clamp(value,0,this.spec.goal)
    if(!this.mastered&&this.value===this.spec.goal){
      this.mastered=true
      r.send('master')
    }
    for(const o of this.gears){
      if(o.off)continue
      const dx=o.x-r.x
      if(dx>2.652)break
      if(dx<-1.571){o.off=true;continue}
      const dy=o.y-r.y-1.968
      if(((dx-.441)/1.593)**2+(dy/(r.gravity?2.422:1.398))**2>1)continue
      o.off=true
      o.got=r.time
      this.collect++
      r.send('wheel',{item:o})
    }
  }
}
