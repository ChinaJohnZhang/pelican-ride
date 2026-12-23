import {LoongSkin} from './loong-skin.js'
import {Model,paint,artTwo,gold} from './brdf.js'
import {Batch,group,clearShapes} from './mesh.js'
import {sides,sweep,loftXYZ,plume} from './sculpt.js'
import {sin,cos,PI,ramp} from './math.js'

// The keeper of the cloud road. Local +X points out of its muzzle.
// Ears, eyes, lower jaw, whiskers and paws are independently posed.
const fire=paint(0xf43815,.446,'wool',.119)
const copper=paint(0x8f251c,.368,'hide')
const mango=paint(0xff9d13,.283,'satin',.143)
const orange=paint(0xfc610e,.381,'satin',.11)
const silk=paint(0xffcd37,.281,'satin',.17)
const white=paint(0xfff5db,.44,'satin',.163)
const ivory=paint(0xffedaa,.353,'keratin',.205)
const red=paint(0xca1126,.374,'wool',.083)
const wine=paint(0x6b172c,.353,'hide')
const ink=paint(0x241329,.242,'hide')
const jade=paint(0x10dabb,.178,'glass',.265)
const deep=paint(0x005769,.336,'glass',.098)
const lemon=paint(0xffed67,.224,'metal',.363)
const glint=paint(0xfffdf5,.189,'satin',.878)
const pink=paint(0xff6572,.526,'down',.095)
const pupil=paint(0x0c1027,.153,'iris')
const lagoon=paint(0x078f80,.124,'iris')
const ringX=[0,PI*.5,0]

