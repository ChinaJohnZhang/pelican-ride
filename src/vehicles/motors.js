import {Model,paint,artTwo,brass,gold,steel,bronze,aged,cream,white,thread,hide,leather} from '../brdf.js'
import {Batch,mesh} from '../mesh.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,lens} from './rig.js'
import {PI,TAU,cos,sin,lerp,abs,clamp,hash,spring,damped,mod} from '../math.js'

const graphite=paint(0x172133,.286,'metal'),red=paint(0xdf1b18,.241),ice=paint(0x69e8ff,.133,'satin',.759)
const glow=paint(0xff4d1a,.18,'satin',.765),lemon=paint(0xffdb12,.233)
const teal=paint(0x0e7fc4,.216),chrome=paint(0xd5e9ee,.157,'metal')

// The standard spoiler remains on its trailing hinge. The second element
// sits on parallel lifting arms, with air brakes deployed in boost.
export function spoiler({body:b,joint}){
  let h=.034
  const arm=new Model(),top=new Model()
  for(const s of sides){
    const z=.414*s
    b.rod(graphite,[-1.157,1.174,z*.41],[-1.604,1.587,z],.079,.047,8)
    for(let j=0;j<2;j++){
      const x=-.187*j
      arm.rod(j?chrome:graphite,[x,0,z],[x-.258,.51,z],.04,.033,8)
      disc(arm,gold,x,0,z,.064,.071)
      disc(arm,steel,x-.258,.51,z,.064,.071)
    }
    const k=.709*s
    top.box(red,0,.084,k,.528,.273,.078,-.168,.031)
    top.box(graphite,.011,.168,k*1.058,.42,.059,.031,-.172,.018)
    top.egg(glow,-.116,.058,s*.758,.103,.053,.018,.021,9)
    for(let j=0;j<3;j++)top.rod(ivory,[.007+.052*j,-.036,s*.757],[.072+.052*j,.081,s*.758],.012,.012,5)
    // Side skirts and checkered canards.
    b.pipe(red,[[.873,.838,z*.37],[1.242,.579,z*.581],[1.74,.334,z],[1.908,.361,z*1.17]],.041,12,7)
    b.box(graphite,1.826,.239,z*.731,.316,.101,.619,-.11,.038)
    b.box(red,1.818,.331,.619*s,.391,.238,.053,.058,.043)
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)b.box((i+j)%2?ivory:graphite,1.734+.096*i,.267+.091*j,.657*s,.095,.091,.016)
  }
  top.box(red,-.044,0,0,.454,.069,1.453,-.125,.031)
  top.box(ivory,-.051,.052,0,.084,.023,1.451,-.125,.009)
  top.box(graphite,.077,.113,0,.218,.044,1.42,-.184,.015)
  top.box(glow,-.273,.031,0,.042,.045,1.326,-.123,.02)
  joint(arm,-1.478,1.577,0,(m,{t,parked,dt,boost,air})=>{
    h=spring(h,parked?.437+.598*sin(2.371*t):.235+.723*boost+.163*air,8,dt)
    m.rotation.z=.61-.706*h
  })
  joint(top,-1.811,1.956,0,(m,{boost})=>{
    const a=.61-.706*h
    m.position.x=-1.478-.258*cos(a)-.51*sin(a)
    m.position.y=1.577+.51*cos(a)-.258*sin(a)
    m.rotation.z=-.03-.141*h+.31*boost
  })
  return {width:4.685,height:2.382,center:-.142}
}

