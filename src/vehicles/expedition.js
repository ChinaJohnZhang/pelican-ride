import {Model,paint,artTwo,brass,gold,steel,rim,bronze,aged,seam,hide,leather,cream,thread,white} from '../brdf.js'
import {group,mesh} from '../mesh.js'
import {PI,TAU,sin,cos,lerp,abs,min,max,clamp,hash,ramp,spring as relax} from '../math.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {Rig,iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,spring,lens,fender,ribbon} from './rig.js'
import {Batch} from '../mesh.js'

const nacre=paint(0xf3ffff,.22),sapphire=paint(0x097eef,.214),navy=paint(0x071d47,.293)
const fleece=paint(0xf9f7e8,.743,'wool'),cork=paint(0xd68836,.664,'timber')
const rubber=paint(0x353447,.561,'rubber'),dusk=paint(0x13293f,.224,'metal')
const mint=paint(0x28d6a3,.258),brake=paint(0xba1721,.263,'metal')
// Treads follow a closed racetrack. A single instance buffer moves all the
// grousers at ground velocity, with continuous tangents around both idlers.
function track(rig){
  const x0=-1.388,x1=-.311,y=.368,r=.329,span=x1-x0
  const b=rig.body
  const end=PI*r,total=(span+end)*2
  const at=d=>{
    if(d<span)return [x1-d,y-r,0]
    if(d<span+end){
      const a=(d-span)/r
      return [x0-r*sin(a),y-r*cos(a),-a]
    }
    if(d<span*2+end)return [x0+d-span-end,y+r,-PI]
    const a=(d-2*span-end)/r
    return [x1+r*sin(a),y+r*cos(a),-PI-a]
  }
  for(const s of sides){
    const p=Array.from({length:65},(_,i)=>{
      const [x,y]=at(i*total/65)
      return [x,y,s*.159]
    })
    b.pipe(black,p,.039,68,7,true)
    b.pipe(bronze,p.map(([x,y,z])=>[x,y,z+s*.026]),.012,72,5,true)
  }
  b.grid(black,69,2,(u,v)=>{
    const [x,y]=at(u*total)
    return [x,y,(v-.5)*.323]
  })
  const shoe=new Model(),n=31
  shoe.box(rubber,0,0,0,total/n*.826,.074,.413,null,.022)
  for(const s of sides){
    shoe.box(iron,0,-.018,.115*s,.052,.052,.197,[0,.186*s,0],.011)
    disc(shoe,steel,.001,0,s*.205,.022,.026,7)
  }
  const plates=new Batch(rig.root,shoe.geometry(),n,artTwo)
  rig.joints.push(({dist})=>{
    for(let i=0;i<n;i++){
      const [x,y,a]=at((dist+i*total/n)%total)
      plates.put(x,y,0,1,a)
    }
    plates.flush()
  })
  rig.spec.contacts.push({x:(x0+x1)/2,y:.16,r:span*.5+.197,z:0,width:.204,runner:true})
  const a=rig.wheel(x0,.289,'rail',{w:.063,contact:false,y})
  rig.wheel(x1,.289,'rail',{w:.063,contact:false,y,geo:a.geometry})
  rig.wheel(-.851,.198,'rover',{contact:false,y:.278})
  for(const s of sides){
    b.pipe(dusk,[[x0,y,.119*s],[-.851,.271,.119*s],[x1,y,.119*s]],.063,12,7)
    for(const x of [x0,x1,-.851]){
      const h=x===-.851?.274:y
      disc(b,brass,x,h,.172*s,.079,.029,10)
      disc(b,navy,x,h,.194*s,.055,.026,7)
    }
  }
}
export function snow(root,item){
  const rig=new Rig(root,item,{
    stance:0.452,seat:[-.437,1.294],hands:[.549,1.591,.511],hub:[.081,.616,.229],lean:-.061,
    width:4.209,height:1.974,center:.094,lamp:[1.502,.986,0],exhaust:[-1.712,.713,0],drive:1.122,
    shadow:[[-.836,.49,0,1.65,.594,.382],[.486,.899,0,1.656,.419,.538],[-1.292,1.288,0,.688,.717,.512]]
  })
  const b=rig.body,{base,edge}=rig.c
  track(rig)
  b.box(base,-.586,.806,0,2.246,.184,.429,null,.073)
  for(const s of sides){
    b.rod(steel,[-1.47,.83,.167*s],[-1.394,.348,.128*s],.039,.029)
    spring(b,[-.787,.305,.138*s],[-.778,.749,.145*s],.052,5,.016,scarlet)
    b.box(edge,-.963,.846,.223*s,1.45,.052,.018,null,.009)
  }
  loftXYZ(b,base,'x',[[-1.133,1.118,0,.033,.12],[-.615,1.077,0,.184,.258],[-.137,.953,0,.194,.219],[.284,1.028,0,.281,.267],[.684,1.114,0,.394,.301],[1.117,.994,0,.333,.321],[1.442,.941,0,.171,.214],[1.504,.936,0,.052,.071]],22,3)
  b.egg(edge,.885,1.219,0,.505,.153,.332,-.385,21)
  b.egg(sapphire,.758,1.361,0,.242,.119,.307,-.45,19)
  b.egg(cold,.821,1.532,0,.097,.279,.284,.448,18)
  b.egg(navy,.847,1.408,0,.114,.22,.299,.448,17)
  lens(b,1.502,.986,0,.153,brass)
  rig.saddle(leather,thread,1.153)
  rig.bar(.512,1.207,.039,steel,scarlet,.035)
  for(const s of sides){
    const z=.433*s
    b.rod(steel,[.564,.711,.187*s],[1.065,.246,z],.041,.062)
    b.rod(iron,[1.214,.854,.142*s],[1.065,.207,z],.063,.047)
    spring(b,[1.065,.223,z],[1.22,.795,.156*s],.073,7,.019,scarlet)
    b.rod(gold,[1.082,.219,z],[.772,.064,z],.034,.042,8,true)
    b.rod(steel,[1.066,.224,z],[1.42,.118,z],.028,.048,9,true)
    const ski=[[.141,.113,.031],[.256,.078,.119],[.681,.063,.148],[1.308,.079,.145],[1.718,.141,.157],[1.939,.263,.137],[2.012,.428,.082],[1.935,.466,.056]]
    loftXYZ(b,iron,'x',ski.map(([x,y,w])=>[x,y-.021,z,.034,w]),13,3)
    loftXYZ(b,edge,'x',ski.map(([x,y,w])=>[x,y+.018,z,.037,w]),13,3)
    b.pipe(steel,ski.map(([x,y,w])=>[x,y,z+w*s]),.012,19,6)
    b.pipe(scarlet,[[1.577,.14,z],[1.677,.35,z],[1.91,.469,z],[2.004,.422,z]],.039,11,7)
    rig.spec.contacts.push({x:1.054,y:.103,z,r:.773,width:.161,runner:true})
    for(let j=0;j<4;j++)b.box(iron,1.093-.073*j,1.044,.315*s,.039,.174,.036,-.267,.016)
    b.egg(nacre,.58,1.077,s*.318,.213,.176,.037,.102,16)
    b.egg(edge,.58,1.077,s*.336,.186,.154,.036,.102,15)
    for(let j=0;j<6;j++){
      const a=PI*j/3
      b.rod(nacre,[.58,1.077,s*.373],[.58+.13*cos(a),1.077+.13*sin(a),s*.373],.012,.021,6)
    }
  }
  // Tied-down parcels under a little capped postbox.
  b.box(aged,-1.264,.954,0,.961,.104,.667,0,.038)
  b.box(cork,-1.265,1.152,0,.807,.321,.611,0,.034)
  for(const s of sides){
    b.box(coffee,-1.27+.274*s,1.153,0,.056,.343,.627,null,.022)
    b.box(brass,-1.27+.276*s,1.096,.32,.086,.094,.012,null,.007)
    b.rod(brass,[-1.689,.795,.248*s],[-1.69,1.309,.312*s],.028,.034,9,true)
  }
  b.box(nacre,-1.289,1.166,.318,.33,.174,.017,-.031,.016)
  b.box(scarlet,-1.176,1.201,.333,.063,.071,.014,null,.008)
  b.box(brake,-1.249,1.415,0,.686,.227,.528,0,.032)
  b.cyl(scarlet,-1.249,1.481,0,.265,.266,.687,[0,0,PI*.5],20)
  b.box(iron,-1.588,1.476,0,.03,.062,.329,null,.009)
  b.egg(fleece,-1.297,1.711,0,.399,.078,.245,null,14)
  b.box(nacre,-1.248,1.486,.267,.285,.157,.021,null,.021)
  b.pipe(bronze,[[-1.381,1.546,.283],[-1.251,1.463,.283],[-1.12,1.546,.283]],.011,7,6)
  b.rod(brass,[-1.562,1.519,.251],[-1.562,1.984,.251],.018,.018)
  b.egg(brass,-1.562,1.982,.251,.033,.03,.03,null,8)
  const flag=new Model()
  flag.box(scarlet,-.119,0,0,.249,.135,.044,null,.016)
  flag.box(cream,-.202,0,0,.037,.137,.047)
  rig.joint(flag,-1.571,1.885,.253,(m,{t,air,boost})=>{m.rotation.z=sin(t*7.3)*.111+.218*boost-.103*air})
  return rig.seal()
}

