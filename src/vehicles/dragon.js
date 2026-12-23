import {Model,paint,artTwo,brass,gold,steel,rim,bronze,aged,seam,hide,leather,cream,thread,white} from '../brdf.js'
import {group,mesh} from '../mesh.js'
import {PI,TAU,sin,cos,lerp,abs,min,max,clamp,hash,ramp,spring as relax} from '../math.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {Rig,iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,spring,lens,fender,ribbon} from './rig.js'

// A hand-built festival dragon, with porcelain scales, gilded antlers,
// trailing carp fins and cloud wheels driven independently from the jaw.
const tide=paint(0x00819b,.221),jade=paint(0x03c6a5,.21),turquoise=paint(0x09a88f,.263)
const ink=paint(0x123852,.262),night=paint(0x132037,.257)
const deep=paint(0x0955a5,.228),purple=paint(0x8d3be4,.278),pink=paint(0xe21f82,.285)
const reef=paint(0xe62128,.264),umber=paint(0x75132c,.392),mandarin=paint(0xff5715,.283)
const silk=paint(0xffda57,.237,'metal',.126),pearl=paint(0xffefb9,.232,'satin',.384)
const honey=paint(0xff791b,.212,'satin',.135),ruby=paint(0xee1447,.189,'satin',.093)
const mist=paint(0xdbfff6,.347),foam=paint(0x90dbfd,.41),china=paint(0xfff4ce,.26)
const spectrum=[reef,mandarin,silk,jade,deep,purple,pink]