export function coil({body:b,joint}){
  const violet=paint(0x9551f6,.188,'metal'),lavender=paint(0x9367fb,.149,'satin',.572)
  const cable=paint(0x132852,.194,'metal')
  for(const s of sides){
    const z=s*.333
    // Each stator carries two insulated brushes. Segmented conductors turn
    // against them, with opposite angular velocities on the far side.
    b.rod(chrome,[-.773,1.669,.131*s],[-.714,1.178,z],.069,.063)
    b.rod(cable,[.751,1.559,.101*s],[.788,1.16,z],.053,.057)
    b.ring(cable,.03,.916,z,.844,.062,0,43,7)
    b.ring(ice,.03,.916,z,.866,.022,0,43,6)
    const ring=new Model()
    for(let j=0;j<3;j++){
      const a=j*TAU/3
      ring.ring(violet,0,0,0,.798,.053,a,17,7,1.851)
      ring.ring(ice,0,0,.046*s,.792,.013,a+.062,16,5,1.716)
      ring.egg(gold,.805*cos(a),.805*sin(a),0,.08,.082,.087,null,9)
      ring.ring(lavender,0,0,.095*s,.599,.017,a,17,6,1.777)
      for(let i=0;i<4;i++){
        const f=a+.21*i+.326
        const x=.711*cos(f),y=.711*sin(f)
        ring.box(i%2?lavender:ice,x,y,.066*s,.117,.092,.037,f,.011)
      }
    }
    joint(ring,.03,.923,z,(m,{dist,t,boost})=>{
      m.rotation.z=-.511*dist*s+.916*t
      m.rotation.x=.091*sin(1.941*t+s)+.053*boost
    })
  }
  for(let i=0;i<3;i++){
    const w=new Model(),length=1.41-.18*i
    plume(w,i===1?ice:lavender,[[0,0,0,.119,.072],[-.43,.021,0,.137,.061],
      [-length*.65,.147,0,.104,.06],[-length,.287,0,.006,.001]],{steps:11,ribs:6})
    w.pipe(ice,[[0,.129,0],[-.362,.117,0],[-length,.29,0]],.015,11,5)
    w.egg(glow,-length,.282,0,.056,.056,.056,null,8)
    joint(w,-.682,1.458-.142*i,.031*i,(m,{t,ride,parked})=>{
      m.rotation.z=(-.376+.378*i)*(parked?.82+.274*sin(t*3.47):.891)+.01*sin(t*13)
      m.scale.x=1+(ride?.spark||0)*.743
    })
  }
  return {width:3.918,height:2.654,center:-.554}
}

