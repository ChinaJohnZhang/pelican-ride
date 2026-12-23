import {Quaternion} from 'three'
import {Model,paint,artTwo,brass,gold,steel,leather,bronze,rim,cream,warm,white,tip,deep,flame,coral,charcoal,thread,aged} from './brdf.js'
import {group,v3,surface,mesh} from './mesh.js'
import {sides,axisZ,loftXYZ,spline,sweep,groom,plume,hairs} from './sculpt.js'
import {TAU,PI,sin,cos,abs,max,min,clamp,lerp,ramp,rng,sqrt,hypot,atan2} from './math.js'

const down=paint(0xfff5e7,.8,'down')
const dove=paint(0xc5c9cc,.74,'down')
const pearl=paint(0xfff1d4,.59,'down')
const navy=paint(0x2a3b55,.645,'down')
const grey=paint(0x5d6873,.62,'down')
const ruddy=paint(0xe95218,.55,'keratin')
const random=rng(9214)
export function torso(parent){
  const b=new Model()
  loftXYZ(b,down,'y',[
    [-.461,-.053,0,.018,.019],[-.417,-.05,0,.331,.23],[-.335,-.102,0,.554,.352],
    [-.21,-.119,0,.712,.448],[-.027,-.094,0,.809,.512],[.15,-.024,0,.74,.477],
    [.274,.085,0,.612,.437],[.412,.205,0,.459,.389],[.57,.289,0,.379,.329],
    [.662,.341,0,.332,.291],[.872,.411,0,.179,.154],[.928,.39,0,.075,.055]
  ],39,3)
  b.occlude(.267,.655,0,.876,.674,.681,.492)
  b.occlude(-.41,-.634,0,.621,.451,.47,.473)
  for(const sign of sides)b.occlude(-.068,.005,sign*.587,.982,.352,.346,.48)
  const fluff=groom(b,{count:4150,seed:3630,brush(p,n,r){
    if(n.y>.65 || p.y>.31)return
    return [-1,.439*p.x-.1+.195*r(),n.z*.05,.072+.112*r(),.021+.043*r(),.003+.009*r()]
  }})
  const r=rng(6347)
  for(let i=0;i<11;i++){
    const k=i/10,z=(k-.5)*.566,y=.061+sin(k*PI)*.184
    const x=-1.097+.212*r()
    const shape=[[-.436,y*.36,z,.154,.171],[-.764,y*.64,z,.103,.118],[x,y,z*1.127,.058,.06],[x-.052,y+.068,z*1.265,.002,.006]]
    plume(b,i%3===0?warm:white,shape,{steps:9,ribs:8})
    hairs(b,r,shape,5,.002,.0039)
  }
  b.build(parent)
  return fluff.build(parent,0,0,0,artTwo)
}

