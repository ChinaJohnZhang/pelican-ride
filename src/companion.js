import {group,disposeTree,clearShapes} from './mesh.js'
import {TAU,PI,lerp,sin,cos,abs,ramp,clamp} from './math.js'
import {Model,paint,gold,brass,cream,white,artTwo,flame,coral} from './brdf.js'
import {rare,rareFin,animateFin} from './rare-pals.js'
import {Swimmer} from './swimmers.js'
import {pals} from './collection.js'
import {plume,sides,sweep,loftXYZ} from './sculpt.js'

const ink=paint(0x191429,.216),gleam=paint(0xfffcf2,.125,'satin',.87)
const cherry=paint(0xfa5477,.61,'down'),vanilla=paint(0xffebc9,.68,'wool')
const silk=paint(0xfa3017,.582,'cloth'),lemon=paint(0xffdd51,.252,'keratin',.1)
const sky=paint(0x78f9ff,.23,'glass',.37)
const cheek=paint(0xff8787,.673,'down')
const shell=paint(0xffe6b6,.68,'down')
const smile=(b,x,y,w,d=.012)=>{
  for(const s of sides){
    sweep(b,ink,[[x,y,0,d],[x-.007,y-.027,w*.55*s,d],[x-.021,y+.003,w*s,d*.21]],7,5)
  }
}
function tail(b,base,edge,big=false){
  const w=big?.196:.145
  sweep(b,base,[[-.225,.01,0,.159],[-.392,-.002,0,.123],[-.491,.084,0,.08],[-.556,.164,0,.058]],15,9)
  for(const s of sides){
    b.egg(base,-.623,.154+s*w*.504,0,w,w*.517,.054,-s*.633,14)
    b.egg(edge,-.708,.155+s*w*.76,.003,w*.39,.039,.056,-s*.633,10)
  }
}
function sea(b,p,c,a){
  const whale=p.model==='whale'
  b.egg(c,-.061,0,0,.459,.336,.353,0,24)
  b.egg(whale?vanilla:cream,.038,-.121,0,.342,.23,.321,.192,18)
  if(whale){
    tail(b,c,a,true)
    for(const s of sides){
      sweep(b,sky,[[-.144,.299,0,.039],[-.152,.414,.044*s,.034],[-.198,.467,.091*s,.018]],9,6)
      b.egg(sky,-.206,.478,.116*s,.061,.047,.053,.3*s,9)
    }
    b.pipe(ink,[[.344,-.074,-.168],[.364,-.106,0],[.344,-.074,.168]],.012,12,6)
  }else{
    for(const s of sides){
      b.egg(a,-.528,.119*s,.004,.167,.111,.084,-s*.666,13)
      b.egg(a,-.14,.275*s,.005,.182,.134,.062,-s*.364,13)
      for(let j=0;j<2;j++)b.egg(sky,-.128-.105*j,.181-j*.056,.297*s,.044,.055,.032,-.287,10)
    }
    b.egg(coral,.397,-.052,0,.053,.061,.065,.06,12)
    b.egg(ink,.441,-.056,0,.018,.038,.038,.071,10)
  }
  for(const s of sides)b.egg(cheek,.241,-.031,s*.265,.043,.028,.052,[0,-s*.47,.137],11)
  return [.321,.061,.193,.078]
}
function bee(b,p,c,a){
  b.egg(a,-.221,-.027,0,.322,.265,.279,.132,18)
  for(let i=0;i<3;i++)b.egg(c,-.104-i*.166,-.025-.022*i,0,.075,.265-.027*i*i,.277-.025*i*i,.048,16)
  b.rod(ink,[-.505,-.052,0],[-.644,-.102,0],.076,.003)
  b.egg(c,.133,.006,0,.346,.341,.341,-.103,22)
  for(const s of sides){
    b.egg(cheek,.397,-.041,.226*s,.051,.037,.055,.111,9)
    b.pipe(a,[[.087,.276,.084*s],[.063,.416,.149*s],[-.011,.462,.204*s]],.016,8,6)
    b.egg(a,-.011,.464,.204*s,.05,.054,.05,.23,10)
    b.egg(a,-.153,-.229,s*.152,.057,.064,.057,0,11)
    b.egg(a,.064,-.293,s*.13,.061,.078,.056,0,11)
  }
  smile(b,.481,-.053,.081,.012)
  return [.433,.039,.164,.075]
}
function postman(b,p,c,a){
  const penguin=p.model==='penguin'
  b.egg(c,-.04,.005,0,.354,.393,.353,-.174,21)
  b.egg(penguin?vanilla:cream,.087,-.096,0,.264,.274,.29,.041,17)
  for(const s of sides){
    if(penguin)b.egg(a,.172,.051,.135*s,.17,.202,.195,-.11,17)
    else b.egg(a,-.108,.332,.056*s,.142,.078,.074,-.656,12)
    b.egg(coral,.048,-.338,.119*s,.139,.051,.084,.234,10)
    b.egg(cheek,.259,-.005,.251*s,.041,.032,.049,.046,9)
    if(!penguin)b.egg(c,-.423,.019,.059*s,.188,.077,.083,-.376,10)
  }
  b.egg(coral,.344,.007,0,.124,.056,.097,-.019,12)
  b.egg(flame,.327,-.039,0,.103,.041,.076,.04,11)
  if(penguin){
    b.ring(silk,-.007,-.147,0,.32,.051,[PI*.48,.112,0],27,8)
    b.egg(silk,-.312,-.174,.216,.264,.073,.048,.319,12)
  }else{
    b.egg(a,.056,.351,0,.263,.099,.286,.175,16)
    b.egg(ink,.251,.339,0,.136,.031,.235,-.019,11)
    b.egg(gold,.304,.403,0,.028,.053,.056,.03,10)
    b.box(shell,-.012,-.12,.334,.239,.157,.033,.176,.016)
    for(const s of sides)b.rod(silk,[-.012,-.137,.356],[-.012+.101*s,-.064+.019*s,.354],.008,.009,6)
  }
  return [penguin?.304:.277,.099,.164,.067]
}
function medusa(b,p,c,a){
  loftXYZ(b,c,'y',[[-.087,0,0,.352,.356],[.009,0,0,.413,.405],[.235,-.008,0,.356,.349],[.33,-.019,0,.217,.214],[.381,-.028,0,.028,.035],[.382,-.032,0,.002,.003]],26,3)
  for(let i=0;i<10;i++){
    const t=i*TAU/10
    b.egg(a,.337*cos(t),-.069,.337*sin(t),.092,.074,.096,.234,11)
    b.egg(i%2?sky:a,.289*cos(t),.239,.29*sin(t),.043,.046,.052,.067,10)
  }
  b.egg(sky,-.027,.399,0,.069,.071,.069,.015,11)
  b.egg(gleam,.013,.438,.039,.021,.017,.018,0,8)
  smile(b,.408,.039,.067,.014)
  return [.354,.111,.171,.062]
}
function cloud(b,c,a){
  b.egg(c,0,0,0,.348,.329,.384,.101,19)
  for(let i=-1;i<=1;i++){
    b.egg(c,-.049,.084,.222*i,.231,.26-.072*abs(i),.214,.123,15)
    b.egg(c,-.198,.116*i,.074,.227,.182,.233,.372,12)
  }
  for(const s of sides){
    b.egg(c,.031,.023,.299*s,.226,.207,.211,-.574,14)
    b.egg(cheek,.259,-.031,.26*s,.052,.036,.052,0,12)
    b.rod(ink,[.299,.126,.102*s],[.259,.179,.211*s],.021,.016,7,true)
  }
  b.rod(a,[.025,-.205,0],[-.155,-.437,.033],.108,.044,6)
  b.rod(a,[-.156,-.424,0],[.041,-.412,0],.057,.077,6)
  b.rod(a,[.033,-.417,0],[-.079,-.613,0],.083,.003,6)
  b.egg(ink,.346,-.031,0,.012,.022,.042,0,9)
  return [.307,.067,.157,.073]
}
function rabbit(b,p,c,a){
  b.egg(c,-.036,.029,0,.361,.347,.362,0,21)
  b.egg(c,-.167,-.166,0,.274,.238,.274,.493,17)
  b.egg(vanilla,.034,-.212,0,.131,.174,.184,.062,14)
  b.egg(white,-.454,-.095,0,.096,.099,.099,0,12)
  for(const s of sides){
    b.egg(c,-.113,.448,.172*s,.111,.267,.102,[.226*s,0,.357],15)
    b.egg(a,-.023,.473,.192*s,.049,.189,.063,[.239*s,0,.376],14)
    b.egg(cheek,.25,-.018,s*.251,.047,.032,.046,.053,11)
    b.egg(c,-.079,-.329,s*.19,.099,.083,.097,.489,12)
    b.egg(c,.102,-.185,s*.198,.081,.121,.079,.537,12)
    b.egg(vanilla,.168,-.263,s*.194,.063,.062,.056,.316,9)
  }
  b.egg(cream,.291,-.04,.008,.066,.085,.123,0,15)
  b.egg(cherry,.358,.001,0,.028,.029,.042,null,11)
  smile(b,.366,-.033,.054,.009)
  return [.283,.082,.161,.073]
}
function buildPal(g,p){
  const b=new Model(),c=paint(p.base,.517,'satin',.072),a=paint(p.accent,.424,'satin',.076)
  const face=rare[p.model]?rare[p.model](b,c,a):p.model==='bee'?bee(b,p,c,a):
    ['bird','penguin'].includes(p.model)?postman(b,p,c,a):
    ['whale','fish'].includes(p.model)?sea(b,p,c,a):
    p.model==='jelly'?medusa(b,p,c,a):p.model==='cloud'?cloud(b,c,a):rabbit(b,p,c,a)
  const eyes=new Model()
  for(const s of sides){
    const [x,y,z,k]=face
    eyes.egg(ink,x,0,s*z,k*.761,k*1.128,k*.972,[0,-s*.31,0],14)
    eyes.egg(gleam,x+k*.66,k*.383,s*(z+.014),.019,.022,.018,.061,9)
    eyes.egg(gleam,x+k*.688,-k*.387,s*(z-.019),.008,.009,.008,.08,7)
  }
  b.build(g,0,0,0,artTwo)
  return eyes.build(g,0,face[1],0)
}