function luggage(b,x,y,w,h,col){
  b.box(col,x,y,0,w,h,.545,0,.041)
  for(const s of sides){
    const u=x+s*(w*.5-.101)
    b.box(leather,u,y,0,.064,h+.021,.558,null,.02)
    for(const k of sides)b.box(brass,u,y+.036,.289*k,.086,.083,.025,null,.011)
  }
  b.pipe(aged,[[x-.091,y+.5*h,0],[x-.068,y+.5*h+.083,0],[x+.068,y+.5*h+.083,0],[x+.091,y+.5*h,0]],.015,9,5)
}
export function carriage({body:b,joint,bike}){
  const burgundy=paint(0xa80e11,.278),jade=paint(0x1c8394,.417,'hide')
  const cargo=new Model()
  const offset=-2.661,y=.295
  cargo.box(graphite,0,.176,0,1.416,.147,.738,null,.047)
  cargo.box(brass,0,.281,0,1.376,.084,.773,null,.031)
  cargo.box(burgundy,0,.519,0,1.282,.495,.664,null,.064)
  cargo.box(aged,0,.793,0,1.416,.085,.711,null,.024)
  cargo.box(gold,0,.828,0,1.456,.031,.733,null,.027)
  for(const s of sides){
    for(let i=0;i<6;i++)cargo.box(i%2?red:burgundy,-.52+.207*i,.542,.33*s,.191,.431,.046,0,.011)
    for(const x of [-.598,.598]){
      cargo.rod(iron,[x,.321,.377*s],[x,.76,.377*s],.039,.039,7)
      for(let i=0;i<2;i++)disc(cargo,brass,x,.358+.359*i,.418*s,.041,.026,7)
    }
    cargo.box(graphite,0,.558,.37*s,.591,.217,.046,0,.021)
    cargo.box(cream,0,.558,.411*s,.406,.181,.036,null,.014)
    cargo.pipe(gold,[[-.195,.629,.441*s],[0,.528,.441*s],[.195,.629,.441*s]],.018,7,5)
    disc(cargo,red,0,.529,.459*s,.05,.022,8)
    cargo.egg(red,-.739,.326,.271*s,.091,.087,.089,0,9)
  }
  b.rod(steel,[-1.586,.51,0],[-2.123,.476,0],.051,.053,8)
  b.ring(gold,-1.875,.493,0,.086,.028,flat,13,5)
  let pitch=0
  const car=joint(cargo,offset,y,0,(m,{t,air,land=10,jump=10,dt,boost})=>{
    pitch=spring(pitch,clamp(damped(jump,11,6)*.216-damped(land,17,6)*.121+air*.035,-.105,.161),13,dt)
    m.rotation.z=-pitch
    m.position.y=y+pitch*.621+abs(sin(12*t))*.011
    m.position.x=offset-.061*boost
  })
  for(const x of [-.428,.428]){
    const wheel=new Model()
    wheel.cyl(iron,0,0,0,.046,.046,.713,axisZ,9)
    for(const s of sides){
      const z=s*.337
      wheel.ring(bronze,0,0,z,.221,.053,null,20,7)
      wheel.ring(chrome,0,0,z,.269,.021,null,20,5)
      wheel.ring(burgundy,0,0,z,.179,.031,null,18,6)
      for(let i=0;i<7;i++){
        const a=i*TAU/7
        wheel.rod(red,[0,0,z],[.176*cos(a),.176*sin(a),z],.023,.022,6)
      }
      disc(wheel,iron,0,0,z,.085,.091)
      disc(wheel,gold,0,0,.401*s,.056,.041,9)
    }
    joint(wheel,x,0,0,(m,{dist,coupling=0})=>m.rotation.z=-(dist+coupling)/.29,car)
  }
  const bags=new Model()
  luggage(bags,-.243,.991,.701,.283,hide)
  luggage(bags,.344,1.062,.387,.404,jade)
  luggage(bags,-.157,1.282,.521,.213,red)
  bags.pipe(brass,[[-.598,.819,.305],[-.224,1.452,.295],[.343,1.339,.295],[.588,.817,.309]],.019,13,5)
  joint(bags,0,0,0,(m,{t,air,land=10})=>{
    m.position.y=.016*sin(t*10)+air*.054+.229*abs(damped(land,15,6))
  },car)
  return {width:5.668,height:2.342,center:-.677,exhaust:[-3.394,.643,0],contacts:[...bike.base.contacts,...[-.428,.428].map(x=>({x:x+offset,y,r:.293,width:.074,z:.283}))]}
}

