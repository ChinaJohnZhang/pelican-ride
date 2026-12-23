import {group,prepareModel,v3} from './mesh.js'
import {Bicycle} from './bike.js'
import {Leg} from './plumage.js'
import {Model,paint,artTwo,brass,cream,leather,gold,white} from './brdf.js'
import {sides,loftXYZ,plume} from './sculpt.js'
import {disc,ivory,scarlet,beam} from './vehicles/rig.js'
import {sin,cos,atan2,hypot,max,min,lerp,ramp,clamp} from './math.js'
import {railHeight} from './relay.js'

const teal=paint(0x076789,.392,'down'),sea=paint(0x09bebb,.378,'down')
const ice=paint(0x69f8e4,.318,'satin'),blue=paint(0x0c479c,.41,'down')
const ink=paint(0x092347,.312),eyeball=paint(0x0e0d24,.087,'glass')
const fruit=paint(0xf77b17,.384,'down'),orange=paint(0xffac25,.358)
const cherry=paint(0xf3371b,.466,'cloth'),golden=paint(0xffe34a,.21,'satin',.356)
const jade=paint(0x45fbe3,.216,'satin',.596)

// The island courier is a kingfisher with an angular bill, a swept crest,
// bright electric-blue coverts and an orange bib. The legs follow the same
// 3D crank joints as the player's legs on all 17 vehicles.
function head(parent){
  const b=new Model()
  b.egg(teal,-.116,.014,0,.723,.638,.583,null,22)
  b.egg(sea,-.078,.183,0,.677,.497,.58,null,19)
  b.egg(cream,.032,-.223,0,.647,.419,.535,null,19)
  for(const s of sides){
    const z=s*.46
    b.egg(ink,.053,.022,z,.516,.307,.144,.143,17)
    b.egg(white,.157,.03,.561*s,.272,.255,.082,-.119,16)
    b.egg(eyeball,.208,.029,.623*s,.183,.212,.059,-.039,16)
    b.egg(beam,.238,.113,.677*s,.049,.053,.017,null,9)
    b.egg(beam,.163,-.047,.676*s,.023,.023,.019,null,7)
    b.egg(fruit,-.308,-.081,.506*s,.199,.117,.076,.321,11)
    b.egg(ice,-.196,.292,.52*s,.226,.043,.071,.043,11)
    for(let j=0;j<3;j++)b.egg(cream,.162+j*.076,-.235,.536*s,.022,.019,.022,0,7)
  }
  loftXYZ(b,ink,'x',[[.354,-.106,0,.032,.066],[.591,-.095,0,.145,.282],
    [.893,-.089,0,.114,.217],[1.187,-.116,0,.076,.148],[1.561,-.14,0,.009,.017]],13,3)
  loftXYZ(b,fruit,'x',[[.308,-.264,0,.007,.048],[.564,-.237,0,.129,.248],
    [.867,-.214,0,.087,.18],[1.293,-.171,0,.039,.081],[1.505,-.157,0,.006,.007]],13,3)
  for(const s of sides){
    b.egg(orange,.527,-.197,.218*s,.118,.047,.038,.319,8)
    b.pipe(teal,[[.493,-.013,.219*s],[.69,-.014,.196*s],[1.126,-.083,.137*s]],.016,9,5)
  }
  for(let j=0;j<4;j++){
    const k=.147*j
    plume(b,[ice,sea,teal,blue][j],[
      [-.029,.522-k,0,.151,.311],[-.326,.552-k,0,.217,.436],
      [-.819,.461-k*.82,0,.145,.269],[-1.317+.117*j,.676-k*1.299,0,.006,.022]
    ],{steps:13,ribs:9})
  }
  // A little yellow dispatch cap with a red lacquer button.
  b.egg(orange,.004,.544,0,.557,.361,.516,null,17)
  b.egg(golden,.396,.594,0,.508,.067,.565,-.107,14)
  b.egg(cherry,.031,.903,0,.082,.047,.082,0,9)
  for(const s of sides){
    b.pipe(cream,[[.051,.872,0],[.11,.772,.338*s],[.152,.593,.466*s]],.019,10,5)
    disc(b,ink,.005,.656,.501*s,.148,.047,15)
    disc(b,gold,.005,.656,.538*s,.106,.051,10)
    b.box(white,.005,.656,.571*s,.122,.077,.024,null,.01)
  }
  return b.build(parent,0,0,0,artTwo)
}
function body(parent){
  const b=new Model()
  b.egg(blue,-.097,.026,.027,.761,.678,.512,.463,19)
  b.egg(teal,-.026,.141,0,.688,.694,.531,.124,16)
  b.egg(fruit,.126,.116,0,.632,.618,.496,.166,18)
  b.egg(cream,.302,.396,0,.462,.466,.403,.427,16)
  for(let i=0;i<4;i++){
    const z=.127*(i-1.5)
    plume(b,i%2?ice:sea,[[-.217,-.139,z,.148,.136],[-.642,-.233,z,.152,.122],
      [-1.062,-.137,z*1.34,.136,.089],[-1.684+.122*i,.185-.083*i,z*1.841,.006,.014]],
      {steps:12,ribs:8})
  }
  // Mail saddlebag with a buckle, an envelope and two brass rivets.
  b.box(leather,-.623,.335,0,.518,.516,.802,.426,.08)
  b.box(cherry,-.614,.465,0,.613,.368,.853,.426,.077)
  for(const s of sides){
    b.box(cream,-.604,.443,.435*s,.329,.172,.041,.421,.021)
    b.egg(gold,-.602,.434,.472*s,.052,.052,.021,0,10)
    b.pipe(brass,[[-.83,.512,.206*s],[-.37,.483,.451*s],[.381,.26,.372*s]],.051,13,6)
    b.egg(orange,-.064,.506,.262*s,.366,.138,.18,-.215,10)
  }
  b.ring(cherry,.128,.579,0,.427,.115,[1.417,-.219,.071],25,8)
  b.egg(cherry,-.374,.612,.095,.171,.147,.153,null,13)
  return b.build(parent,0,0,0,artTwo)
}
function flipper(parent,s){
  const b=new Model()
  for(let i=0;i<4;i++){
    const q=i*.129,x=1.183-i*.079
    plume(b,[sea,teal,blue,ink][i],[
      [-.193,.087-.5*q,0,.053,.077],[.138,.163-q,0,.174,.133],
      [.617-.036*i,.129-q,.044*s,.164,.107],[x,.042-.497*q,.069*s,.013,.026]
    ],{steps:11,ribs:7})
    b.egg(i%2?cream:ice,.197+q,.142-q,.151*s,.112,.036,.037,.267,8)
  }
  return b.build(parent,0,0,0,artTwo)
}
function gift(parent){
  const b=new Model()
  b.box(cherry,0,-.119,0,.671,.516,.558,null,.071)
  b.box(scarlet,0,.106,0,.748,.182,.637,null,.034)
  b.box(golden,0,-.056,0,.127,.656,.669,null,.012)
  b.box(orange,0,.009,0,.777,.104,.659,null,.021)
  for(const s of sides){
    b.pipe(golden,[[0,.241,0],[s*.202,.398,0],[s*.288,.318,0],[s*.207,.223,0],[0,.241,0]],.038,12,6)
    b.egg(gold,.264*s,-.183,.291,.032,.032,.024,null,8)
  }
  b.egg(ivory,0,.231,0,.081,.097,.086,0,10)
  return b.build(parent)
}
function arrow(parent,s){
  const b=new Model()
  for(let i=0;i<2;i++){
    const x=s*i*.24
    for(const k of sides){
      b.rod(ink,[x,-.253*k,-.056],[x+s*.168,0,-.056],.1,.107,8)
      b.rod(golden,[x,-.253*k,0],[x+s*.168,0,0],.074,.074,8)
    }
  }
  return b.build(parent)
}

