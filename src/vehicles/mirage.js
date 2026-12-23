import {Model,paint,artTwo,brass,gold,steel,rim,bronze,aged,seam,hide,leather,cream,thread,white} from '../brdf.js'
import {group,mesh} from '../mesh.js'
import {PI,TAU,sin,cos,lerp,abs,min,max,clamp,hash,ramp,spring as relax} from '../math.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {Rig,iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,spring,lens,fender,ribbon} from './rig.js'

const coal=paint(0x252635,.388,'metal'),char=paint(0x111621,.35)
const soot=paint(0x373441,.539),red=paint(0xa71723,.296)
const copper=paint(0xd17439,.255,'metal'),parchment=paint(0xffe3af,.54)
const night=paint(0x191449,.312),midnight=paint(0x332087,.285),amethyst=paint(0x8240e5,.283)
const dawn=paint(0xffbd1f,.258,'metal'),saffron=paint(0xff7a23,.292),day=paint(0xffed7f,.142,'satin',.547)
const indigo=paint(0x101d46,.454),azure=paint(0x1f58ab,.247,'metal')
const iris=paint(0x277beb,.241,'glass',.161),jade=paint(0x10dec4,.283,'satin',.143)
function star(b,x,y,z,r,mat=day,n=5){
  for(let j=0;j<n;j++){
    const a=TAU*j/n
    b.rod(mat,[x+sin(a)*r*.222,y+cos(a)*r*.222,z],[x+sin(a)*r,y+cos(a)*r,z],r*.33,.001,5)
  }
  b.egg(beam,x,y,z+.097*r,r*.268,r*.286,r*.255,null,9)
}
function boiler(b,x,t,y,z,r,col){
  b.rod(col,[x,y,z],[t,y,z],r,r,24)
  for(const a of [x,t])b.ring(brass,a,y,z,r,.021,axisX,24,6)
}
// A saddle-tank engine. The equal driving axles share a crank circle.
// On each side the lead crank drives a finite-length rod on a linear slide.
export function express(root,item){
  const rig=new Rig(root,item,{
    stance:0.742,seat:[-.469,1.473],hub:[-.055,.796,.241],hands:[.489,1.774,.485],lean:.029,
    drive:.865,lamp:[1.711,1.182,0],center:.037,width:4.158,height:2.298,exhaust:[-1.781,.659,.044],
    shadow:[[-.134,.861,0,3.357,.416,.571],[.933,1.183,0,1.243,.627,.588],[-1.317,1.371,0,.777,.615,.568]]
  })
  const b=rig.body
  const z=.274,h=.468
  const large=rig.wheel(-1.233,h,'rail',{w:.068,z})
  const bogie=rig.wheel(.794,.286,'rail',{w:.053,z,trim:brass})
  for(const s of sides){
    for(const x of [-1.233,-.248]){
      if(s===-1||x===-.248)rig.wheel(x,h,'rail',{w:.068,z:z*s,geo:large.geometry})
      disc(b,copper,x,h,z*s,.101,.173,13)
      disc(b,red,x,h,.373*s,.064,.056,9)
    }
    if(s===-1)rig.wheel(.794,.286,'rail',{w:.053,z:z*s,geo:bogie.geometry})
    rig.wheel(1.423,.286,'rail',{w:.053,z:z*s,geo:bogie.geometry})
    b.box(iron,.974,.465,z*s,1.352,.116,.195,null,.043)
    b.box(red,1.123,.855,.333*s,1.686,.113,.047,null,.021)
    b.box(brass,1.129,.853,.362*s,1.697,.033,.019)
    boiler(b,.554,1.096,.572,.434*s,.12,coal)
    b.rod(steel,[.011,.572,.435*s],[.714,.572,.435*s],.022)
    const link=new Model()
    link.box(copper,-.493,0,0,1.056,.076,.049,null,.021)
    link.box(gold,-.493,0,.028*s,.812,.022,.027,null,.009)
    for(const x of [-.985,0]){
      disc(link,steel,x,0,0,.083,.085,11)
      disc(link,red,x,0,.049*s,.051,.039,10)
    }
    const radius=.201
    const phase=dist=>dist/h+(s<0?PI*.5:0)
    const ax=dist=>-.248+radius*cos(phase(dist))
    const ay=dist=>h-radius*sin(phase(dist))
    rig.joint(link,0,h,s*.414,(m,{dist})=>{m.position.x=ax(dist);m.position.y=ay(dist)})
    const rod=new Model()
    const length=.774
    rod.box(steel,length*.5,0,0,length,.056,.047,null,.019)
    rod.box(bronze,length*.5,0,.027*s,length-.195,.024,.019,null,.007)
    for(const x of [0,length])disc(rod,brass,x,0,0,.054,.064,12)
    rig.joint(rod,0,h,s*.493,(m,{dist})=>{
      m.position.x=ax(dist)
      m.position.y=ay(dist)
      m.rotation.z=Math.asin((.572-m.position.y)/length)
    })
    b.box(char,-.71,.917,.269*s,1.973,.067,.219,null,.027)
    b.box(brass,-.711,.952,.358*s,1.969,.043,.034,null,.016)
  }
  b.box(coal,-.098,.933,0,3.514,.29,.647,null,.096)
  boiler(b,.266,1.552,1.182,0,.354,char)
  for(const x of [.464,.962,1.349]){
    b.ring(bronze,x,1.182,0,.356,.051,axisX,31,8)
    b.ring(gold,x+.025,1.181,0,.391,.017,axisX,27,6)
  }
  for(const s of sides){
    b.pipe(brass,[[.219,1.066,s*.339],[.266,1.247,s*.416],[1.352,1.247,s*.42],[1.488,1.187,s*.289]],.024,13,7)
    for(let j=0;j<5;j++)b.egg(gold,.497+j*.188,1.011,s*.32,.017,.017,.016,null,6)
    b.egg(red,.849,1.206,s*.422,.203,.174,.035,null,15)
    b.ring(brass,.849,1.207,s*.448,.158,.018,null,21,7)
    star(b,.849,1.207,s*.469,.124,brass)
  }
  b.egg(iron,1.59,1.183,0,.11,.343,.347,0,19)
  b.ring(gold,1.599,1.183,0,.281,.024,axisX,25,6)
  lens(b,1.711,1.182,0,.213,gold)
  // Flared stack, whistle and rivets.
  b.cyl(iron,1.213,1.644,0,.108,.177,.361,null,17)
  b.cyl(char,1.213,1.853,0,.223,.119,.195,null,19)
  b.cyl(brass,1.213,1.957,0,.225,.235,.064,null,19)
  b.cyl(coal,1.213,1.998,0,.179,.184,.037,null,17)
  b.cyl(brass,.757,1.581,0,.096,.122,.224,null,13)
  b.egg(gold,.757,1.687,0,.104,.092,.095,null,11)
  for(let i=0;i<4;i++){
    const p=new Model()
    p.egg(i%2?ivory:parchment,0,0,0,.111,.095,.104,null,10)
    p.egg(white,.046,.054,.012,.077,.064,.068,null,8)
    rig.joint(p,1.213,2.01,0,(m,{t,boost,parked,menu})=>{
      const f=(t*1.198+i*.25)%1
      m.position.x=1.213-(parked?.923:.314)*f*f
      m.position.y=2.018+f*(parked?.564:.293)
      m.scale.setScalar((.815+boost*.41)*sin(f*PI))
      m.visible=parked||!menu
    })
  }
  b.box(coal,-1.235,1.282,0,1.028,.528,.691,null,.049)
  for(let j=0;j<27;j++){
    const x=-1.593+.79*hash(10*j),z=.53*(hash(57+j)-.5)
    b.egg(j%2?char:soot,x,1.54+.134*hash(82+j),z,.121,.111,.116,j*4.52,6)
  }
  b.box(brass,-1.227,1.547,0,1.054,.044,.726,null,.016)
  for(const s of sides){
    b.box(bronze,-1.239,1.29,.351*s,.803,.281,.018,null,.009)
    b.box(coal,-1.238,1.293,.365*s,.766,.253,.026,null,.013)
    for(let j=0;j<7;j++)b.box(gold,-1.544+j*.102,1.302,.386*s,.036,.165,.022,-.249,.011)
  }
  // Slotted pilot at the nose.
  for(let j=-4;j<=4;j++){
    b.rod(j%2?brakeRed:scarlet,[1.601,.763,j*.119],[1.964,.144,j*.139],.027,.048,7,true)
  }
  b.box(red,1.956,.146,0,.12,.091,1.219,null,.037)
  b.box(char,1.593,.776,0,.293,.149,1.089,null,.058)
  b.rod(steel,[-.448,.77,0],[-.468,1.472,0],.104)
  rig.bar(.32,1.385,.039,brass,black,.061)
  rig.saddle(red,brass,.96)
  return rig.seal()
}
const brakeRed=paint(0x7c1524,.359)