// Two servos and a self-levelling wrist. The sample rises in the pincers
// when the rover converts a crate, so the pickup is legible with audio off.
export function excavator({body:b,joint}){
  const violet=paint(0x702a8b,.251),orchid=paint(0xef577c,.256),alum=paint(0xe6fff9,.246)
  const rock=paint(0x534866,.42),ore=paint(0xf4a0ff,.245,'satin',.617)
  const start=[1.336,1.047,.449]
  b.box(violet,1.376,1.023,.304,.484,.394,.348,.092,.081)
  const link=(length,base,s)=>{
    const w=new Model()
    w.box(base,.5*length,0,0,length,.163,.146,0,.053)
    w.box(graphite,.49*length,0,.076,length*.543,.072,.042,null,.021)
    for(let j=0;j<3;j++)w.box(ice,.5*length+.091*(j-1),0,.097,.037,.048,.022)
    w.rod(steel,[.071,s*.126,0],[length-.041,s*.126,0],.031,.024,8)
    w.rod(orchid,[.01,s*.126,0],[length*.474,s*.126,0],.046,.046,8)
    disc(w,graphite,0,0,0,.183,.198,12)
    disc(w,brass,0,0,.114,.136,.048,12)
    disc(w,alum,0,0,.149,.094,.063,7)
    return w
  }
  let a=0,d=0,charge=0,last=0
  const arm=joint(link(.848,alum,-1),...start,(m,{t,ride,parked,dt,air})=>{
    if(ride?.bikeUses>last)charge=1
    last=ride?.bikeUses||0
    charge=Math.max(0,charge-.941*dt)
    const q=parked?.486+.452*sin(t*2.368):.24+.149*sin(t*3.177)+.457*charge+air*.255
    a=m.rotation.z=.474+.518*q
    d=-1.138+.737*q
  })
  const elbow=joint(link(.664,violet,1),.848,0,0,m=>m.rotation.z=d-a,arm)
  const tool=new Model()
  disc(tool,alum,0,0,0,.125,.206,10)
  tool.cyl(violet,0,-.102,0,.112,.205,.117,null,8)
  tool.cyl(ice,0,-.191,0,.184,.17,.077,null,10)
  const wrist=joint(tool,.664,0,0,m=>m.rotation.z=-d,elbow)
  for(const s of sides){
    const grip=new Model()
    grip.pipe(iron,[[0,0,0],[.13*s,-.206,0],[.096*s,-.321,0],[-.034*s,-.398,0]],.043,11,6)
    disc(grip,lemon,0,0,.051,.059,.045,7)
    joint(grip,.146*s,-.15,0,(m,{t})=>m.rotation.z=s*(.076+.114*sin(t*2.368)),wrist)
  }
  const sample=new Model()
  sample.egg(rock,0,0,0,.179,.171,.164,.625,6)
  for(let i=0;i<5;i++){
    const a=i*1.2567
    sample.egg(i%2?ore:lemon,.066*cos(a),.076*sin(a),.134,.036,.069,.049,-a,5)
  }
  joint(sample,0,-.392,0,(m,{t})=>m.rotation.y=.45*sin(t*3.714),wrist)
  return {width:5.181,height:2.412,center:.341}
}

export function prism({body:b,joint}){
  const blue=paint(0x165ddd,.229,'metal'),plasma=paint(0x25d9ff,.166,'satin',.56)
  const tail=paint(0x6869ef,.186,'satin',.348)
  for(const s of sides){
    b.rod(chrome,[-1.159,1.136,.096*s],[-1.304,1.235,.551*s],.114,.125,11)
    disc(b,blue,-1.304,1.235,s*.552,.184,.187,13)
    disc(b,ice,-1.304,1.235,s*.652,.124,.053,14)
    for(let i=0;i<3;i++){
      const f=new Model(),l=1.465-i*.146
      const h=.567-.12*i
      const edge=[[-.059,0,.031,.081,.069],[-.277,.103,.109,.177,.058],[-.624,h*.55,.194,.171,.053],[-l*.83,h*.967,.296,.102,.026],[-l,h*1.251,.32,.004,.002]]
      plume(f,i===0?white:i===1?plasma:blue,edge,{steps:15,ribs:7})
      f.pipe(i===0?blue:tail,edge.map(([x,y,z,r])=>[x,y-r,z]),.027,14,6)
      f.pipe(ice,edge.map(([x,y,z,r,d])=>[x,y+.58*r,z+d]),.016,12,5)
      f.egg(beam,-l,h*1.251,.321,.063,.042,.049,.4,9)
      const pivot=joint(f,-1.271,1.246,.622*s,(m,{t,glide,air,boost,dt,parked})=>{
        const spread=parked?.62+.326*sin(3.487*t):.289+.411*glide+.255*air+.279*boost
        m.rotation.z=spring(m.rotation.z,(i-1)*(.204+.315*spread)-.094,13,dt)
        m.rotation.y=spring(m.rotation.y,s*(.214+.719*spread),9,dt)
        m.rotation.x=s*.13
      })
      pivot.scale.z=s
    }
  }
  return {width:5.302,center:-.254,height:2.866,exhaust:[-2.447,.982,0]}
}