function fin(b,c,from,to,bend,w,tilt=0){
  const at=(f,p)=>{
    const k=sin(PI*f)
    return [lerp(from[0],to[0],f),lerp(from[1],to[1],f)+bend*k,lerp(from[2],to[2],f)+tilt*k,w*p,.051*p]
  }
  plume(b,c,[at(0,.188),at(.25,.938),at(.487,1),at(.779,.539),at(.974,.161),at(1,.016)],{steps:17,ribs:9})
  const rib=[0,.26,.464,.739,.921].map(f=>{
    const [x,y,z]=at(f,0)
    return [x,y,z+(z>=0?1:-1)*.047,.016*(1-f*.854)]
  })
  sweep(b,silk,rib,9,6)
}
function crown(b,s){
  const z=s*.168
  const trunk=[[1.327,1.726,z,.083],[1.277,1.981,z+.044*s,.061],[1.135,2.133,z+.108*s,.061],[1.084,2.291,z+.133*s,.041],[1.137,2.404,z+.144*s,.007]]
  sweep(b,gold,trunk,20,9)
  sweep(b,silk,[[1.129,2.13,z+.105*s,.046],[.961,2.076,z+.162*s,.043],[.896,2.191,z+.174*s,.004]],14,8)
  sweep(b,silk,[[1.245,2.021,z+.088*s,.046],[1.294,2.119,z+.116*s,.03],[1.268,2.189,z+.132*s,.009]],9,7)
  b.egg(darkGold,1.302,1.973,z+.045*s,.081,.06,.084,.524,12)
  b.egg(silk,1.294,1.982,z+.049*s,.084,.061,.091,.517,10)
}
const darkGold=paint(0xb4581c,.317,'metal')
function face(b,s){
  const z=.288*s
  // Inner ear, sculpted brow, eye with a lacquered rim and tiny catchlight.
  b.egg(jade,1.256,1.838,z,.248,.122,.077,-.488,16)
  b.egg(reef,1.203,1.855,z+s*.063,.164,.067,.051,-.437,12)
  b.egg(gold,1.557,1.727,z+s*.029,.195,.19,.085,.15,18)
  b.egg(night,1.564,1.721,z+.063*s,.183,.176,.079,.124,18)
  b.egg(china,1.567,1.72,z+.094*s,.168,.155,.074,-.123,17)
  b.egg(honey,1.596,1.729,z+.136*s,.113,.13,.06,null,15)
  b.egg(night,1.613,1.732,z+.167*s,.077,.105,.048,null,13)
  b.egg(beam,1.635,1.78,z+.213*s,.036,.041,.016,.287,11)
  b.egg(beam,1.579,1.708,z+.212*s,.014,.019,.013,null,8)
  sweep(b,reef,[[1.809,1.824,z+.077*s,.013],[1.649,1.891,z+.101*s,.081],[1.471,1.932,z+.089*s,.08],[1.334,2.024,z+.063*s,.013]],17,9)
  sweep(b,silk,[[1.747,1.839,z+.124*s,.016],[1.539,1.905,z+.163*s,.029],[1.371,1.978,z+.118*s,.014]],10,6)
  // Cheek scroll, cheek tufts and a curling moustache.
  b.egg(mandarin,1.377,1.516,z+.049*s,.167,.166,.073,null,15)
  b.pipe(silk,[[1.415,1.509,z+.129*s],[1.356,1.563,z+.124*s],[1.298,1.506,z+.119*s],[1.41,1.409,z+.123*s],[1.527,1.532,z+.111*s]],.021,14,6)
  const whiskers=[[2.019,1.439,.217*s,.03],[2.173,1.361,.407*s,.023],[2.316,1.467,.532*s,.018],[2.287,1.626,.558*s,.013],[2.191,1.643,.547*s,.009],[2.184,1.563,.558*s,.004]]
  sweep(b,silk,whiskers,27,7)
  b.egg(pearl,2.198,1.565,.561*s,.021,.022,.021,null,7)
  // Short carved tusks.
  for(let j=0;j<3;j++){
    const x=1.709+j*.139
    sweep(b,china,[[x,1.475,.197*s,.046],[x+.012,1.402,.197*s,.031],[x-.03,1.337,.198*s,.004]],9,7)
  }
  b.egg(jade,2.039,1.545,.14*s,.114,.104,.126,-.288,16)
  b.egg(ink,2.076,1.585,.221*s,.052,.036,.038,.319,11)
}
function dragonHead(rig){
  const b=rig.body
  loftXYZ(b,turquoise,'x',[[1.066,1.397,0,.051,.142],[1.199,1.543,0,.31,.268],[1.381,1.622,0,.344,.332],[1.599,1.628,0,.273,.354],[1.799,1.572,0,.166,.249],[2.009,1.522,0,.129,.252],[2.142,1.477,0,.074,.198],[2.167,1.473,0,.018,.093]],26,3)
  b.egg(umber,1.74,1.33,0,.363,.13,.197,.028,17)
  b.egg(ruby,1.515,1.924,0,.113,.095,.119,.012,14)
  b.ring(gold,1.514,1.891,0,.119,.018,flat,19,6)
  b.egg(silk,2.129,1.469,0,.057,.056,.192,.094,13)
  for(const s of sides){
    for(let i=0;i<6;i++){
      const start=[1.359,1.664-.049*i,.213*s]
      const end=[.796+.049*i,2.031-i*.221,.236*s]
      fin(b,[reef,mandarin,silk,reef,mandarin,reef][i],start,end,.087,.13,.019*s)
    }
    crown(b,s)
    face(b,s)
    b.pipe(brass,[[1.496,1.499,.26*s],[1.807,1.441,.247*s],[2.055,1.408,.226*s],[2.137,1.435,.132*s]],.027,14,7)
  }
  const jaw=new Model()
  loftXYZ(jaw,ivory,'x',[[-.139,-.017,0,.051,.15],[.014,-.047,0,.134,.241],[.255,-.096,0,.089,.207],[.537,-.061,0,.073,.186],[.676,-.014,0,.051,.098],[.697,.014,0,.006,.043]],16,3)
  jaw.egg(rose,.352,-.014,0,.246,.053,.146,.016,12)
  for(const s of sides){
    fin(jaw,mandarin,[.221,-.143,.117*s],[-.157,-.511,.189*s],-.049,.082)
    fin(jaw,silk,[.328,-.119,.111*s],[.171,-.387,.174*s],-.054,.061)
    jaw.pipe(silk,[[.035,-.046,.241*s],[.337,-.106,.213*s],[.581,-.065,.184*s],[.67,-.022,.124*s]],.024,11,6)
  }
  rig.joint(jaw,1.438,1.289,0,(m,{t,boost,menu})=>{
    m.rotation.z=-.101-.071*sin(t*3.14)-boost*.291
  })
}
const rose=paint(0xe23861,.356)
function cloud(rig,x,y,z,r){
  const p=new Model()
  for(let j=0;j<6;j++){
    const a=TAU*j/6
    p.egg(j%2?foam:mist,cos(a)*r*.647,sin(a)*r*.647,0,.381*r,.431*r,.149,a,12)
  }
  p.egg(gold,0,0,.071,.627*r,.625*r,.14,null,16)
  p.egg(reef,0,0,.093,.562*r,.561*r,.134,null,14)
  const curl=Array.from({length:22},(_,i)=>{
    const f=i/21,a=f*8.017
    return [cos(a)*r*f*.505,sin(a)*r*f*.505,.229-.041*f]
  })
  p.pipe(pearl,curl,.019,23,7)
  rig.wheels.push({wheel:p.build(rig.root,x,y,z,artTwo),r})
  rig.spec.contacts.push({x,y,z,r,width:.16})
}