function antler(b,s){
  const tine=(mat,pts)=>sweep(b,mat,pts.map(([x,y,z,k])=>[x,y,s*z,k]),16,9)
  tine(ivory,[[-.177,.474,.518,.189],[-.26,1.001,.711,.144],[-.513,1.462,.916,.113],[-.735,1.708,.904,.067],[-.933,1.894,.84,.015]])
  tine(ivory,[[-.434,1.337,.856,.106],[-.347,1.586,1.12,.081],[-.281,1.749,1.2,.042],[-.251,1.911,1.19,.008]])
  tine(ivory,[[-.321,1.097,.743,.101],[-.193,1.194,.631,.084],[-.099,1.438,.599,.051],[-.148,1.605,.603,.006]])
  b.ring(copper,-.205,.887,s*.655,.161,.049,[1.999*s,0,.21],14,6)
  b.ring(gold,-.239,.939,s*.682,.16,.044,[1.999*s,0,.21],14,6)
  b.egg(lemon,-.094,.914,.717*s,.071,.065,.068,null,9)
}
function ears(head,s){
  const b=new Model()
  sweep(b,mango,[[0,0,0,.154],[-.057,.133,s*.25,.225],[-.134,.274,s*.515,.169],[-.277,.391,s*.68,.025]],12,9,.76)
  sweep(b,fire,[[.125,.065,s*.069,.043],[.131,.137,s*.236,.135],[-.025,.282,s*.483,.101],[-.204,.36,s*.629,.012]],13,8,.78)
  b.ring(gold,.074,.017,.235*s,.119,.027,ringX,16,5)
  b.egg(jade,.076,-.113,.235*s,.052,.097,.052,null,9)
  return b.build(head,-.199,.52,.813*s,artTwo)
}
function eye(head,s){
  const rim=new Model()
  rim.egg(copper,-.049,-.009,0,.214,.362,.308,null,19)
  rim.egg(ink,-.031,.022,0,.224,.34,.304,null,17)
  rim.egg(white,0,0,0,.231,.318,.289,null,21)
  rim.egg(ink,.159,-.014,-.037*s,.121,.256,.216,null,19)
  rim.egg(lagoon,.182,-.068,-.032*s,.114,.196,.189,null,18)
  rim.egg(pupil,.212,.014,-.037*s,.109,.221,.159,null,19)
  rim.egg(glint,.296,.094,-.122,.044,.071,.07,null,11)
  rim.egg(glint,.308,-.056,.066,.021,.031,.029,null,10)
  const g=rim.build(head,.736,.191,.485*s,artTwo)
  g.rotation.y=-s*.421
  return g
}
function brow(head,s){
  const b=new Model()
  const arcs=[[.956,.526,.215,.066],[.839,.641,.416,.125],[.658,.671,.712,.148],[.543,.616,.851,.114],[.494,.619,.992,.043],[.498,.725,1.112,.004]]
  const layer=(material,dx,dy,k)=>sweep(b,material,arcs.map(([x,y,z,w])=>[x+dx,y+dy,z*s,w*k]),23,10)
  layer(wine,-.006,-.037,1.017)
  layer(fire,.038,.022,1)
  layer(mango,.087,.084,.513)
  return b.build(head)
}
function crest(b){
  b.egg(gold,.689,.741,0,.092,.233,.206,.437,15)
  b.egg(deep,.755,.766,0,.078,.177,.151,.437,14)
  b.egg(jade,.797,.783,0,.077,.142,.127,.437,14)
  b.egg(glint,.862,.834,-.037,.029,.048,.031,null,9)
  for(let i=0;i<3;i++){
    const z=(i-1)*.201,y=i===1?.276:0
    plume(b,i===1?fire:orange,[
      [.443,.794,z,.134,.164],[.316,.996,z,.261,.176],[.011,1.183+y,z*1.267,.219,.165],
      [-.322,1.197+y,z*1.381,.151,.123],[-.76,1.242+y,z*1.353,.077,.045],[-.91,1.371+y,z*1.271,.006,.002]
    ])
    sweep(b,i===1?silk:mango,[[.531,.902,z,.046],[.369,1.172,z,.064],[.128,1.362+y,z*1.333,.036],[-.311,1.364+y,z*1.391,.003]],11,6)
  }
}
function cheek(b,s){
  for(let i=0;i<4;i++){
    const u=i/3,y=.566-u*1.113,z=.74-.108*u
    const tilt=.435-u*.784
    const d=.147*sin(i*2.141)
    const curl=(c,dx,dy,k)=>sweep(b,c,[
      [.25+dx,y+dy,z*s,.211*k],[.116+dx,y+tilt*.383+dy,s*(z+.275),.27*k],
      [-.196+dx,y+tilt+dy,s*(1.43+d),.21*k],[-.544+dx,y+tilt*.781+dy,s*(1.577+d),.13*k],
      [-.648+dx,y+tilt*.853+dy+.089,s*(1.704+d),.069*k],[-.663+dx,y+tilt+dy+.13,s*(1.812+d),.003]
    ],19,8,.858)
    curl(i%2?red:fire,0,0,1)
    curl(i===3?silk:orange,.117,.092,.673)
  }
  b.egg(mango,.377,-.224,s*.709,.413,.384,.349,.187,16)
  b.egg(silk,.544,-.268,s*.728,.337,.29,.298,.253,16)
  b.egg(orange,.741,-.191,s*.831,.161,.076,.114,-.286,11)
  for(let j=0;j<3;j++)b.egg(lemon,.791+j*.018,-.333+.038*j,(.749+j*.043)*s,.037,.028,.03,null,7)
}
function skull(head){
  const b=new Model()
  b.egg(fire,-.399,.018,0,.76,1.016,1.151,-.124,24)
  b.egg(mango,.011,.008,0,.938,.951,1.014,null,30)
  b.egg(silk,.214,.081,0,.774,.848,.902,null,26)
  for(const s of sides){cheek(b,s);antler(b,s)}
  crest(b)
  // Dark inner mouth is visible when the hinged chin drops to send a pearl.
  b.egg(wine,.658,-.423,0,.628,.391,.707,null,14)
  loftXYZ(b,ivory,'x',[[.352,-.398,0,.063,.052],[.747,-.294,0,.244,.75],[1.23,-.215,0,.287,.651],[1.365,-.179,0,.217,.588],[1.439,-.179,0,.014,.052]],25,4)
  b.egg(mango,1.061,.002,0,.457,.289,.506,-.107,21)
  for(const s of sides){
    b.egg(ivory,1.178,-.207,s*.259,.342,.247,.381,-.078,18)
    b.egg(orange,1.392,.004,s*.231,.13,.127,.181,.077,14)
    b.egg(copper,1.461,.033,s*.231,.081,.079,.104,.112,14)
    b.egg(ink,1.501,.052,s*.226,.059,.052,.073,.154,11)
    sweep(b,white,[[1.229,-.38,.478*s,.068],[1.281,-.471,.463*s,.091],[1.297,-.578,.454*s,.041],[1.336,-.632,.441*s,.004]],10,9)
  }
  b.occlude(1.128,-.461,0,.749,.209,.61,.41)
  b.build(head,0,0,0,artTwo)
}
function chin(head){
  const b=new Model()
  b.egg(orange,.239,-.139,0,.672,.224,.681,null,18)
  b.egg(ivory,.334,-.12,0,.662,.204,.674,null,19)
  b.egg(wine,.406,-.019,0,.555,.167,.562,null,19)
  b.egg(pink,.69,.013,0,.291,.157,.412,.081,16)
  for(const s of sides){
    sweep(b,white,[[.737,.019,.509*s,.073],[.783,.117,.49*s,.034],[.804,.174,.501*s,.005]],9,8)
    sweep(b,silk,[[.075,-.132,.414*s,.146],[-.289,-.26,.69*s,.137],[-.462,-.197,.833*s,.066],[-.558,-.069,.892*s,.006]],14,8)
  }
  for(let i=-1;i<=1;i++){
    const extra=i?.108:0,z=i*.221
    sweep(b,i?ivory:white,[[.58,-.171,z,.147],[.613,-.409,z,.141],[.343,-.726+extra,z*.822,.089],[.069,-.895+extra,z*.519,.011]],18,9)
  }
  return b.build(head,.408,-.517,0,artTwo)
}
function moustache(head,s){
  const b=new Model()
  const path=[[0,0,0,.062],[.116,-.072,.295,.066],[.034,.163,.629,.047],[-.018,.333,1.079,.049],[.013,.297,1.497,.049],[.121,.124,1.822,.04],[.181,.11,2.042,.032],[.207,.267,2.144,.026],[.244,.415,2.021,.019],[.253,.347,1.932,.005]]
  sweep(b,ivory,path.map(([x,y,z,k])=>[x,y,z*s,k]),50,7)
  b.egg(lemon,.098,-.023,s*.251,.091,.082,.091,null,10)
  return b.build(head,1.205,-.273,s*.521,artTwo)
}