const violet=paint(0x7344cf,.282),lilac=paint(0xddb5ff,.32,'satin',.146)
function pendant(rig,x,y,z,h,r,k=0){
  const jewel=new Model()
  jewel.rod(gold,[0,0,0],[0,-h,0],.009,.008,6)
  for(let j=0;j<3;j++)jewel.egg(gold,0,-h*j/3,0,.019,.017,.018,null,8)
  star(jewel,0,-h-r,0,r)
  jewel.ring(brass,0,-h-r,0,1.046*r,.014,0,17,6)
  rig.joint(jewel,x,y,z,(m,{t,air,boost})=>{
    m.rotation.z=.286*sin(t*3.63+k)-.15-.251*boost
    m.rotation.x=.164*cos(t*3.61+k)+.19*air
  })
}
// A floating crescent. The raised wall is a bent, tapered elliptical loft
// with a second band tracing its inside edge, not a pair of hidden wheels.
export function lune(root,item){
  const rig=new Rig(root,item,{
    stance:0.546,seat:[-.301,1.383],hub:[.057,.782,.223],hands:[.601,1.84,.435],lean:.071,
    drive:.762,lamp:[1.487,1.254,0],center:-.093,width:3.925,height:2.711,exhaust:[-1.417,.579,0],
    contacts:[{x:-.098,y:.141,z:0,r:1.136,width:.213,runner:true}],
    shadow:[[.008,.473,0,2.439,.541,.56],[-1.351,1.351,0,.415,1.617,.331],[1.276,1.031,0,.376,1.051,.336]]
  })
  const b=rig.body
  const path=[[-1.081,2.639,0,.004],[-1.424,2.437,0,.091],[-1.646,1.912,0,.174],[-1.634,1.354,0,.231],[-1.375,.917,0,.302],[-.742,.581,0,.378],[.016,.478,0,.321],[.745,.571,0,.272],[1.284,.914,0,.227],[1.565,1.394,0,.142],[1.706,1.982,0,.006]]
  sweep(b,night,path,67,17,1.099)
  for(const s of sides){
    // Recessed enamel under two raised rails.
    const rail=[[-1.085,2.63,.006*s],[-1.382,2.41,.068*s],[-1.493,1.934,.065*s],[-1.427,1.526,.118*s],[-1.061,1.123,.166*s],[-.633,.967,.22*s],[.021,.861,.209*s],[.719,.933,.159*s],[1.166,1.129,.148*s],[1.417,1.531,.081*s],[1.702,1.98,.01*s]]
    b.pipe(brass,rail,.046,51,8)
    const border=[[-1.068,2.631,.007*s],[-1.543,2.409,.043*s],[-1.807,1.973,.064*s],[-1.866,1.369,.118*s],[-1.517,.722,.183*s],[-.76,.244,.193*s],[.033,.164,.167*s],[.794,.329,.14*s],[1.458,.77,.142*s],[1.706,1.343,.096*s],[1.711,1.976,.002*s]]
    b.pipe(gold,border,.039,51,8)
    b.pipe(violet,path.slice(1,-1).map(([x,y,z,r])=>[x,y-.037,s*r*1.013]),.074,47,8)
    path.slice(2,-1).forEach(([x,y,z,r],i)=>{
      const d=r*1.068*s
      if(i===4)return
      star(b,x,y,d+s*.079,i%2?.117:.079,i%3?day:lilac,4)
      for(const k of sides)b.egg(beam,x+k*.135,y+.032*k,d+s*.062,.025,.026,.027,null,7)
    })
    for(let i=0;i<7;i++){
      const q=(i-3)*.241
      b.egg(i%2?amethyst:midnight,q,.996-q*q*.323,.103*s,.235,.154,.157,-.311*q,13)
    }
    b.pipe(gold,[[-.435,1.218,.122*s],[-.301,1.046,.179*s],[.353,1.091,.073*s],[.689,1.397,.071*s]],.042,15,8)
    b.pipe(brass,[[.723,1.43,.121*s],[.831,1.174,.262*s],[1.142,1.178,.201*s],[1.233,1.336,.111*s],[1.137,1.395,.136*s],[1.067,1.336,.156*s]],.045,22,8)
  }
  b.cyl(indigo,-.291,1.212,0,.116,.215,.29,null,19)
  rig.saddle(violet,brass,1.179)
  rig.bar(.712,1.327,.037,gold,midnight,.039)
  b.egg(uvblue,1.497,1.211,0,.229,.224,.21,0,21)
  b.ring(day,1.495,1.215,0,.216,.025,0,26,7)
  star(b,1.519,1.217,.203,.15)
  pendant(rig,-1.091,2.622,0,.496,.179,.3)
  pendant(rig,1.656,1.909,.189,.351,.111,1.39)
  pendant(rig,-1.526,1.317,.186,.251,.103,2.344)
  // Thin luminous orbital rings rotate around the crescent's base.
  const orbit=new Model()
  orbit.ring(lilac,0,0,0,1.113,.014,flat,49,5)
  for(let j=0;j<6;j++){
    const a=TAU*j/6
    star(orbit,1.113*cos(a),.017,1.113*sin(a),.076,j%2?day:cold,4)
  }
  rig.joint(orbit,0,.143,0,(m,{t,ride})=>{
    const pull=ride?.gravity>0
    m.rotation.y=(pull?-3.664:-1.369)*t
    m.rotation.x=sin(t*3.82)*.047
    m.scale.setScalar((pull?1.581:1.009)+sin(t*2.054)*.069)
  })
  return rig.seal()
}
const uvblue=paint(0x4962f4,.213,'glass',.164)


