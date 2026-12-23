import {group,prepareModel} from './mesh.js'
import {Model,paint,artTwo,cream,brass,white,gold,steel} from './brdf.js'
import {plume,sides,axisZ,loftXYZ} from './sculpt.js'
import {clamp,lerp,ramp,sin,cos,max,min,abs,PI,TAU} from './math.js'
import {court} from './match.js'

const pearl=paint(0xe5f4ff,.531,'down'), blue=paint(0x7397bf,.53,'down'),spot=paint(0x4b709e,.451,'down')
const dark=paint(0x142746,.236),black=paint(0x0d1227,.18,'iris'),blush=paint(0xff876f,.571,'down')
const aqua=paint(0x01b3d4,.29,'satin',.097),red=paint(0xf92a35,.25,'satin',.115), cherry=paint(0xb71130,.41)
const rope=paint(0xfff9df,.483,'cloth',.156),lemon=paint(0xffc313,.204,'satin',.184)
const beam=paint(0xfffbcd,.279,'satin',.8),lime=paint(0x67ff6e,.246,'satin',.57)
function pup(parent){
  const body=group(parent)
  const b=new Model()
  loftXYZ(b,pearl,'y',[
    [.973,-.029,0,.041,.068],[1.021,-.034,0,.372,.357],[1.186,-.164,0,.638,.511],
    [1.419,-.121,0,.619,.541],[1.725,.044,0,.481,.506],[2.047,.119,0,.395,.393],[2.31,.209,0,.306,.281]
  ],23)
  b.egg(cream,.252,1.542,0,.349,.502,.425,-.26,19)
  for(const s of sides){
    plume(b,blue,[[-.469,1.237,0,.124,.18],[-.771,1.204,.067*s,.193,.175],
      [-1.074,1.356,.208*s,.186,.109],[-1.288,1.542,.349*s,.05,.056],[-1.31,1.537,.355*s,.002,.002]])
    for(let j=0;j<3;j++)b.egg(blue,-.343+j*.137,1.45-.126*(j%2),s*(.491+.022*j),.048,.062,.024,-.28,10)
  }
  b.egg(aqua,.087,1.87,0,.522,.212,.53,-.061,17)
  b.egg(lemon,.123,1.963,0,.496,.125,.499,-.04,17)
  b.egg(red,.043,1.944,0,.55,.078,.542,-.05,17)
  b.egg(brass,.59,1.859,0,.084,.115,.116,-.08,10)
  for(const s of sides)b.egg(red,.106,1.913,s*.505,.106,.131,.066,-.162,11)
  b.build(body)
  const fins=[]
  for(const s of sides){
    const f=new Model()
    plume(f,blue,[[0,0,0,.097,.045],[.113,.004,.133*s,.169,.14],[.461,.029,.177*s,.133,.116],
      [.677,.128,.15*s,.082,.058],[.726,.173,.14*s,.001,.001]],{steps:16,ribs:9})
    plume(f,pearl,[[.084,.021,.206*s,.01,.021],[.21,.083,.261*s,.065,.041],[.44,.12,.23*s,.041,.031],[.651,.16,.17*s,.001,.001]],{steps:14,ribs:7})
    fins.push(f.build(body,.018,1.665,.396*s,artTwo))
  }
  const face=group(body,.217,2.48)
  const h=new Model(),eye=new Model()
  h.egg(pearl,-.027,-.021,0,.69,.639,.67,.043,23)
  for(const s of sides){
    h.egg(white,.391,-.142,.171*s,.326,.235,.308,.209,16)
    h.egg(blush,.286,-.153,.566*s,.108,.067,.034,[0,s*.431,-.083],10)
    h.egg(blue,-.486,.034,.381*s,.128,.103,.11,null,10)
    for(let j=0;j<3;j++)h.egg(blue,-.285+.127*j,.211+.099*(j%2),(.535+.012*j)*s,.056,.063,.055,null,9)
    h.pipe(spot,[[.257,.267,.55*s],[.344,.287,.51*s],[.414,.255,.457*s]],.024,7,5)
    eye.egg(dark,.345,0,.519*s,.156,.204,.086,[0,.618*s,0],16)
    eye.egg(black,.372,.023,.55*s,.126,.159,.069,[0,s*.618,0],16)
    eye.egg(beam,.387,.078,.637*s,.049,.058,.025,[0,.587*s,0],9)
    eye.egg(white,.452,-.028,.563*s,.023,.029,.012,[0,.725*s,0],8)
    for(let j=0;j<3;j++){
      const yt=-.093-.046*j
      h.egg(spot,.629-.034*(j%2),yt,.348*s,.021,.019,.021,null,7)
      h.pipe(spot,[[.531,yt,.379*s],[.579,yt+.011,.53*s],[.771,yt+.139-j*.132,.705*s]],.012,6,5)
    }
    h.pipe(dark,[[.724,-.114,.013*s],[.721,-.164,.106*s],[.726,-.127,.224*s]],.016,8,6)
  }
  h.egg(dark,.691,.019,0,.146,.115,.172,.254,17)
  h.egg(beam,.773,.104,-.006,.034,.014,.059,-.371,9)
  h.egg(cherry,.691,-.185,0,.076,.107,.138,-.072,14)
  h.egg(blush,.756,-.224,0,.04,.058,.091,.141,12)
  // A tilted sailor cap with a raised edging, a pin and two curled ribbons.
  const hat=group(face,-.219,.514)
  const q=new Model()
  q.cyl(rope,0,.131,0,.437,.343,.265,null,22)
  q.egg(white,0,.258,0,.436,.106,.436,0,20)
  q.cyl(aqua,0,.026,0,.387,.362,.138,null,22)
  q.ring(lemon,0,.091,0,.402,.026,axisZ,27,7)
  q.egg(red,.026,.372,0,.119,.091,.119,.023,12)
  q.egg(lemon,.321,.057,0,.104,.081,.085,null,11)
  q.box(red,-.456,.051,.036,.424,.082,.082,.22,.031)
  q.box(red,-.418,.004,-.074,.379,.078,.084,.496,.03)
  q.build(hat)
  hat.rotation.z=.251
  h.build(face,0,0,0,artTwo)
  return {body,fins,face,eyes:eye.build(face,0,.02,0),hat}
}

