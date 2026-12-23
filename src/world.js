import { createRenderer } from './graphics.js'
import { WebGLRenderTarget,Scene } from 'three'
import { METRES } from './course.js'
import { OceanLife } from './ocean-life.js'
import { Pelican } from './rider.js'
import { DragonEgg } from './dragon-egg.js'
import { Parcel } from './parcel.js'
import { Port } from './port.js'
import { Film } from './film.js'
import { CanvasFilm } from './canvas-film.js'
import { Lens } from './camera.js'
import { Pier,Shadows } from './pier.js'
import { Sky } from './sky.js'
import { Coast } from './coast.js'
import { FestivalArt } from './festival-art.js'
import { Airway } from './airway-art.js'
import { Pod } from './whales.js'
import { GoldWheels } from './trial-art.js'
import { waterline } from './wave-rider.js'
import { TideArt } from './tide-art.js'
import { OrbitArt } from './orbit-art.js'
import { TrickArt } from './acrobat-art.js'
import { ProcessionArt } from './procession-art.js'
import { PostArt } from './octo-art.js'
import { MatchArt } from './match-art.js'
import { SwingArt } from './sling-art.js'
import { Courier } from './relay-art.js'
import { Rival } from './rival.js'
import { Royal } from './royal.js'
import { Route } from './route-art.js'
import { Effects } from './effects.js'
import { clamp,abs,min,max,PI,cos,sin,ramp,lerp,spring,smooth,exp,damped } from './math.js'
import { clearShapes,prepareModel } from './mesh.js'
import { feature } from './parade.js'
import { chooseMeshDensity } from './detail.js'

