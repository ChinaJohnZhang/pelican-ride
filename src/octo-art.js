import { CatmullRomCurve3,DynamicDrawUsage,Quaternion } from 'three'
import { group,v3,mesh,Batch,prepareModel } from './mesh.js'
import { Model,paint,artMaterial,artTwo,cream,brass,gold,white } from './brdf.js'
import { sweep,loftXYZ,sides,axisZ } from './sculpt.js'
import { ramp,clamp,damped,lerp,min,max,abs,cos,sin,PI,TAU } from './math.js'
import { pierBox } from './octo.js'

const salmon=paint(0xf44057,.417),red=paint(0xb92547,.471),rose=paint(0xff8574,.416)
const ink=paint(0x141935,.241),navy=paint(0x1a3056,.53,'cloth'),ocean=paint(0x00748c,.221),pearl=paint(0xffe7b4,.315)
const badge=paint(0x03c6df,.243,'satin',.25),aqua=paint(0x49f9ff,.223,'satin',.528),lime=paint(0x78ff53,.335,'satin',.636)
const wine=paint(0xbd3616,.223),honey=paint(0xfe9412,.236,'metal',.178),lemon=paint(0xffdc2f,.276,'satin',.484)
const beam=paint(0xffffe6,.31,'satin',.91),ivory=paint(0xfffef0,.436,'cloth',.174)
const axis=v3(0,0,1)
const {x:X,z:Z,head:H}=pierBox

