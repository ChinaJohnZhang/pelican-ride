import {Batch,group,v3} from './mesh.js'
import {Model,paint,artTwo,bronze,brass,leather,hide,thread} from './brdf.js'
import {sides,axisZ,plume,sweep,loftXYZ} from './sculpt.js'
import {PI,TAU,sin,cos,min,max,lerp,ramp,damped} from './math.js'

const wine=paint(0xa10d2f,.41,'satin',.148),scarlet=paint(0xf22e22,.287,'satin',.258)
const amber=paint(0xffaa19,.216,'metal',.28),honey=paint(0xffde47,.287,'satin',.374)
const navy=paint(0x101931,.381,'satin',.093),violet=paint(0x602048,.67,'wool',.166)
const pearl=paint(0xfff2c9,.538,'satin',.426),aqua=paint(0x02ddea,.26,'glass',.377)
const silk=paint(0x302749,.44,'cloth',.163),coal=paint(0x15152d,.55,'satin',.17)
const brassWire=paint(0xd48427,.36,'metal',.119)

function coronet(node){
  const b=new Model()
  b.egg(wine,0,.151,0,.318,.207,.314,null,14)
  b.cyl(amber,0,.052,0,.371,.327,.112,null,16)
  b.ring(honey,0,.117,0,.363,.041,[PI/2,0,0],18,7)
  for(let j=0;j<7;j++){
    const a=TAU*j/7,k=j===0?1.11:1,x=sin(a),z=cos(a)
    b.rod(amber,[.274*x,.124,.274*z],[.414*x,.392*k,.414*z],.151,.013,7)
    b.egg(honey,.415*x,.398*k,.415*z,.055,.06,.055,null,8)
    b.box(j%2?aqua:scarlet,.352*x,.125,.352*z,.103,.117,.084,[0,a,PI/4,'YXZ'],.024)
  }
  b.egg(amber,0,.353,0,.065,.113,.065,null,9)
  return b.build(node,0,.522,.028)
}
function regalia(node){
  const b=new Model()
  // Swept imperial moustache and a navy travelling cloak.
  for(const s of sides){
    plume(b,coal,[[0,-.024,.495,.043,.058],[s*.116,-.008,.524,.083,.066],
      [s*.26,-.063,.527,.087,.052],[s*.381,-.061,.486,.061,.043],
      [s*.451,.042,.462,.013,.023],[s*.408,.074,.444,.001,.002]],{steps:13,ribs:7})
    b.pipe(honey,[[.68*s,-.064,.024],[.463*s,-.195,.303],[.264*s,-.294,.372],[.01*s,-.357,.37]],.025,11,5)
    b.egg(pearl,s*.51,-.143,.32,.13,.086,.073,.422*s,8)
  }
  b.egg(amber,0,-.324,.375,.132,.136,.061,null,10)
  b.egg(aqua,0,-.319,.402,.079,.079,.053,null,9)
  b.egg(silk,0,-.186,-.319,.774,.337,.389,null,17)
  b.egg(violet,0,-.418,-.163,.546,.154,.312,null,12)
  b.build(node)
}
function envelopeBag(node){
  const b=new Model()
  b.box(leather,0,-.127,0,.961,.394,.547,null,.1)
  b.box(hide,0,-.083,.243,.931,.246,.119,null,.041)
  b.box(bronze,0,-.104,.31,.191,.212,.064,null,.019)
  b.box(honey,0,-.073,.334,.144,.134,.067,null,.024)
  for(const s of sides){
    b.rod(brassWire,[s*.373,.019,0],[s*.543,.417,-.073],.023,.03,6)
    b.box(navy,s*.341,-.118,.006,.082,.394,.601,null,.014)
    b.box(amber,s*.341,-.087,.307,.094,.11,.035,null,.011)
    b.box(pearl,.381*s,.067,.078,.341,.237,.043,-s*.31,.02)
    b.egg(scarlet,.414*s,.103,.101,.043,.042,.031,null,7)
  }
  return b.build(node,0,-.552,.018)
}
function dirigible(node){
  const b=new Model(),n=12
  for(let j=0;j<n;j++){
    const a=j*TAU/n
    const fabric=j%2===0?pearl:scarlet
    b.grid(fabric,5,20,(u,v)=>{
      const d=a+u*TAU/n
      const r=sin(PI*v)*(.43+.036*sin(PI*u))*(.91+.116*(1-v))
      return [-1.223*cos(v*PI),r*cos(d),r*sin(d)]
    })
  }
  for(const s of sides){
    const a=s>0?.855:.975
    b.ring(amber,s*.795,0,0,.345*a+.034,.033,[0,PI/2,0],22,6)
    b.ring(bronze,s*1.112,0,0,.181,.039,[0,PI/2,0],16,7)
    b.egg(amber,1.184*s,0,0,.109,.128,.119,null,12)
    b.rod(brassWire,[s*.8,-.286,.136],[s*.683,-1.523,.087],.024,.024,7)
    b.rod(brassWire,[s*.794,-.226,-.177],[s*.49,-1.526,-.168],.021,.021,6)
    b.box(navy,.812*s,-.304,.06,.145,.133,.281,null,.023)
    b.box(honey,.812*s,-.297,.191,.113,.086,.037,null,.013)
    b.egg(scarlet,-1.08,.234*s,0,.237,.116,.054,-s*.73,10)
  }
  b.egg(silk,0,0,.413,.338,.31,.097,null,18)
  b.ring(honey,0,0,.446,.313,.026,null,22,7)
  b.egg(pearl,0,-.019,.509,.177,.106,.024,null,12)
  for(const s of sides){
    b.egg(navy,s*.057,-.017,.537,.027,.047,.013,null,8)
    b.rod(pearl,[s*.102,-.025,.516],[s*.171,.067,.502],.033,.031,6)
    b.egg(pearl,s*.178,.087,.515,.063,.052,.023,null,8)
    b.box(honey,s*.495,.008,.416,.128,.128,.052,PI/4,.019)
  }
  b.rod(bronze,[-1.225,0,0],[-1.46,0,0],.042,.044,8)
  return b.build(node,0,1.617,-.112,artTwo)
}
function rotor(node){
  const b=new Model()
  b.egg(amber,0,0,0,.111,.07,.081,null,10)
  for(let i=0;i<3;i++){
    const a=TAU*i/3
    b.egg(navy,0,.251*cos(a),.251*sin(a),.064,.264,.098,[a,.387,.052],8)
    b.egg(honey,0,.432*cos(a),.432*sin(a),.066,.061,.076,[a,0,0],7)
  }
  return b.build(node,-1.371,1.617,-.112)
}