export class World{
  constructor(canvas,style=0){
    this.canvas=canvas
    const r=this.renderer=createRenderer(canvas)||new CanvasFilm(canvas)
    chooseMeshDensity(r.software)
    r.autoClear=true
    this.lens=new Lens()
    const scene=this.scene=new Scene()
    this.film=r.software?r:new Film(r)
    this.sky=new Sky(this.film.scenery,!r.software,r.software?null:r)
    if(r.software)r.env=this.sky.env
    this.coast=new Coast(this.film.scenery)
    this.pier=new Pier(scene)
    this.port=new Port(scene)
    this.shadow=new Shadows(scene)
    this.life=new OceanLife(scene)
    this.airway=new Airway(scene)
    this.pod=new Pod(scene)
    this.royal=new Royal(scene,this.life)
    this.rival=new Rival(scene)
    this.courier=new Courier(scene)
    this.swing=new SwingArt(scene)
    this.match=new MatchArt(scene)
    this.office=new PostArt(scene)
    this.procession=new ProcessionArt(scene)
    this.tricks=new TrickArt(scene)
    this.orbit=new OrbitArt(scene)
    this.tideArt=new TideArt(scene,!r.software)
    this.wheels=new GoldWheels(scene)
    this.route=new Route(scene)
    this.festivals=new FestivalArt(scene)
    this.rider=new Pelican(scene,style)
    this.effects=new Effects(scene)
    // Let the renderer initialise the boost material on its first draw.
    // Its vertices are all at the origin and the opacity is zero until a
    // real boost. Compiling the program alone leaves first-use work in play.
    this.effects.slip.prime=!r.software
    this.reset()
    this.clock=0
    this.roadShift=0
    this.scenery=0
    this.offset=0
    this.quality=1
    clearShapes()
  }
  reset(){
    this.jump=this.land=this.eat=this.hit=10
    this.pitch=this.wings=this.hot=this.turn=0
    this.end=this.elevate=this.flight=this.surf=0
    this.effects.reset()
    this.shake=0
  }
  stage(kind){
    if(kind==='orbit'&&!this.orbit.wall){
      this.orbit.build()
      if(!this.renderer.software)this.renderer.compile(this.orbit.g,this.lens.camera,this.scene)
    }
    if(kind==='dragon'&&!this.procession.dragon){
      this.procession.prepare()
      if(!this.renderer.software)this.renderer.compile(this.procession.root,this.lens.camera,this.scene)
    }
    if(kind==='acrobat'&&!this.tricks.pairs)this.tricks.build()
  }
  // Route selection is deterministic before the next departure. Use the
  // harbour and score screens to assemble the next visitor in small steps.
  atPort(trip){
    const guest=trip.guest
    if(guest){
      if(this.courier.bike?.id!==guest){
        this.courier.vehicleFor(guest)
        return false
      }
      if(!this.courier.prepare(guest))return false
    }else if(!prepareModel(this.rival))return false
    const kind=feature(trip)
    if(kind==='volley')return prepareModel(this.match)
    if(kind==='octo')return prepareModel(this.office)
    this.stage(kind)
    return true
  }
  start(ride){
    this.reset()
    this.upcoming=[]
    this.offset=this.roadShift
    this.life.caught.length=0
    if(ride?.tide){
      this.tideArt.prepare(ride)
      return
    }
    this.tideArt.echo(null)
    // An instant restart or a daily race can skip the harbour altogether.
    // Keep the heavier vehicle and shader work outside a moving frame.
    for(const act of ride?.course.acts||[]){
      if(act.kind==='volley'&&!this.match.built)this.upcoming.push(this.match)
      else if(act.kind==='octo'&&!this.office.built)this.upcoming.push(this.office)
      else if(act.kind==='race'){
        if(act.guest){
          this.courier.vehicleFor(act.guest)
          this.upcoming.push(this.courier)
        }
        else if(!this.rival.built)this.upcoming.push(this.rival)
      }else this.stage(act.kind)
    }
  }
  event(e,ride){
    switch(e.type){
      case 'hit':this.hit=0;break
      case 'bounce':
      case 'jump':this.jump=0;break
      case 'land':this.land=0;break
      case 'eat':this.eat=0;break
    }
    this.royal.event(e,ride)
    this.life.event(e,ride)
    this.effects.event(e,ride)
  }
  resize(w,h,safe){
    const scale=min(devicePixelRatio||1,2.3,Math.sqrt(2900000/(w*h)))*this.quality
    const renderer=this.renderer
    renderer.setPixelRatio(scale,this.quality)
    renderer.setSize(w,h,false)
    renderer.getDrawingBufferSize(this.sky.env.screenSize.value)
    this.lens.resize(w,h,safe)
    this.film.resize(this.canvas.width,this.canvas.height)
  }
  // Photograph this specific bike, companion and island, without the game
  // HUD, even on a tall screen. The user never sees the temporary camera.
  photo(){
    const w=1060,h=710
    const {renderer,film,rider,sky}=this
    const cpu=renderer.software
    if(!cpu&&renderer.getContext().isContextLost())return null
    const target=cpu?document.createElement('canvas'):new WebGLRenderTarget(w,h,{samples:this.quality>.85?4:0})
    if(cpu){target.width=w;target.height=h}
    const prev={lens:this.lens,phase:rider.phase,blink:rider.head.blink,scene:this.scenery}
    try{
      const lens=this.lens=new Lens()
      lens.resize(w,h)
      lens.portrait={x:.583,y:.512,scale:6.261}
      rider.phase=3.894
      rider.head.blink=1 // Avoid taking the postcard mid-blink.
      film.output=target
      film.resize(w,h)
      sky.env.screenSize.value.set(w,h)
      this.tick(0,{menu:1,reduced:true})
      if(cpu)return target
      renderer.setRenderTarget(null)
      const bytes=new Uint8Array(w*h*4)
      renderer.readRenderTargetPixels(target,0,0,w,h,bytes)
      const c=document.createElement('canvas')
      c.width=w;c.height=h
      const layer=c.getContext('2d'),image=layer.createImageData(w,h)
      const stride=4*w
      for(let i=0;i<h;i++){
        const start=(h-i-1)*stride
        image.data.set(bytes.subarray(start,start+stride),i*stride)
      }
      layer.putImageData(image,0,0)
      return c
    }finally{
      if(!cpu)renderer.setRenderTarget(null)
      this.lens=prev.lens
      rider.phase=prev.phase
      rider.head.blink=prev.blink
      this.scenery=prev.scene
      film.output=null
      film.resize(this.canvas.width,this.canvas.height)
      renderer.getDrawingBufferSize(sky.env.screenSize.value)
      if(!cpu)target.dispose()
    }
  }
  cameraMode(ride,dt){
    const nearby=ride&&(
      ride.course.acts.some(a=>a.kind!=='chase'&&a.start<ride.t+1.95&&a.end>ride.t-.716)||
      ride.course.decks.some(d=>d.start<ride.t+2.493&&d.end>ride.t-.71)||
      ride.course.moves.some(m=>['high','spring'].includes(m.pattern)&&m.at<ride.t+1.802&&m.at>ride.t-1.12)
    )
    this.elevate=spring(this.elevate,nearby?1:0,3.172,dt)
    this.surf=spring(this.surf,ride?.surf?1:0,5.213,dt)
    this.flight=spring(this.flight,ride?.flying||ride?.local&&!ride.act.road?1:0,4.714,dt)
  }
  tick(dt,{ride=null,menu=1,result=0,dress=0,parcel=null,turn=0,reduced=false}={}){
    const {lens,sky,coast,pier,shadow,rider}=this
    const t=this.clock+=dt
    const speed=ride?.dead?.01:ride?ride.speed*ride.clockRate:reduced?0:3.05
    if(!ride)this.roadShift+=speed*dt
    else this.roadShift=this.offset+ride.x
    const travel=ride?ride.x:this.roadShift
    const y=ride?ride.y:0
    this.jump+=dt;this.land+=dt;this.eat+=dt;this.hit+=dt
    const flash=1-ramp(0,.47,this.hit)
    this.hot=spring(this.hot,ride?ride.hot:0,11,dt)
    const hot=this.hot
    this.cameraMode(ride,dt)
    const post=ride?.post
    const feast=ride?.feast?.blend||0
    const sling=ride?.local?.id==='sling'?ride.local:null
    const relay=ride?.local?.id==='relay'?ride.local:null
    const trick=ride?.local?.id==='acrobat'?ride.local:null
    const octo=ride?.local?.id==='octo'?ride.local.blend:0
    const match=ride?.local?.id==='volley'?ride.local.blend:0
    const dragon=ride?.local?.id==='dragon'?ride.local:null
    const orbit=ride?.local?.id==='orbit'?ride.local:null
    const tide=ride?.tide
    let lift=y+(tide?0:hot)*(1.08+.146*sin(t*8))*(1-this.flight)*(post||feast||ride?.surf||ride?.local?0:ride?.base?.42:1)
    const air=ride&&!ride.ground?1:0
    const glide=ride?.gliding?1:0
    const parked=!!dress&&this.focus==='bike'
    const spec=rider.bike.spec
    const raceWin=ride?.act?.kind==='race'?ramp(0,.484,ride.t-ride.pathWinAt)*ramp(0,.97,ride.act.end-ride.t):0
    const crown=max(0,spec.seat[1]-1.419+(rider.head.height-.781)*1.057)
    lens.set({chassis:spec,menu,result,parcel,crown,dress,tide,raceWin,feast,match,dragon:dragon?.blend||0,octo,sling:sling?.blend||0,relay:relay?.blend||0,trick:trick?.blend||0,orbit:orbit?.blend||0,garage:parked?spec:null,time:t,hot,airY:lift,flight:this.flight,elevate:this.elevate,surf:this.surf,post:post?.blend||orbit?.blend||dragon?.blend||0,pace:ramp(0,39,ride?.t||0),hit:flash,reduced,turn},dt)
    if(ride)this.scenery=ride.x*METRES
    else if(!result)this.scenery=0
    sky.update(lens,this.roadShift,t,this.scenery,this.region||0)
    coast.update(lens,this.roadShift,t,sky,reduced)
    if(!reduced)this.effects.weatherLayer(lens,sky,t,this.roadShift)
    pier.g.visible=!tide&&(orbit?ride.t-orbit.a.start<2.061||orbit.a.end-ride.t<2.153:lens.post<.743)
    if(pier.g.visible)pier.tick(travel,ride?ride.course.holes:[],lens,shadow,ride?this.offset:0)
    const ridingSpeed=relay?speed+(abs(relay.pos)<2.65?relay.v*relay.blend:0):speed
    rider.tick(dt,{menu,parked:parked||!!parcel,ride,feast,post:lens.post,preview:dress&&this.focus==='pal'?1:0,speed:ridingSpeed,air,glide,boost:hot,hit:flash,jump:this.jump,land:this.land,eat:this.eat,end:result,turn,detail:!this.renderer.software&&(!ride||feast>.22||menu>.52||this.quality>.86&&lens.wide)})
    this.pitch=spring(this.pitch,air?clamp(ride.vy*.028,-.26,.325):0,15,dt)
    rider.mount.rotation.z=this.pitch+flash*.27*sin(t*15)
    if(tide)lift+=waterline(ride,rider,this.pitch)
    let riderX=relay?relay.pos*relay.blend:sling?.x||0
    if(sling)rider.mount.rotation.z=sling.lean
    if(trick){
      const roll=trick.pitch
      rider.mount.rotation.z=roll
      // Orbit the combined mass of rider and frame, not the rear axle.
      const d=trick.air?.811*ramp(.0,.216,ride.t-trick.air.start)*ramp(.005,.216,trick.air.t-ride.t):0
      lift+=d*(1-cos(roll))
      riderX=d*sin(roll)
    }
    rider.root.position.set(riderX,lift,ride?.z||0)
    rider.root.rotation.x=orbit?.angle||post?.bank||-(ride?.local?.id==='ice'?ride.local.energy*.371:0)
    rider.root.rotation.y=post?-post.bank*.841:0
    if(dragon){
      rider.root.rotation.x=-dragon.bank
      rider.root.rotation.y=-dragon.bank*.625
    }
    if(post||orbit||dragon)rider.head.node.rotation.y*=1-lens.post*.902
    rider.root.scale.setScalar(1)
    rider.root.visible=!parcel?.hatch
    if(parcel?.hatch){
      this.egg??=new DragonEgg(this.scene)
      this.egg.show(parcel,this.effects,reduced)
    }else if(this.egg)this.egg.root.visible=false
    if(parcel&&!parcel.hatch){
      this.parcel??=new Parcel(this.scene)
      this.parcel.show(parcel,rider.root,this.effects,reduced)
    }else if(this.parcel)this.parcel.root.visible=false
    const overGap=ride&&ride.course.holes.some(h=>travel>h.left&&travel<h.right)
    const deck=ride?.course.decks.find(d=>y>=d.h-.08&&travel>=d.left&&travel<=d.right)
    const under=trick&&!trick.air?y+.018:deck?deck.h+.019:overGap?-1.68:.019
    const k=parcel||tide||orbit&&overGap||ride?.flying||feast||post||ride?.surf||ride?.local&&!ride.act.road?0:clamp(1-(lift-under)*.23,.15,1)
    if(parcel){
      const {center,width}=parcel.size
      shadow.put(center,.016,0,width*.732,1.704,.73)
    }
    shadow.put(.227+riderX,under,.095,2.24,.75,.336*k,-.104)
    shadow.put(-.038+riderX,under+.001,-.01,1.98,.376,.35*k)
    if(!overGap&&!tide&&!orbit&&!trick)for(const contact of spec.contacts){
      const {x,r,z,width,runner}=contact
      const fit=rider.bike.assembly
      const extra=fit&&!rider.bike.base.contacts.includes(contact)
      const alpha=extra?ramp(.061,.612,fit.time):1
      shadow.put(x+riderX+(extra?fit.coupling:0),under+.006,z,runner?r*1.17:.227+r*.42,.117+width,.77*k*k*alpha)
    }
    this.tideArt.update(ride,lens,this.effects,dt)
    this.port.tick(ride,lens,this.effects,t)
    this.pod.update(ride,lens,this.effects,shadow)
    this.royal.update(ride,lens,this.effects)
    this.rival.update(ride,lens,shadow,dt)
    this.swing.update(ride,lens,this.effects,reduced)
    this.courier.update(ride,lens,shadow,this.effects,dt,reduced,rider)
    this.match.update(ride,lens,shadow)
    this.office.update(ride,lens,shadow,rider)
    this.procession.update(ride,lens,this.effects,dragon,reduced)
    this.orbit.update(ride,lens,t,reduced)
    this.tricks.update(ride,lens,t,this.effects)
    this.wheels.update(ride,lens,this.effects,reduced)
    this.airway.tick(ride,lens,this.effects,this.life,this.route,sky.env.uNight.value)
    this.festivals.update(ride,lens,t,this.effects,this.route,this.life,this.region,this.roadShift,reduced)
    this.route.update(ride,lens,this.effects,shadow)
    this.life.update(ride,lens,shadow,this.effects,rider,this.rival)
    this.effects.update(dt,t,ride,rider,lens,lift,hot,sky.env.uNight.value,sky.env.uTwilight.value,reduced,parcel)
    shadow.flush()
    lens.close=feast>.34||result>.45
    this.film.draw(lens,this.scene,rider.root,this.quality<.7)
    if(this.upcoming?.length&&ride?.activeTime>.38&&!ride.dead){
      const actor=this.upcoming[0]
      const done=actor===this.courier?actor.prepare(ride.course.crossing.guest):prepareModel(actor)
      if(done)this.upcoming.shift()
    }
    // Queue the invisible gameplay materials after the first menu draw.
    // Waiting for the whale and airway programs on their first visible
    // frame can otherwise swallow the player's input window.
    const renderer=this.renderer
    if(!renderer.software&&!this.prepared&&!renderer.getContext().isContextLost()){
      renderer.compile(this.scene,lens.camera)
      this.prepared=true
    }
  }
}
