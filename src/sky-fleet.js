import {group,mesh,clearShapes} from './mesh.js'
import {Model,paint,artTwo,gold,aged,brass,cream,white} from './brdf.js'
import {sides,loftXYZ,plume} from './sculpt.js'
import {disc,beam,iron} from './vehicles/rig.js'
import {PI,TAU,sin,cos,abs,ramp,lerp} from './math.js'

const navy=paint(0x0e3052,.371),aqua=paint(0x0ad4d9,.224,'satin',.163)
const blue=paint(0x1987df,.258,'satin'),ice=paint(0xb8ffff,.234,'glass',.413)
const ivorySilk=paint(0xfff6e2,.343,'satin',.164),red=paint(0xeb2922,.252,'satin',.225)
const amber=paint(0xff8b1f,.355,'satin',.216),cherry=paint(0x9d1741,.419)
const rose=paint(0xff7e85,.482),creamGlow=paint(0xffeba1,.216,'glass',.735)
const indigo=paint(0x2e2489,.265,'satin'),iris=paint(0xaf78ff,.243,'satin',.574)
const deep=paint(0x130f4b,.284,'metal'),peacock=paint(0x159ac4,.231,'satin',.428)
const onyx=paint(0x151124,.087,'glass',.116)

function eye(b,x,y,z,s,r,c){
  const size=r*1.179
  disc(b,aged,x,y,z*s,size,.098,21)
  disc(b,gold,x,y,(z+.039)*s,r*1.114,.094,23)
  b.egg(white,x,y,(z+.083)*s,r,r,.071,0,17)
  b.egg(c,x+.018,y-.021,(z+.148)*s,r*.836,r*.876,.057,0,14)
  b.egg(onyx,x+.046,y+.002,(z+.171)*s,r*.68,r*.726,.049,0,15)
  b.egg(beam,x+.089,y+.074,(z+.213)*s,r*.249,r*.249,.023,0,8)
  b.egg(creamGlow,x-.027,y-.068,(z+.221)*s,r*.116,r*.113,.014,0,7)
}
function cap(b,x,y){
  b.egg(white,x,y+.168,0,.412,.216,.364,0,14)
  b.cyl(navy,x,y+.118,0,.381,.298,.137,null,15)
  b.egg(iron,x+.194,y+.083,0,.356,.038,.307,.084,12)
  b.ring(gold,x,y+.111,0,.352,.017,[PI*.5,0,0],16,5)
  for(const s of sides){
    disc(b,brass,x+.111,y+.211,.319*s,.107,.085,12)
    b.egg(red,x+.111,y+.21,.388*s,.065,.064,.027,0,8)
  }
}

function whale(){
  const b=new Model()
  const shape=[[-2.387,.254,0,.04,.021],[-2.143,.041,0,.193,.198],[-1.724,-.074,0,.397,.511],
    [-1.217,-.085,0,.721,.788],[-.593,-.066,0,.931,.981],[.056,-.023,0,1.137,1.081],
    [.668,.033,0,1.203,1.116],[1.263,.071,0,1.101,1.083],[1.799,.068,0,.876,.879],
    [2.19,.107,0,.523,.611],[2.284,.091,0,.167,.236],[2.298,.086,0,.031,.037]]
  loftXYZ(b,blue,'x',shape,36,3)
  b.tint((x,y)=>y<-.248?[0xffefcb,ramp(-.218,-.347,y)]:[0x16dfd7,ramp(1.143,-.221,y)*.969])
  for(const s of sides){
    eye(b,1.285,.127,1.023,s,.228,navy)
    b.egg(rose,1.013,-.217,1.095*s,.194,.077,.048,0,11)
    b.pipe(navy,[[1.355,-.147,1.047*s],[1.481,-.259,1.007*s],[1.746,-.298,.83*s],[2.067,-.241,.632*s],[2.228,-.157,.307*s]],.028,15,6)
    for(let i=0;i<6;i++){
      const x=.06+.306*i,z=[1.012,1.04,1.042,1.008,.957,.844][i]
      b.pipe(gold,[[x,-.341,z*s],[x-.049,-.529,(z-.075)*s],[x-.161,-.742,(z-.294)*s]],.013,8,5)
    }
    for(let j=0;j<6;j++){
      const f=j/5
      const x=lerp(-1.756,-.118,f),y=.143+.427*f+.042*sin(j*4)
      b.egg(j%2?ice:ivorySilk,x,y,(.426+f*.432)*s,.087,.047,.049,.213,8)
    }
    // A vertical fluke curls around a flattened horizontal tail.
    plume(b,s<0?aqua:blue,[
      [-1.92,.117,.168*s,.141,.151],[-2.379,.309,.236*s,.289,.189],
      [-2.61,.547+s*.267,.317*s,.239,.157],[-2.986,.536+s*.571,.517*s,.023,.013]
    ],{steps:15,ribs:9})
    b.pipe(ice,[[-2.181,.216,.346*s],[-2.472,.449+.145*s,.42*s],[-2.928,.514+.551*s,.546*s]],.037,9,6)
  }
  for(const [x,y,z] of [[-.702,.872,.892],[-.071,1.102,1.068]]){
    b.ring(brass,x,-.022,0,(y+z)*.502,.044,[0,PI*.5,0],27,6)
  }
  cap(b,.679,1.19)
  const wings=sides.map(s=>{
    const p=new Model()
    plume(p,blue,[[.14,0,0,.091,.076],[-.198,.023,.137*s,.313,.187],
      [-.723,.214,.38*s,.376,.117],[-1.149,.593,.476*s,.181,.077],[-1.444,.766,.497*s,.016,.009]],
      {steps:17,ribs:9})
    for(let i=0;i<3;i++)p.pipe(i?ice:gold,[[.034,-.021,.079*s],[-.398,.312-.124*i,.429*s],
      [-.856,.595-.136*i,.516*s],[-1.386+.09*i,.714-.081*i,.521*s]],.029,12,6)
    return p.geometry()
  })
  return {body:b.geometry(),wings,hinge:[-.334,-.187,1.026]}
}