function fins(g,p,s){
  if(rare[p.model])return rareFin(g,p.model,p.base,p.accent,s)
  const b=new Model(),c=paint(p.base,.554),a=paint(p.accent,.428)
  const m=p.model
  let x=-.167,y=0,z=.244
  if(['bird','bee','penguin','bunny'].includes(m)){
    const bee=m==='bee'
    x=bee?-.132:-.144;y=bee?.166:.047;z=bee?.181:.247
    const hue=m==='bird'?cream:bee?sky:m==='bunny'?vanilla:c
    for(let j=0;j<(bee?2:3);j++){
      const px=-.08-j*.095,py=bee?.114:-.077*j
      b.egg(hue,px,py,s*(.202-j*.026),.126-.008*j,.064,.265-.048*j,[s*-.275,-.386*s,.114],12)
    }
  }else if(m==='jelly'){
    x=0;y=-.036;z=.177
    for(let j=0;j<3;j++){
      const u=(j-1)*.17
      sweep(b,j===1?c:a,[[u,0,s*.048,.051],[u-.034,-.146,0,.043],[u+.001,-.289,-.048*s,.028],[u-.062,-.389+j*.032,.009,.019]],11,6)
      b.egg(a,u-.062,-.389+.032*j,.009,.039,.042,.041,null,9)
    }
  }else if(m==='cloud'){
    b.egg(a,.14,-.173,.109*s,.046,.089,.047,.194,10)
    b.egg(sky,-.156,-.267,.053*s,.047,.071,.043,.143,10)
  }else{
    x=m==='fish'?-.034:-.122;y=-.036;z=.25
    b.egg(m==='fish'?a:c,-.073,-.027,.109*s,.142,.073,.139,[-.284*s,-.9*s,.12],14)
  }
  return b.build(g,x,y,s*z,artTwo)
}
export class Companion{
  constructor(parent){
    this.parent=parent
    this.id=0
  }
  set(i){
    if(this.id===i||!pals[i])return
    if(this.g)disposeTree(this.g)
    this.id=i
    this.g=this.swimmer=null
    if(i){
      const g=this.g=group(this.parent)
      if(pals[i].swimmer!=null)this.swimmer=new Swimmer(g,pals[i].swimmer)
      else{
        this.eyes=buildPal(g,pals[i])
        this.wings=sides.map(s=>fins(g,pals[i],s))
      }
      g.traverse(obj=>{if(obj.isMesh)obj.layers.enable(2)})
      clearShapes()
    }
  }
  tick(t,pose){
    const g=this.g
    if(!g)return
    const {menu=1,post=0,boost=0,hit=0,preview=0,jump=100,eat=100}=pose
    const move=t*3.76
    const close=preview*.56+menu*.729
    const flap=sin(t*16.23+.419)
    const m=pals[this.id].model
    g.position.set(-1.471-.166*menu-.084*sin(t*2.33)-.18*boost+.092*preview,
      3.481+.097*sin(move)-.061*menu+.209*hit+.107*ramp(.32,0,jump)-.33*post-.131*preview,
      .129+.074*sin(t*2.91)+.339*menu+1.382*post+.688*preview)
    g.rotation.set(.182*sin(t*3.14),-.596-.119*sin(t*1.57)+.171*menu-.269*post-.194*preview,
      .081*cos(move)-.146*boost+.149*hit-.115*preview)
    g.scale.setScalar(.846+close*.275+.071*ramp(.21,0,eat)-.126*post)
    if(this.swimmer){
      g.scale.multiplyScalar(.747)
      this.swimmer.move(t,boost)
      return
    }
    this.eyes.scale.y=1-.918*ramp(.122,0,abs((t+.326)%2.681-1.4))
    for(let j=0;j<2;j++){
      const s=sides[j],wing=this.wings[j]
      if(rare[m]){animateFin(wing,m,s,move,flap);continue}
      wing.rotation.x=m==='bee'?s*(flap*.612-.603):m==='bird'||m==='bunny'?s*(flap*.653-.46):s*sin(move)*.357
      if(m==='jelly')wing.rotation.z=.218*cos(move+.567*s)
    }
  }
}