function primaries(b,sign){
  const random=rng(99081)
  // The folded primaries follow the shoulder in a fan. Short rounded
  // coverts lie over them, with each row overlapping the next.
  for(let i=0;i<7;i++){
    const f=i/6,q=sin(f*PI)
    const x=-.408+.617*f+.055*random(),y=-.141-.371*f+.023*random()
    const root=.316+.464*f,h=.122+.016*random(),z=(.146+.062*q+.043*f)*sign
    const pts=[
      [root,.126-.014*f,.102*sign,.026,.031],
      [lerp(root,x,.414),.052-.193*f,z,.112,.064],
      [lerp(root,x,.775),y+.129+.035*f,z*1.078,h*.712,.048],
      [x+.071,y+.035,z*.97,h*.414,.027],
      [x+.021,y+.012,z*.916,.026,.018],
      [x,y,z*.88,.002,.004]
    ]
    const base=b.p.length
    plume(b,i%2?navy:tip,pts,{steps:12,ribs:8,twist:sign*.214})
    b.tint((p,u)=>[0x425d76,ramp(x+.045,x+.263,p)*(.26+.22*random())],base)
    sweep(b,grey,pts.slice(1,5).map(([x,y,z,r,w],j)=>[x+.038,y+.016,z+sign*w,(j===0||j===3)?.0002:.0028]),6,3)
  }
  for(let row=0;row<3;row++)for(let i=0;i<7;i++){
    const f=i/6,q=sin(f*PI),lean=.026*random()
    const x=-.23+.625*f+.133*row+lean,y=-.072-f*.264+.085*row
    const z=sign*(.183+.086*q+.026*row+.027*f)
    const h=.068+.017*random(),l=(.492-.035*row)*(1-.25*f)
    const pts=[
      [x+l,.166+.019*row-.016*f,.067*sign,.026,.042],
      [x+l*.621,lerp(y,.176,.615)+.048,z*.93,h*1.298,.071],
      [x+l*.233,y+h*1.23+lean,z,h*.922,.046],
      [x+.017,y+.031,z*.985,h*.537,.021],
      [x-.026,y,z*.946,.007,.003]
    ]
    const paint=row===0?(i%2?dove:cream):row===1?(i%3?pearl:cream):white
    plume(b,paint,pts,{steps:10,ribs:8,side:sign,twist:sign*.16})
    if((i+row)%2)hairs(b,random,pts,3,.001,.0021)
  }
}
function wingGeometry(s){
  const b=new Model()
  loftXYZ(b,white,'x',[
    [-.195,.045,0,.013,.011],[-.101,.021,0,.138,.106],[.135,.021,.003*s,.206,.187],
    [.481,.059,.01*s,.22,.206],[.69,.075,.013*s,.193,.156],
    [.926,.092,.012*s,.153,.127],[1.086,.088,0,.139,.111],[1.174,.046,0,.073,.079],[1.187,.026,0,.006,.031]
  ],22,3)
  primaries(b,s)
  // Four short folded primaries curl over the handlebar on each side.
  for(let i=0;i<4;i++){
    const z=s*(-.116+i*.078),x=1.091+.024*sin(i*1.56)
    plume(b,i%2?deep:tip,[[x,.086,z,.028,.046],[x+.077,.043,z,.066,.043],[x+.069,-.027,z,.053,.045],[x+.046,-.073,z,.038,.039],[x+.019,-.101,z,.001,.003]],{plane:'x',steps:10,ribs:8})
    plume(b,i%2?white:pearl,[[.633,.193,z*.45,.059,.046],[.93,.127,z,.121,.063],[1.102,.107,z,.082,.049],[1.185,.031,z,.011,.012]],{steps:12,ribs:8})
  }
  b.occlude(.571,.169,-s*.052,.516,.331,.204,.128)
  b.occlude(.31,-.28,0,.794,.372,.36,.235)
  return b.geometry()
}
function fanGeometry(sign){
  const b=new Model()
  for(let i=0;i<8;i++){
    const f=i/7,y=-.24-.69*f,x=1.696-1.116*f
    const pts=[[.191+.496*(1-f),.055,.01*sign,.025,.039],
      [.253+.59*(1-f),y*.3,.026*sign,.137,.066],
      [x*.93,y*.932,.05*sign,.112,.036],
      [x,y,.021*sign,.002,.004]]
    const k=b.p.length
    plume(b,i%3===0?deep:navy,pts,{steps:12,ribs:9,side:sign,twist:sign*.19})
    b.tint((u,v,w)=>[0xfff3db,ramp(.926,.48,(v/y))],k)
  }
  return b.geometry()
}
const qInv=new Quaternion(),hand=v3()
export class Wing {
  constructor(parent,sign){
    this.sign=sign
    this.pivot=group(parent,-.192,.141,.423*sign)
    this.pivot.rotation.order='YXZ'
    this.arm=mesh(this.pivot,wingGeometry(sign),0,0,0,artTwo)
    this.fan=mesh(this.pivot,fanGeometry(sign),0,0,0,artTwo)
  }
  update(body,spread,flap,turn,[fx,fy,fz]){
    const s=this.sign,w=this.pivot
    hand.set(fx,fy,fz*s).sub(body.position).applyQuaternion(qInv.copy(body.quaternion).invert()).sub(w.position)
    const a=atan2(hand.y,hypot(hand.x,hand.z))-.027
    w.rotation.z=lerp(a,.125+.32*flap+.106*turn*s,spread)
    w.rotation.y=lerp(atan2(-hand.z,hand.x),-s*2.145,spread)
    w.rotation.x=s*lerp(-.061,-1.16,spread)
    w.scale.x=lerp(hand.length()/1.106,1.308,spread)
    this.fan.scale.y=.16+.886*spread
    this.fan.scale.x=.61+.39*spread
    this.fan.visible=spread>.17
    this.fan.rotation.z=.185*(1-spread)
  }
}
function toes(parent){
  const b=new Model()
  // A webbed foot is a continuous membrane over the toes.
  const web=[[-.183,.111,.0,.031,.01],[-.135,.101,0,.066,.071],[-.023,.078,0,.05,.112],[.089,.069,0,.041,.145],[.207,.068,0,.037,.187],[.23,.056,0,.01,.118]]
  loftXYZ(b,flame,'x',web,16,3)
  for(let i=-1;i<=1;i++){
    const x=.241+(i===0?.059:0)
    sweep(b,coral,[[-.117,.119,0,.056],[.0,.098,i*.074,.044],[x-.065,.083,i*.148,.03],[x,.061,i*.15,.019],[x+.009,.046,i*.154,.002]],13,8)
  }
  b.occlude(-.154,.086,0,.256,.083,.139,.212)
  return b.build(parent)
}
export class Leg{
  constructor(parent,s,light=false){
    this.sign=s
    const b=new Model()
    loftXYZ(b,cream,'x',[[-.095,0,0,.021,.032],[.083,0,0,.177,.163],[.31,-.013,0,.158,.144],[.472,-.012,0,.123,.107],[.559,.0,0,.097,.097],[.611,.0,.0,.028,.027]],20,2)
    const tuft=!light&&groom(b,{count:610,seed:755,segments:1,brush(p,n,r){return p.x>.219?[1,-.04,.08*s,.04+r()*.112,.03*r(),.011]:null}})
    this.upper=group(parent)
    b.build(this.upper)
    if(tuft)tuft.build(this.upper,0,0,0,artTwo)
    const sh=new Model()
    loftXYZ(sh,flame,'x',[[-.045,0,0,.013,.012],[.004,0,0,.079,.079],[.123,.003,0,.073,.076],[.383,.006,0,.062,.064],[.529,0,0,.067,.071],[.62,0,0,.082,.077],[.673,-.009,0,.018,.006]],14,2)
    for(let i=0;i<6;i++){
      sh.ring(i%2?coral:ruddy,.401+i*.03,0,0,.063+.001*i,.005,[0,PI/2,0],11,4)
    }
    this.shank=sh.build(parent)
    this.foot=toes(parent)
  }
  update(angle,bob,{hub:[crX,crY,crank],seat,stance}){
    const {sign:s,upper,shank,foot}=this
    const x=crX+s*crank*cos(angle),y=crY+s*crank*sin(angle)
    foot.position.set(x,y,s*stance)
    foot.rotation.z=.038+.156*sin(angle)*s
    const ax=x-.128-.107*foot.rotation.z,ay=y+.128-.128*foot.rotation.z
    const hx=seat[0]+.025,hy=seat[1]+.232+bob*.775,dx=ax-hx,dy=ay-hy
    // Two-bone IK in the plane through hip, knee and ankle. Wider cranks
    // require lateral travel as well as the usual sagittal pedal stroke.
    const hz=s*(.337+(stance-.338)*.197),dz=s*stance-hz,xy=max(.00001,hypot(dx,dy))
    const d=hypot(xy,dz)*.5,k=sqrt(max(.0008,.639*.639-d*d))
    const kx=hx+dx*.5-dy/xy*k,ky=hy+dy*.5+dx/xy*k,kz=hz+dz*.623
    upper.position.set(hx,hy,hz)
    upper.scale.x=hypot(kx-hx,ky-hy,kz-hz)/.596
    upper.rotation.set(0,atan2(hz-kz,hypot(kx-hx,ky-hy)),atan2(ky-hy,kx-hx),'ZYX')
    shank.position.set(kx,ky,kz)
    shank.scale.x=hypot(ay-ky,ax-kx,s*stance-kz)/.622
    shank.rotation.set(0,atan2(kz-s*stance,hypot(ax-kx,ay-ky)),atan2(ay-ky,ax-kx),'ZYX')
  }
}
