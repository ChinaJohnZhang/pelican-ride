import {Model,paint,artTwo,brass,gold,steel,rim,bronze,aged,seam,hide,leather,cream,thread,white} from '../brdf.js'
import {group,mesh} from '../mesh.js'
import {PI,TAU,sin,cos,lerp,abs,min,max,clamp,hash,ramp,spring as relax} from '../math.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {Rig,iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,spring,lens,fender,ribbon} from './rig.js'

const blizzard=paint(0xfcfffc,.281),glacier=paint(0xa0e1f9,.214,'metal')
const cobalt=paint(0x0b3ac1,.279),space=paint(0x0c1635,.207)
const flux=paint(0x1ffff0,.135,'satin',.723),drift=paint(0x13bbce,.263)
const steelblue=paint(0x284956,.237,'metal'),indigo=paint(0x1a224f,.254)
// Tilt rotors run independently from the cranks. Each duct can vector
// its thrust down to cushion a landing or aft to accelerate in the air.
export function comet(root,item){
  const rig=new Rig(root,item,{
    stance:.531,seat:[-.438,1.399],hub:[.015,.745,.251],hands:[.797,1.596,.45],
    lean:-.163,lamp:[2.086,.794,.027],width:4.572,height:2.116,center:-.026,drive:.882,
    exhaust:[-1.976,.684,.2],contacts:[],
    shadow:[[-.009,.996,0,2.877,.446,.529],[-1.497,1.325,0,.415,1.238,.294]]
  })
  const b=rig.body
  // A faceted spine leaves a gap between the fuselage and the four ducts.
  loftXYZ(b,space,'x',[[-1.87,1.194,0,.019,.048],[-1.2,1.195,0,.164,.286],[-.59,1.059,0,.287,.321],[-.072,.911,0,.333,.235],[.664,1.103,0,.314,.279],[1.298,1.102,0,.246,.324],[2.011,.823,0,.044,.107]],10,2)
  loftXYZ(b,blizzard,'x',[[-2.188,1.368,0,.011,.121],[-1.51,1.273,0,.109,.307],[-.937,1.203,0,.164,.354],[-.636,1.193,0,.149,.317],[-.1,.969,0,.251,.223],[.391,1.113,0,.257,.268],[1.017,1.304,0,.277,.349],[1.613,1.058,0,.202,.319],[2.134,.762,0,.022,.073]],12,3)
  loftXYZ(b,steelblue,'x',[[.654,1.329,0,.021,.117],[.835,1.47,0,.142,.236],[1.182,1.458,0,.19,.314],[1.539,1.278,0,.079,.211],[1.704,1.171,0,.012,.088]],19,3)
  b.egg(glacier,1.145,1.557,0,.347,.085,.228,-.277,17)
  b.egg(beam,2.063,.812,.018,.088,.024,.11,-.436,12)
  for(const s of sides){
    const side=pts=>pts.map(([x,y,z,k])=>[x,y,z*s,k])
    ribbon(b,flux,side([[-2.048,1.343,.218,.03],[-1.361,1.198,.353,.619],[-.724,1.145,.32,.452],[-.26,.926,.259,.872],[.491,1.071,.283,1],[1.016,1.163,.374,.795],[1.579,.984,.327,.733],[2.128,.76,.09,.021]]),.054,.029)
    ribbon(b,drift,side([[-2.168,1.931,.619,.021],[-1.876,1.677,.523,.652],[-1.46,1.289,.317,.931],[-1.039,1.176,.239,.217]]),.266,.041)
    ribbon(b,blizzard,side([[-2.17,1.919,.641,.021],[-1.886,1.736,.552,.611],[-1.466,1.411,.356,.84],[-1.193,1.211,.311,.077]]),.201,.043)
    for(let i=0;i<3;i++)b.box(space,1.152+.117*i,1.302-.049*i,s*.347,.06,.151,.047,-.431,.017)
    b.pipe(space,[[-1.592,.673,s*.191],[-.802,1.107,.213*s],[.042,.736,.133*s],[1.406,.894,.267*s]],.071,17,8)
    b.rod(glacier,[-1.179,1.046,.226*s],[-1.659,.608,.516*s],.091,.106,8)
    b.rod(glacier,[.864,.999,.239*s],[1.31,.597,.528*s],.068,.113,8)
    b.rod(space,[-1.746,1.03,.232*s],[-.981,.921,.213*s],.122,.161)
    b.egg(cold,-1.76,1.036,.232*s,.061,.106,.115,null,14)
    b.ring(steel,-1.754,1.034,.232*s,.118,.016,axisX,17,6)
    for(const [x,r,h] of [[-1.46,.447,.549],[1.319,.376,.495]]){
      const z=s*.514
      const duct=new Model(),rotor=new Model()
      duct.ring(space,0,0,0,r-.085,.109,flat,38,11)
      duct.ring(blizzard,0,.052,0,r-.037,.078,flat,37,8)
      duct.ring(flux,0,.057,0,r-.129,.023,flat,34,6)
      duct.ring(drift,0,-.073,0,r-.036,.035,flat,34,6)
      duct.ring(cold,0,-.103,0,r-.069,.027,flat,34,6)
      for(let j=0;j<6;j++){
        const a=TAU*j/6
        duct.box(steelblue,(r-.018)*cos(a),.06,(r-.018)*sin(a),.16,.167,.091,[0,-a,0],.026)
        rotor.box(glacier,r*.359*cos(a),0,r*.359*sin(a),r*.665,.037,.127,[.328,-a,0,'YXZ'],.018)
      }
      rotor.cyl(space,0,0,0,.112,.086,.141,null,13)
      rotor.egg(beam,0,.072,0,.066,.041,.066,null,13)
      rig.spec.contacts.push({x,y:h,r,z,width:.289,runner:true})
      const side=rig.joint(duct,x,h,z,(m,{parked,t,glide,boost,ride,dt})=>{
        const target=parked?.978+.284*sin(t*2.706):.497+glide*.682+boost*.842
        m.rotation.z=relax(m.rotation.z||target,target,17,dt)
        m.position.y=h+.051*sin(t*4.03+x)+(ride?.landingShield?.115:0)
      })
      rig.joint(rotor,0,0,0,(m,{t,dist})=>{m.rotation.y=t*4.633+dist*2.431},side)
    }
  }
  rig.bar(.761,1.081,.036,glacier,space,.089)
  rig.saddle(space,flux,1.131)
  return rig.seal()
}

