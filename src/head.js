import {createEye} from './eyes.js'
import {accessory} from './hats.js'
import { Box3, Quaternion, Matrix4 } from 'three'
import {group,v3,mesh,surface,disposeTree} from './mesh.js'
import {Model,paint,artTwo,brass,gold,steel,leather,hide,seam,bronze,aged,thread,rim,cream,warm,white,tip,deep,flame,coral,charcoal} from './brdf.js'
import {loftXYZ,groom,sweep,spline,plume,hairs,sides,axisZ} from './sculpt.js'
import {TAU,PI,sin,cos,abs,max,min,lerp,ramp,rng,clamp,sqrt,exp} from './math.js'

const brown=paint(0x321819,.72,'down')
const soft=paint(0xffdda7,.65,'down')
const pupil=paint(0x100e15,.168,'iris')
const glint=paint(0xfffdf9,.132,'satin',.913)
const profile=[
  [-.608,-.004,0,.025,.035],[-.574,.003,0,.226,.24],
  [-.491,-.019,0,.414,.407],[-.337,-.046,0,.578,.544],
  [-.169,-.033,0,.655,.621],[-.034,-.021,0,.664,.637],
  [.158,-.03,0,.656,.62],[.347,-.061,0,.592,.557],
  [.472,-.071,0,.493,.463],[.569,-.093,0,.351,.341],
  [.62,-.103,0,.183,.187],[.639,-.11,0,.006,.006]
]
function headSkin(parent){
  const b=new Model()
  loftXYZ(b,white,'y',profile,68,4)
  const end=b.index.length
  for(let i=0;i<b.p.length;i+=3){
    const x=b.p[i],y=b.p[i+1],z=b.p[i+2]
    const cheek=Math.exp(-(((x-.237)/.221)**2+((y+.211)/.143)**2))*ramp(.33,.478,abs(z))
    b.p[i+2]+=Math.sign(z)*.041*cheek
    b.p[i]+=.049*cheek
    b.n[i]+=.17*cheek*(x-.237)/.221
    b.n[i+1]+=.14*cheek*(y+.211)/.143
  }
  b.tint((x,y,z)=>{
    const cheek=Math.exp(-(((x-.152)/.192)**2+((y+.171)/.101)**2))
    const f=ramp(.243,.525,abs(z))
    return [0xff7a3f,cheek*f*.73,1-.074*cheek]
  })
  for(const sign of sides) {
    b.occlude(.486,.009,.395*sign,.329,.34,.385,.156)
    b.occlude(.414,-.191,.431*sign,.194,.155,.181,.261)
    b.occlude(.436,.467,.221*sign,.48,.326,.467,.326)
    b.occlude(-.107,-.618,sign*.273,.597,.245,.438,.45)
  }
  const plumeEnd=[0xffefd7,.73,.04,1,8]
  const hair=groom(b,{until:end,count:6850,seed:801,
    brush(p,n,r) {
      if(p.x>.31||p.x>0&&p.y<-.121||p.x>-.224&&p.y<.247&&abs(n.z)>.562)return
      const windy=clamp((-p.x-.1)*1.8),peak=ramp(.318,.549,p.y)
      const t=.043+.082*windy+.09*peak
      return [-1,.11+.36*sin(12*p.y)+(r()-.5)*.55,.156*(r()-.5),
        t*(.36+.81*r()),(.011+.031*windy+.021*peak)*(.21+r()),.002+r()*.0083]
    },
    colors(p,n,r){return (p.x>.05&&p.y<-.091&&p.y>-.249)?[0xffb88a,.72,0,.923,8]:plumeEnd}
  })
  const fuzz=hair.build(parent,0,0,0,artTwo)
  const random=rng(2515)
  const crown= new Model()
  for(let i=0;i<14;i++){
    const a=i/13,z=(a-.5)*.802
    const h=.603-.132*(z/.42)**2
    const len=.581+.292*random()
    const sway=.103*random()
    const tipH=h+.015+.156*sin(4.62*i)
    const curl=[
      [-.114,h-.167,z*.83,.011,.051],
      [-.287,h-.05,z*.89,.1,.081],
      [-.159-len*.491,h-.113,z,.088,.072],
      [-.167-len*.817,h+sway-.113,z*1.076,.038,.027],
      [-.114-len,tipH,z*1.216,.0005,.0005]
    ]
    plume(crown,i%3===0?warm:cream,curl,{steps:13,ribs:9})
    hairs(crown,random,curl.map(([x,y,z,w])=>[x,y,z,w*2+.063]),9,.0012,.0032)
  }
  for(const sign of sides){
    for(let i=0;i<8;i++){
      const y=.297-.067*i,reach=.724+.118*random(),z=sign*(.32+.153*random())
      const points=[[-.285,y,z*.87,.111,.064],[-.531,y-.003,z*.818,.086,.096],[-reach+.104,y+.066,z*.713,.031,.057],[-reach,y+.076+.109*random(),z*.546,.001,.002]]
      plume(crown,white,points)
      hairs(crown,random,points,5,.001,.004)
    }
  }
  const crest=crown.build(parent)
  b.build(parent)
  return {crest,fuzz}
}
// Each bill row specifies x, smile-line height, half-width, crown and throat
// depths. The large lower mandible hinges below the cheek, independent of the skull.
const bill=[
  [.19,-.23,.285,.041,.009],
  [.222,-.167,.488,.083,.053],
  [.277,-.128,.557,.059,.076],
  [.332,-.131,.568,.058,.112],
  [.389,-.172,.551,.077,.176],
  [.482,-.225,.49,.141,.243],
  [.583,-.244,.427,.223,.31],
  [.714,-.244,.365,.207,.353],
  [.853,-.225,.329,.16,.387],
  [1.063,-.205,.29,.138,.36],
  [1.264,-.18,.246,.125,.29],
  [1.427,-.141,.211,.115,.211],
  [1.574,-.115,.168,.112,.12],
  [1.696,-.098,.116,.103,.047],
  [1.75,-.113,.056,.081,.013]
]
function beak(parent){
  const top=new Model(),pouch=new Model()
  const rows=65
  const strips=48
  const section=(a,t,under=false)=>{
    const [x,h,w,r,d]=spline(bill,t)
    const c=cos(a),s=sin(a)
    if(under){
      return [x,h-.021+(c>=0?c*.021:c*d),s*w*(.978+.146*max(0,-c))]
    }
    return [x,h+(c>=0?r*c**.84:c*.036),s*w]
  }
  top.add(surface(strips,rows,(s,t)=>section(s*TAU,t),false,true),paint(0xffaf1c,.349,'keratin'))
  top.tint((x,y,z,nx,ny,nz)=>[0xff7012,ramp(.31,-.5,ny)*.65])
  top.occlude(.415,-.121,0,.338,.36,.73,.424)
  pouch.add(surface(strips,rows,(s,t)=>section(s*TAU,t,true),false,true),paint(0xff7623,.421,'keratin'))
  pouch.tint((x,y,z,nx,ny,nz)=>{
    const k=clamp(ramp(.511,1.83,x)*.66+ramp(-.29,-.73,y)*.49)
    return [0xffbe42,k,.93+.07*ramp(.36,.93,x)]
  })
  const snout=[
    [1.537,-.08,0,.032,.101],[1.619,-.042,0,.065,.139],
    [1.708,-.036,0,.073,.125],[1.761,-.061,0,.079,.097],[1.798,-.098,0,.068,.079],
    [1.831,-.143,0,.042,.052],[1.841,-.184,0,.011,.012],[1.84,-.19,0,.001,.002]
  ]
  loftXYZ(top,paint(0xfa8718,.307,'keratin'),'x',snout,24,4)
  for(const s of sides){
    const lip=[],fold=[]
    top.egg(paint(0xffb03b,.58,'keratin'), .311,-.121,s*.552,.069,.056,.031,[.115*s,.325*s,-.52],18)
    for(let i=0;i<=26;i++){
      const [x,y,w]=spline(bill,i/26)
      lip.push([x,y-.014,w*.991*s,.006+.007*sin(i/26*PI)+.005*ramp(.7,.26,x)])
      fold.push([x,y+.009,w*s,.009+.003*sin(i/26*PI)+.008*ramp(.748,.29,x)])
    }
    sweep(top,paint(0x823529,.46,'hide'),lip,52,7)
    sweep(top,paint(0xffbf39,.41,'keratin'),fold,52,7)
    sweep(top,paint(0xc25a20,.53,'keratin'),[[.219,-.116,s*.589,.001],[.258,-.098,s*.589,.007],[.301,-.084,s*.582,.009],[.366,-.109,s*.551,.001]],11,6)
    const rot=[-.31*s,.197*s,-.343]
    top.egg(paint(0xffc435,.546,'keratin'),.696,-.105,s*.302,.068,.024,.014,rot,22)
    top.egg(paint(0x76300f,.646),.696,-.105,s*.315,.039,.01,.008,rot,18)
  }
  // Separate interior surfaces, visible when the bill opens to catch a fish.
  const row=(s,t,dy)=>{
    const [x,y,z]=spline(bill,t)
    return [x,y+dy,z*(s-.5)*1.934]
  }
  top.add(surface(7,rows,(u,v)=>row(u,v,-.021),true),paint(0x7b2830,.578))
  pouch.add(surface(7,rows,(u,v)=>row(u,v,-.013)),paint(0x8b2b27,.696))
  pouch.egg(paint(0xed5d58,.442),.927,-.203,0,.454,.056,.205,.041,27)
  top.build(parent)
  const jaw=group(parent,.299,-.156,0)
  pouch.build(jaw,-.299,.156,0)
  return jaw
}

