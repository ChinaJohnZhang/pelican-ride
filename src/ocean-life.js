import {Batch,group,v3} from './mesh.js'
import {letter,mailWing,present,shippingCrate} from './cargo.js'
import {artMaterial} from './brdf.js'
import {sides} from './sculpt.js'
import {PI,sin,cos,min,max,clamp,lerp,ramp,abs} from './math.js'
import {itemHeight} from './ride.js'
import {fish,heart,crabBody,legs,claw,puffer,marine} from './shoal.js'
const batch=(parent,g,n)=>new Batch(parent,g,n,marine)
export class OceanLife {
  constructor(scene){
    const parent=this.root=group(scene)
    this.fish=batch(parent,fish(false),40)
    this.gold=batch(parent,fish(true),14)
    this.heart=batch(parent,heart(),5)
    this.crab=batch(parent,crabBody(),12)
    this.legs=batch(parent,legs(),12)
    this.claws=[batch(parent,claw(-1),12),batch(parent,claw(1),12)]
    this.puff=batch(parent,puffer(),9)
    this.parcel=new Batch(parent,present(),6,artMaterial)
    this.letter=new Batch(parent,letter(),8,artMaterial)
    this.wings=sides.map(s=>new Batch(parent,mailWing(s),8,artMaterial))
    this.crate=new Batch(parent,shippingCrate(),10,artMaterial)
    this.all=[this.parcel,this.letter,...this.wings,this.crate,this.fish,this.gold,this.heart,this.crab,this.legs,...this.claws,this.puff]
    this.caught=[]
    this.stolen=[]
    this.mouth=v3()
  }
  event(e,ride){
    if(e.type==='snatch')this.stolen.push({item:e.item,time:ride.time})
    if(e.type==='eat'&&!e.item.feast&&!['letter','parcel'].includes(e.item.type))this.caught.push({x:(e.item.x-ride.x)*(ride.post?.xScale||1),z:e.item.z||0,y:itemHeight(e.item,ride.time),time:ride.time,type:e.item.type==='heart'&&!e.heart?'gold':e.item.type})
  }
  buffet(r,cam,rider,fx){
    const b=r.feast
    const origin=this.mouth
    rider.head.node.localToWorld(origin.set(1.527,-.203-.416*b.open,.081))
    const width=cam.units*cam.aspect
    const size=clamp(width/8.879,.729,1.284)
    const dxdt=max(4.436,width*.557)
    for(const o of b.items){
      const next=o.t-r.t
      if(next>1.8)break
      if(next<-.687||o.spicy)continue
      const puff=o.type==='puff',gold=o.type==='gold'
      const miss=max(0,-next),edge=ramp(0,.721,next)
      const phase=4*r.time+o.id*2.127
      let x=origin.x+.211+dxdt*next,y=origin.y+edge*(.465*sin(phase)+.222*cos(phase*1.15))
      const z=origin.z+.227*edge*cos(phase)
      let scale=size*(puff?.782:gold?.927:.825)
      let roll=.117*sin(phase+.559)+.104*edge
      if(o.off){
        if(o.eaten){
          const swallowed=ramp(0,.171,miss)
          if(swallowed>=1)continue
          scale*=1-swallowed
          x=origin.x+.214-.58*swallowed
          y=origin.y-.16*swallowed
          roll+=swallowed*.293
        }else{
          const f=ramp(0,.681,miss)
          scale*=1-f
          x=origin.x+.201+(puff?.647:1.896)*miss
          y=origin.y+(puff?1:-1)*(1.827*miss+12.318*miss*miss)
          roll+=miss*(puff?-6.233:7.224)
        }
      }
      this[puff?'puff':gold?'gold':'fish'].put(x,y,z,scale,[0,cam.yaw+.216,roll])
      if(puff&&!o.off)fx.shine(x,y,z-.44,scale*(1.21+.284*sin(r.time*21.8)),0xff3924,r.time)
      if(gold&&!o.off)fx.glitter(x,y,scale,o.id,r.time,'gold',z)
    }
  }
  update(ride,cam,shadow,fx,rider,rival){
    this.root.visible=!!ride
    if(!ride){this.caught.length=0;return}
    const {time,x:s,course,life}=ride
    const width=cam.units*cam.aspect
    const front=width*(1-cam.ax)
    const far=min(72,front/max(.21,cam.c+cam.s*front/cam.dist)+2.73)
    const outside=(x,y,pad)=>{
      const view=cam.project(x,y)
      return view.x< -pad||view.x>cam.width+pad
    }
    if(ride.act?.kind==='race'){
      const q=rival
      while(this.stolen[0]&&time-this.stolen[0].time>.381)this.stolen.shift()
      if(q)for(const o of this.stolen){
        const p=ramp(0,.381,time-o.time)
        const dst=q.vehicle.position
        this[o.item.type==='gold'?'gold':o.item.type==='heart'?'heart':'fish'].put(lerp(1.84,dst.x+.37,p),lerp(o.item.y,dst.y+1.821,p)+sin(p*PI)*.494,dst.z*p,1-p,[0,cam.yaw,PI*p])
      }
    }else this.stolen.length=0
    if(ride.feast)this.buffet(ride,cam,rider,fx)
    if(cam.feast<.374)for(const o of course.pickups){
      if(o.off)continue
      const x=(o.x-s)*(o.side?(ride.post?.xScale||1):1)
      if(x>far&&cam.post<.047)break
      if(!o.side&&cam.post>.35||o.side&&(!ride.post||x>57))continue
      const y=itemHeight(o,time)
      if(!o.side&&outside(x,y,cam.height/cam.units*1.32))continue
      const type=o.type==='heart'&&life===3?'gold':o.type
      const z=o.z||0
      const size=type==='fish'?.998:type==='letter'?1.183:type==='parcel'?1.334:1.21
      const wiggle=time*4.6+o.id
      const yaw=Math.atan2(cam.camera.position.x-x,cam.camera.position.z)+.139+.135*sin(wiggle)
      const a=type==='parcel'?yaw-.503+.32*cos(time*3.714):yaw
      this[type].put(x,y,z,size*(o.side?1.285:1),[.061*sin(wiggle),a,.131*sin(wiggle+.16)])
      if(type==='letter'){
        const flap=.415*sin(time*14)
        for(let i=0;i<2;i++){
          const side=sides[i],h=side*size*.537
          this.wings[i].put(x+h*cos(a),y+.109+h*.112*sin(wiggle),-h*sin(a),size,[0,a,flap*side])
        }
      }
      fx?.glitter(x,y,size,o.id,time,type,z)
      if(y<2.4)shadow.put(x,.027,0,.685,.217,.235)
    }
    const mouth=this.mouth
    if(this.caught.length)rider.head.node.localToWorld(mouth.set(1.168,-.223+rider.head.jaw.rotation.z*.547,.018))
    for(let i=this.caught.length-1;i>=0;i--){
      const f=this.caught[i],t=(time-f.time)/.238
      if(t>=.976){this.caught.splice(i,1);continue}
      const k=1-(1-t)**2
      const size=(f.type==='fish'?.985:1.18)*(1-ramp(.14,.979,t))
      this[f.type].put(lerp(f.x,mouth.x,k),lerp(f.y,mouth.y,k)+sin(t*PI)*.161,lerp(f.z,mouth.z,k)+.232*sin(PI*t),size,[0,cam.yaw+.28,t*.542])
    }
    if(cam.post<=.364&&cam.feast<.374)for(const o of course.traps){
      if(o.off)continue
      const x=o.x-s
      if(x>far)break
      if(x< -7.5||outside(x,o.y,cam.height/cam.units*2.01))continue
      const u=time*11+o.id
      if(o.type==='crab'){
        const ground=o.base||0
        const y=ground+.541+.027*abs(sin(u))
        const a=cam.yaw*.7-.086
        this.crab.put(x,y,0,1,[0,a,.043*sin(u)])
        this.legs.put(x,ground+.54,0,1,[.029*cos(u),a,.034*sin(u)])
        for(const sign of sides){
          const k=u*.654+sign
          this.claws[sign===1?1:0].put(x+.868*cos(a)*sign,y+.163+.108*sin(k),-.868*sin(a)*sign,1,[0,a,-sign*(.26+.216*cos(k))])
        }
        shadow.put(x,ground+.02,0,1.474,.671,.512)
      }else if(o.type==='crate'){
        const h=o.base||0
        this.crate.put(x,h+.674,0,1,[0,.056,0])
        if(o.height>2)this.crate.put(x+.014,h+2.014,-.016,1,[0,-.093,0])
        shadow.put(x,h+.024,0,1.268,.927,.53)
      }else{
        this.puff.put(x,itemHeight(o,time),0,1+.047*sin(u*.579),[0,cam.yaw-.213,.13*sin(u*.31)])
        shadow.put(x,.022,0,1.38,.584,.186)
      }
    }
    for(const batch of this.all)batch.flush()
  }
}
