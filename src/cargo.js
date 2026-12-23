import {Model,paint,brass,bronze,gold,cream,steel} from './brdf.js'
import {sides,axisZ,plume,sweep} from './sculpt.js'
import {PI,TAU,sin,cos} from './math.js'

const enamel=paint(0xe62037,.29,'satin',.24), vermilion=paint(0xff4c2c,.36,'satin',.18)
const shadow=paint(0x731534,.54), berry=paint(0xab0f2f,.5)
const light=paint(0xffdc4e,.259,'satin',.395),sun=paint(0xffaa16,.22,'metal',.224)
const ivory=paint(0xfffae1,.73,'cloth',.39),paper=paint(0xf5c879,.65,'cloth',.28)
const navy=paint(0x21364b,.51), teal=paint(0x087f8b,.34)
export function letter(){
  const b=new Model()
  // Airmail edging, a folded flap and a real wax seal.
  b.box(shadow,0,-.018,-.019,1.196,.841,.128,null,.092)
  b.box(light,0,.006,.017,1.174,.819,.119,null,.065)
  b.box(ivory,0,.013,.033,1.112,.75,.114,null,.063)
  for(let i=-2;i<=2;i++)for(const s of sides){
    b.box(i%2?enamel:teal,i*.208,.299*s+.015,.092,.119,.072,.014,.37)
  }
  for(const s of sides){
    b.rod(paper,[.523*s,-.303,.089],[.012*s,.079,.09],.021,.027,6)
    b.rod(berry,[.555*s,.266,.096],[.019*s,-.096,.104],.034,.051,7)
    b.rod(paper,[.56*s,.304,.113],[0,-.056,.119],.056,.048,7)
    b.rod(ivory,[.525*s,.328,.119],[0,-.026,.126],.047,.043,7)
  }
  b.cyl(berry,0,-.048,.118,.177,.183,.093,axisZ,16)
  b.ring(enamel,0,-.039,.158,.146,.039,null,16,7)
  b.egg(vermilion,0,-.036,.168,.126,.123,.021,null,9)
  for(const s of sides)b.egg(light,s*.029,-.033,.197,.042,.07,.018,-s*.679,9)
  return b.geometry()
}
export function mailWing(s){
  const b=new Model()
  for(let i=2;i>=0;i--){
    const f=i/2
    const length=.518-.154*f,h=.367-.468*f
    const c=i===0?ivory:i===1?cream:paper
    plume(b,c,[[0,.04-.066*i,0,.047,.013],[.131*s,.071-.069*i,0,.114,.055],
      [.293*s,(h+.007)*.55,.016,.081,.037],[s*length,h,.016,.003,.004]],{steps:8,ribs:6})
  }
  return b.geometry()
}
export function present(){
  const b=new Model()
  b.box(berry,0,-.109,0,.841,.622,.74,null,.067)
  b.box(enamel,0,-.091,0,.829,.595,.762,null,.061)
  b.box(shadow,0,.114,0,.858,.087,.777,null,.04)
  b.box(vermilion,0,.222,0,.908,.216,.818,null,.054)
  b.box(light,0,-.04,0,.161,.777,.844,null,.015)
  b.box(light,0,-.04,0,.928,.778,.132,null,.017)
  for(const s of sides){
    b.pipe(light,[[0,.36,0],[.118*s,.485,.031],[.272*s,.535,.079],[.327*s,.443,.051],[.194*s,.385,.021],[0,.363,0]],.055,14,7)
    b.rod(light,[0,.373,0],[.195*s,.318,.313],.049,.08,6)
    for(const j of sides)b.box(sun,.356*s,-.311,j*.363,.123,.113,.075,null,.022)
    b.egg(ivory,s*.244,-.117,.38,.029,.031,.02,null,6)
  }
  b.egg(sun,0,.399,.076,.123,.097,.106,null,11)
  return b.geometry()
}

const wood=paint(0xb7541d,.701,'timber',.11),ledge=paint(0xef9942,.57,'timber',.17)
const pine=paint(0xdf7c2b,.612,'timber',.145),bark=paint(0x813414,.721,'timber',.07)
export function shippingCrate(){
  const b=new Model()
  b.box(bark,0,0,0,1.31,1.293,1.282,null,.048)
  for(let i=-2;i<=2;i++)b.box(i%2?wood:pine,i*.224,0,0,.212,1.223,1.292)
  for(const s of sides){
    b.box(ledge,0,.575*s,0,1.373,.184,1.361,null,.029)
    b.box(ledge,.592*s,0,0,.172,1.186,1.339,null,.023)
    b.box(pine,0,0,.682*s,1.419,.148,.069,.733*s)
    b.box(pine,.68*s,0,0,.051,.169,1.388,[-.785,0,0])
    for(const j of sides){
      b.box(berry,.575*s,.564*j,0,.233,.219,1.404,null,.034)
      b.egg(brass,.561*s,.563*j,.703,.045,.044,.022,null,7)
      b.box(ledge,0,.662*j,.481*s,1.31,.038,.191)
    }
  }
  // Coral diamond warning sign is legible even in the portrait camera.
  b.box(navy,0,.011,.721,.736,.736,.064,PI*.25,.039)
  b.box(ivory,0,.011,.751,.673,.673,.051,PI*.25,.032)
  b.box(enamel,0,.011,.779,.562,.562,.042,PI*.25,.032)
  b.cyl(ivory,0,.095,.807,.071,.039,.316,null,8)
  b.egg(ivory,0,-.163,.822,.066,.067,.043,null,8)
  b.occlude(0,.021,.665,.655,.681,.125,.215)
  return b.geometry()
}