const dahlia=paint(0xd0143a,.317),rose=paint(0xfb4573,.37),blush=paint(0xff93b1,.429),petal=paint(0xffd4c4,.522)
const grass=paint(0x5baf41,.391),ivy=paint(0x007b49,.315),velvet=paint(0x8c0a42,.37,'cloth')
function rosette(b,x,y,z,r,t=0){
  // Curled petal heads sit on top of the gilding, with a contrasting heart.
  for(let i=0;i<8;i++){
    const a=t+i*2.4,m=i/8
    const w=r*(.698-.57*m)
    b.egg([dahlia,rose,rose,blush,petal][Math.floor(i*.621)],x+w*cos(a),y+w*sin(a),z+r*.467*m,r*(.543-.188*m),r*(.329-.126*m),r*.283,a+1.331,9)
  }
  b.egg(daylight,x,y,z+.686*r,.18*r,.19*r,.119*r,null,7)
}
function leaves(b,x,y,z,r){
  for(let j=0;j<3;j++){
    const a=j*2.09+.459
    b.egg(j===1?ivy:grass,x+r*cos(a),y+r*sin(a),z-.056,.938*r,.347*r,.043,a+.259,9)
  }
}
const daylight=paint(0xffc925,.312,'satin',.245)
function monarch(rig,x,y,z,scale,key){
  const body=new Model()
  body.egg(iron,0,.011,0,.023,.122,.028,-.615,11)
  const root=rig.joint(body,x,y,z,(m,{t,ride,parked})=>{
    const carry=ride?.flutter||0
    m.position.set(x+.158*cos(3*t+key)-carry*(x+1.241),y+.087*sin(t*4.15+key)+carry*(ride?.flutterY||0),z+.158*cos(t*4.01+key))
    m.scale.setScalar(scale*(1+.733*carry))
    m.rotation.z=-.221+.236*sin(t*2.192+key)
  })
  for(const s of sides){
    const wing=new Model()
    for(const [dx,h,w,r,a] of [[.17,.083,.091,.192,-.487],[.116,-.097,.104,.111,.357]]){
      wing.egg(velvet,s*dx,h,0,w,r,.024,s*a,11)
      wing.egg(key?daylight:rose,s*dx,h,.014,w*.839,r*.846,.021,s*a,11)
      wing.egg(petal,s*dx,h,.031,w*.516,r*.312,.011,s*a,9)
    }
    rig.joint(wing,0,0,0,(m,{t})=>{m.rotation.y=s*(.38+.691*sin(t*16.481+key))},root)
  }
}