function beach(g,r,colors){
  const b=new Model()
  for(let j=0;j<colors.length;j++){
    const paint=colors[j]
    b.grid(paint,8,15,(u,v)=>{
      const a=(j+u)*TAU/colors.length,h=.174+v*(PI-.348)
      const radius=r*(1+.022*sin(u*PI))
      return [radius*sin(h)*cos(a),r*cos(h),radius*sin(h)*sin(a)]
    })
  }
  for(const s of sides){
    b.egg(rope,0,.966*r*s,0,.209*r,.052*r,.209*r,null,15)
    b.egg(aqua,0,1.006*r*s,0,.095*r,.022*r,.094*r,null,10)
  }
  return b.build(g,0,0,0,artTwo)
}
function beachNet(g){
  const b=new Model()
  const edge=z=>[court.net+.236*z,z]
  for(const s of sides){
    const [x,z]=edge(s*1.176)
    b.rod(steel,[x,.14,z],[x,2.915,z],.051,.052,9)
    b.cyl(aqua,x,.836,z,.105,.124,1.356,null,13)
    for(let j=0;j<3;j++)b.cyl(rope,x,.376+j*.438,z,.127,.128,.064,null,13)
    b.cyl(red,x,2.23,z,.081,.081,1.474,null,11)
    b.egg(lemon,x,2.933,z,.133,.137,.133,null,10)
    b.box(cherry,x,.238,z,.701,.12,.23,0,.054)
    for(const xx of [-.204,.204]){
      b.cyl(dark,x+xx,.129,z,.124,.124,.117,axisZ,12)
      b.cyl(lemon,x+xx,.129,z,.067,.067,.135,axisZ,11)
    }
  }
  for(let i=0;i<=8;i++){
    const [x,z]=edge((i-4)*.294)
    b.rod(rope,[x,1.632,z],[x,2.674,z],.012,.011,5)
  }
  for(let j=0;j<=4;j++){
    const y=1.632+.259*j
    const w=j===0?.024:j===4?.047:.013
    b.rod(j===4?lemon:rope,[court.net-.277,y,-1.176],[court.net+.277,y,1.176],w,w,7)
  }
  return b.build(g)
}
function target(g,tint){
  const b=new Model()
  b.ring(dark,0,0,0,.763,.074,null,38,7)
  b.ring(tint,0,0,.029,.763,.067,null,40,7)
  b.ring(beam,0,0,.055,.711,.019,null,40,6)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    b.box(tint,.916*cos(a),.916*sin(a),.04,.203,.186,.078,a+.785,.027)
    b.box(beam,.921*cos(a),.921*sin(a),.087,.086,.091,.022,a+.785,.011)
  }
  return b.build(g,court.left,court.bill,-.117)
}
export class MatchArt{
  constructor(parent){
    this.g=group(parent)
    this.g.visible=false
  }
  *parts(){
    const g=this.g
    const side=this.side=group(g,court.seal)
    side.rotation.y=-PI+.489
    Object.assign(this,pup(side))
    yield
    this.ride=beach(side,.557,[red,rope,red,rope,red,rope,red,rope])
    this.ride.position.y=.557
    yield
    this.ball=beach(g,.573,[red,rope,aqua,lemon,rope,red,aqua,lemon])
    yield
    this.net=beachNet(g)
    yield
    this.gates=[target(g,lemon),target(g,lime)]
  }
  update(r,lens,shadow){
    const m=r?.local
    const on=m?.id==='volley'
    this.g.visible=on
    if(!on)return
    if(!this.built)prepareModel(this,true)
    const t=r.t,k=m.blend
    const p=m.pose(t)
    this.side.position.x=court.seal+7.164*(1-k)
    this.net.position.y=-3.192*(1-k)
    this.ball.position.set(p.x+7.164*(1-k),p.y,p.z+.164)
    this.ball.rotation.set(.629+.189*sin(t*4),-t*3.124,.387+p.spin)
    const hit=p.serve+p.reach
    const f=max(.001,p.scale)
    this.ball.scale.set(f*(1+.075*hit),f*(1-.09*hit),f)
    this.ride.rotation.set(.917,t*9.442,0)
    this.body.position.y=.021*sin(t*6.497)+.165*p.serve
    this.body.rotation.z=.041*sin(t*3.996)+.034*p.serve
    this.face.rotation.z=.091+.153*sin(t*3.993)+.358*p.serve
    this.hat.rotation.z=.264+.079*sin(t*9.336)+.277*p.serve
    this.eyes.scale.y=1-.954*ramp(.017,.006,abs(sin(t*.792)))
    for(let i=0;i<2;i++)this.fins[i].rotation.z=-.316+.241*sin(t*5.737+PI*i)+.782*p.serve
    for(let i=0;i<2;i++){
      const hoop=this.gates[i]
      hoop.visible=!!m.current&&Number(p.wait<=m.early)===i
      const s=k*(1+.032*sin(5*t)+(1-ramp(.1,.936,p.wait))*.065)
      hoop.scale.setScalar(max(.001,s))
      hoop.rotation.z=.683*t
      hoop.rotation.y=lens.yaw
    }
    shadow.put(this.side.position.x,.022,0,1.134,.573,.574)
    shadow.put(court.net,.018,0,.461,1.629,.437*k)
    if(p.scale>.2)shadow.put(this.ball.position.x,.021,p.z,.532,.226,.314)
  }
}
