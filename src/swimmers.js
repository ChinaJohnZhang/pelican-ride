import {group,clearShapes} from './mesh.js'
import {Model,artTwo,paint,cream,gold,brass,white,coral} from './brdf.js'
import {PI,TAU,abs,sin,cos,ramp} from './math.js'
import {sides,loftXYZ,plume,sweep,axisZ} from './sculpt.js'

const skin=hex=>paint(hex,.337,'satin',.09)
const sea=skin(0x49d789),lime=skin(0xb8f259),forest=skin(0x006c59),ocean=skin(0x00bca2)
const butter=skin(0xffe990),navy=skin(0x10264d),snow=skin(0xe3fbff)
const ink=paint(0x08122a,.105,'iris'),cheek=skin(0xff7e6b)
const glint=paint(0xffffee,.17,'satin',.924),beacon=paint(0xffc921,.235,'metal',.566)
const berry=skin(0xba52ee),ray=skin(0x521b9c),lavender=skin(0xe2baff)
const sky=skin(0x0094f0),lagoon=skin(0x1ae2f7),deep=skin(0x0763c9)
const black=skin(0x172339),ribbon=skin(0xe32338)
const pearl=paint(0xfff7df,.074,'glass',.44)
function eye(node,x,y,z,size,tilt=-.6,mask=false){
  const eyes=group(node,x,y)
  for(const s of sides){
    const b=new Model()
    if(mask){
      b.cyl(navy,0,0,0,1.722*size,1.724*size,.686*size,axisZ,18)
      b.ring(coral,0,0,.342*size,1.55*size,.205*size,null,22,7)
      b.egg(white,0,0,.384*size,size*1.35,size*1.362,.449*size,null,18)
    }
    const d=mask?.731*size:0
    b.egg(ink,0,.006,d,.832*size,1.083*size,.686*size,null,16)
    b.egg(glint,-.239*size,.422*size,d+.578*size,.302*size,.314*size,.193*size,null,9)
    b.egg(glint,.347*size,-.347*size,d+.581*size,.146*size,.134*size,.103*size,null,7)
    const lens=b.build(eyes,0,0,z*s,artTwo)
    lens.rotation.y=s===1?-tilt:PI+tilt
  }
  return eyes
}
function paddle(node,s,kind){
  const b=new Model()
  if(kind===0){
    plume(b,ocean,[[.107,.031,0,.041,.041],[.011,.018,.084*s,.065,.116],[-.122,-.026,.198*s,.077,.166],[-.247,-.041,.263*s,.054,.119],[-.376,-.06,.316*s,.005,.005]],{steps:16,ribs:10})
    for(let i=0;i<3;i++)b.egg(lime,-.092-i*.077,.023-i*.022,s*(.275+.036*i),.037,.019,.036,.037,8)
    return b.build(node,.003,-.041,.216*s,artTwo)
  }else if(kind===1){
    // The rounded leading edge falls away to a long pointed manta wing.
    const profile=(u,v,h=0)=>{
      const tip=v*v
      const x=.397-.818*u
      return [x*(1-v)+(-.234-.213*v)*v+.045*sin(PI*v)*u,
        .121*(1-tip)*sin(PI*u)-.151*v+.227*tip*tip+h,
        s*(.206+v*.784+.049*sin(PI*u))]
    }
    b.grid(ray,15,14,(u,v)=>profile(u,v))
    b.grid(lavender,15,14,(u,v)=>profile(u,v,-.053*(1-v)*sin(PI*u)))
    b.pipe(berry,Array.from({length:11},(_,i)=>profile(.026,i*.1,.012)),.019,13,7)
    for(let j=0;j<5;j++){
      const [x,y,z]=profile(.239+.128*(j%2),.232+.136*j)
      b.egg(j%2?pearl:beacon,x,y+.006,z,.044-.004*j,.019,.037,null,9)
    }
    return b.build(node,0,-.008,0,artTwo)
  }
  const base=kind===3?black:deep
  plume(b,base,[[.093,.011,0,.024,.036],[.011,-.045,.057*s,.104,.107],[-.099,-.111,.138*s,.087,.103],[-.193,-.175,.198*s,.058,.073],[-.266,-.181,.239*s,.004,.002]],{steps:14})
  if(kind===2)b.egg(lagoon,-.109,-.133,.21*s,.056,.015,.029,.582,8)
  return b.build(node,.076,-.049,s*.164,artTwo)
}