export class Courier{
  constructor(parent){
    this.root=group(parent)
    this.root.visible=false
    this.vehicle=group(this.root)
    this.vehicle.scale.setScalar(.862)
    this.phase=1
  }
  *parts(){
    const vehicle=this.vehicle
    this.torso=body(vehicle)
    yield
    this.face=head(vehicle)
    yield
    this.wings=sides.map(s=>flipper(vehicle,s))
    yield
    this.legs=sides.map(s=>new Leg(vehicle,s,true))
    this.mouth=v3()
    yield
    this.present=gift(this.root)
    this.throw=gift(this.root)
    this.arrows=sides.map(s=>arrow(this.root,s))
    yield
    const b=new Model()
    b.box(ink,0,0,0,1.332,.225,.216,0,.071)
    b.box(orange,0,.068,.096,1.213,.046,.113,0,.017)
    for(let i=-2;i<=2;i++)b.box(i%2?jade:beam,.213*i,-.037,.108,.133,.061,.022,.297)
    for(const s of sides)disc(b,brass,.534*s,.023,.021,.176,.089,9)
    this.trolley=b.build(this.root)
    const line=new Model()
    line.cyl(ink,0,-.5,0,.047,.049,1,null,8)
    line.cyl(brass,0,-.906,0,.066,.066,.188,null,10)
    this.cable=line.build(this.root)
  }
  vehicleFor(guest){
    if(!this.bike)this.bike=new Bicycle(this.vehicle,guest)
    else if(this.bike.id!==guest)this.bike.set(guest)
  }
  prepare(guest,immediate=false){
    if(!prepareModel(this,immediate))return false
    this.vehicleFor(guest)
    if(!this.bike.tuned)this.bike.tuned=true
    return true
  }
  pedal(t,dt,speed,x,drop,shadow){
    const spec=this.bike.spec,seat=spec.seat
    const phase=this.phase-=dt*(speed*.733+.701)*spec.drive
    const bob=.045*sin(phase*2)
    this.bike.update(dt,phase,t,{speed,menu:0})
    this.vehicle.position.set(x,railHeight,-.203)
    for(const leg of this.legs)leg.update(phase,bob,spec)
    const bx=seat[0]+.121,by=seat[1]+.516+bob,tilt=spec.lean+.018*sin(phase)-drop*.124
    this.torso.position.set(bx,by,0)
    this.torso.rotation.z=tilt
    this.face.position.set(bx+.243-.762*sin(tilt),by+.961+.027*cos(t*5.6),0)
    this.face.rotation.set(.012*sin(phase),-.391-.16*drop,-.105+.052*cos(t*4.418)-.263*drop,'YXZ')
    for(let i=0;i<2;i++){
      const s=sides[i],w=this.wings[i]
      w.position.set(bx-.111,by+.15,s*.458)
      const dx=spec.hands[0]-w.position.x,dy=spec.hands[1]-w.position.y,dz=s*spec.hands[2]-w.position.z
      const lift=i===1?drop:0
      w.rotation.set(.016,-atan2(dz,dx)-.542*s*lift,atan2(dy,dx)+.681*lift,'YXZ')
      w.scale.x=hypot(dx,dy,dz)/1.142
    }
    shadow.put(x,railHeight+.013,-.572,1.94,.584,.387)
  }
  update(r,cam,shadow,fx,dt,reduced,rider){
    const a=r?.course.crossing
    const m=r?.local
    this.root.visible=m?.id==='relay'
    if(a?.decided&&a.kind==='relay'&&r.t>=a.start-2.191&&r.t<a.end){
      this.prepare(a.guest,true)
    }
    if(!this.root.visible)return
    const t=r.t,age=t-a.start,out=a.end-t
    const intro=1-ramp(.041,.951,age),exit=1-ramp(.141,1.063,out)
    const x=m.aim+(intro+exit)*(cam.units*cam.aspect*.65+4)
    const receipt=t-m.last
    const speed=max(2,r.speed+clamp((x-(this.lastX??x))/max(.001,dt),-6,9))
    this.lastX=x
    const pulse=m.caught?1-ramp(.083,.41,receipt):0
    this.pedal(r.time,dt,speed,x,pulse,shadow)
    this.trolley.position.set(x,railHeight-.34,.136)
    const o=m.current
    this.present.visible=this.cable.visible=!!o
    if(o){
      const ready=ramp(o.open-.403,o.open,t)
      const visible=min(ramp(.517,.827,age),ramp(.359,.611,receipt))
      this.present.scale.setScalar((.851+.239*ready)*visible)
      const y=railHeight-.95-.353*ready
      this.present.position.set(x,y,.41)
      this.cable.position.set(x,railHeight-.318,.391)
      this.cable.scale.y=(railHeight-.318-y-.324*this.present.scale.x)*visible
      this.present.rotation.set(0,.317+.374*sin(2.1*t),reduced?0:.158*sin(6.21*t))
      if(visible>.18)fx.dispatch(m,x,y,ready,visible,r.time)
      for(let i=0;i<2;i++){
        const k=this.arrows[i],s=sides[i]
        k.visible=visible>.66&&s*(o.position-m.pos)>m.radius
        k.position.set(m.pos+s*1.208,4.178,.736)
        k.scale.setScalar(.764+.087*sin(t*9))
      }
    }else for(const k of this.arrows)k.visible=false
    this.throw.visible=receipt<.443
    if(this.throw.visible){
      const f=ramp(.014,.438,receipt)
      const mouth=this.mouth
      rider.head.node.localToWorld(mouth.set(1.468,-.225,.11))
      const tx=m.caught?lerp(m.lastX,mouth.x,ramp(0,.851,f)):m.lastX-3.681*f
      const ty=m.caught?lerp(railHeight-1.303,mouth.y,f*f):railHeight-1.303-4.314*f*f
      this.throw.position.set(tx,ty,.56+.305*f)
      this.throw.rotation.set(0,.729+f*4,f*(m.caught?1.323:-2.82))
      this.throw.scale.setScalar(1.084*(1-f*f))
    }
  }
}