// Overlapping, slightly domed scallops. The lower lip catches a narrow
// band of gold. Staggered courses follow the sheer of the hull.
function scale(b,s,x,y,z,material,highlight){
  const point=(u,v)=>{
    const d=2*u-1,q=Math.sqrt(max(0,1-d*d))
    const flex=q*q*sin(PI*(v*.767+.233))
    const drop=-.128*q-.021+d*.032*x
    return [x+.114*d,y+lerp(drop,.114+d*.032*x,v),s*(z+.019*q+.037*flex-.027*v)]
  }
  b.grid(material,10,5,point,s<0)
  b.pipe(brass,Array.from({length:9},(_,i)=>point(i/8,0)),.011,10,5)
  if(highlight){
    const p=point(.61,.34)
    b.egg(pearl,p[0],p[1],p[2],.027,.009,.011,.273,7)
  }
}
const rows=[
  [turquoise,jade,jade,tide,tide,deep,deep,deep,tide,jade,jade,turquoise],
  [pink,reef,mandarin,silk,jade,tide,deep,purple,pink,reef,mandarin,silk],
  [reef,mandarin,silk,jade,tide,deep,purple,pink,reef,mandarin,silk,mandarin]
]
function swallowTail(rig){
  const stem=new Model()
  loftXYZ(stem,reef,'x',[[-.643,.337,0,.127,.141],[-.396,.092,0,.158,.197],[-.212,.026,0,.183,.198],[.092,.008,0,.139,.126]],18,3)
  for(let i=0;i<4;i++){
    const x=-.125-i*.142
    stem.ring(brass,x,.194*x*x*4,0,.183-i*.008,.022,[0,PI/2,i*.216],17,6)
  }
  const joint=rig.joint(stem,-1.121,1.117,0,(m,{t,air,boost})=>{
    m.rotation.z=-.116+.158*sin(t*4.997)+boost*.207
    m.rotation.y=.195*sin(t*4.997)+.154*air
  })
  const fan=new Model()
  for(const s of sides)for(let i=0;i<5;i++){
    const x=-.424-.1*(i%3),y=.648-.21*i,z=(.32+.26*sin(i*.971))*s
    fin(fan,spectrum[(i+(s===1?0:2))%7],[.062,-.068,s*.065],[x,y,z],.073,.126,.056*s)
  }
  fan.egg(jade,-.051,.013,0,.21,.157,.18,-.214,12)
  fan.ring(gold,-.11,.041,0,.154,.026,[0,PI/2,-.214],20,6)
  rig.joint(fan,-.564,.269,0,(m,{t,air})=>{
    m.rotation.z=.218*sin(t*4.997-.98)+.174
    m.rotation.y=.349*sin(t*4.997-1.26)
    m.rotation.x=.181*cos(t*5.926)
  },joint)
}
export function dragon(root,item){
  const rig=new Rig(root,item,{
    stance:.527,seat:[-.387,1.492],hub:[.012,.693,.244],hands:[.643,1.782,.479],lean:.006,
    width:5.304,height:2.589,center:-.166,lamp:[2.174,1.469,.013],drive:1.006,
    exhaust:[-1.913,1.273,0],
    shadow:[[-.184,.958,0,2.539,.594,.693],[1.041,1.094,0,.702,.839,.589],[1.576,1.566,0,.951,.537,.511]]
  })
  const b=rig.body
  cloud(rig,-1.164,.387,.09,.361)
  cloud(rig,1.093,.343,.061,.314)
  b.rod(ink,[-1.146,.383,0],[1.097,.352,0],.044,.077,9)
  loftXYZ(b,ink,'x',[[-1.506,1.075,0,.074,.133],[-1.086,.892,0,.334,.292],[-.771,.811,0,.384,.315],[-.077,.829,0,.421,.318],[.516,.848,0,.397,.302],[.967,.879,0,.423,.331],[1.208,1.038,0,.408,.35],[1.362,1.351,0,.254,.29],[1.388,1.572,0,.107,.137]],23,3)
  for(const s of sides){
    const lower=[[-1.406,.969,.206*s],[-1.181,.616,.207*s],[-.622,.438,.228*s],[.089,.421,.213*s],[.786,.509,.212*s],[1.333,.692,.187*s],[1.465,1.264,.17*s]]
    b.pipe(gold,lower,.063,24,9)
    b.pipe(reef,lower.map(([x,y,z])=>[x,y+.086,z+.012*s]),.061,24,8)
    b.pipe(silk,[[-1.464,1.166,.137*s],[-.901,1.221,.25*s],[-.438,1.316,.242*s],[.207,1.159,.259*s],[.816,1.262,.269*s],[1.312,1.461,.21*s]],.057,23,8)
    for(let k=0;k<3;k++){
      const z=[.318,.339,.348][k]
      for(let i=0;i<12;i++){
        const x=-1.079+i*.202-(k%2?.081:0)
        const y=.678+k*.167+x*x*.143
        scale(b,s,x,y,z,rows[k][i],(i+k)%3===1)
      }
    }
    // Two opening fans, each pinned to the stern with a ruby.
    const oar=new Model()
    for(let j=0;j<5;j++){
      fin(oar,spectrum[j+1],[-.039,.004,.031*s],[-1.016+.063*j,.39-.157*j,.224*s],.028,.095,.026*s)
    }
    oar.egg(gold,-.132,-.011,.108*s,.298,.131,.085,-.061,12)
    oar.egg(ruby,-.098,.008,.172*s,.142,.082,.053,-.079,11)
    rig.joint(oar,-.587,1.012,.372*s,(m,{t,glide,boost,parked})=>{
      m.rotation.x=s*(.242+.276*sin(t*4.128)+.427*glide)
      m.rotation.z=-.032-.196*boost-.074*sin(t*5.073)
      m.rotation.y=s*(.012+.631*boost+.132*glide)
    })
  }
  b.cyl(redwood,-.403,1.33,0,.12,.171,.236,null,13)
  rig.saddle(reef,silk,1.049)
  rig.bar(.634,1.291,.034,gold,ink,.048)
  dragonHead(rig)
  swallowTail(rig)
  return rig.seal()
}
const redwood=paint(0x851823,.327)
