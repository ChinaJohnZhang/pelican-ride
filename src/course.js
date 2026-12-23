import { floor,min,max,exp,clamp,lerp,cos,sin,PI,hash,ramp,rng } from './math.js'

import {headliners as shows,feature,program} from './parade.js'
import {buildTrial} from './trial.js'
import {byway,sideGames} from './byway.js'
import {festivals,section} from './festivals.js'
import {regions} from './collection.js'
import {routeHeight,LANE} from './air-route.js'

// Course time is a monotonic coordinate. Authoring a pattern in seconds rather
// than metres keeps its takeoff window predictable as the road accelerates.
export const road = t => 10.5*t - 117.8*(1-exp(-t/31))
export const velocity = t => 10.5 - 3.8*exp(-t/31)
export const METRES=1.5

export const ISLANDS = ['晴空港','橘子湾','星光海','薄荷群岛']
export const LEG = 300
// An authored opening, then shuffled groups of related encounters. Every
// phase returns the next safe starting time. The geometry and play rules
// use the exact same course-time / road-distance transform.
export const EVENTS={...festivals,...sideGames,...shows,
  sky:{label:'穿金环',bonus:150,perfect:300,goalText:'穿环成功',allText:'全部穿过',unit:'个环',icon:'ring'},
  chase:{label:'追回信件',bonus:300,perfect:500,goalText:'追回信件',allText:'全部追回',unit:'封信',icon:'mail'},
  post:{label:'空中投递',bonus:325,perfect:500,goalText:'投递成功',allText:'全数送达',unit:'封信',icon:'mail'},
  surf:{label:'鲸背连跳',bonus:225,perfect:350,goalText:'连跳成功',allText:'全中！',unit:'次',icon:'wave'}
}
export const HEIGHT=4.34
export const FLIGHT_CENTER=1.794
const sets=[
  ['hop','rise','bridge','low','twins','bonus'],
  ['short','narrow','hop','low','duo','arc'],
  ['duo','rise','flight','single','narrow','bonus'],
  ['single','low','dive','hop','rise','twins'],
  ['arc','duo','long','rise','short','low'],
  ['twins','narrow','hop','dive','low','bridge'],
  ['rise','long','single','twins','narrow','arc'],
  ['low','bridge','duo','short','hop','narrow']
]
export class Course{
  constructor(seed=1,trip=null){
    this.seed=seed>>>0
    this.pickups=[]
    this.traps=[]
    this.holes=[]
    this.moves=[]
    this.acts=[]
    this.decks=[]
    this.hoops=[]
    this.springs=[]
    this.id=this.pattern=this.part=0
    this.next=0
    this.trip=trip
    if(trip?.tide)this.next=Infinity
    else if(trip?.trial)buildTrial(this,trip.bike)
    else if(trip)this.chart(trip)
    else this.begin()
    this.extend(0)
  }
  // A leg has a proper finish. Its order puts the requested activity
  // near the start on a retry, so practice never costs a minute of warmup.
  chart({intro,focus,level=0,region=0,order=0}){
    const random=this.rand=rng(this.seed+991*order)
    this.region=region
    if(intro&&!region){
      this.begin()
      while(this.part<7)this.buildNext()
    }else{
      const classic=['sky','chase','surf','post']
      const shuffle=list=>{
        for(let i=list.length-1;i>0;i--){
          const j=floor(random()*(i+1))
          const q=list[i];list[i]=list[j];list[j]=q
        }
        return list
      }
      const preferred=classic.includes(focus)?focus:null
      const remaining=shuffle(classic.filter(k=>k!==preferred))
      // Each trip contains four scored events. Save a place for an active
      // stamp order, the island's signature and occasionally a past port.
      const rule=regions[region].rule
      let local=region>0?rule:null
      if(local){
        const earlier=shuffle(regions.slice(1,region).map(s=>s.rule))
        if(rule==='prism'){
          local=earlier.shift()
          while(remaining.length>1)remaining.pop()
          while(remaining.length+(preferred?1:0)<3)remaining.unshift(earlier.shift())
        }else{
          remaining.pop()
          if(earlier.length&&level>0&&random()<.49)remaining.splice(1,1,earlier[0])
        }
      }
      const show=feature(this.trip)
      let addShow=false
      if(show){
        // Replace a free slot only. A commissioned activity or the first
        // visit to a new island always stays on this delivery.
        for(let i=remaining.length-1;i>=0;i--){
          if(!classic.includes(remaining[i]))continue
          remaining[i]=show
          addShow=true
          break
        }
      }
      const acts=[...classic,...Object.keys(festivals),...Object.keys(shows)]
      const lead=local&&(!this.trip.visited||!this.trip.orderSpec?.start&&random()<.527)
      let first
      if(lead){
        first=local
        if(preferred)remaining.unshift(preferred)
      }else{
        if(local)remaining.splice(floor(random()*2),0,local)
        first=preferred||(focus==='any'||focus==='intro'?remaining.shift():focus)
      }
      if(addShow&&first!==show&&remaining.includes(show)){
        remaining.splice(remaining.indexOf(show),1)
        if(!lead&&!this.trip.orderSpec?.start&&classic.includes(first)&&(this.trip.show<=4||this.trip.dragon)){
          remaining.unshift(first)
          first=show
        }else remaining.splice(lead&&preferred||this.trip.orderSpec?.start?1:0,0,show)
      }
      this.fish(.665,1.567);this.fish(.984,1.592);this.fish(1.301,1.557)
      if(first==='smash'||first==='mixed'){
        this.add('hop',2.994);this.add('arc',4.87)
        this.run(6.285,[1.56,1.56,1.56,1.56],.276,1)
        this.next=8.36
      }else this.next=first==='fork'||first==='high'?4.037:3.092
      const beats=[first]
      const ground=shuffle(['fork','mixed',random()>.51?'spring':'high'])
      for(const act of remaining){
        if(acts.includes(beats[beats.length-1])&&ground.length)beats.push(ground.pop())
        beats.push(act)
      }
      if(ground.length)beats.push(...ground)
      if(!beats.includes('fork'))beats.splice(3,0,'fork')
      this.chartStops=beats
      for(let i=0;i<beats.length;i++){
        const k=beats[i],t=this.next
        const rank=i===0&&level<=1?0:level
        this.part++
        switch(k){
          case 'sky':this.next=this.airshow(t,rank);break
          case 'surf':this.next=this.whales(t,rank);break
          case 'chase':this.next=this.royal(t,rank);break
          case 'post':this.next=this.express(t,rank);break
          case 'spring':this.next=this.springboard(t,1);break
          case 'high':
          case 'smash':this.next=this.breakwater(t);break
          case 'fork':this.next=this.fork(t,rank?1+floor(random()*2):i===0?0:1);break
          default:this.next=shows[k]?program(this,k,t,rank):festivals[k]?section(this,k,t,rank):this.mixed(t,4+floor(random()*2),rank);break
        }
      }
    }
    this.finish=this.next+.227
    this.destination=road(this.finish)
    this.next=Infinity
  }
  begin(){
    // Give immediate feedback all the way up to the first jumping arc.
    for(let i=0;i<6;i++)this.fish(.656+i*.3,1.55)
    this.add('single',3.5)
    if(this.trip?.intro)this.traps[0].training=true
    this.add('arc',5.914)
    this.next=this.fork(8.57,0)+.498
  }
  item(type,t,y){
    return {type,t,y,x:road(t),id:++this.id,off:false}
  }
  fish(t,y,type='fish'){
    this.pickups.push(this.item(type,t,y))
  }
  crab(t,training=false){
    const item=this.item('crab',t,.53)
    if(training)item.training=true
    this.traps.push(item)
  }
  hole(t,d){
    const start=t-d*.5,end=t+d*.5
    this.holes.push({type:'hole',t,start,end,x:road(t),left:road(start),right:road(end),id:++this.id})
  }
  run(t,values,dt,special=-1,kind='gold'){
    for(let i=0;i<values.length;i++){
      this.fish(t+dt*(i-(values.length-1)/2),values[i],i===special?kind:'fish')
    }
  }
  add(pattern,t){
    const n=this.pattern++, heal=n>8&&n%23===10
    const special=heal?'heart':'gold'
    let jumpAt=t-.445, release=.08, difficulty=1, length=0
    switch(pattern) {
      case 'echo':
      case 'reply':
      case 'single':
      case 'hop':
        this.crab(t)
        if(pattern==='hop')this.run(t+.035,[2.15,3.69,4.35,3.81],.238,2,special)
        else this.run(t+.055,[2.25,3.72,4.06,3.38],.23,heal?2:-1,special)
        break
      case 'twins':
        this.crab(t-.071);this.crab(t+.215)
        this.run(t+.19,[2.61,3.9,4.57,4.73,3.87],.222,heal?2:-1,special)
        release=.59;length=.22;break
      case 'duo':
        this.crab(t-.218);this.crab(t+.267)
        this.run(t+.106,[2.7,4.2,4.89,4.55,3.48],.259,2,special)
        jumpAt=t-.585;release=.8;length=.27;break
      case 'short':
      case 'bridge':
      case 'flight':
      case 'long':{
        const d=pattern==='short'?.52:pattern==='bridge'?.76:pattern==='flight'?.897:1.005
        this.hole(t,d)
        this.run(t+.011,[2.52,4.13,4.98,4.82,4.22,3.11],.239,pattern==='short'&&!heal?-1:2,special)
        jumpAt=t-d*.5-.237
        release=d+.342;length=d*.5;break
      }
      case 'low':
        this.traps.push(this.item('puff',t,4.79))
        this.run(t,[1.51,1.51,1.51,1.51,1.51],.212,heal?2:-1,special)
        jumpAt=null
        break
      case 'rise':
        this.traps.push(this.item('puff',t-.623,4.765))
        this.crab(t+.381)
        this.run(t-.128,[1.48,1.49,2.12,3.72,4.193,3.67],.251,4,special)
        jumpAt=t-.066;release=.112;length=.584;difficulty=2;break
      case 'dive':
        this.hole(t-.286,.58)
        this.traps.push(this.item('puff',t+.698,4.874))
        this.run(t,[3.26,4.39,4.42,3.52,1.79,1.5,1.48],.242,2,special)
        jumpAt=t-.792;release=.42;length=.754;difficulty=2;break
      case 'narrow':
        // A tiny hop under a floating puffer is possible. The crab comes first.
        this.crab(t-.28)
        this.traps.push(this.item('puff',t+.485,4.93))
        this.run(t,[3.79,3.45,2.47,1.53,1.53],.244,heal?2:-1,special)
        jumpAt=t-.77;release=.058;length=.495;difficulty=2;break
      case 'arc':
      case 'bonus':
        this.run(t+.03,[2.48,4.18,5.1,4.89,3.53],.264,2,special)
        release=.72;difficulty=0;break
    }
    this.moves.push({pattern,at:t,x:road(t),jumpAt,release,difficulty,serial:n})
    return length
  }
  move(pattern,at,jumpAt=null,release=.08,again=null,hold=.28){
    this.moves.push({pattern,at,x:road(at),jumpAt,release,again,hold,serial:this.pattern++})
  }
  block(t,base=0,high=false){
    const o=this.item('crate',t,base+(high?1.348:.681))
    o.height=high?2.696:1.362
    o.base=base
    this.traps.push(o)
  }
  pad(t,power=15.3){
    const o=this.item('pad',t,.19)
    o.power=power
    this.springs.push(o)
  }
  terrace(a,b,h=HEIGHT,style=0){
    this.decks.push({start:a,end:b,h,style,t:a,left:road(a),right:road(b),id:++this.id})
  }
  fork(t,style){
    // One-way elevated railway. The player can always take the lower road.
    const end=t+4.12
    this.terrace(t,end,HEIGHT,style)
    this.move('fork',t-.121,t-.893,.213,t-.55,.416)
    this.run(t-.33,[2.34,4.23,5.423,6.86,7.497,6.612],.225,4,'gold')
    this.crab(t-.257,this.trip?.intro&&!this.crossing)
    for(let i=0;i<4;i++)this.fish(t+.329+i*.244,1.52)
    for(let i=0;i<4;i++)this.fish(t+.481+i*.253,HEIGHT+1.594,i===2?'gold':'fish')
    const obstacle=t+(style?2.819:2.405)
    if(style===1)this.hole(obstacle,.726)
    else this.block(obstacle,0,false)
    if(style){
      const upper=t+2.076
      const o=this.item('crab',upper,HEIGHT+.531)
      o.base=HEIGHT
      this.traps.push(o)
      this.move('top',upper,upper-.474,.306)
      this.move('under',obstacle,obstacle-(style===1?.62:.491),style===1?.87:.24)
      this.run(upper,[HEIGHT+2.287,HEIGHT+3.429,HEIGHT+4.117,HEIGHT+3.654,HEIGHT+2.572],.212,2,'parcel')
    }else{
      // The top deck is safe. A voluntary hop reaches the parcel at the
      // crest instead of spending the entire bridge watching the game.
      if(this.trip?.intro)this.move('top',obstacle,obstacle-.441,.097)
      this.move('choice',obstacle,obstacle-.491,.24)
      const row=this.trip?.intro?[1.825,3.57,4.571,3.548,1.721]:[1.641,1.854,2.073,1.729,1.553]
      this.run(obstacle,row.map(h=>HEIGHT+h),.262,2,'parcel')
    }
    this.run(obstacle,[2.037,3.467,4.07,3.237,1.851],.245,2,style===1?'heart':'gold')
    if(style)for(let i=0;i<3;i++)this.fish(t+2.814+i*.242,HEIGHT+1.585)
    this.fish(end-.57,HEIGHT+1.799)
    this.fish(end-.32,HEIGHT+1.62)
    this.fish(end-.07,HEIGHT+1.54)
    this.fish(end-.385,1.583)
    this.fish(end-.122,1.616)
    this.run(end+.639,[5.36,3.991,2.762,1.858,1.553],.193)
    if(this.trip&&!this.crossing)return byway(this,t,this.decks[this.decks.length-1],end)
    return end+2.132
  }
  scene(kind,start,duration,n,goal){
    const end=start+duration
    const a={id:++this.id,kind,start,end,t:start,left:road(start),right:road(end),n,goal}
    this.acts.push(a)
    return a
  }
  airshow(t,level){
    const n=level?6:5
    const spacing=level?max(1.153,1.424-.064*level):1.514
    const act=this.scene('sky',t,2.462+spacing*(n-1),n,level?5:3)
    this.hole((t+act.end)*.5,act.end-t-.859)
    const paths=[
      [2.371,4.638,2.91,1.276,4.357,1.883],
      [4.592,1.525,3.626,4.906,1.439,3.773],
      [1.734,3.536,4.557,1.147,4.992,2.146],
      [3.95,2.28,1.231,4.913,2.409,4.716],
      [2.931,1.307,4.893,3.811,1.214,4.39]
    ]
    const heights=paths[this.rand&&!this.trip.intro?floor(this.rand()*paths.length):level%2]
    let target=2.116
    for(let i=0;i<n;i++){
      const s=t+1.583+spacing*i
      const next=heights[i]
      const hoop=this.item('ring',s,next+FLIGHT_CENTER)
      hoop.owner=act.id
      this.hoops.push(hoop)
      if(level&&i>0&&(next<2.11||next>3.981)){
        const o=this.item('puff',s,next>3.981?1.729:6.833)
        o.sky=true
        this.traps.push(o)
      }
      for(let j=1;j<=6;j++){
        const f=j/6,v=lerp(target,next,ramp(.05,.86,f))
        this.fish(s+(f-1)*spacing,v+FLIGHT_CENTER,j===6?'gold':'fish')
      }
      target=next
    }
    this.move('skydive',act.end)
    this.fish(act.end+.654,1.584)
    this.fish(act.end+.91,1.541)
    return act.end+2.155
  }
  royal(t,level){
    const spacing=level?max(1.883,2.31-.103*level):2.386
    const n=5
    const a=this.scene('chase',t,2.948+spacing*(n-1),n,level?4:3)
    const choices=[
      ['jump','low','jump','high','low'],['jump','low','high','jump','high'],
      ['low','jump','jump','low','high'],['jump','high','low','jump','high'],
      ['high','jump','low','high','jump'],['jump','low','high','low','jump']
    ]
    const paths=choices[this.rand&&!this.trip.intro?floor(this.rand()*(level?6:3)):level%2]
    for(let i=0;i<n;i++){
      const s=t+1.992+spacing*i
      const p=paths[i]
      if(p==='low'){
        this.traps.push(this.item('puff',s,4.759))
        this.run(s,[1.562,1.514,1.634,1.514,1.562],.245,2,'letter')
        this.move('low',s)
      }else if(p==='high'){
        this.block(s,0,true)
        this.run(s,[2.4,4.103,5.43,6.908,6.381,5.017,2.927],.213,3,'letter')
        this.move('high',s,s-.825,.222,s-.47,.317)
      }else{
        if(i===2)this.hole(s,.586)
        else this.crab(s)
        this.run(s,[2.153,3.847,4.648,4.439,3.224],.228,2,'letter')
        this.move(i===2?'short':'hop',s,s-.486,.591)
      }
    }
    return a.end+1.932
  }
  express(t,level){
    const n=level?7:6,spacing=max(1.138,1.592-level*.109)
    const a=this.scene('post',t,3.115+(n-1)*spacing+2.028,n,level?6:4)
    this.hole(t+.5*(a.end-t),a.end-t-.511)
    a.posts=[]
    const sequences=[[1,1,-1,1,-1,-1,1],[1,-1,1,1,-1,1,-1],[1,-1,-1,1,1,-1,1],[1,1,-1,-1,1,-1,1]]
    const row=sequences[floor(hash(this.seed+this.part*781)*sequences.length)]
    for(let i=0;i<n;i++){
      const s=t+3.115+spacing*i,side=row[i]
      const o=this.item('post',s,routeHeight(s)+1.893)
      o.side=side
      o.hazard=level>0||i>1
      o.z=side*LANE
      a.posts.push(o)
      for(let j=0;j<3;j++){
        const m=s-(.567-.184*j)*spacing
        const f=this.item(j===2?'gold':'fish',m,routeHeight(m)+2.014)
        f.side=side
        f.z=side*LANE
        this.pickups.push(f)
      }
    }
    this.move('express',t)
    this.move('arrive',a.end)
    this.fish(a.end+.568,1.59)
    this.fish(a.end+.806,1.59)
    this.fish(a.end+1.049,1.59,'gold')
    return a.end+2.741
  }
  whales(t,level){
    const n=level?5:4
    const rand=this.rand||rng(this.seed+this.part)
    const intervals=Array.from({length:n+1},()=>level?max(1.219,1.483-.053*level)+rand()*.382:1.747)
    const start=t-.829,end=t+intervals.reduce((a,b)=>a+b,0)
    const a=this.scene('surf',start,end-start,n,level?4:3)
    a.kick=t
    a.pod=[]
    this.pad(t)
    this.springs[this.springs.length-1].auto=true
    this.hole((t+end)*.5,end-t-.58)
    this.move('pod',t)
    let x=t
    for(let i=0;i<=n;i++){
      const spacing=intervals[i]
      if(i)a.pod.push(this.item('whale',x,.267))
      for(let j=1;j<=5;j++){
        const f=j/6
        const y=2.121+(i===0?4.278:4.716)*4*f*(1-f)
        this.fish(x+spacing*f,y,j===3?(i===n?'parcel':'gold'):'fish')
      }
      x+=spacing
    }
    this.fish(end+.442,1.523)
    this.fish(end+.708,1.58)
    this.fish(end+.976,1.588,level?'gold':'heart')
    this.move('splash',end)
    return end+2.947
  }
  springboard(t,level){
    this.pad(t,16.214)
    this.move('spring',t)
    this.run(t+.626,[1.873,4.452,6.583,7.521,7.02,6.14,4.413],.212,3,level?'parcel':'gold')
    this.hole(t+.829,1.182)
    const p=t+2.967
    this.crab(p)
    this.run(p,[2.581,3.896,4.438,3.997,2.349],.251,2,'heart')
    this.move('hop',p,p-.448,.22)
    return p+2.261
  }
  breakwater(t){
    // A wall of parcels is a reason to save a dash. A double jump also clears it.
    this.block(t,0,true)
    this.block(t+.198)
    this.move('high',t,t-.774,.176,t-.46,.618)
    this.run(t+.056,[2.28,4.01,5.546,6.858,6.39,5.765,4.101],.23,3,'parcel')
    for(let i=0;i<4;i++)this.fish(t+.979+i*.197,1.65)
    return t+2.862
  }
  mixed(t,n,level){
    const set=sets[Math.floor(hash(this.seed+this.part*347)*sets.length)]
    for(let i=0;i<n;i++){
      const pattern=set[i%set.length]
      const length=this.add(pattern,t)
      const delay=max(1.533,2.345-.182*level)
      t+=delay+.513*length+.115*hash(this.pattern+153)
    }
    return t
  }
  buildNext(){
    const i=this.part++,k=i%8,pass=Math.floor(i/8),t=this.next
    switch(k){
      case 0:this.next=this.airshow(t,pass);break
      case 1:this.next=this.mixed(this.breakwater(t),2,pass);break
      case 2:this.next=this.royal(t,pass);break
      case 3:this.next=this.whales(t,pass);break
      case 4:this.next=this.fork(t,1+(pass%2));break
      case 5:this.next=this.mixed(t,4,pass+2);break
      case 6:this.next=this.express(t,pass);break
      case 7:{
        let u=this.mixed(t,2,pass+2)
        u=pass%2?this.springboard(u,1):this.breakwater(u)
        this.next=this.fork(u,2)
        break
      }
    }
  }
  extend(now){
    if(this.next>now+11&&this.trimAfter>now)return
    const grew=this.next<=now+11
    while(this.next<=now+11)this.buildNext()
    if(grew||!this.trimAfter){
      this.pickups.sort((a,b)=>a.t-b.t)
      this.traps.sort((a,b)=>a.t-b.t)
    }
    this.trimAfter=now+.62
    for(const arr of [this.pickups,this.traps,this.holes,this.moves,this.decks,this.acts,this.hoops,this.springs]){
      while(arr.length&&(arr[0].end??arr[0].t??arr[0].at)<now-4.1) arr.shift()
    }
  }
}