const celadon=paint(0x0db7ad,.268),lapis=paint(0x064574,.269),petrol=paint(0x013d51,.251)
const celeste=paint(0x7cf6e1,.214,'satin',.146)
function paddle(rig,x,y,z,r){
  const p=new Model()
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    p.rod(petrol,[0,0,0],[cos(a)*r,sin(a)*r,0],.026,.038,8)
    p.box(i%2?ivory:celadon,cos(a)*r,sin(a)*r,0,.102,.073,.221,[.044,0,a,'ZXY'],.016)
  }
  for(const s of sides){
    p.ring(brass,0,0,s*.106,r-.025,.023,0,23,7)
    p.ring(celeste,0,0,s*.099,r*.71,.013,0,21,5)
  }
  disc(p,brass,0,0,0,.084,.255,13)
  disc(p,petrol,0,0,.141,.054,.023,7)
  rig.joint(p,x,y,z,(m,{dist,ride,t})=>{m.rotation.z=-dist/(r+.046)-.176*sin(t*6)})
  rig.spec.contacts.push({x,y,z,width:.133,r:r+.045})
}
export function whale(root,item){
  const rig=new Rig(root,item,{
    stance:0.425,seat:[-.382,1.442],hub:[-.077,.583,.246],hands:[.585,1.735,.42],lean:.021,
    width:4.664,height:2.241,center:-.164,lamp:[1.897,1.082,0],exhaust:[-1.771,1.296,0],drive:.923,
    shadow:[[.162,.929,0,2.619,.578,.547],[1.183,1.063,0,1.136,.944,.755]]
  })
  const b=rig.body
  for(const s of sides){
    paddle(rig,-1.083,.402,s*.255,.354)
    b.rod(petrol,[-1.086,.411,s*.209],[-.517,.969,s*.167],.069,.052)
  }
  rig.wheel(1.249,.341,'fan',{w:.069})
  rig.fork(1.249,.341,1.045,.831,.098,.047,brass)
  b.pipe(petrol,[[-1.107,.404,0],[-.744,.571,0],[.22,.608,0],[.994,.454,0],[1.25,.341,0]],.071,14,8)
  // The two overlapping porcelain skins form the whale's broad grin.
  const top=[[-1.807,1.331,0,.082,.116],[-1.502,1.132,0,.157,.183],[-.961,1.051,0,.226,.222],[-.396,1.032,0,.259,.249],[.11,1.048,0,.299,.236],[.552,1.043,0,.407,.303],[.959,1.099,0,.546,.443],[1.327,1.124,0,.567,.528],[1.696,1.086,0,.472,.463],[1.879,1.067,0,.263,.281],[1.926,1.052,0,.038,.05]]
  loftXYZ(b,celadon,'x',top,28,3)
  loftXYZ(b,nacre,'x',[[-1.72,1.248,0,.022,.063],[-1.349,1.013,0,.072,.153],[-.691,.871,0,.17,.219],[.23,.835,0,.188,.237],[.733,.741,0,.221,.326],[1.205,.763,0,.278,.492],[1.64,.815,0,.233,.428],[1.866,.943,0,.103,.263],[1.921,1.02,0,.029,.062]],22,3)
  for(const s of sides){
    const z=s*.511
    b.pipe(petrol,[[1.395,.987,s*.521],[1.493,.926,s*.495],[1.693,.933,s*.433],[1.843,.985,.326*s],[1.901,1.003,.195*s]],.019,17,7)
    for(let j=0;j<5;j++){
      const x=1.136+j*.116
      b.egg(celadon,x,.703+j*.01,s*(.471-j*.009),.012,.112,.018,-.197,8)
    }
    b.egg(brass,1.224,1.234,z,.135,.144,.041,-.076,19)
    b.egg(nacre,1.222,1.237,z+s*.029,.111,.118,.043,-.046,16)
    b.egg(petrol,1.251,1.239,z+s*.056,.081,.096,.038,-.106,15)
    b.egg(beam,1.256,1.272,z+s*.091,.028,.028,.013,null,8)
    b.egg(mint,1.098,1.042,z,.113,.044,.028,.03,11)
    // Porcelain wave relief along both gunwales.
    for(let j=0;j<5;j++){
      const d=-1.053+.212*j
      b.ring(j%2?brass:celeste,d,1.104,s*(.228+.006*j),.096,.017,-2.932,10,6,3.082)
      b.egg(j%2?gold:nacre,d,1.143,s*(.226+.005*j),.023,.023,.014,null,8)
    }
    const flap=new Model()
    plume(flap,celadon,[[0,0,0,.079,.063],[-.196,-.086,.126*s,.157,.103],[-.483,-.207,.238*s,.122,.078],[-.628,-.256,.299*s,.029,.031],[-.683,-.229,.319*s,.002,.001]],{steps:21,ribs:12})
    flap.pipe(brass,[[0,-.041,.057*s],[-.19,-.219,.153*s],[-.51,-.32,.239*s],[-.628,-.278,.303*s]],.014,13,6)
    rig.joint(flap,.989,1.077,s*.441,(m,{t,ride,glide})=>{
      const wake=ride?.wake||0
      m.rotation.z=(.115+wake*.33+glide*.14)*sin(t*(wake?19:3.982))-.466*wake
      m.rotation.x=s*(.383-.276*sin(t*4.015)-glide*.315)
    })
  }
  rig.bar(.419,1.344,.034,brass,petrol,-.142)
  rig.saddle(petrol,brass,1.186)
  b.cyl(lapis,-.409,1.326,0,.126,.151,.167,null,14)
  b.cyl(petrol,1.249,1.663,0,.103,.094,.077,null,15)
  b.ring(brass,1.249,1.697,0,.117,.024,flat,16,6)
  b.egg(beam,1.897,1.073,.032,.045,.074,.103,null,12)
  const water=new Model()
  for(const s of sides){
    const q=s===1?.879:1
    sweep(water,cold,[[0,0,0,.033],[s*.035,.213,0,.057],[s*.119,.347*q,s*.027,.044],[s*.228,.37*q,s*.048,.02],[s*.246,.339*q,s*.061,.003]],13,7)
    water.egg(celeste,s*.314,.264,s*.09,.039,.076,.035,.38*s,10)
    water.egg(nacre,s*.098,.426,s*.156,.026,.049,.026,.325*s,9)
  }
  rig.joint(water,1.249,1.689,0,(m,{ride,t,menu,boost})=>{
    const pulse=.3+.7*ramp(.1,.97,sin(t*3.36))
    m.scale.y=menu?pulse:boost?.637:ride?.wake?pulse*1.42:.037
    m.visible=m.scale.y>.051
  })
  const fluke=new Model()
  loftXYZ(fluke,celadon,'x',[[-.614,.504,0,.024,.153],[-.379,.336,0,.13,.184],[-.226,.145,0,.13,.142],[.084,-.013,0,.101,.116]],19,3)
  for(const s of sides){
    plume(fluke,celadon,[[-.998,.588,.571*s,.005,.006],[-.781,.588,.426*s,.048,.181],[-.611,.522,.283*s,.086,.317],[-.437,.47,.198*s,.067,.183],[-.334,.434,.168*s,.015,.013]],{plane:'y',steps:22,ribs:12,twist:-.088*s})
    fluke.pipe(celeste,[[-.38,.427,.164*s],[-.539,.493,.583*s],[-.781,.569,.614*s],[-.99,.587,.571*s]],.017,13,7)
  }
  rig.joint(fluke,-1.574,1.192,0,(m,{t,ride,boost})=>{
    m.rotation.z=-.076+sin(t*(ride?.wake?12:5.06))*(ride?.wake?.38:.136)-.064*boost
    m.rotation.x=.311*sin(t*2.518)
  })
  return rig.seal()
}