function carp(){
  const b=new Model()
  const fish=[[-1.956,0,0,.091,.13],[-1.577,.039,0,.491,.469],[-1.143,.083,0,.692,.612],
    [-.448,.086,0,.915,.832],[.271,.049,0,1.049,.981],[1.026,.023,0,.995,.923],
    [1.642,.037,0,.71,.751],[1.949,.038,0,.397,.51],[2.028,.033,0,.036,.213]]
  loftXYZ(b,ivorySilk,'x',fish,34,3)
  b.tint((x,y)=>[0xff3024,ramp(-.321,.143,y+.197*sin(x*4.7))*ramp(.03,.184,sin(x*5.683+1.437*y)+.404)])
  for(const s of sides){
    eye(b,1.396,.141,.847,s,.274,cherry)
    b.egg(amber,1.967,-.088,.018*s,.208,.219,.495,null,14)
    b.pipe(gold,[[2.017,-.064,.39*s],[2.452,-.074,.57*s],[2.647,.284,.614*s],[2.495,.452,.66*s],[2.351,.403,.662*s]],.041,16,6)
    b.egg(creamGlow,2.337,.399,.683*s,.077,.074,.061,0,8)
    b.pipe(gold,[[.879,.753,.562*s],[.774,.427,.872*s],[.75,.036,.979*s],[.794,-.338,.883*s],[.893,-.673,.641*s]],.039,17,7)
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=.434-.383*i-.099*(j%2),y=(j-1)*.31+.119
      const z=(.976-.109*i+.034*cos(i*2)-.082*(j%2===0))*s
      b.egg(j===2?red:(j+i)%3?amber:cream,x,y,z,.25,.182,.059,0,10)
      b.ring(gold,x,y,z+.057*s,.161,.025,1.319,9,5,3.681)
    }
  }
  for(let j=-2;j<=2;j++){
    const k=j*.42
    plume(b,j%2?amber:red,[[-1.574,.101,0,.11,.132],[-1.937,.046+.263*k,0,.204,.174],
      [-2.213,.062+.72*k,.058*k,.298,.139],[-2.916-.211*abs(k),1.38*k,.219*k,.009,.008]],{steps:16,ribs:8})
    b.pipe(gold,[[-1.738,.062,.19],[-2.174,.057+.681*k,.176],[-2.52,k,.131+.095*k],[-2.882,1.321*k,.229*k]],.026,10,6)
  }
  for(let i=0;i<5;i++){
    const x=.737-.327*i
    b.egg(i%2?gold:red,x,.885-.067*i,.041,.198,.551,.089,.775,10)
  }
  const wings=sides.map(s=>{
    const p=new Model()
    for(let i=0;i<3;i++){
      const k=i*.227
      plume(p,i===1?gold:red,[[.038,0,0,.038,.05],[-.29,.012-k*.48,.174*s,.197,.123],
        [-.728,.133-k,.349*s,.236,.085],[-1.241+k*.438,.533-k*1.682,.442*s,.02,.013]],{steps:12,ribs:8})
      p.pipe(creamGlow,[[.061,0,.079*s],[-.577,.146-.888*k,.449*s],[-1.192+.39*k,.5-1.63*k,.471*s]],.021,12,5)
    }
    return p.geometry()
  })
  return {body:b.geometry(),wings,hinge:[.769,-.209,.971]}
}