// This actor flies behind all gameplay items. Its framing is tied to the safe
// area, so the boss remains a readable size on both landscape and portrait.
export class Royal {
  constructor(scene,life){
    const root=this.root=group(scene)
    const crab=this.crab=group(root)
    const joint=b=>{
      const part=new Batch(crab,b.mesh.geometry,1,b.mesh.material)
      part.put(0,0,0);part.flush()
      return part.mesh
    }
    this.body=joint(life.crab)
    this.legs=joint(life.legs)
    this.claws=life.claws.map(joint)
    this.crown=coronet(crab)
    this.bag=envelopeBag(crab)
    regalia(crab)
    this.balloon=dirigible(root)
    this.rotor=rotor(root)
    this.ago=-99
    this.cleared=-99
  }
  event(e,r){
    if(e.type==='act'){this.ago=-99;this.cleared=-99}
    if(e.type==='claim'&&e.kind==='chase')this.ago=r.time
    if(e.type==='success'&&e.kind==='chase')this.cleared=r.time
  }
  update(ride,cam,fx){
    const stage=ride?.act
    const node=this.root
    node.visible=stage?.kind==='chase'
    if(!node.visible)return
    const {t,time:u}=ride,safe=cam.safe
    const win=this.cleared>0
    const enter=ramp(stage.start,stage.start+.798,t),exit=ramp(stage.end-1.03,stage.end,t)
    const hit=damped(u-this.ago,30,4.286),tip=ramp(0,.531,u-this.cleared)*(win?1:0)
    const x=safe.x+safe.w*((cam.wide?.819:.764)+.041*cos(u*1.86)+.452*(1-enter)+.478*exit+.042*hit)
    const y=safe.y+safe.h*((cam.wide?.264:.248)+.02*sin(u*2.631)+.043*hit-.034*tip-.397*exit)
    const depth=cam.dist+8
    const dist=depth*cam.focal
    const sz=min(safe.w*cam.aspect*.128,safe.h*.071)
    node.position.set((x-cam.ax)*dist*cam.aspect,(cam.ay-y)*dist,-depth)
    cam.camera.localToWorld(node.position)
    node.scale.setScalar(dist*sz*(1+hit*.129))
    node.quaternion.copy(cam.camera.quaternion)
    node.rotateY(-.162-Math.atan((x-cam.ax)*cam.aspect*cam.focal)+.084*sin(u*2.884))
    node.rotateZ(.057*sin(u*3.139)-.053+hit*.618+exit*1.5)
    this.crab.rotation.z=.061*cos(u*4.93)-.205*tip+.193*hit
    this.crab.rotation.y=-.081+.133*sin(u*2.129)
    this.crown.rotation.z=-.153+.072*cos(u*4.295)+tip*.746
    this.crown.position.y=.533+.044*sin(u*4.952)+.354*Math.abs(hit)
    this.crown.position.x=-.241*tip
    this.bag.rotation.z=.131*cos(u*5.938)
    this.bag.position.y=-.553+.028*sin(u*7.917)
    this.rotor.rotation.x=u*(win?31:23.9)
    for(let i=0;i<2;i++){
      const s=sides[i],k=u*5.46+s*1.388
      const claw=this.claws[i]
      claw.position.set(.895*s,.163+.16*sin(k)-.11*tip,.112)
      claw.rotation.z=s*(-.231+.32*cos(k)-.56*tip)
    }
  }
}
