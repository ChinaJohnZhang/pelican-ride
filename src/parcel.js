import {group,mesh,clearShapes} from './mesh.js'
import {Model,paint,artTwo,gold,bronze,cream} from './brdf.js'
import {sides} from './sculpt.js'
import {disc,beam} from './vehicles/rig.js'
import {PI,TAU,sin,cos,max,ramp,damped} from './math.js'

// Express parcel. Four hinged sides and two halves of the bow reveal the
// very bicycle the player can ride. The brass tray stays on the jetty.
const wrap=paint(0xfaaa2e,.579,'cloth',.159)
const orange=paint(0xff7d17,.347,'satin',.083)
const edge=paint(0xffd157,.33,'satin',.37)
const navy=paint(0x123051,.314,'metal',.078)
const blue=paint(0x08778d,.297,'satin',.113)
const mint=paint(0x2ac5be,.243,'satin',.164)
const red=paint(0xdd1427,.265,'satin',.127)
const cherry=paint(0x9b0931,.361,'cloth',.137)
const pink=paint(0xff6255,.214,'satin',.441)
const seal=paint(0xfce7a3,.55,'cloth',.173)
const w=4.49,h=2.363,d=2.31
const deck=.286

function base(root){
  const a=new Model()
  a.box(bronze,0,.092,0,w+.087,.176,d+.088,0,.068)
  a.box(navy,0,.152,0,w+.132,.204,d+.131,0,.066)
  a.box(gold,0,.231,0,w+.155,.079,d+.158,0,.032)
  a.box(blue,0,.254,0,w+.096,.064,d+.1,0,.031)
  a.box(mint,0,.264,0,w-.048,.039,d-.104,0,.018)
  for(let j=-5;j<=5;j++){
    disc(a,bronze,j*.404,.143,d*.5+.067,.079,.041,10)
    disc(a,j%2?beam:edge,j*.404,.144,d*.5+.096,.058,.029,10)
  }
  for(const s of sides){
    for(const k of sides){
      a.box(gold,s*2.197,.147,k*1.145,.273,.264,.248,0,.062)
      a.egg(beam,s*2.217,.151,k*1.268,.072,.068,.044,0,9)
    }
    for(let i=-2;i<=2;i++)a.egg(i%2?seal:beam,2.307*s,.141,.429*i,.029,.057,.061,0,8)
  }
  return a.build(root,0,0,0,artTwo)
}
function stripe(b,y,length,z){
  const n=Math.round((length-.48)/.154)
  b.box(cream,0,y,z,length-.221,.124,.041,0,.009)
  for(let i=0;i<=n;i++)b.box(i%2?blue:red,(i/n-.5)*(length-.431),y,z+.022,.083,.127,.011,-.416)
}
function mail(b){
  const y=1.217
  // A winged, wax-sealed letter on the front panel.
  for(const s of sides)for(let j=0;j<3;j++){
    const px=(.818+.106*j)*s,py=y-.177+.205*j
    b.egg(orange,px,py,.104,.532,.137,.067,.161*s,15)
    b.egg(cream,px,py+.022,.157,.51,.114,.054,.16*s,15)
  }
  disc(b,navy,0,y,.161,.804,.126,34)
  disc(b,gold,0,y,.226,.744,.081,34)
  disc(b,blue,0,y,.271,.663,.071,34)
  b.ring(mint,0,y,.322,.579,.026,0,32,6)
  b.box(seal,0,y,.329,1.081,.728,.119,-.083,.074)
  b.box(cream,0,y+.012,.388,1.08,.691,.064,-.083,.043)
  for(const s of sides){
    b.rod(orange,[.494*s,y+.256-.046*s,.426],[0,y-.094,.428],.03,.028,8,true)
    b.rod(seal,[.498*s,y-.298-.046*s,.423],[0,y+.144,.426],.022,.019,7)
  }
  disc(b,cherry,0,y-.069,.465,.131,.088,14)
  disc(b,red,0,y-.068,.507,.11,.056,14)
  b.egg(pink,-.039,y-.011,.539,.054,.019,.013,.332,9)
}
function door(length,logo){
  const b=new Model()
  b.box(orange,0,h*.5,0,length,h,.104,0,.046)
  b.box(wrap,0,h*.5,.05,length-.134,h-.113,.077,0,.031)
  for(const s of sides){
    const x=(length*.5-.129)*s
    b.box(edge,x,h*.5,.089,.17,h-.079,.073,0,.021)
    for(let j=0;j<3;j++)disc(b,gold,x,.219+j*.959,.129,.048,.047,9)
    b.box(blue,.119*s,h*.5,.111,.038,h-.022,.035)
  }
  b.box(cherry,0,h*.5,.098,.474,h,.063)
  b.box(red,0,h*.5,.136,.398,h,.034)
  b.box(pink,-.126,h*.5,.154,.037,h,.017)
  for(const y of [.152,h-.152])stripe(b,y,length,.127)
  if(logo)mail(b)
  else for(let i=0;i<2;i++){
    const x=(i*2-1)*.658
    b.box(navy,x,.953,.118,.077,.579,.042)
    for(const s of sides)b.box(navy,x+.072*s,1.235,.117,.078,.272,.042,.615*s)
  }
  return b.geometry()
}
function lid(){
  const b=new Model()
  b.box(orange,w*.25,0,0,w*.5+.012,.217,d+.232,0,.052)
  b.box(edge,w*.25,.116,0,w*.5+.05,.112,d+.265,0,.047)
  b.box(cream,w*.25,-.011,0,w*.5+.052,.051,d+.274)
  b.box(cherry,.112,.057,0,.226,.299,d+.304,0,.024)
  b.box(red,.112,.169,0,.2,.116,d+.275,0,.029)
  b.box(red,w*.25,.066,0,w*.5+.083,.31,.436,0,.031)
  b.box(pink,w*.25,.226,-.086,w*.5+.081,.023,.051)
  // The bow is a folded strip with piped edges and a separate tail.
  const loop=(u,v)=>{
    const a=TAU*u
    return [.59-.539*cos(a)+.042*v,.415+.277*sin(a)-.137*cos(a)+v*.072,
      .038*sin(a*2)-.042+v*.398]
  }
  b.grid(red,35,7,loop)
  for(const v of [0,1])b.pipe(v?pink:cherry,Array.from({length:32},(_,j)=>loop(j/32,v)),.031,32,6,true)
  b.grid(red,15,5,(u,v)=>[.092+.692*u+.301*v,.326-.199*u+.309*sin(PI*u),.016+u*1.693-.262*v-.176*u*Math.abs(.5-v)])
  b.egg(cherry,.001,.308,.113,.274,.229,.401,0,15)
  b.egg(red,.016,.352,.178,.221,.217,.378,0,15)
  return b.geometry()
}