// A single deforming surface for eight arms. Tangent frames follow a spline
// from below the mantle to the two live baskets and the swaying fingertips.
const slices=26,sidesN=12,span=(slices+1)*sidesN
class Arms{
  constructor(parent){
    const b=new Model()
    this.stroke=Array.from({length:8},(_,n)=>{
      const base=span*n
      for(let i=0;i<=slices;i++)for(let j=0;j<sidesN;j++){
        const f=cos(j*TAU/sidesN)
        b.vertex(f>.82?rose:salmon,0,0,0,0,0,1,.791+.209*ramp(0,.22,i/slices))
        if(i<slices){
          const a=base+i*sidesN+j,d=base+i*sidesN+(j+1)%sidesN
          b.index.push(a,d,a+sidesN,a+sidesN,d,d+sidesN)
        }
      }
      return new CatmullRomCurve3(Array.from({length:6},()=>v3()),false,'catmullrom',.51)
    })
    const geo=b.geometry(true)
    this.position=geo.attributes.position.setUsage(DynamicDrawUsage)
    this.normal=geo.attributes.normal.setUsage(DynamicDrawUsage)
    mesh(parent,geo,0,0,0,artMaterial).frustumCulled=false
    this.centers=Array.from({length:slices+1},()=>v3())
    this.a=v3();this.b=v3();this.tangent=v3()
    this.q=new Quaternion()
    const suck=new Model()
    suck.cyl(rose,0,0,0,1,.93,.399,axisZ,9)
    suck.ring(pearl,0,0,.22,.738,.261,null,10,5)
    suck.cyl(red,0,0,.209,.489,.489,.083,axisZ,8)
    this.suckers=new Batch(parent,suck.geometry(),8*8,artMaterial)
  }
  arm(n,width,x1,y1,z1,x2,y2,z2,x3,y3,z3,x4,y4,z4,x5,y5,z5,x6,y6,z6){
    const c=this.stroke[n],p=c.points,line=this.centers
    p[0].set(x1,y1,z1);p[1].set(x2,y2,z2);p[2].set(x3,y3,z3)
    p[3].set(x4,y4,z4);p[4].set(x5,y5,z5);p[5].set(x6,y6,z6)
    for(let i=0;i<=slices;i++)c.getPoint(i/slices,line[i])
    const {a,b,tangent:t}=this
    for(let i=0;i<=slices;i++){
      const p=line[i],u=i/slices
      t.subVectors(line[min(i+1,slices)],line[max(0,i-1)]).normalize()
      // Keep the rows of suckers turned outwards, even as the guest waves.
      if(Math.abs(t.z)>.999)b.set(0,1,0)
      else b.crossVectors(t,axis).normalize()
      a.crossVectors(b,t).normalize()
      const r=width*(1-.64*u)*(1-ramp(.895,1,u))
      for(let j=0;j<sidesN;j++){
        const id=n*span+i*sidesN+j
        const c=cos(j*TAU/sidesN),s=sin(j*TAU/sidesN)
        const x=a.x*c+b.x*s,y=a.y*c+b.y*s,z=a.z*c+b.z*s
        this.position.setXYZ(id,p.x+r*x,p.y+r*y,p.z+r*z)
        this.normal.setXYZ(id,x+t.x*.078,y+t.y*.078,z+t.z*.078)
      }
      if(i>=4&&i<=24&&i%3===0){
        this.q.setFromUnitVectors(axis,a)
        this.suckers.put(p.x+a.x*r,p.y+a.y*r,p.z+a.z*r,r*.464,this.q)
      }
    }
  }
  update(t,y,low,high,hop){
    const h=y-1.057,w=sin(t*3.181),f=sin(t*3.011+1.665)
    // The two service arms keep the mouths of the baskets perfectly level.
    this.arm(0,.463,H-.38,h+.18,-1.676,H-1.05,h-.49,-1.014, H-1.87,low-.811,-.28,
      X+.03,low-.998,.147, X-.626,low-.797,.16, X-.746,low-.493,.186)
    this.arm(1,.455,H-.094,h+.13,-2.29,H-.923,h+.321,-2.068,H-1.62,high-1.563,-1.148,
      X+.666,high-1.038,-.033, X+.01,high-.944,.052, X-.263,high-.594,.106)
    // The others paddle, curl above the water, or tip a salute after a catch.
    this.arm(2,.495,H+.099,h,-2.53,H+1.41,h+.033,-2.831,H+2.33,h+.737,-2.578,
      H+2.765,h+1.541+.44*f,-2.125,H+2.479,h+2.201+.431*f+hop,-1.631,H+2.13,h+1.997+.343*f+hop,-1.312)
    this.arm(3,.509,H+.204,h,-1.282,H+1.112,h-.702,-.853,H+1.957,.326,-.29,
      H+2.669,.475-.191*f,.214,H+3.135,.92+.274*w,.222,H+2.874,1.157+.316*w,.509)
    this.arm(4,.477,H-.514,h,-1.984,H-1.08,h-.774,-2.587,H-1.762,.392,-2.652,
      H-2.732,.306,-2.716,H-3.532,.656+.196*w,-2.651,H-3.68,1.224+.194*w,-2.157)
    this.arm(5,.486,H-.091,h,-1.683,H-.4,h-.663,-.848,H-.431,.394,-.312,
      H-.892,.261,.318,H-1.438,.539+.14*f,.676,H-1.046,.886+.17*f,.657)
    this.arm(6,.416,H+.113,h,-2.453,H+.526,h-.832,-2.658,H+.898,.542,-2.155,
      H+1.142,.299,-1.657,H+1.505,.36,-1.493,H+1.853,.511-.213*w,-1.247)
    this.arm(7,.509,H+.417,h+.065,-1.53,H+.511,h-.77,-.857,H+.68,.269,.167,
      H+.843,.305,.666,H+1.46,.549+.198*w,1.247,H+1.436,.939+.17*w,1.522)
    this.position.needsUpdate=this.normal.needsUpdate=true
    this.suckers.flush()
  }
}