function paw(parent,s){
  const b=new Model()
  sweep(b,mango,[[0,.144,.293*s,.173],[.029,-.102,.49*s,.243],[.161,-.431,.769*s,.194],[.472,-.547,.801*s,.172],[.659,-.58,.751*s,.144]],19,10)
  b.egg(fire,.139,-.335,.813*s,.276,.211,.164,-.291,12)
  b.ring(gold,.491,-.546,.811*s,.169,.05,ringX,15,6)
  b.ring(jade,.576,-.544,.809*s,.166,.032,ringX,15,5)
  b.egg(silk,.779,-.599,.81*s,.251,.127,.239,.111,13)
  for(let i=-1;i<2;i++){
    const z=(.808+i*.137)*s
    b.egg(mango,.953,-.58,z,.127,.108,.109,.043,9)
    sweep(b,ivory,[[.992,-.563,z,.063],[1.072,-.566,z,.066],[1.138,-.598,z,.041],[1.177,-.683,z,.009]],8,7)
  }
  return b.build(parent,0,0,0,artTwo)
}
function bodyLink(){
  const b=new Model()
  b.egg(red,0,.607,0,.32,.136,.234,-.19,9)
  plume(b,fire,[[.238,.594,0,.031,.112],[.108,.762,0,.233,.127],[-.182,.928,0,.182,.082],[-.523,.924,0,.137,.049],[-.688,1.058,0,.017,.003]],{steps:11,ribs:7})
  sweep(b,orange,[[.243,.608,0,.034],[.067,.911,0,.083],[-.263,1.058,0,.034],[-.443,1.045,0,.002]],9,6)
  return b.geometry()
}
function tail(parent){
  const b=new Model()
  for(let j=-2;j<=2;j++){
    const w=j*.489
    sweep(b,j%2?fire:mango,[[0,0,0,.151],[-.507,w*.33,0,.304],[-1.139,w+.126,0,.245],[-1.664,w*1.291,.066*j,.148],[-2.176,w*1.397+.338,0,.012]],14,8,.77)
    sweep(b,j%2?mango:silk,[[-.219,.076,0,.092],[-.632,w*.514+.203,0,.133],[-1.087,w+.274,0,.11],[-1.803,w*1.309+.089,0,.019]],14,8)
  }
  return b.build(parent,0,0,0,artTwo)
}
const sections=30
export class Loong{
  constructor(parent){
    this.root=group(parent)
    this.head=group(this.root)
    skull(this.head)
    this.jaw=chin(this.head)
    this.sides=sides.map(s=>({s,ear:ears(this.head,s),brow:brow(this.head,s),eye:eye(this.head,s),
      hair:moustache(this.head,s),arm:paw(this.root,s),leg:paw(this.root,s)}))
    this.skin=new LoongSkin(this.root,sections)
    this.scales=new Batch(this.root,bodyLink(),sections,artTwo)
    this.flame=tail(this.root)
    this.frame=new Array(sections+1).fill(0).map(()=>({x:0,y:0,z:0}))
    clearShapes()
  }
  animate(t,phase,open,win,turn,blink){
    const move=t*2.183+phase
    this.head.rotation.set(sin(move)*.089+.032*win,turn*.296,.043*sin(move*1.79)+open*.066+.144*win)
    this.jaw.rotation.z=-.015-.083*(1+cos(move))-.418*open-.152*win
    for(const {s,ear,eye,hair,brow} of this.sides){
      ear.rotation.x=s*(.174*sin(move*2.33)+.18*open)
      eye.scale.y=1-.961*blink
      brow.position.y=.033*cos(move*1.74)+open*.042-.041*blink
      brow.rotation.x=s*(.085*open+.11*win)
      hair.rotation.x=s*(.147*sin(t*3.817+.916*s)+.063*cos(t*6)+open*.131)
      hair.rotation.y=.181*s*cos(move)+turn*.21
    }
    // Integrate unit tangents backwards so the spacing stays constant
    // through a sharp change in direction. The rear limbs follow the wave.
    const pts=this.frame
    for(let i=1;i<=sections;i++){
      const u=i/sections,k=ramp(0,.22,u)
      const a=.24*turn+(1.492+.149*win)*k*cos(.307*i-move*.666)
      const b=(.69+.122*win)*sin(move*.969-.382*i)-.502*(1-k)
      const step=.509-.246*u*u
      const q=pts[i],prev=pts[i-1]
      q.x=prev.x-cos(a)*cos(b)*step
      q.y=prev.y-sin(b)*step
      q.z=prev.z+sin(a)*cos(b)*step
      const size=1-.58*u*u
      const roll=.235*sin(i*.391-move)
      this.scales.put(q.x,q.y,q.z,size,[roll,a,b])
      if(i===4||i===17){
        for(const {s,arm,leg} of this.sides){
          const paw=i===4?arm:leg
          paw.position.set(q.x,q.y,q.z)
          paw.rotation.set(.27*sin(move*1.77+s)+roll,a+.179*s,b+.138*cos(move*1.741+s))
          paw.scale.setScalar(size*1.161)
        }
      }
      if(i===sections){
        this.flame.position.set(q.x,q.y,q.z)
        this.flame.rotation.set(roll,a,b)
        this.flame.scale.setScalar(.783)
      }
    }
    this.skin.follow(pts)
    this.scales.flush()
  }
}