// An open coach. Its spring rails curl up into the flower-covered hood.
// The butterfly pair is independently articulated, including in the garage.
export function gala(root,item){
  const rig=new Rig(root,item,{
    stance:.477,seat:[-.37,1.418],hub:[.001,.638,.254],hands:[.614,1.777,.49],
    lean:.051,width:4.413,height:2.463,center:-.166,lamp:[1.633,1.576,.027],
    drive:.885,exhaust:[-1.867,1.174,.129],
    shadow:[[-.189,.967,0,2.279,.446,.603],[-1.301,1.039,0,1.062,.677,.816]]
  })
  const b=rig.body
  const rear=rig.wheel(-1.293,.651,'wagon',{w:.062,z:.352,trim:brass})
  rig.wheel(-1.293,.651,'wagon',{w:.062,z:-.352,geo:rear.geometry})
  const fore=rig.wheel(1.274,.445,'floral',{z:.31,w:.047,trim:brass})
  rig.wheel(1.274,.445,'floral',{z:-.31,w:.047,geo:fore.geometry})
  b.cyl(aged,-1.293,.651,0,.063,.066,.91,axisZ,13)
  b.cyl(aged,1.274,.445,0,.044,.048,.77,axisZ,12)
  loftXYZ(b,velvet,'x',[[-1.916,1.54,0,.018,.071],[-1.511,1.299,0,.31,.462],[-.967,1.262,0,.311,.441],[-.601,1.046,0,.298,.347],[-.024,.865,0,.174,.257],[.529,1.017,0,.291,.286],[.988,1.098,0,.246,.339],[1.518,1.026,0,.067,.241]],20,3)
  rig.saddle(dahlia,brass,1.219)
  b.rod(aged,[-.405,.809,0],[-.37,1.412,0],.057,.084)
  rig.bar(.783,1.26,.036,brass,rose,-.087)
  // Pleated shell follows an asymmetrical arch over the rear axle.
  const cloth=(u,v)=>{
    const a=lerp(2.819,1.36,u)
    const r=.866+.051*cos(v*PI*12)
    return [-1.103+r*cos(a),1.437+r*sin(a)-.164*(v-.5)**2,(v-.5)*.991]
  }
  for(let j=0;j<6;j++){
    b.grid(j%2?blush:petal,14,6,(u,v)=>cloth(u,(j+v)/6),false)
  }
  for(const s of sides){
    const v=s*.472
    const path=[[-1.397,.773,.323*s],[-1.907,1.191,.366*s],[-1.951,1.753,v],[-1.657,2.177,v],[-1.204,2.329,v],[-.894,2.258,v],[-.856,2.122,v],[-.962,2.09,v],[-.986,2.184,v]]
    b.pipe(brass,path,.044,39,8)
    b.pipe(ivy,path.map(([x,y,z])=>[x-.032,y+.047,z]),.023,33,6)
    for(let j=0;j<4;j++){
      const [x,y,z]=cloth(.203*j,s>0?1:0)
      b.rod(brass,[-1.49,1.346,.473*s],[x,y,z],.019,.025,7)
    }
    b.pipe(gold,[[-1.593,1.245,v],[-.772,1.264,.391*s],[-.261,.836,.286*s],[.221,.793,.274*s],[.734,1.264,.391*s],[1.243,1.281,.416*s],[1.403,1.13,.415*s]],.042,19,8)
    b.pipe(brass,[[-1.304,.653,.349*s],[-.756,.934,.225*s],[-.256,.549,.196*s],[.762,.536,.212*s],[1.284,.445,.252*s]],.044,17,7)
    b.pipe(ivy,[[1.299,.452,.362*s],[1.717,.734,.323*s],[1.646,.978,.274*s],[1.518,1.178,.208*s],[1.516,1.448,.123*s]],.043,19,8)
    b.ring(gold,-1.293,.651,s*.439,.277,.026,null,22,6)
    jewel(b,-1.293,.651,v,.163,rose)
    jewel(b,1.274,.445,s*.401,.126,dahlia)
    if(s===1){
      for(const [x,y,z,r] of [[-1.928,1.561,.488,.151],[-1.95,1.819,.479,.117],[-1.689,2.153,.483,.157],[-1.386,2.296,.49,.121],[-1.151,2.304,.509,.159],[-.903,2.224,.511,.087],[-.828,1.313,.413,.145],[-1.149,1.359,.481,.126],[.833,1.261,.412,.171],[1.086,1.333,.467,.118],[1.318,1.241,.444,.145],[1.537,1.141,.299,.111]]){
        leaves(b,x,y,z,r);rosette(b,x,y,z+.016,r,4*y)
      }
    }else{
      for(let j=0;j<6;j++){
        const [x,y,z]=path[j]
        b.egg(j%2?blush:rose,x,y,z,.135,.123,.099,.416,10)
      }
    }
  }
  b.rod(brass,[1.351,1.186,0],[1.582,1.441,0],.056,.054,8)
  b.cyl(gold,1.586,1.404,0,.166,.124,.071,0,8)
  b.cyl(daylight,1.586,1.554,0,.158,.141,.269,0,8)
  b.cyl(brass,1.586,1.743,0,.031,.193,.139,0,8)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    b.rod(bronze,[1.58+.144*cos(a),1.421,.144*sin(a)],[1.58+.167*cos(a),1.694,.167*sin(a)],.011,.013,6)
  }
  b.egg(gold,1.582,1.821,0,.048,.066,.049,null,9)
  monarch(rig,-1.707,2.346,.561,.786,0)
  monarch(rig,.992,1.818,.319,.714,1.617)
  return rig.seal()
}