function captain(g){
  const head=group(g,H,3.09,-1.879)
  const b=new Model()
  loftXYZ(b,salmon,'y',[
    [-1.449,0,0,.01,.008],[-1.334,0,0,.881,.827],[-.923,0,0,1.427,1.19],[-.457,0,.04,1.696,1.408],
    [.058,0,.049,1.756,1.443],[.794,0,-.052,1.527,1.351],[1.298,0,-.121,1.084,1.036],
    [1.502,0,-.157,.609,.765],[1.622,0,-.196,.003,.003]
  ],33)
  b.egg(rose,0,-.832,.709,1.085,.472,.67,null,19)
  b.egg(navy,0,-1.159,0,1.226,.317,1.09,null,22)
  b.egg(white,0,-1.257,0,1.181,.227,1.063,null,22)
  for(const s of sides){
    for(const [x,y,z,r] of [[1.563,.513,.429,.138],[1.345,.815,.523,.081],[1.292,.671,.784,.065],[1.645,-.306,-.279,.194],[1.578,-.487,.327,.079]]){
      b.egg(red,x*s,y,z,r,r,r,null,11)
    }
    b.egg(rose,s*1.096,-.188,1.075,.314,.163,.093,[0,.693*s,.257*s],13)
    b.pipe(ink,[[.341*s,.737,1.22],[.551*s,.855,1.131],[.867*s,.882,.927]],.061,10,7)
    // Waxed handlebar moustache and whisker tips.
    sweep(b,navy,[[.015*s,-.241,1.427,.026],[.254*s,-.318,1.613,.22],[.549*s,-.412,1.543,.228],
      [.862*s,-.417,1.443,.142],[1.042*s,-.289,1.311,.059],[1.031*s,-.182,1.31,.002]],19,10)
    b.pipe(ink,[[.216*s,-.186,1.642],[.622*s,-.263,1.698],[.869*s,-.332,1.549]],.024,11,6)
  }
  b.egg(red,0,-.154,1.53,.354,.288,.251,null,18)
  b.ring(rose,0,-.17,1.739,.219,.098,null,27,10)
  b.egg(ink,0,-.167,1.718,.188,.161,.043,null,16)
  b.egg(cream,.01,-.05,1.818,.11,.028,.026,null,10)
  const e=new Model()
  for(const s of sides){
    e.egg(ink,s*.595,.048,1.532,.301,.399,.152,[0,.26*s,-.066*s],19)
    e.egg(beam,s*.593-.094,.183,1.676,.092,.134,.049,[0,.241*s,-.176],13)
    e.egg(white,s*.589+.084,-.027,1.681,.047,.061,.029,null,9)
  }
  const lids=new Model()
  for(const s of sides)lids.egg(cream,s*.614,0,1.361,.441,.533,.244,[0,s*.251,-.069*s],22)
  const whites=lids.build(head,0,.175,0)
  const eyes=e.build(head,0,.121,0)
  b.build(head)
  const hat=group(head,.17,1.379,-.194)
  const k=new Model()
  k.cyl(navy,0,.131,0,1.186,1.049,.39,null,27)
  k.egg(ink,0,.091,.81,1.126,.117,.945,.042,22)
  k.egg(brass,0,.089,.864,1.128,.066,.955,.042,21)
  k.egg(ink,0,.144,.791,1.143,.113,.986,.042,24)
  loftXYZ(k,ivory,'y',[[.196,0,0,1.118,1.086],[.28,0,0,1.46,1.437],[.561,0,0,1.511,1.479],
    [.773,0,.089,1.231,1.282],[.866,0,.133,.738,.84],[.928,0,.097,.016,.017]],29)
  k.ring(brass,0,.183,0,1.171,.049,axisZ,32,7)
  k.egg(navy,0,.466,1.402,.402,.427,.138,null,17)
  k.ring(gold,0,.668,1.549,.081,.033,null,16,7)
  k.rod(gold,[0,.195,1.551],[0,.62,1.551],.039,.044,8)
  k.rod(gold,[-.157,.488,1.55],[.157,.488,1.55],.039,.039,8)
  k.pipe(gold,[[-.255,.35,1.55],[0,.195,1.552],[.255,.35,1.55]],.041,11,7)
  for(const s of sides){
    k.egg(gold,.247*s,.364,1.551,.059,.076,.044,.308*s,9)
    k.egg(brass,.877*s,.056,.785,.157,.131,.149,null,12)
  }
  k.build(hat)
  return {head,whites,eyes,hat}
}