function turtle(g){
  const b=new Model()
  b.egg(butter,-.115,-.042,0,.437,.191,.336,.038,19)
  b.egg(forest,-.132,.133,0,.467,.308,.393,.063,20)
  b.egg(ocean,-.111,.046,0,.499,.161,.421,.062,21)
  b.egg(lime,-.111,.018,0,.506,.106,.411,.062,21)
  b.egg(forest,-.124,.148,0,.465,.282,.387,.064,20)
  for(const s of sides){
    for(let j=0;j<3;j++){
      const x=-.135+.247*(j-1)
      const f=j===1?1:.773
      b.egg(j===1?ocean:sea,x,.245+.029*(j-1),s*.269*f,.134,.131*f,.108*f,[-.49*s,.387*s*(j-1),.051],10)
    }
    b.egg(sea,-.406,-.106,s*.262,.188,.069,.122,[.021,-.688*s,.187],12)
  }
  for(let i=0;i<3;i++)b.egg(i===1?lime:sea,-.11+(i-1)*.248,.401-.048*(i-1)**2,0,.144,.076,.167,-.553*(i-1),12)
  b.egg(sea,-.593,-.016,0,.146,.076,.069,.14,9)
  b.egg(sea,.151,.044,0,.251,.187,.182,.387,15)
  b.build(g)
  const head=group(g,.382,.166)
  const h=new Model()
  h.egg(sea,.014,.042,0,.315,.292,.305,.049,21)
  h.egg(lime,.129,-.012,0,.278,.18,.289,.008,18)
  h.egg(butter,.166,-.078,0,.233,.129,.262,.024,16)
  h.egg(ink,.359,-.051,0,.035,.028,.102,.071,12)
  h.egg(lime,.298,-.009,0,.119,.076,.148,0,14)
  h.egg(butter,.31,-.085,0,.084,.029,.113,0,12)
  for(const s of sides){
    h.egg(forest,.381,.029,s*.054,.017,.018,.013,.489,9)
    h.egg(cheek,.173,-.064,.232*s,.047,.024,.028,.1,9)
    h.rod(navy,[-.237,.082,s*.18],[.114,.081,.296*s],.03,.034,8)
  }
  h.pipe(navy,[[.17,.059,.244],[.27,.104,.15],[.335,.116,0],[.27,.104,-.15],[.17,.059,-.244]],.024,13,7)
  h.build(head)
  const eyes=eye(head,.169,.11,.215,.09,-.562,true)
  return {head,eyes,scale:1.917}
}

function manta(g){
  const b=new Model()
  plume(b,ray,[[-.598,-.003,0,.005,.006],[-.387,.018,0,.105,.181],[-.166,.05,0,.207,.371],[.114,.017,0,.247,.419],[.309,.003,0,.182,.369],[.461,.002,0,.064,.229],[.472,-.018,0,.005,.02]],{steps:21,ribs:16})
  b.egg(lavender,.118,-.082,0,.356,.135,.377,.04,18)
  b.egg(cream,.242,-.065,0,.257,.148,.323,.031,16)
  b.egg(ink,.486,-.05,0,.024,.032,.137,.042,12)
  b.egg(cream,.47,-.083,0,.032,.023,.137,.03,12)
  for(const s of sides){
    b.egg(berry,.214,.059,s*.32,.188,.158,.132,-.234,14)
    b.egg(cheek,.341,-.032,.369*s,.056,.033,.063,-.083,10)
    plume(b,ray,[[.278,-.048,.173*s,.049,.099],[.483,-.063,.192*s,.059,.101],[.607,.001,.176*s,.066,.072],[.659,.117,.144*s,.001,.002]],{steps:17})
    b.egg(beacon,.61,.044,s*.163,.039,.051,.064,-.222,11)
    for(let i=0;i<4;i++)b.egg(i%2?berry:beacon,.154-.114*i,.222-.012*i,.221*s,.038,.022,.032,.16,8)
  }
  b.ring(brass,.021,.244,0,.117,.025,[PI*.5,0,0],17,6)
  b.egg(pearl,.019,.309,0,.067,.069,.066,null,11)
  b.build(g,0,0,0,artTwo)
  const tail=new Model()
  sweep(tail,ray,[[0,0,0,.073],[-.286,.048,0,.036],[-.626,.21,0,.026],[-.838,.156,0,.02],[-.977,.073,.016,.005]],21,8)
  tail.egg(beacon,-.872,.127,0,.09,.041,.047,.371,10)
  return {eyes:eye(g,.341,.081,.375,.091,-.392),tail:tail.build(g,-.371,.018,0),scale:2.082}
}