function stargazer(){
  const b=new Model()
  loftXYZ(b,indigo,'x',[[-1.976,0,0,.052,.096],[-1.42,.01,0,.28,.596],
    [-.81,.127,0,.497,.801],[-.127,.062,0,.792,.934],[.639,.043,0,.891,1.073],
    [1.312,.046,0,.728,.996],[1.873,.133,0,.451,.727],[2.032,.101,0,.042,.137]],32,3)
  b.tint((x,y)=>[0xa9d8ff,ramp(-.274,-.583,y)])
  for(const s of sides){
    eye(b,1.126,.109,.977,s,.224,peacock)
    b.egg(iris,.861,-.107,1.038*s,.131,.053,.047,0,9)
    plume(b,gold,[[1.11,.05,.563*s,.069,.093],[1.633,.209,.747*s,.172,.144],
      [2.284,.274,.899*s,.108,.141],[2.627,.741,.778*s,.011,.019]],{steps:14,ribs:9})
    b.egg(creamGlow,2.639,.766,.779*s,.087,.091,.082,null,9)
    b.pipe(brass,[[.661,.754,.267*s],[.597,.562,.942*s],[.56,.197,1.057*s],[.66,-.377,.971*s],[.879,-.641,.574*s]],.029,13,6)
  }
  b.pipe(deep,[[-1.474,-.071,0],[-2.102,.129,0],[-2.621,.46,-.163],[-3.247,.139,-.131],[-3.314,-.19,.004]],.091,18,8)
  b.egg(iris,-3.331,-.172,.003,.143,.16,.128,0,14)
  b.ring(gold,-.138,.883,0,.651,.092,.873,27,7,4.418)
  b.ring(iris,-.138,.883,.071,.517,.064,1.042,27,6,3.716)
  for(let j=0;j<5;j++){
    const a=j*TAU/5+PI*.5
    b.rod(creamGlow,[.006,1.247,0],[.29*cos(a),1.247+.29*sin(a),0],.103,.009,6)
  }
  const wings=sides.map(s=>{
    const p=new Model()
    const edge=(u,v)=>[-2.691*u-.538*(v-.5)*(1-u),.506*u+.444*sin(u*PI)+(.181+.219*u)*(1-v),s*(.022+u*.833)]
    for(let i=0;i<4;i++){
      const dy=-.336*i
      const wing=(u,v)=>{const [x,y,z]=edge(u,v);return [x+.146*i*u,y+dy+.554*i*u**3,z-.021*i]}
      p.grid([iris,indigo,peacock,deep][i],16,5,wing)
      const pts=Array.from({length:13},(_,j)=>wing(j/12,.11))
      p.pipe(i===0?gold:ice,pts,.027,14,5)
      for(let j=1;j<=3;j++){
        const [x,y,z]=wing(j/4,.46)
        p.egg(creamGlow,x,y,z+.059*s,.048,.049,.053,0,8)
      }
    }
    return p.geometry()
  })
  return {body:b.geometry(),wings,hinge:[.389,.091,.994]}
}
const make=[null,whale,carp,stargazer]
export class SkyFleet{
  constructor(parent){
    this.cache=new Map()
    const b=new Model()
    for(const s of sides){
      b.pipe(brass,[[0,.016,.038*s],[.356*s,.29,0],[.949*s,.476,0],[1.316*s,1.531,-.024]],.044,12,6)
      b.rod(ice,[.093*s,.203,0],[.724*s,.842,0],.035,.026,7)
      b.egg(amber,.989*s,.491,.023,.085,.085,.076,0,8)
    }
    b.box(navy,0,.171,0,1.028,.349,.502,0,.117)
    b.box(gold,0,.274,0,1.074,.121,.531,0,.055)
    disc(b,aged,0,0,.25,.381,.194)
    disc(b,gold,0,0,.331,.311,.115)
    disc(b,navy,0,0,.419,.222,.087)
    disc(b,beam,0,0,.468,.113,.041)
    const base=b.geometry()
    this.actors=[0,1].map(()=>{
      const root=group(parent)
      mesh(root,base,0,0,0,artTwo)
      const hull=group(root,0,1.751,0)
      return {root,hull}
    })
    clearShapes()
  }
  prepare(id){
    if(!this.cache.has(id)){
      this.cache.set(id,make[id]())
      clearShapes()
    }
    return this.cache.get(id)
  }
  place(i,id,x,y,t,reduced){
    const a=this.actors[i]
    a.root.visible=!!id
    if(!id)return
    const shape=this.prepare(id)
    if(a.id!==id){
      a.id=id
      a.hull.clear()
      mesh(a.hull,shape.body,0,0,0,artTwo)
      a.fins=shape.wings.map((g,j)=>mesh(a.hull,g,shape.hinge[0],shape.hinge[1],sides[j]*shape.hinge[2],artTwo))
    }
    a.root.position.set(x,y,-1.014)
    a.hull.rotation.y=-.211
    a.hull.rotation.z=reduced?0:.048*sin(3.616*t+id)
    a.fins.forEach((w,j)=>{
      const pulse=reduced?0:sin(t*4.921+id+.272*j)
      w.rotation.z=.066+.274*pulse
      w.rotation.x=sides[j]*(.131+.326*pulse)
      w.rotation.y=sides[j]*.187
    })
  }
}