const purple=paint(0x7f48cb,.232),blackout=paint(0x162239,.223)
const cyan=paint(0x018cd1,.254),smoke=paint(0x4c6183,.283,'metal')
function spot(b,x,y,z,r){
  lens(b,x,y,z,r,steel,cold)
  for(let j=-1;j<2;j++){
    const a=.861*r
    b.rod(blackout,[x+.331*r,y+j*.401*r,z-a],[x+.331*r,y+j*.401*r,z+a],.011,.014,6)
  }
}
// The chassis compresses over independently suspended oversize tyres.
// Wheel hubs remain in contact with the road throughout the landing stroke.
export function thunder(root,item){
  const rig=new Rig(root,item,{
    stance:.676,seat:[-.281,1.689],hub:[.038,.792,.273],hands:[.738,1.919,.607],lean:-.097,
    width:4.224,height:2.393,center:.0,drive:1.073,lamp:[1.842,1.497,.369],exhaust:[-1.814,1.627,0],
    suspension:true,
    shadow:[[-.086,1.311,0,3.239,.662,.784],[-1.153,1.676,0,.731,.539,.642]]
  })
  const b=rig.body,{edge,base}=rig.c
  let geo
  for(const s of sides)for(const u of sides){
    const x=1.212*u,y=.741,z=.553*s
    const g=rig.joint(null,x,y,z,(m,{stroke=0})=>{m.position.y=y+stroke})
    const wheel=rig.wheel(0,y,'rover',{z:0,y:0,w:.175,knobs:2,parent:g,contact:false,trim:edge,geo})
    geo=wheel.geometry
    rig.spec.contacts.push({x,y,z,r:y,width:.202})
    const hub=new Model()
    hub.cyl(steel,0,0,-s*.228,.114,.143,.59,axisZ,13)
    hub.cyl(blackout,0,0,.167*s,.211,.219,.082,axisZ,14)
    hub.cyl(edge,0,0,.212*s,.159,.18,.044,axisZ,10)
    hub.ring(brass,0,0,.239*s,.149,.018,null,12,6)
    hub.rod(blackout,[-.113*u,0,0],[-.579*u,.516,-.268*s],.085,.067,9,true)
    for(let j=0;j<3;j++)hub.box(blackout,(j-1)*.048,.041*(j-1),.246*s,.029,.127,.03,.531,.013)
    hub.build(g)
    const springs=new Model()
    springs.cyl(steel,0,.286,0,.041,.039,.606,0,10)
    spring(springs,[0,.001,0],[0,.596,0],.087,6,.022,purple)
    rig.joint(springs,.778*u,.637,.426*s,(m,{stroke=0})=>{
      m.position.y=.637+stroke
      m.scale.y=1-stroke/.596
      m.rotation.z=.254*u
    })
  }
  b.box(blackout,-.033,1.031,0,2.737,.411,.707,null,.061)
  b.box(base,.042,1.297,0,3.059,.432,.862,null,.093)
  b.box(cyan,.061,1.382,0,2.969,.328,.886,null,.074)
  for(const s of sides){
    // Overhanging mud guards follow the shoulder of each tyre.
    for(const u of sides){
      const fn=(a,t)=>{
        const theta=lerp(.746,2.501,a)
        return [1.207*u+.958*cos(theta),.741+.965*sin(theta),s*(.322+.516*t)]
      }
      b.grid(base,19,3,fn,s>0)
      b.pipe(edge,Array.from({length:14},(_,j)=>fn(j/13,1)),.054,17,8)
      b.pipe(steel,Array.from({length:14},(_,j)=>fn(j/13,.81)),.014,16,6)
    }
    b.box(blackout,0,1.253,.446*s,.711,.461,.064,null,.047)
    b.box(steelblue,.012,1.261,.473*s,.612,.324,.052,null,.034)
    b.box(cyan,.084,1.081,.492*s,.495,.033,.04,null,.013)
    b.rod(beam,[.068,1.454,.506*s],[-.139,1.245,.503*s],.039,.029,6)
    b.rod(beam,[-.132,1.251,.506*s],[.079,1.251,.507*s],.036,.035,6)
    b.rod(beam,[.074,1.251,.506*s],[-.089,1.106,.504*s],.037,.004,6)
    b.pipe(smoke,[[-1.64,1.207,.344*s],[-1.219,1.468,.289*s],[-1.078,1.981,.307*s],[-.896,2.009,.296*s],[-.661,1.588,.256*s]],.047,14,7)
    b.rod(iron,[-1.398,1.352,.192*s],[-1.709,1.936,.212*s],.073,.116,9)
    b.rod(steel,[-1.644,1.828,.213*s],[-1.759,2.034,.218*s],.119,.12,10)
    b.rod(blackout,[-1.766,2.043,.21*s],[-1.784,2.068,.214*s],.084,.082,10)
    spot(b,1.841,1.486,.323*s,.128)
  }
  // Light bar and spare wheel strapped onto the roll hoop.
  b.rod(coalBlue,[-1.037,1.982,.576],[-1.037,1.982,-.576],.052)
  for(let j=-2;j<=2;j++)spot(b,-.993,2.082,.223*j,.096)
  b.ring(black,-1.578,1.576,0,.311,.092,axisX,23,9)
  b.cyl(iron,-1.574,1.591,0,.242,.244,.129,[0,0,PI/2],13)
  b.box(iron,1.42,1.354,0,.641,.36,.961,null,.037)
  b.box(steelblue,1.446,1.528,0,.551,.161,.803,null,.078)
  for(let j=-2;j<=2;j++)b.box(steel,1.748,1.327,j*.129,.058,.228,.06,.174,.023)
  b.pipe(iron,[[1.516,1.113,-.556],[1.883,1.091,-.551],[1.914,1.136,.487],[1.55,1.106,.554]],.05,15,8)
  b.rod(blackout,[.791,1.46,0],[.876,1.884,0],.071)
  rig.bar(.902,1.737,.039,smoke,black,.015)
  b.rod(iron,[-.296,1.407,0],[-.292,1.712,0],.083)
  rig.saddle(indigo,edge)
  return rig.seal()
}
const coalBlue=paint(0x283155,.266)