const ruby=paint(0xfe172a,.214),oxide=paint(0x93051c,.291),golden=paint(0xffc731,.22)
const carbon=paint(0x191722,.382),plate=paint(0xffebcc,.254)
function seven(b,x,y,z,s){
  const d=z+s*.035
  disc(b,brass,x,y,z,.214,.023,21)
  disc(b,plate,x,y,z+s*.011,.197,.027,24)
  b.rod(carbon,[x-.064,y+.081,d],[x+.086,y+.081,d],.026,.03,7,true)
  b.rod(carbon,[x+.083,y+.078,d],[x-.038,y-.093,d],.031,.037,7,true)
}
export function meteor(root,item){
  const rig=new Rig(root,item,{
    stance:0.501,seat:[-.46,1.279],hub:[.057,.49,.236],hands:[.768,1.449,.425],lean:-.237,
    width:4.238,height:1.767,center:-.048,drive:1.281,lamp:[1.923,.888,.004],
    exhaust:[-1.924,.544,.188],shadow:[[.153,.825,0,2.538,.491,.46],[-1.546,1.369,0,.769,.324,.567]]
  })
  const b=rig.body
  rig.wheel(-1.221,.559,'race',{w:.118,trim:brass})
  rig.wheel(1.282,.556,'race',{w:.104,trim:gold})
  rig.fork(-1.221,.559,.087,.514,.162,.083,carbon)
  rig.fork(1.282,.556,.926,1.195,.133,.065,carbon)
  b.pipe(carbon,[[-1.467,.994,0],[-.67,.989,0],[.033,.477,0],[.577,.489,0],[1.151,.993,0]],.13,19,9)
  b.box(oxide,.18,.384,0,1.353,.12,.412,null,.051)
  loftXYZ(b,ruby,'x',[[-1.91,1.255,0,.016,.089],[-1.562,1.219,0,.066,.229],[-1.053,1.158,0,.139,.269],[-.739,1.121,0,.117,.242],[-.321,1.003,0,.185,.246],[.073,1.022,0,.294,.262],[.486,1.171,0,.291,.276],[.831,1.321,0,.227,.239],[1.227,1.264,0,.17,.236],[1.654,1.116,0,.094,.219],[1.927,.892,0,.077,.1],[1.985,.849,0,.011,.052]],24,3)
  rig.saddle(carbon,scarlet,.834)
  rig.bar(.852,1.298,.036,black,scarlet,-.075)
  fender(b,1.282,.556,.551,.138,.416,2.281,oxide,brass)
  b.egg(carbon,.941,1.467,0,.344,.162,.26,-.119,19)
  b.egg(paint(0x23859f,.211,'glass'),.914,1.494,0,.281,.146,.231,-.106,18)
  b.egg(beam,1.925,.919,0,.047,.024,.097,-.594,13)
  for(const s of sides){
    ribbon(b,plate,[[-1.739,1.234,.187*s,.184],[-1.285,1.218,.245*s,.619],[-.813,1.143,.259*s,.984],[-.217,1.012,.256*s,.931],[.164,1.091,.267*s,1.116],[.818,1.324,.249*s,1],[1.261,1.271,.246*s,.841],[1.659,1.105,.23*s,.638],[1.906,.913,.167*s,.072]],.057,.014)
    ribbon(b,oxide,[[-.894,1.063,.194*s,.127],[-.417,.855,.243*s,1.07],[.091,.796,.198*s,1.1],[.55,.834,.249*s,1.018],[.983,1.184,.188*s,.047]],.274,.081)
    for(let j=0;j<5;j++){
      for(let k=0;k<2;k++){
        b.box((j+k)%2?carbon:plate,-1.301+j*.088,1.208-k*.076-j*.011,s*.269,.089,.076,.027,-.138,.004)
      }
    }
    for(let j=0;j<4;j++){
      b.box(carbon,.407+j*.072,.79+j*.026,.331*s,.041,.229,.033,-.341,.016)
    }
    b.rod(brass,[1.299,.556,.162*s],[1.166,.834,.136*s],.035,.064,9)
    b.rod(ruby,[1.177,.816,.142*s],[.99,1.232,.125*s],.071,.082,10)
    seven(b,1.091,1.208,.281*s,s)
    b.rod(carbon,[-1.356,1.219,.128*s],[-1.571,1.634,.323*s],.048,.039)
    // Tri-Y exhaust with rolled chrome lips.
    for(let j=0;j<2;j++){
      const z=s*(.196+.081*j),y=.474+j*.117
      b.pipe(steel,[[.401,.562,z],[-.047,.402,z],[-.807,.424,z],[-1.877,y,z]],.043,17,7)
      b.rod(carbon,[-1.21,.44+j*.087,z],[-1.943,y,z],.076,.069,9)
      b.ring(gold,-1.828,y,z,.071,.013,axisX,12,5)
      b.ring(steel,-1.942,y,z,.065,.016,axisX,13,5)
      b.egg(j?scarlet:beam,-1.962,y,z,.015,.051,.049,null,11)
    }
    b.box(brake,1.712,.341,s*.197,.694,.058,.091,-.115,.028)
    b.rod(brass,[1.261,.521,s*.136],[1.632,.369,s*.154],.035,.026)
    b.box(black,1.896,.43,s*.222,.216,.21,.051,.13,.024)
  }
  const foil=new Model()
  foil.box(ruby,0,0,0,.434,.087,1.172,.057,.036)
  foil.box(plate,.061,.024,0,.084,.044,1.172,.057,.017)
  for(const s of sides){
    foil.box(oxide,0,.022,.559*s,.512,.212,.074,.071,.028)
    foil.egg(beam,-.161,.041,.6*s,.063,.019,.014,.065,9)
  }
  rig.joint(foil,-1.624,1.573,0,(m,{boost,t,parked})=>{
    m.rotation.z=parked?.157*sin(2.41*t):-.084+.411*boost
  })
  return rig.seal()
}
const ultraviolet=paint(0xa154ff,.249,'satin',.172),uv=paint(0xc158ff,.226,'glass',.611)
const indigo=paint(0x241337,.332,'metal'),lavender=paint(0x7443bb,.219,'metal')
const aureole=paint(0xe3d8fd,.192,'metal'),wire=paint(0x66fcff,.153,'glass',.721)
function voltage(b,x,y,z,w,col){
  const p=[[.267,.667],[-.249,.055],[.113,.076],[-.292,-.612]]
  const q=[[-.087,.665],[-.426,-.127],[-.13,-.093],[-.297,-.621]]
  for(let i=0;i<3;i++){
    const at=(line,u)=>line[i].map((v,j)=>lerp(v,line[i+1][j],u))
    b.grid(col,2,2,(u,v)=>{
      const a=at(p,u),d=at(q,u)
      return [x+w*lerp(a[0],d[0],v),y+w*lerp(a[1],d[1],v),z]
    })
  }
}
// A single hubless wheel that rotates around the fixed rider cradle.
// Both shoulder arcs and the suspended lightning capacitor counter-rotate.
export function dynamo(root,item){
  const rig=new Rig(root,item,{
    stance:0.44,seat:[-.271,1.638],hub:[.134,.751,.238],hands:[.729,1.887,.415],lean:-.024,
    width:2.769,height:2.213,center:-.08,drive:.917,lamp:[1.112,1.276,.007],
    exhaust:[-1.065,.614,0],contacts:[{x:.035,r:.863,y:.863,z:0,width:.154}]
  })
  const b=rig.body,{base,edge}=rig.c,x=.035,y=.863
  const tyre=new Model()
  tyre.ring(black,0,0,0,.728,.135,null,67,12)
  for(const s of sides){
    tyre.ring(indigo,0,0,s*.108,.71,.076,null,54,9)
    tyre.ring(lavender,0,0,s*.172,.697,.039,null,51,6)
    tyre.ring(wire,0,0,s*.181,.735,.013,null,55,5)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      tyre.ring(j%2?uv:wire,0,0,s*.197,.692,.019,a,9,6,.342)
      tyre.ring(aureole,0,0,s*.13,.804,.025,a+.097,7,6,.206)
      tyre.box(rubber,.826*cos(a),.826*sin(a),s*.057,.061,.13,.178,[s*.514,0,a,'ZXY'],.021)
    }
  }
  rig.wheels.push({wheel:tyre.build(root,x,y,0,artTwo),r:.863})
  b.ring(indigo,x,y,0,.563,.083,0,47,9)
  for(const s of sides){
    b.ring(uv,x,y,.09*s,.557,.026,0,49,6)
    b.ring(steel,x,y,.077*s,.499,.011,0,47,5)
    b.pipe(lavender,[[x,y,.139*s],[-.233,1.169,.117*s],[-.398,1.384,.212*s],[-.282,1.557,.22*s]],.057,19,8)
    b.pipe(base,[[.132,.756,.129*s],[.293,.983,.129*s],[.505,1.213,.124*s],[.799,1.41,.161*s],[.849,1.649,.135*s]],.062,20,10)
    b.rod(iron,[-.562,1.049,.219*s],[-.157,.553,.132*s],.048,.071)
    b.rod(aureole,[.137,.754,.091*s],[.338,.486,.091*s],.057,.036)
    b.rod(iron,[-.949,1.398,.129*s],[-.538,1.035,.162*s],.061,.094)
    b.rod(indigo,[-.573,.521,.15*s],[-.92,.439,.187*s],.07,.063)
    b.egg(lavender,-.811,.959,.201*s,.177,.368,.153,-.56,21)
    b.egg(indigo,-.856,.974,.28*s,.131,.281,.121,-.51,18)
    voltage(b,-.821,.928,.404*s,.323,wire)
    // Short banks of cooling fins follow the curve of the fender.
    for(let n=0;n<3;n++){
      const j=n*.141
      ribbon(b,n===1?uv:base,[[-1.465+j,1.531+j,.21*s,.021],[-1.087+j,1.348+j,.266*s,.787],[-.758+j,1.264+j,.236*s,1],[-.551+j,1.22+j,.129*s,.05]],.111,.069)
    }
    b.egg(ultraviolet,.732,1.42,.157*s,.316,.164,.127,.087,16)
    b.egg(indigo,.778,1.442,.234*s,.208,.103,.072,.174,15)
    b.egg(wire,.783,1.455,.299*s,.151,.023,.014,.138,12)
  }
  rig.saddle(indigo,wire)
  rig.bar(.825,1.54,.033,aureole,indigo,-.028)
  lens(b,1.112,1.276,0,.144,ultraviolet,wire)
  const cent=new Model()
  for(const s of sides){
    cent.ring(wire,0,0,s*.068,.394,.018,.92*s,17,6,1.421)
    cent.ring(uv,0,0,s*.073,.347,.02,PI+.92*s,23,7,1.724)
    for(let n=0;n<3;n++){
      const a=n*2.094
      cent.egg(wire,cos(a)*.414,sin(a)*.414,s*.066,.024,.052,.034,a,9)
    }
  }
  rig.joint(cent,x,y,0,(m,{t,boost})=>{m.rotation.z=t*1.74+.55*boost})
  const arc=new Model()
  for(const s of sides){
    const p=[]
    for(let j=0;j<=14;j++){
      const a=.621+1.186*j/14
      const d=.941+.079*sin(j*2.362)
      p.push([s*d*sin(a),d*cos(a),s*.157])
    }
    arc.pipe(wire,p,.022,16,5)
    arc.pipe(uv,p.map(([x,y,z])=>[x+.032*s,y+.047,z+.021]),.011,16,4)
  }
  rig.joint(arc,x,y,0,(m,{t,boost,ride,parked})=>{
    m.visible=!!boost||ride?.spark>0||parked&&sin(t*6.36)>.218
    m.rotation.z=.281*sin(t*24)
  })
  return rig.seal()
}