function porpoise(g,orca){
  const base=orca?black:sky,fin=orca?black:deep
  const b=new Model()
  plume(b,base,[[-.484,.025,0,.091,.114],[-.217,.004,0,.225,.243],[.08,.041,0,.329,.301],[.291,.058,0,.305,.304],[.492,.013,0,.211,.224],[.579,.003,0,.081,.132],[.596,-.008,0,.008,.033]],{steps:25,ribs:17})
  b.egg(cream,.171,-.103,0,.409,.184,.292,.015,19)
  b.egg(orca?navy:lagoon,.446,-.042,0,.152,.089,.216,.093,15)
  if(!orca){
    b.egg(cream,.588,-.105,0,.226,.069,.121,.076,17)
    b.egg(ink,.59,-.069,0,.24,.035,.136,.093,15)
    b.egg(sky,.575,-.014,0,.273,.073,.143,.012,18)
  }else{
    b.egg(black,.466,-.009,0,.17,.136,.182,-.03,15)
    b.egg(ink,.523,-.071,0,.107,.027,.169,.043,14)
    b.egg(cream,.464,-.116,0,.15,.051,.165,.023,14)
  }
  for(const s of sides){
    b.egg(orca?white:deep,.273,.099,s*.244,.141,.131,.086,.261,14)
    b.egg(cheek,.337,-.052,.256*s,.055,.029,.032,[0,-.52*s,.132],10)
    if(!orca)b.egg(lagoon,-.126,.03,.265*s,.134,.048,.021,-.055,10)
  }
  plume(b,fin,[[-.037,.283,0,.139,.061],[-.073,.388,0,.086,.051],[-.14,.489,0,.068,.034],[-.238,orca?.641:.547,0,.002,.002]],{plane:'x',steps:16})
  if(orca){
    b.ring(ribbon,-.151,.026,0,.269,.051,[PI*.5,0,0],24,8)
    b.egg(beacon,-.118,-.103,.274,.078,.075,.049,null,10)
    b.cyl(gold,.242,.397,0,.128,.102,.124,null,14)
    for(let i=0;i<6;i++){
      const a=i*TAU/6
      const x=.242+.115*cos(a),z=.115*sin(a)
      b.cyl(gold,x,.48,z,.009,.057,.108,null,7)
      b.egg(i%2?coral:beacon,x,.541,z,.026,.026,.026,null,7)
    }
  }else{
    b.egg(pearl,.321,.317,.073,.045,.014,.024,-.359,9)
    for(let j=0;j<3;j++)b.egg(lagoon,-.202-j*.081,.087-j*.012,.221-j*.024,.024,.027,.019,.224,7)
  }
  b.build(g,0,0,0,artTwo)
  const t=new Model()
  plume(t,base,[[.082,.002,0,.162,.183],[-.123,-.012,0,.129,.137],[-.272,-.024,0,.078,.081],[-.434,.02,0,.051,.048]],{steps:13})
  for(const s of sides){
    t.egg(fin,-.508,.03,s*.146,.19,.046,.117,[-.034*s,.806*s,.09],14)
    if(orca)t.egg(cream,-.536,.005,s*.147,.164,.031,.114,[-.084*s,.726*s,.091],10)
  }
  return {eyes:eye(g,.373,.077,.278,.081,-.519),tail:t.build(g,-.389,.009),scale:orca?1.784:1.722}
}

export class Swimmer{
  constructor(parent,kind){
    this.kind=kind
    this.g=group(parent)
    Object.assign(this,kind===0?turtle(this.g):kind===1?manta(this.g):porpoise(this.g,kind===3))
    this.flippers=sides.map(s=>paddle(this.g,s,kind))
    clearShapes()
  }
  move(t,action=0){
    const stroke=t*(this.kind===0?8.375:this.kind===1?5.381:7.884)
    this.eyes.scale.y=1-.953*ramp(.088,.005,abs((t+.36)%3.165-1.44))
    if(this.head){
      this.head.rotation.y=-.181-.312*sin(t*1.66)
      this.head.rotation.z=.102*sin(stroke)+.264*action
    }
    if(this.tail){
      this.tail.rotation.z=.31*sin(stroke)
      this.tail.rotation.y=.293*sin(stroke*.64)
    }
    for(const [i,fin] of this.flippers.entries()){
      const s=sides[i]
      fin.rotation.x=s*(this.kind===1?-.752*sin(stroke+.788*s):-.503*sin(stroke+.343*s))-.067
      fin.rotation.y=s*(this.kind===0?.485*cos(stroke):.127*cos(stroke))
    }
  }
}