function quill(b,c,root,end,w,bulge=0){
  const p=(t,a=1)=>{
    const u=Math.sin(PI*t)
    return [lerp(root[0],end[0],t),lerp(root[1],end[1],t)+bulge*u,lerp(root[2],end[2],t),w*a,.041*a]
  }
  plume(b,c,[p(0,.281),p(.327),p(.726,.821),p(.91,.492),p(1,.012)],{steps:12,ribs:8})
  b.pipe(brass,[.131,.311,.655,.905].map(f=>{
    const [x,y,z]=p(f)
    return [x,y,z+Math.sign(z)*.031]
  }),.009,8,5)
}
// A gilded chariot with an Egyptian falcon prow and two outboard suns.
// The rays turn with the wheels while the pinions open around the axle.
export function sunbird(root,item){
  const rig=new Rig(root,item,{
    stance:0.501,seat:[-.274,1.536],hub:[.189,.624,.254],hands:[.691,1.722,.469],lean:-.082,
    width:4.091,height:2.291,center:-.126,drive:.976,lamp:[1.795,1.548,0],
    exhaust:[-1.583,.813,0],shadow:[[-.894,.786,0,1.681,1.117,.97],[.721,.952,0,1.18,.871,.612],[1.321,1.311,0,.487,.967,.405]]
  })
  const b=rig.body
  const x=-.933,y=.687
  const wheels=new Model()
  wheels.ring(iron,0,0,0,y-.062,.062,0,51,9)
  wheels.ring(brass,0,0,0,y-.111,.072,0,48,8)
  wheels.ring(indigo,0,0,0,y-.177,.038,0,45,7)
  for(const s of sides){
    wheels.ring(day,0,0,s*.059,.574,.018,0,46,6)
    wheels.ring(dawn,0,0,s*.058,.517,.016,0,39,6)
  }
  for(let j=0;j<16;j++){
    const a=TAU*j/16
    wheels.rod(j%2?dawn:saffron,[cos(a)*.179,sin(a)*.179,0],[cos(a+.174)*.565,sin(a+.174)*.565,0],.066,.013,7)
    wheels.egg(j%2?jade:red,.57*cos(a),.57*sin(a),.069,.025,.041,.017,a,8)
  }
  disc(wheels,azure,0,0,0,.304,.137,24)
  disc(wheels,brass,0,0,0,.276,.16,24)
  wheels.egg(red,0,0,0,.234,.234,.135,0,17)
  wheels.ring(day,0,0,.096,.213,.024,0,19,5)
  const geo=wheels.geometry()
  for(const s of sides){
    rig.wheel(x,y,'fan',{geo,z:.446*s})
    b.rod(dawn,[x,y,s*.392],[.559,.583,.219*s],.059,.054)
    b.rod(indigo,[x,y,s*.292],[-.282,1.521,s*.129],.068,.089)
    b.rod(brass,[x,y,s*.518],[x,y,s*.258],.084)
    b.egg(saffron,x,y,s*.585,.143,.145,.084,0,13)
    b.egg(day,x,y,s*.641,.106,.107,.063,0,11)
    // Feathered fenders fan out when the sun is charged.
    const wing=new Model()
    for(let j=0;j<6;j++){
      const start=[-.012,.073,.023*s]
      const end=[-1.534+j*.153,.742-j*.182,(.16+j*.017)*s]
      quill(wing,[dawn,azure,jade,azure,saffron,dawn][j],start,end,.104,.135)
    }
    for(let j=0;j<4;j++){
      quill(wing,j%2?dawn:brass,[0,.083,s*.137],[-.736+.108*j,.51-.173*j,.268*s],.119,.052)
    }
    wing.egg(azure,0,-.021,.109*s,.217,.164,.106,-.247,15)
    wing.egg(day,-.013,.045,.194*s,.134,.061,.032,-.394,12)
    rig.joint(wing,-.546,1.168,.414*s,(m,{t,parked,glide,boost,ride})=>{
      const f=ride?.charged?1:parked?.541+.464*sin(t*2):max(glide,boost)
      m.rotation.x=s*(.328+.36*f)
      m.rotation.z=.209-.387*f
    })
  }
  rig.wheel(1.198,.306,'wagon',{w:.047,trim:brass})
  rig.fork(1.198,.306,1.077,.931,.154,.059,azure)
  b.cyl(indigo,-.932,.687,0,.107,.109,.94,axisZ,14)
  loftXYZ(b,indigo,'x',[[-1.444,1.017,0,.021,.128],[-.952,1.092,0,.276,.401],[-.534,1.012,0,.455,.282],[-.006,.883,0,.313,.224],[.473,.876,0,.326,.222],[1.106,.871,0,.346,.324],[1.354,.973,0,.084,.188]],21,3)
  b.pipe(dawn,[[-.357,1.341,0],[.189,1.024,0],[.619,1.141,0],[.986,1.447,0]],.119,16,10)
  rig.saddle(red,dawn,1.044)
  rig.bar(.729,1.185,.041,dawn,navyBlue,-.112)
  for(const s of sides){
    b.pipe(brass,[[.251,.527,s*.161],[.673,.511,s*.289],[1.272,.709,s*.271],[1.433,1.378,s*.224]],.046,17,7)
    for(let j=0;j<5;j++){
      b.rod([gold,iris,jade,iris,gold][j],[.494+j*.137,.63+j*.039,.295*s],[.724+j*.117,1.136+j*.039,s*.309],.067,.089,9,true)
    }
  }
  // Falcon head, hooked bill, kohl-lined eye and sun disk.
  loftXYZ(b,gold,'y',[[.825,1.154,0,.241,.259],[1.137,1.211,0,.231,.236],[1.389,1.306,0,.29,.313],[1.625,1.326,0,.324,.299],[1.819,1.284,0,.257,.241],[1.881,1.293,0,.094,.081]],21,3)
  b.egg(azure,1.257,1.661,0,.369,.282,.322,null,21)
  b.egg(dawn,1.558,1.59,0,.276,.137,.192,-.125,16)
  sweep(b,dawn,[[1.651,1.632,0,.106],[1.777,1.591,0,.081],[1.796,1.512,0,.044],[1.757,1.431,0,.003]],13,9)
  for(const s of sides){
    b.egg(indigo,1.376,1.633,.288*s,.176,.093,.049,-.226,14)
    b.egg(day,1.393,1.632,.328*s,.093,.064,.029,-.04,13)
    b.egg(char,1.418,1.636,.354*s,.038,.044,.012,0,9)
    b.egg(brass,1.368,1.708,.295*s,.18,.024,.041,-.274,13)
    b.pipe(indigo,[[1.382,1.61,s*.32],[1.342,1.516,s*.32],[1.255,1.446,s*.31]],.017,8,6)
    for(let j=0;j<5;j++)b.box(j%2?jade:gold,.988-j*.055,1.59-j*.094,.245*s,.256,.092,.112,-.294,.021)
  }
  disc(b,brass,1.256,1.979,0,.214,.118,23)
  b.egg(scarlet,1.256,1.979,0,.18,.18,.089,0,16)
  b.ring(day,1.256,1.979,.059,.19,.013,0,24,6)
  return rig.seal()
}
const navyBlue=paint(0x01234e,.284)