function basket(g,high){
  const box=group(g,X,0,Z),b=new Model()
  const edge=high?lemon:aqua,body=high?honey:badge,under=high?wine:ocean
  b.cyl(under,0,-.451,0,.968,.646,.873,null,28,true)
  b.cyl(body,0,-.519,0,.952,.718,.679,null,28,true)
  b.cyl(under,0,-.907,0,.749,.607,.182,null,28)
  b.ring(body,0,-.841,0,.726,.087,axisZ,32,7)
  b.ring(brass,0,-.034,0,.993,.146,axisZ,35,8)
  b.ring(edge,0,.016,0,1.001,.134,axisZ,36,9)
  b.ring(beam,0,.079,0,.988,.076,axisZ,36,8)
  for(let i=0;i<14;i++){
    const a=i*TAU/14,x=sin(a),z=cos(a)
    b.rod(high?brass:ocean,[.719*x,-.817,.719*z],[.942*x,-.124,.942*z],.058,.088,6)
    b.egg(edge,.914*x,-.281,.914*z,.065,.065,.065,null,9)
  }
  // The emblem is real geometry. It stays crisp when the aiming cue switches.
  b.box(under,0,-.509,.973,1.257,.911,.267,.021,.129)
  b.box(high?wine:navy,0,-.513,1.101,1.136,.778,.091,.021,.044)
  if(high){
    for(const s of sides)b.box(beam,-.258,-.513,1.204,.537,.112,.089,s*PI*.25,.042)
    for(const f of [-.254,0,.254])b.box(beam,.237,-.513+f,1.199,.433,.106,.088,.018,.038)
    b.box(beam,.416,-.513,1.2,.123,.591,.088,.018,.038)
  }else{
    b.rod(aqua,[.197,-.162,1.194],[-.146,-.518,1.196],.039,.139,8)
    b.rod(aqua,[-.196,-.861,1.194],[.138,-.514,1.195],.039,.14,8)
    b.box(beam,0,-.516,1.201,.486,.167,.093,.084,.043)
  }
  b.build(box,0,0,0,artTwo)
  const p=new Model()
  p.ring(lime,0,.035,0,1.129,.084,axisZ,44,7)
  for(const s of sides)for(let i=-1;i<=1;i++)p.box(beam,s*(1.342-.087*abs(i)),.08+i*.413,.067,.27,.104,.084,i*s*.511,.036)
  return {box,highlight:p.build(box)}
}
function envelope(g){
  const o=group(g)
  const b=new Model()
  b.box(red,0,0,0,1.322,.942,.196,0,.097)
  b.box(ivory,0,0,.056,1.26,.87,.187,0,.084)
  for(const s of sides){
    b.rod(ocean,[s*.578,.337,.144],[0,-.085,.144],.037,.039,7)
    b.rod(honey,[s*.579,-.369,.144],[.292*s,-.027,.144],.023,.021,7)
  }
  b.egg(salmon,0,-.067,.192,.166,.157,.076,null,13)
  b.egg(gold,0,-.067,.254,.086,.089,.036,null,11)
  b.build(o)
  const wings=[]
  for(const s of sides){
    const w=new Model()
    for(let i=0;i<3;i++)w.egg(cream,s*(.261-.062*i),.235-.115*i,0,.341-i*.054,.093,.076,s*(.652-.168*i),13)
    wings.push(w.build(o,s*.584,-.033))
  }
  return {envelope:o,wings}
}
function beads(g,lit){
  const b=new Model()
  b.egg(lit?ocean:ink,0,0,0,.102,.102,.089,null,9)
  b.egg(lit?lime:beam,0,0,.059,.087,.087,.074,null,9)
  return new Batch(g,b.geometry(),16,artMaterial)
}
function pin(g,lit){
  const b=new Model()
  b.ring(lit?ocean:ink,0,0,0,.275,.095,null,26,7)
  b.ring(lit?lime:beam,0,0,.072,.271,.078,null,26,7)
  return b.build(g)
}