export function shippingSpec(bike){
  const width=max(4.01,bike.width+.456)
  const height=max(2.171,bike.height+.184)
  return {width,height,center:bike.center}
}
export class Parcel{
  constructor(scene){
    const root=this.root=group(scene)
    this.stage=base(root)
    this.wrap=group(root,0,deck,0)
    const face=door(w,true),side=door(d,false),top=lid()
    this.halves=sides.map(s=>{
      const flap=group(this.wrap,s*w*.5,0,0)
      mesh(flap,side,0,0,0,artTwo).rotation.y=s*PI*.5
      const end=group(this.wrap,0,0,s*d*.5)
      mesh(end,face,0,0,0,artTwo).rotation.y=s>0?0:PI
      const bow=group(this.wrap)
      mesh(bow,top,0,0,0,artTwo).rotation.y=s>0?0:PI
      return {s,flap,end,bow}
    })
    clearShapes()
  }
  show(parcel,hero,fx,reduced){
    const {size,clock:t}=parcel
    const u=ramp(.018,.252,t),squash=damped(max(0,t-.252),27,10)
    const ready=ramp(.437,.942,t)
    const clap=damped(max(0,t-.945),18,8)
    const stamp=reduced?0:.227*(1-u)+.034*squash
    const root=this.root
    root.visible=true
    root.position.set(size.center,stamp,0)
    root.scale.set(size.width/w,1,1)
    this.wrap.scale.y=size.height/h*(1-.107*squash)
    this.wrap.visible=t<1.283
    if(this.wrap.visible)for(const {s,flap,end,bow} of this.halves){
      const toss=ramp(.247,.876,t)
      const shrink=1-ramp(.474,.917,t)
      bow.visible=shrink>.004
      bow.position.set(s*toss*2.69,h+.078+.751*sin(toss*PI),toss*.283)
      bow.rotation.z=s*(.013*squash-1.039*toss)
      bow.scale.setScalar(max(.0001,shrink))
      const fall=ramp(.411,.873,t)
      const sink=1-ramp(.689,1.091,t)
      end.visible=sink>.004
      end.rotation.x=s*fall*1.622
      end.scale.set(1,max(.0001,sink),1)
      const drop=ramp(.479,1.011,t)
      const clear=1-ramp(.75,1.223,t)
      flap.visible=clear>.004
      flap.rotation.z=-s*1.62*drop
      flap.scale.set(1,max(.001,clear),1)
    }
    const sizeUp=.551+.449*ready+.036*clap
    hero.scale.setScalar(sizeUp)
    hero.position.set(size.center*(1-sizeUp),deck+stamp+.4*sin(PI*ready)+.067*clap,0)
    if(!reduced)fx.unbox(t,size)
  }
}