export function goggles(parent,shade=0x24587a,bandColor=0x61331d){
  const g=group(parent,-.048,.029,0)
  const band=group(g)
  band.rotation.z=.493
  const b=new Model(),skin=paint(bandColor,.529,'hide')
  const rows=[[.037,-.017,0,.633,.585],[.039,-.017,0,.69,.658],[.054,-.019,0,.701,.67],[.163,-.015,0,.683,.642],[.181,-.015,0,.665,.63],[.183,-.015,0,.613,.57]]
  loftXYZ(b,skin,'y',rows,60,2)
  for(const y of [.068,.151]){
    const rx=y>.08?.689:.706,rz=y>.08?.646:.669
    for(let j=0;j<84;j++){
      const t=j*TAU/84
      if(cos(t)>.596)continue
      const p=a=>[cos(a)*rx-.017,y,-sin(a)*rz]
      b.rod(paint(0xe5984d,.64,'wool'),p(t),p(t+.037),.0031,.0034,4)
    }
  }
  for(const sign of sides){
    const buckle=group(band,-.126,.109,sign*.656)
    buckle.rotation.x=sign*-.154
    buckle.rotation.y=sign*-.16
    const f=new Model()
    f.box(hide,-.153,.0,.002*sign,.347,.122,.04,null,.015)
    f.box(gold,0,-.097,.029*sign,.203,.022,.029,null,.01)
    f.box(gold,0,.097,.029*sign,.203,.022,.029,null,.01)
    for(const ss of sides){
      f.box(brass,.093*ss,0,.029*sign,.023,.188,.028,null,.01)
      f.cyl(aged,-.178-.059*ss,0,.033*sign,.009,.009,.008,axisZ,8)
    }
    f.rod(gold,[-.103,.006,.059*sign],[.053,.007,.047*sign],.012,.009,8,true)
    f.build(buckle)
  }
  b.build(band)
  const joint=new Model()
  joint.pipe(leather,[[.492,.439,-.17],[.548,.47,0],[.492,.439,.17]],.097,10,13)
  joint.pipe(gold,[[.521,.509,-.135],[.597,.541,0],[.521,.509,.135]],.026,9,9)
  joint.build(g)
  for(const s of sides){
    const mount=group(g,.381,.507,.276*s)
    mount.rotation.order='YXZ'
    mount.rotation.y=s===1?.98:PI-.98
    mount.scale.setScalar(.957)
    mount.rotation.x=-.783
    const lens=new Model()
    lens.ring(seam,0,0,-.017,.242,.052,null,42,12)
    lens.ring(hide,0,0,.001,.263,.023,null,40,9)
    lens.cyl(rim,0,0,.031,.258,.267,.079,axisZ,40)
    lens.cyl(brass,0,0,.065,.25,.244,.062,axisZ,44)
    lens.ring(gold,0,0,.099,.238,.017,null,44,10)
    lens.ring(bronze,0,0,.104,.219,.009,null,48,8)
    lens.egg(paint(shade,.06,'glass'),0,0,.074,.219,.219,.083,null,34)
    for(let i=0;i<16;i++){
      const a=i*TAU/16
      lens.egg(i%2?aged:brass,cos(a)*.255,sin(a)*.255,.048,.014,.014,.014,null,7)
    }
    lens.box(aged,-.276*s,.006,.013,.075,.135,.071,null,.017)
    lens.cyl(gold,-.276*s,0,.058,.031,.031,.034,axisZ,10)
    lens.build(mount)
  }
  return g
}
export class Head {
  constructor(parent){
    this.node=group(parent)
    Object.assign(this,headSkin(this.node))
    this.eyes=sides.map(sign=>createEye(this.node,sign))
    this.jaw=beak(this.node)
    this.hat=null
    this.blink=2.87
    this.mouth=0
  }
  wear(style){
    if(this.hat)disposeTree(this.hat)
    this.crest.visible=!style
    this.hat=style?accessory(null,style):goggles(null)
    this.height=new Box3().setFromObject(this.hat,true).max.y
    this.node.add(this.hat)
  }
  update(dt,t,{eat=10,hit=0,gust=0,smile=0,air=0,boost=0,menu=1,look=0,detail=true}={}){
    this.blink-=dt
    if(this.blink<-.129)this.blink=2.12+1.156*cos(t*8.64)
    this.fuzz.visible=detail
    const blink=max(ramp(.103,.012,abs(this.blink)),hit*.83)
    this.mouth=lerp(this.mouth,clamp((.32-eat)*9)+.6*hit,1-exp(-21*dt))
    this.jaw.rotation.z=-.013-.014*max(0,sin(t*2.45))-.315*this.mouth-.04*smile-.038*air
    for(const eye of this.eyes){
      eye.lids.scale.y=max(.037,1-blink-.065*boost)
      eye.focus.x=.046+.026*look+.019*sin(1.89*t)*menu
      eye.focus.y=.017+.011*sin(2.746*t)+.024*air-.024*clamp((.29-eat)*9)
      eye.eyebrow.position.y=.015*sin(2.45*t+.31*eye.sign)+.061*this.mouth-.015*boost
      eye.eyebrow.rotation.z=eye.sign*(-.105*gust+.075*menu)
    }
  }
}
