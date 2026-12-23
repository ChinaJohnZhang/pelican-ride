import {Model,paint,cream,brass,gold,rim,artTwo} from '../brdf.js'
import {group} from '../mesh.js'
import {PI,TAU,sin,cos,ramp} from '../math.js'
import {sides,axisZ,loftXYZ} from '../sculpt.js'
import {Rig,iron,beam,cold,ivory,flat} from './rig.js'

// A pedal-powered space skiff. The two magnetic rotors run in opposite
// directions, and the exhaust bells swivel to vector thrust in a sprint.
const violet=paint(0x7841ec,.28,'satin',.08),night=paint(0x241858,.31,'metal',.05)
const plum=paint(0x491d89,.26),bubble=paint(0xff5586,.27,'satin',.08)
const sun=paint(0xffb626,.25,'metal',.15),milk=paint(0xfff8e3,.24)
const aqua=paint(0x02d9fd,.2,'glass',.52),light=paint(0xbaffff,.13,'glass',.97)
const orb=paint(0x074896,.19,'glass',.077),navy=paint(0x141837,.29)
const green=paint(0x98ed6a,.34,'satin',.18),ink=paint(0x251d49,.31)
function loop(b,col,x,y,z,r,d,width=1){
  b.grid(col,44,7,(u,v)=>{
    const a=u*TAU,k=v*TAU,t=r+d*cos(k)
    return [x+cos(a)*t,y+sin(k)*d,z+sin(a)*t*width]
  },true)
}
function passenger(rig){
  const b=new Model()
  // A signalling passenger with blinking eyes in the rear observation pod.
  b.cyl(night,0,0,0,.363,.249,.15,0,19)
  b.ring(gold,0,.067,0,.33,.031,flat,21,6)
  b.egg(green,0,.302,0,.341,.308,.318,null,19)
  b.egg(milk,.025,.134,.193,.201,.128,.096,null,13)
  b.rod(plum,[-.065,.527,0],[-.139,.754,.013],.023,.023,8)
  b.egg(sun,-.14,.758,.014,.097,.097,.097,null,13)
  b.egg(beam,-.172,.799,.091,.026,.023,.016,0,7)
  const eyes=new Model()
  for(const s of sides){
    const x=s*.132
    eyes.egg(ink,x,0,.284,.058,.082,.04,null,13)
    eyes.egg(beam,x-.016,.033,.32,.018,.025,.011,null,7)
    b.egg(bubble,x*1.387,.281,.267,.059,.024,.019,null,9)
    b.egg(green,s*.222,.147,.252,.085,.075,.095,null,9)
  }
  b.pipe(ink,[[-.052,.299,.318],[0,.268,.322],[.052,.299,.318]],.015,7,5)
  const passenger=rig.joint(b,-1.188,1.165,0,(o,{t,air})=>{
    o.rotation.set(.044*sin(t*4),.33+.23*sin(t*1.37),.106*sin(t*3.81)-air*.18)
  })
  rig.joint(eyes,0,.386,0,(o,{t})=>{o.scale.y=1-.96*ramp(.955,.997,cos(t*2.14))},passenger)
}
export function saucer(parent){
  const rig=new Rig(parent,{base:0x6055f4,edge:0xd7fafe,accent:0xf9d253},{
    hands:[.67,1.768,.428],seat:[-.347,1.442],hub:[-.076,.706,.256],stance:.413,
    drive:.817,lamp:[1.584,1.067,.05],exhaust:[-1.539,.598,.04],width:3.954,height:2.10,
    contacts:sides.map(s=>({x:s*1.069,z:0,width:.2,r:.41,y:.446,runner:true})),
    shadow:[[0,.904,0,3.476,.488,.8],[-1.198,1.343,0,.539,.579,.611]]
  })
  const b=rig.body
  // Low, pinched cockpit gives the pelican's toes room at both ends of a stroke.
  loftXYZ(b,violet,'y',[
    [.394,0,0,.524,.185],[.472,0,0,1.147,.245],[.602,0,0,1.55,.283],
    [.873,0,0,1.847,.314],[1.037,0,0,1.667,.292],[1.207,0,0,1.103,.272],[1.279,0,0,.548,.174]
  ],42,3)
  b.egg(night,0,.769,0,1.919,.167,.328,0,30)
  for(const [h,r,d,col] of [[.53,1.375,.039,plum],[.705,1.842,.045,aqua],[.845,1.854,.045,gold],[.916,1.767,.053,ivory]]){
    loop(b,col,0,h,0,r,d,.184)
  }
  // Ceramic pods with a band of moving landing lights.
  for(const s of sides){
    b.egg(milk,1.062*s,1.032,0,.608,.236,.31,-.164*s,19)
    b.egg(plum,1.116*s,.98,.267,.35,.15,.062,-.189*s,15)
    for(let j=-1;j<=1;j++)b.egg(j===0?light:aqua,1.108*s+j*.174,1.003-.026*j*s,.307,.059,.058,.049,0,10)
    b.egg(night,1.18*s,.572,0,.43,.196,.251,.084*s,17)
    const bell=new Model()
    bell.cyl(night,0,-.066,0,.243,.327,.192,null,19)
    bell.cyl(brass,0,-.134,0,.328,.349,.066,null,20)
    bell.cyl(aqua,0,-.18,0,.324,.297,.079,null,18)
    bell.cyl(light,0,-.22,0,.259,.225,.054,null,18)
    const vector=rig.joint(bell,s*1.17,.597,0,(o,{boost,air,t})=>{
      o.rotation.z=-.107-.069*sin(t*3.2+s)-.76*boost-.23*air
    })
    const jet=new Model()
    jet.egg(aqua,0,-.023,0,.202,.159,.144,0,13)
    jet.egg(light,0,-.012,.061,.109,.128,.106,0,12)
    for(let i=0;i<3;i++)jet.egg(cold,(i-1)*.09,-.189-.045*(i%2),0,.029,.066,.032,0,7)
    rig.joint(jet,0,-.235,0,(o,{boost,t})=>{o.scale.y=.84+.125*sin(27*t+s)+boost*.6},vector)
    const rotor=new Model()
    rotor.ring(sun,0,0,0,.257,.044,axisZ,25,7)
    for(let i=0;i<6;i++){
      const a=TAU*i/6
      rotor.egg(i%2?bubble:light,.264*cos(a),0,.264*sin(a),.053,.06,.051,null,7)
    }
    rig.joint(rotor,0,-.054,0,(o,{t,dist})=>{o.rotation.y=s*(t*1.8+dist*1.25)},vector)
  }
  b.egg(navy,1.475,1.08,0,.374,.285,.244,-.16,18)
  b.egg(orb,1.49,1.127,.013,.337,.278,.243,-.16,20)
  b.egg(cold,1.605,1.217,.22,.118,.048,.028,-.345,12)
  b.egg(beam,1.787,1.06,.119,.047,.078,.041,null,10)
  b.egg(sun,1.778,.951,0,.093,.07,.14,null,11)
  b.pipe(brass,[[.608,1.152,0],[.797,1.21,0],[.996,1.436,0],[1.041,1.48,0]],.062,10,9)
  b.box(night,.977,1.513,0,.213,.135,.482,-.373,.061)
  b.box(aqua,.947,1.54,0,.166,.136,.414,-.373,.051)
  b.rod(iron,[-.348,1.14,0],[-.348,1.45,0],.105,.071,12)
  for(const s of sides){
    b.egg(bubble,-1.463,1.074,s*.218,.433,.127,.095,-.44,15)
    b.egg(sun,-1.796,1.236,s*.218,.071,.072,.088,0,11)
  }
  rig.bar(.709,1.176,.035,ivory,night,.023)
  rig.saddle(bubble,cream,.882)
  passenger(rig)
  return rig.seal()
}
