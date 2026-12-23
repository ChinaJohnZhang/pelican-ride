import {fit,shadows} from './vehicles/rig.js'
import {Assembly} from './vehicles/assembly.js'
import {trophy} from './vehicles/trophies.js'
import {builders} from './vehicles/fleet.js'
import {saucer} from './vehicles/saucer.js'
import {bikes} from './collection.js'
import {Model,paint,brass,steel,gold,bronze,rim,aged,leather,hide,seam,cream,white,thread,charcoal,artMaterial,artTwo} from './brdf.js'
import {axisZ,sides,loftXYZ,sweep} from './sculpt.js'
import {group,mesh,disposeTree,clearShapes} from './mesh.js'
import {TAU,PI,sin,cos,min,max,abs,lerp,ramp,mod} from './math.js'

export const R=.595, rear=-1.134, front=1.148, crX=-.139, crY=.587, crank=.282
const tyre=paint(0x211f25,.739,'rubber'),wall=paint(0xffebbf,.664,'rubber'),spoke=paint(0xbfc2b8,.46,'metal'),steelBlue=paint(0x416063,.289,'metal')
const enamel=paint(0x078486,.269), bright=paint(0x15bcbc,.258),jade=paint(0x085e68,.26,'metal')
const glow=paint(0xffedac,.171,'satin',.825),filament=paint(0xfffcdd,.15,'satin',1)
const seat=paint(0x7d3b21,.46,'hide'), trim=paint(0xd07935,.536,'hide')
function buildWheel(){
  const b=new Model()
  b.ring(tyre,0,0,0,R-.064,.064,null,60,14)
  b.ring(rim,0,0,0,.469,.029,null,58,7)
  for(const sign of sides){
    b.ring(wall,0,0,.043*sign,.494,.025,null,60,8)
    b.ring(thread,0,0,.061*sign,.505,.007,null,60,5)
    b.ring(aged,0,0,.045*sign,.468,.011,null,56,6)
    b.ring(steel,0,0,.04*sign,.452,.016,null,58)
    b.ring(brass,0,0,.039*sign,.439,.0065,null,56,5)
    b.ring(tyre,0,0,.059*sign,.549,.005,null,56,5)
    b.cyl(aged,0,0,.051*sign,.051,.051,.033,axisZ,12)
    b.cyl(gold,0,0,.062*sign,.071,.071,.017,axisZ,16)
  }
  b.cyl(steelBlue,0,0,0,.041,.041,.193,axisZ,14)
  for(let i=0;i<24;i++){
    const t=i*TAU/24,sg=i%2?1:-1,a=t+sg*.896
    b.rod(spoke,[.057*cos(a),.057*sin(a),sg*.054],[.452*cos(t),.452*sin(t),-.014*sg],.0049,.0057,5)
    b.rod(bronze,[.423*cos(t),.423*sin(t),-.011*sg],[.451*cos(t),.451*sin(t),-.013*sg],.0095,.0095,5)
  }
  b.rod(brass,[.398,0,0],[.44,0,0],.01,.011,6)
  b.egg(tyre,.391,0,0,.014,.012,.013,0,7)
  return b.geometry()
}
function fender(b,x,start,end){
  const arc=end-start
  // Rolled enameled fenders, a fine brass trim on both shoulders.
  b.grid(enamel,10,37,(u,v)=>{
    const a=start+arc*v,b=(u-.5)*PI*.91
    const rad=.586+.106*cos(b)
    return [x+rad*cos(a),R+rad*sin(a),.107*sin(b)]
  },true)
  for(const s of sides){
    b.ring(s===1?gold:aged,x,R,s*.098,.626,.008,start,33,5,arc)
    b.ring(brass,x,R,s*.069,.67,.006,start,34,5,arc)
    const a=x>0?end-.16:start+.232
    b.rod(steelBlue,[x,R,s*.113],[x+.641*cos(a),R+.641*sin(a),s*.105],.0095,.0095,6)
  }
}
function frame(b){
  const C=[crX,crY,0],S=[-.456,1.403,0]
  b.rod(enamel,C,[-.411,1.293,0],.052,.058,15)
  b.rod(gold,[-.383,1.214,0],[-.409,1.291,0],.066)
  b.rod(steel,[-.418,1.29,0],S,.037)
  b.rod(jade,C,[-.207,.765,0],.061)
  b.pipe(enamel,[[.925,1.106,0],[.69,.939,0],[.386,.654,0],[.222,.582,0],C],.057,22,12)
  b.pipe(bright,[[.835,1.377,0],[.561,1.226,0],[.298,.895,0],[.134,.755,0],[-.094,.726,0],[-.203,.736,0]],.047,23,12)
  b.pipe(brass,[[.823,1.384,.046],[.549,1.233,.046],[.286,.903,.046],[.122,.762,.046],[-.108,.734,.046],[-.196,.742,.046]],.006,22,5)
  b.rod(enamel,[.946,1.087,0],[.794,1.494,0],.073,.076)
  b.rod(gold,[.958,1.068,0],[.934,1.14,0],.084,.079)
  b.rod(bronze,[.825,1.425,0],[.794,1.492,0],.079,.08)
  b.rod(steelBlue,[.797,1.492,0],[.746,1.633,0],.044,.044,12)
  b.rod(gold,[.785,1.492,0],[.781,1.519,0],.063,.062,12)
  b.rod(gold,[.889,1.226,0],[.872,1.267,0],.076,.077)
  b.ring(brass,.873,1.263,.075,.032,.009,null,18,6)
  fender(b,front,.682,3.134)
  fender(b,rear,.393,2.86)
  for(const s of sides){
    const z=s*.113
    b.rod(enamel,[rear,R,z],[crX,crY,z*.67],.029,.035,10)
    b.rod(enamel,[rear,R,z],[-.39,1.244,z*.25],.027,.032,10)
    b.pipe(enamel,[[.932,1.13,z*.21],[.975,1.006,z],[1.017,.746,z],[front,R,z]],.039,12,10)
    b.pipe(gold,[[.957,1.068,z*.662],[.975,1.006,z*1.32],[1.017,.746,z*1.329],[front,R,z*1.23]],.006,12,5)
    for(const x of [front,rear]){
      b.cyl(jade,x,R,z,.058,.058,.04,axisZ,10)
      b.cyl(brass,x,R,z*1.199,.059,.059,.027,axisZ,14)
      b.cyl(bronze,x,R,z*1.373,.038,.038,.03,axisZ,6)
      b.cyl(gold,x,R,z*1.564,.021,.021,.027,axisZ,10)
    }
  }
}
function bars(b){
  b.pipe(brass,[[.601,1.778,-.566],[.649,1.769,-.302],[.711,1.724,-.194],[.759,1.65,-.084],[.759,1.65,.085],[.711,1.724,.195],[.649,1.769,.302],[.601,1.778,.566]],.032,34,10)
  b.cyl(bronze,.758,1.647,0,.056,.056,.103,axisZ,15)
  b.egg(gold,.744,1.69,0,.04,.033,.041,0,12)
  for(const s of sides){
    b.rod(hide,[.661,1.765,s*.316],[.598,1.777,s*.574],.065,.059,12)
    for(let i=0;i<9;i++)b.ring(i%8===0?brass:leather,.66-i*.00754,1.766+i*.0015,s*(.32+i*.032),.06,.009,[0,-.203*s,-.057],13,5)
    b.egg(bronze,.598,1.779,s*.583,.052,.056,.02)
    b.egg(gold,.598,1.779,s*.601,.029,.029,.011)
  }
  b.pipe(tyre,[[.659,1.721,.282],[.848,1.607,.247],[.97,1.465,.182],[.983,1.281,.116],[.95,1.106,.064]],.009,17,6)
  b.cyl(aged,.771,1.775,.185,.057,.051,.112,null,12)
  b.cyl(brass,.77,1.813,.19,.122,.124,.026,null,16)
  b.egg(gold,.77,1.837,.19,.128,.101,.128,null,22)
  b.cyl(rim,.77,1.933,.19,.027,.031,.028)
  b.egg(brass,.77,1.955,.19,.025,.02,.025)
  b.rod(aged,[.776,1.837,.068],[.851,1.89,.017],.014,.016,8,true)
  b.rod(steelBlue,[.9,1.257,0],[1.118,1.449,0],.035)
  b.egg(steelBlue,1.079,1.465,0,.209,.157,.155,.093,22)
  b.ring(aged,1.197,1.489,0,.137,.023,[0,PI/2,.096,'ZYX'],30,8)
  b.ring(gold,1.208,1.49,0,.134,.017,[0,PI/2,.096,'ZYX'],30,8)
  b.egg(glow,1.214,1.492,0,.04,.119,.119,.108,17)
  b.egg(filament,1.25,1.494,0,.015,.066,.068,.108,14)
  for(const i of [-1,0,1]){
    const k=i*.059
    b.rod(brass,[1.25,1.391,k],[1.249,1.59,k],.0048,.0048,4)
  }
}
function luggage(b){
  // The little leather mail pouch on the rear rack is part of the bike.
  for(const s of sides){
    b.rod(rim,[rear,R,.116*s],[-1.431,1.322,.108*s],.015,.015,6)
    b.rod(bronze,[rear,R,.116*s],[-.959,1.326,.108*s],.014,.014,6)
    b.rod(steelBlue,[-1.56,1.331,.121*s],[-.439,1.314,.121*s],.023,.023,7,true)
  }
  b.box(aged,-1.203,1.339,0,.719,.05,.326,0,.023)
  b.box(leather,-1.182,1.504,0,.61,.319,.333,-.015,.065)
  b.box(hide,-1.182,1.614,0,.618,.212,.355,-.015,.071)
  b.box(seam,-1.182,1.516,.172,.534,.016,.017,0,.007)
  for(let i=0;i<23;i++)b.box(trim,-1.45+.023*i,1.537,.18,.012,.004,.008)
  for(const ss of sides){
    const x=-1.185+.166*ss
    b.box(seam,x,1.534,0,.072,.359,.366,0,.03)
    b.box(trim,x,1.522,.188,.049,.282,.018,.021,.009)
    b.box(brass,x,1.53,.204,.083,.088,.026,null,.009)
    b.box(seam,x,1.53,.219,.06,.063,.009)
    b.rod(gold,[x,1.489,.231],[x,1.547,.231],.006,.006,6)
    b.cyl(gold,x,1.432,.2,.01,.01,.012,axisZ,6)
  }
  b.box(aged,-1.534,1.284,.006,.096,.069,.102,-.074,.022)
  b.egg(paint(0xfb4123,.14,'glass'),-1.577,1.286,.006,.03,.044,.048)
}
function driveFrame(b){
  b.cyl(rim,crX,crY,0,.086,.086,.258,axisZ,20)
  b.cyl(steelBlue,crX,crY,.139,.178,.178,.028,axisZ,27)
  b.ring(bronze,rear,R,.177,.084,.016,null,24,7)
  b.ring(rim,crX,crY,.176,.202,.021,null,32,7)
  for(const s of sides){
    b.rod(rim,[rear,R+s*.091,.165],[crX,crY+s*.207,.165],.016,.016,7)
    for(let i=0;i<26;i++){
      const k=i/26
      const x=lerp(rear,crX,k),y=lerp(R+s*.091,crY+s*.207,k)
      b.box(i%2?bronze:aged,x,y,.178,.032,.016,.012,s*.098)
    }
  }
}
function pedal(parent,sign){
  const b=new Model()
  b.box(aged,0,.013,0,.254,.084,.214,null,.017)
  b.box(steel,0,-.014,sign*.086,.257,.056,.018,null,.009)
  b.box(paint(0xffa41e,.34,'satin',.21),0,-.01,sign*.097,.161,.028,.012,.0,.007)
  b.cyl(brass,0,0,.112*sign,.017,.017,.01,axisZ,8)
  b.box(rim,0,.045,0,.194,.041,.196,null,.014)
  for(const n of [-2,-1,0,1,2])b.box(bronze,n*.045,.059,0,.019,.021,.193)
  return b.build(parent)
}
function gears(radius,stance){
  const g=new Model(),d=stance-.338
  if(d>.006)g.cyl(rim,0,0,0,.072,.068,2*(d+.223),axisZ,12)
  g.ring(steel,0,0,d+.193,.191,.018,null,34,8)
  g.ring(gold,0,0,d+.205,.172,.017,null,34,7)
  g.ring(aged,0,0,d+.203,.056,.015,null,21,6)
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    g.rod(brass,[.059*cos(a),.059*sin(a),d+.201],[.179*cos(a),.179*sin(a),d+.201],.025,.022,8)
  }
  for(const s of sides){
    g.rod(steel,[0,0,(d+.224)*s],[radius*s,0,(d+.236)*s],.034,.026,9,true)
    g.cyl(rim,radius*s,0,s*(d+.279),.023,.023,.113,axisZ,10)
    g.cyl(brass,0,0,(d+.24)*s,.047,.047,.048,axisZ,12)
    g.cyl(aged,0,0,(d+.275)*s,.026,.026,.03,axisZ,6)
  }
  return g
}
class Classic {
  constructor(parent){
    this.spec=fit({
      contacts:[rear,front].map(x=>({x,r:R,y:R,z:0,width:.077})),
      shadow:[[-1.18,1.536,0,.613,.366,.346]]
    })
    this.joints=[]
    const wheel=buildWheel()
    this.wheels=[rear,front].map(x=>mesh(parent,wheel,x,R,0,artMaterial))
    const b=new Model()
    frame(b);bars(b);luggage(b);driveFrame(b)
    loftXYZ(b,seat,'x',[[-.797,1.419,0,.001,.059],[-.73,1.426,0,.091,.194],[-.588,1.414,0,.095,.222],[-.393,1.414,0,.074,.183],[-.194,1.422,0,.052,.094],[-.132,1.438,0,.005,.016]],19,3)
    b.pipe(trim,[[-.776,1.412,.103],[-.648,1.394,.221],[-.52,1.391,.212],[-.253,1.402,.126]],.009,14,5)
    for(let i=0;i<4;i++)b.ring(brass,-.578,1.268+.026*i,.101,.058,.012,axisZ,13,5)
    b.occlude(-.369,1.75,0,1.223,.967,.72,.535).occlude(crX,crY,0,.338,.29,.229,.218)
    this.frame=b.build(parent,0,0,0,artTwo)
    this.wheels=this.wheels.map(wheel=>({wheel,r:R}))
  }
}
export class Bicycle {
  constructor(parent,id=0,orbit=false){
    this.parent=parent
    this.set(id,orbit)
  }
  set(id,orbit=false){
    orbit=!!orbit&&id===0
    if(this.id===id&&this.orbit===orbit||!bikes[id])return
    const root=group(this.parent)
    const item=bikes[id]
    const rig=orbit?saucer(root):id===0?new Classic(root):builders[id](root,item)
    this.orbit=orbit
    const [x,y,r]=rig.spec.hub
    this.gear=gears(r,rig.spec.stance).build(root,x,y)
    this.pedals=sides.map(s=>pedal(root,s))
    shadows(root,rig.spec)
    root.traverse(o=>{if(o.isMesh&&o.layers.isEnabled(0))o.layers.enable(2)})
    if(this.root)disposeTree(this.root)
    this.root=root
    this.item=item
    this.id=id
    this.base=this.spec=rig.spec
    this.extra=this.assembly=null
    this.medalled=false
    this.wheels=rig.wheels
    this.joints=rig.joints
    this.distance=0
    clearShapes()
  }
  get tuned(){return !!this.extra?.root.visible}
  assemble(quick=false){
    if(this.tuned)this.assembly=new Assembly(this,quick)
  }
  settle(){
    this.assembly?.finish()
    this.assembly=null
  }
  set tuned(on){
    this.settle()
    if(this.orbit)return
    if(on&&!this.extra)this.extra=trophy(this)
    if(!this.extra)return
    this.extra.root.visible=!!on
    this.spec=on?this.extra.spec:this.base
  }
  update(dt,phase,t,pose){
    const speed=pose.speed??3.15
    this.distance+=speed*dt
    for(const {wheel,r} of this.wheels)wheel.rotation.z=-(this.distance/r)%TAU
    this.gear.rotation.z=phase
    const [cx,cy,k]=this.spec.hub
    for(let i=0;i<2;i++){
      const s=sides[i],foot=this.pedals[i]
      foot.position.set(cx+s*k*cos(phase),cy+s*k*sin(phase),this.spec.stance*s)
      foot.rotation.z=.038+.156*sin(phase)*s
    }
    if(this.joints.length||this.tuned){
      const state={boost:0,air:0,glide:0,menu:1,...pose,speed,t,dt,phase,dist:this.distance}
      for(const animate of this.joints)animate(state)
      if(this.tuned){
        if(this.assembly){
          if(!this.assembly.tick(dt))this.settle()
          else state.coupling=this.assembly.coupling
        }
        for(const animate of this.extra.moves)animate(state)
      }
    }
  }
}