export class PostArt{
  constructor(scene){
    this.g=group(scene)
    this.g.visible=false
  }
  *parts(){
    const g=this.g
    this.stage=group(g)
    Object.assign(this,captain(this.stage),envelope(g))
    yield
    this.arms=new Arms(this.stage)
    yield
    this.boxes=[basket(this.stage,false),basket(this.stage,true)]
    yield
    this.origin=v3()
    this.dots=[beads(g,false),beads(g,true)]
    yield
    this.pins=[pin(g,false),pin(g,true)]
  }
  update(r,lens,shadow,rider){
    const m=r?.local
    if(!(this.g.visible=m?.id==='octo'))return
    if(!this.built)prepareModel(this,true)
    const t=r.t,k=m.blend,hop=ramp(.426,0,t-m.hit),oops=ramp(.651,0,t-m.dropped)
    this.stage.position.x=(1-k)*(8.73+lens.units*lens.aspect*.524)
    const y=3.064+.154*sin(3.116*t)+.367*hop-.185*oops
    this.head.position.y=y
    this.head.rotation.set(.019+.126*oops-.075*hop,-.437+.123*sin(1.462*t),.045*sin(t*3.841)+.128*hop)
    this.whites.scale.y=this.eyes.scale.y=1-.963*max(ramp(.047,.016,abs(sin(t*1.154))),hop*.873)
    this.eyes.position.y=.134+(m.aim-2.898)*.016*this.eyes.scale.y
    this.eyes.position.x=-.039
    this.hat.rotation.z=-.147-.081*sin(t*4.613)+damped(t-m.hit,14,6)*.493
    this.hat.position.y=1.378+sin(hop*PI)*.338
    const low=m.low-.213*hop*(m.choice===1),high=m.high-.219*hop*(m.choice===2)
    this.arms.update(t,y,low,high,hop)
    const o=m.current,active=o&&t>=o.open,ready=active&&!o.sent
    const aimed=ready&&o.pressed!=null
    const h=!o?0:o.sent?o.bag:aimed?m.target:0
    for(let n=0;n<2;n++){
      const {box,highlight}=this.boxes[n]
      box.position.y=n?high:low
      box.rotation.y=-.125
      highlight.visible=h===n+1
      highlight.scale.setScalar(1+.043*sin(t*13.641))
      const b=m.choice===n+1?hop:0
      box.scale.set(1+.082*b,1-.136*b,1+.063*b)
    }
    shadow.put(H+this.stage.position.x,.016,-1.363,2.818,1.672,.54*k)
    shadow.put(X+this.stage.position.x,.014,Z,1.042,.667,.318*k)
    const letter=this.envelope
    for(const pin of this.pins)pin.visible=false
    letter.visible=!!active
    for(const b of this.dots)b.mesh.visible=false
    if(!active)return
    if(!o.sent||this.prepared!==o){
      rider.head.node.localToWorld(this.origin.set(1.852,-.13,.017))
      this.prepared=o
    }
    const start=this.origin
    const u=o.sent?clamp((t-o.sent)/pierBox.time):0
    const aim=h===1?low:h===2?high:m.aim
    const at=v=>m.arc(aim,v,start.y)
    if(aimed){
      const b=this.dots[+!!h]
      for(let i=0;i<10;i++){
        const v=.111+.083*(i+(t*2.37)%1)
        b.put(lerp(start.x,X,v),at(v),lerp(start.z,Z,v),.835+.115*sin(i*.723+t*5))
      }
      b.flush()
      const reticle=this.pins[+!!h]
      reticle.visible=true
      reticle.position.set(X,aim+(h?.256:.056),Z+.131)
    }
    const scale=lerp(.655,1,ramp(0,.176,u))*(1-.594*ramp(.766,1,u))*ramp(0,.091,t-o.open)
    letter.scale.setScalar(max(.001,scale))
    letter.position.set(lerp(start.x,X,u),at(u),lerp(start.z,Z,u))
    letter.rotation.set(-.111,.193*cos(t*7.295),.057+(.069*sin(t*6.109))+(o.sent?(.517-.941*u):.053*(m.aim-2)))
    for(let i=0;i<2;i++)this.wings[i].rotation.z=(i?1:-1)*(-.28+.617*sin(t*25.82))
  }
}