// A pair of continuous auxiliary tracks sit outside the all-terrain tyres.
// The lower reach moves at road speed. The return reach clears the pedal
// box, and the whole frame follows the hubs through suspension compression.
export function treads({root,body:b,joint,bike}){
  const tread=paint(0x102438,.811,'rubber'),rim=paint(0x365365,.36,'metal')
  const r=.688,w=1.212,h=.741,z=.918,straight=2*w,end=PI*r
  const length=2*(straight+end),n=44
  const position=d=>{
    if(d<straight)return [w-d,h-r,0]
    if(d<straight+end){
      const a=(d-straight)/r
      return [-w-r*sin(a),h-r*cos(a),-a]
    }
    if(d<2*straight+end)return [d-3*w-end,h+r,-PI]
    const a=(d-2*straight-end)/r
    return [w+r*sin(a),h+r*cos(a),-PI-a]
  }
  // The two mirror assemblies can slide onto the hubs separately. The
  // stationary frame, plates and idlers on both sides use the same buffers.
  const belt=new Model()
  for(const x of [-w,w]){
    disc(belt,graphite,x,h,.803,.167,.166,15)
    disc(belt,rim,x,h,.937,.237,.118,18)
    disc(belt,teal,x,h,1.007,.194,.041,15)
    disc(belt,lemon,x,h,1.054,.116,.054,6)
  }
  for(let i=-1;i<=1;i++){
    belt.rod(iron,[.371*i,h+.046,z],[.426*i,.304,z],.067,.044,7,true)
    belt.rod(chrome,[.371*i,h+.046,z],[.426*i,.381,z],.036,.026,7)
  }
  belt.box(graphite,0,h,z,2.296,.17,.184,0,.043)
  belt.box(teal,0,h,1.032,1.572,.123,.055,0,.022)
  for(let j=0;j<7;j++)belt.box(j%2?lemon:white,(j-3)*.184,h,1.071,.119,.111,.023,.2)
  belt.grid(tread,85,2,(u,v)=>{
    const [x,y]=position(u*length)
    return [x,y,z+(v-.5)*.184]
  })
  belt.pipe(rim,Array.from({length:80},(_,j)=>{
    const [x,y]=position(j*length/80)
    return [x,y,z+.087]
  }),.034,79,5,true)
  const spoke=new Model()
  spoke.ring(graphite,0,0,0,.168,.048,0,14,6)
  spoke.ring(teal,0,0,.055,.145,.019,0,14,5)
  disc(spoke,steel,0,0,.052,.084,.029,8)
  for(let i=0;i<4;i++){
    const a=TAU*i/4
    spoke.rod(brass,[0,0,0],[.144*cos(a),.144*sin(a),0],.026,.023,6)
  }
  const block=new Model()
  block.box(iron,0,0,0,length/n*.796,.086,.269)
  block.box(rim,.004,-.039,0,.08,.043,.244,.062)
  block.box(steel,0,0,.134,.142,.051,.032)
  block.box(steel,0,0,-.134,.142,.051,.032)
  const frame=belt.geometry(),idler=spoke.geometry(),plate=block.geometry()
  for(const s of sides){
    const side=joint(null,0,0,0,(m,{stroke=0,dist})=>{
      m.position.y=stroke
      for(let i=-1;i<=1;i++)bogies.put(i*.441,.304,z,1,-dist/.216)
      for(let i=0;i<n;i++){
        const [x,y,a]=position(mod(dist+i*length/n,length))
        plates.put(x,y,z,1,a)
      }
      plates.flush();bogies.flush()
    })
    side.scale.z=s
    mesh(side,frame,0,0,0,artTwo)
    const bogies=new Batch(side,idler,3,artTwo)
    const plates=new Batch(side,plate,n,artTwo)
  }
  return {width:4.787,height:2.44,center:0,contacts:[...bike.base.contacts,...sides.map(s=>({x:0,y:.079,r:w,z:s*z,width:.142,runner:true}))]}
}