const bone=paint(0xf4eef9,.325),alum=paint(0xc7cbe4,.267,'metal')
const solar=paint(0x181f79,.236),neon=paint(0xd03af1,.25,'satin',.25)
const orchid=paint(0x7e248d,.294),mars=paint(0xfc443a,.311)
function panel(b,x,y,z){
  b.box(steel,x,y,z,1.037,.703,.064,null,.021)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const a=x+(i-2)*.198,d=y+(j-1.5)*.164
    b.box(i%2?solar:azure,a,d,z,.191,.156,.081,null,.014)
    b.box(iris,a,d,z+.043,.091,.147,.009)
    b.box(brass,a,d,z+.047,.008,.148,.012)
  }
}
export function rover(root,item){
  const rig=new Rig(root,item,{
    stance:0.798,seat:[-.399,1.389],hub:[.037,.774,.229],hands:[.684,1.672,.46],lean:-.011,
    width:4.427,height:2.379,center:.05,lamp:[1.592,1.294,.156],drive:.989,
    exhaust:[-1.683,.942,0],shadow:[[-.098,.95,0,3.029,.601,.726],[-1.234,1.659,0,.729,.531,.411]]
  })
  const b=rig.body,{base,edge,light}=rig.c
  let geo
  for(const s of sides){
    for(const x of [-1.326,-.134,1.059]){
      const z=.447*s
      const wheel=rig.wheel(x,.382,'rover',{w:.098,knobs:2,z,geo,trim:alum})
      geo=wheel.geometry
      const p=[x,.382,z]
      const offset=x<0?.311:-.291
      b.rod(indigo,p,[x+offset,.779,z],.057,.066,8,true)
      b.rod(alum,[x,.382,z-.029*s],[x-offset*.88,.779,z],.044,.043,7)
      b.rod(steel,[x+offset,.779,z],[x+offset,1.117,.268*s],.054)
      spring(b,[x,.417,z+.029*s],[x+offset,.799,z+.036*s],.061,5,.014,mars)
      b.cyl(brass,x,.382,z+s*.127,.074,.079,.057,axisZ,9)
      b.cyl(bone,x,.382,z+s*.169,.049,.041,.037,axisZ,7)
    }
    // Rocker arms, articulated outboard hubs.
    b.pipe(indigo,[[-1.319,.382,.578*s],[-.684,.781,.532*s],[-.137,.379,.588*s]],.058,13,7)
    b.rod(steel,[-.677,.796,.512*s],[.509,.944,.458*s],.052)
    b.rod(orchid,[.448,.946,.473*s],[1.055,.384,.579*s],.084,.071)
    b.cyl(edge,-.639,.783,.558*s,.091,.088,.11,axisZ,10)
  }
  b.box(orchid,-.078,.914,0,3.207,.368,.711,0,.094)
  b.box(bone,-.073,1.114,0,3.219,.293,.724,null,.082)
  for(const s of sides){
    b.box(iron,-.121,.982,.366*s,2.962,.098,.039,null,.013)
    for(let j=0;j<13;j++){
      const x=-1.493+j*.226
      b.box(j%3?cold:edge,x,.981,.387*s,.183,.037,.017,null,.006)
    }
    for(let j=0;j<4;j++)b.box(orchid,-1.396+j*.101,1.135,.366*s,.043,.13,.041,.296,.01)
    b.box(brass,.311,1.101,.361*s,.306,.16,.033,null,.018)
    b.egg(iris,.881,1.12,.362*s,.162,.139,.036,null,14)
    b.ring(brass,.881,1.121,.379*s,.149,.017,0,15,5)
    star(b,.876,1.112,.405*s,.104,beam,4)
    b.rod(steel,[.543,1.263,s*.204],[.706,1.513,s*.157],.03,.051)
  }
  // Solar panel and motorised parabolic dish.
  const cells=new Model()
  panel(cells,0,0,0)
  b.rod(steel,[-1.373,1.177,0],[-1.492,1.474,0],.047)
  rig.joint(cells,-1.463,1.578,.104,(m,{t,boost,menu})=>{
    m.rotation.set(-.389,-.25+.182*cos(t*1.832),-.231-.409*boost)
  })
  b.rod(brass,[-1.58,1.22,-.18],[-1.622,1.943,-.168],.031)
  const dish=new Model()
  dish.cyl(bone,0,.101,0,.309,.061,.171,0,21)
  dish.cyl(iris,0,.129,0,.258,.061,.155,0,21)
  dish.ring(brass,0,.188,0,.306,.024,flat,19,6)
  dish.rod(steel,[0,0,0],[0,.383,0],.024)
  dish.egg(neon,0,.384,0,.066,.069,.069,null,9)
  rig.joint(dish,-1.627,1.913,-.168,(m,{t})=>{m.rotation.z=.863+.286*sin(t*1.291);m.rotation.y=.357*sin(t*1.889)})
  b.rod(iron,[-.382,.845,0],[-.394,1.384,0],.098)
  rig.saddle(indigo,cold)
  rig.bar(.641,1.301,.037,alum,orchid,.031)
  b.box(indigo,1.388,1.271,0,.323,.299,.696,null,.098)
  for(const s of sides)lens(b,1.592,1.294,.156*s,.133,bone,cold)
  b.rod(brass,[1.206,1.326,0],[1.107,1.744,0],.049)
  b.rod(steel,[1.392,1.418,0],[1.209,1.785,0],.066)
  b.cyl(orchid,1.157,1.752,0,.129,.127,.274,axisZ,13)
  b.cyl(bone,1.157,1.752,0,.087,.091,.311,axisZ,11)
  const arm=new Model()
  arm.box(bone,.43,0,0,.869,.149,.138,0,.051)
  arm.box(iris,.486,0,.071,.502,.061,.024,null,.012)
  arm.cyl(orchid,.861,0,0,.119,.117,.253,axisZ,13)
  arm.cyl(alum,.861,0,0,.076,.07,.295,axisZ,10)
  const grip=rig.joint(arm,1.157,1.747,0,(m,{t,ride})=>{
    m.rotation.z=-.291+.155*sin(3.114*t)-.376*(ride?.scoop||0)
  })
  for(const s of sides){
    const jaw=new Model()
    jaw.pipe(steel,[[0,0,0],[.011,-.157,s*.159],[.058,-.401,s*.156],[.073,-.466,s*.069]],.043,10,7)
    jaw.egg(orchid,.058,-.43,.116*s,.069,.121,.044,.212,10)
    rig.joint(jaw,.865,-.021,.059*s,(m,{t,ride})=>{m.rotation.x=s*(.306*cos(t*3.114)+.429*(ride?.scoop||0))},grip)
  }
  return rig.seal()
}
