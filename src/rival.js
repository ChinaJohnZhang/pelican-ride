import {group,prepareModel} from './mesh.js'
import {Model,paint,brass,steel,gold,white,cream,coral,flame,artTwo} from './brdf.js'
import {plume,sides,axisZ,loftXYZ} from './sculpt.js'
import {PI,sin,cos,max,min,abs,clamp,lerp,ramp,spring} from './math.js'
import {road} from './course.js'
import {beam,scarlet,melon,iron,ivory,black,disc,fender} from './vehicles/rig.js'

const down=paint(0x102143,.69,'down'),light=paint(0x26385a,.57,'down'),tail=paint(0x051129,.67,'down')
const yellow=paint(0xffc211,.231,'satin',.22),sky=paint(0x00aade,.275,'satin',.22)
const red=paint(0xe70827,.455,'wool',.172),red2=paint(0x99312a,.71,'wool')
const gum=paint(0xff805d,.557,'down'),lip=paint(0xa53d1f,.456),dot=paint(0x0c0d23,.167,'iris')
const navy=paint(0x07132c,.382),foam=paint(0xfff8dd,.424,'cloth',.411)
function scooter(g){
  const b=new Model()
  b.box(scarlet,-.055,.276,0,1.739,.146,.396,0,.059)
  b.box(ivory,-.054,.348,0,1.329,.081,.371,0,.032)
  b.box(red2,.101,.21,0,1.082,.078,.346,0,.029)
  b.pipe(scarlet,[[.337,.262,0],[.603,.31,0],[.796,.562,0],[.808,.624,0]],.081,11,8)
  for(const s of sides){
    b.rod(steel,[.862,.232,.098*s],[.818,.649,.044*s],.041,.049,8)
    b.rod(scarlet,[-.49,.25,.155*s],[-.886,.235,.098*s],.043,.045,8)
  }
  for(const [i,j,c,r] of [[0,.48,scarlet,.09],[.427,.981,steel,.054],[.416,.49,brass,.105],[.918,1,iron,.066]]){
    const p=f=>[.832-.235*f,.412+1.117*f,0]
    b.rod(c,p(i),p(j),r,r,10)
  }
  fender(b,-.876,.23,.231,.113,.87,3.024,scarlet,ivory)
  b.rod(iron,[.597,1.529,-.438],[.597,1.529,.438],.038,.038,9)
  for(const s of sides)b.rod(red,[.597,1.529,.173*s],[.597,1.529,.451*s],.075,.076,9,true)
  b.egg(gold,.654,1.467,.089,.137,.127,.125,null,10)
  b.egg(beam,.754,1.484,.101,.065,.091,.091,null,10)
  b.build(g,0,0,0,artTwo)
  const w=new Model()
  w.ring(black,0,0,0,.178,.057,null,18,7)
  disc(w,ivory,0,0,0,.156,.076,17)
  disc(w,scarlet,0,0,0,.119,.084,16)
  for(let i=0;i<5;i++){
    const a=i*PI*.4
    disc(w,navy,.076*cos(a),.076*sin(a),.044,.024,.009,6)
  }
  disc(w,brass,0,0,0,.06,.225,11)
  const back=w.build(g,-.876,.238,0),front=back.clone()
  front.position.x=.862;g.add(front)
  return [back,front]
}
function chick(node){
  const b=new Model()
  b.egg(down,-.055,1.05,0,.615,.693,.578,-.077,21)
  b.egg(white,.113,1.031,.011,.504,.582,.532,.115,20)
  b.egg(tail,-.527,.858,-.019,.311,.147,.184,-.277,11)
  b.egg(light,-.482,.863,.074,.224,.154,.102,-.184,10)
  b.egg(red,-.046,1.497,0,.669,.192,.593,.046,17)
  b.egg(red2,-.082,1.419,0,.615,.131,.527,-.063,14)
  b.egg(red,-.589,1.469,.211,.152,.147,.144,null,9)
  b.egg(coral,-.061,.496,-.124,.156,.192,.163,null,11)
  b.egg(flame,.098,.463,-.105,.308,.105,.147,.019,12)
  plume(b,down,[[.019,1.293,-.412,.137,.092],[.353,1.364,-.518,.163,.095],[.606,1.552,-.372,.092,.092],[.635,1.561,-.294,.001,.001]])
  b.build(node)
  const kick=new Model()
  kick.egg(coral,-.046,-.084,0,.174,.302,.164,-.234,12)
  kick.egg(flame,-.016,-.326,0,.31,.112,.184,.094,12)
  for(let j=0;j<3;j++)kick.egg(coral,.172,-.337,.099*(j-1),.143,.092,.069,.183,8)
  const boot=kick.build(node,-.162,.767,.318)
  const fin=new Model()
  plume(fin,down,[[-.082,0,0,.044,.07],[.104,-.004,.124,.191,.155],[.359,-.017,.17,.161,.124],[.628,.06,.132,.102,.065],[.728,.096,.046,.001,.002]],{steps:16,ribs:10})
  plume(fin,light,[[.112,-.062,.211,.009,.01],[.268,-.127,.221,.044,.037],[.529,-.092,.202,.032,.022],[.612,-.031,.149,.001,.001]],{steps:11,ribs:6})
  const flipper=fin.build(node,-.096,1.267,.409)
  const scarf=new Model()
  plume(scarf,red,[[.071,0,0,.006,.021],[-.135,.03,.012,.099,.067],[-.495,.12,.106,.152,.048],[-.886,.109,.158,.124,.043],[-1.144,-.076,.177,.073,.036],[-1.227,-.166,.169,.002,.003]],{steps:19,ribs:8})
  plume(scarf,red2,[[.046,.021,0,.023,.025],[-.28,-.036,.071,.121,.063],[-.571,-.157,.107,.102,.035],[-.802,-.197,.117,.091,.032],[-.933,-.166,.147,.001,.002]])
  scarf.rod(foam,[-.829,.207,.198],[-.863,-.012,.201],.028,.027,6)
  scarf.rod(foam,[-.941,.152,.206],[-.979,-.063,.215],.019,.019,6)
  const ribbon=scarf.build(node,-.567,1.475,.187)
  return {boot,flipper,ribbon}
}
function face(node){
  const g=group(node,.002,2.017)
  const b=new Model()
  b.egg(down,-.038,.022,0,.722,.697,.702,0,23)
  b.egg(cream,.248,-.146,0,.464,.444,.594,.126,18)
  const eyes=new Model()
  for(const s of sides){
    b.egg(white,.337,-.019,.305*s,.385,.478,.339,.147,20)
    b.egg(gum,.437,-.168,.62*s,.084,.056,.017,[0,s*.297,0],10)
    eyes.egg(dot,.554,.022,.565*s,.109,.181,.064,[0,.553*s,-.041],16)
    eyes.egg(beam,.567,.091,.63*s,.048,.051,.021,[0,.553*s,0],10)
    eyes.egg(foam,.536,-.045,.635*s,.021,.026,.012,[0,.553*s,0],8)
  }
  b.egg(lip,.697,-.126,0,.242,.086,.215,null,12)
  b.egg(flame,.706,-.169,0,.231,.071,.19,.046,12)
  loftXYZ(b,coral,'x',[[.542,-.051,0,.008,.05],[.649,-.072,0,.105,.251],[.862,-.084,0,.077,.177],[1.033,-.11,0,.004,.007]],13,3)
  // A hard shell, racing stripe and a rolled white rim, open below the eyes.
  const helmet=(u,v,r=1)=>{
    const a=u*PI*2,h=v*1.572
    return [-.066+r*.768*sin(h)*cos(a),.274+.617*r*cos(h)+.155*cos(a)*sin(h),r*.769*sin(h)*sin(a)]
  }
  b.grid(yellow,28,8,(u,v)=>helmet(u,v),false)
  b.pipe(foam,Array.from({length:29},(_,j)=>helmet(j/28,1)),.041,29,6,false)
  for(const s of sides){
    b.grid(sky,5,10,(u,v)=>helmet((s===1?0:.5)+(u-.5)*.062,v,1.009),false)
    b.egg(yellow,-.179,.071,.671*s,.261,.268,.114,null,13)
    b.egg(foam,-.179,.071,.752*s,.179,.18,.058,null,13)
    b.egg(sky,-.179,.071,.791*s,.123,.124,.04,null,11)
    b.box(beam,-.179,.071,.832*s,.087,.091,.026,PI/4,.012)
  }
  b.egg(melon,.576,.407,.006,.443,.057,.541,-.057,16)
  b.build(g,0,0,0,artTwo)
  return {head:g,eyes:eyes.build(g)}
}

function finishLine(g){
  const b=new Model()
  b.rod(iron,[0,0,-1.47],[0,3.153,-1.47],.061,.043,9)
  b.cyl(scarlet,0,.288,-1.47,.134,.205,.581,null,9)
  b.egg(gold,0,3.145,-1.47,.096,.096,.096,0,9)
  for(let i=0;i<10;i++)for(let j=0;j<2;j++){
    b.box((i+j)%2?foam:navy,(j-.5)*.303,.013,(i-4.5)*.302,.303,.019,.302)
  }
  const pole=b.build(g)
  const c=new Model()
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    c.grid((i+j)%2?foam:navy,2,2,(u,v)=>{
      const x=(i+u)*.254
      return [x,(j+v-4)*.254-.151*sin(x*3.14),.157*sin(x*5.486)]
    })
  }
  c.rod(scarlet,[0,0,0],[0,-1.014,0],.066,.066,9)
  const flag=c.build(pole,0,3.058,-1.472,artTwo)
  return {pole,flag}
}
export class Rival {
  constructor(parent){
    this.root=group(parent)
    this.root.visible=false
    this.active=false
  }
  *parts(){
    const g=this.vehicle=group(this.root)
    this.wheels=scooter(g)
    yield
    this.chick=group(g)
    Object.assign(this,face(this.chick))
    yield
    Object.assign(this,chick(this.chick))
    yield
    Object.assign(this,finishLine(this.root))
  }
  update(r,cam,shadow,dt){
    const a=r?.course.crossing
    // The fork has no decision yet during warm-up. Three.js only skips
    // a subtree when visible is explicitly false.
    this.root.visible=a?.decided===true&&a.kind==='race'&&r.t>a.start-.865&&r.t<a.end+.36
    if(!this.root.visible){this.active=false;return}
    if(!this.built)prepareModel(this,true)
    const t=r.t-a.start,until=a.end-r.t
    const ahead=5.618+.283*sin(t*3.11),behind=cam.wide?-3.129:-2.637
    const lead=clamp(r.pathHaul/a.goal)
    const gap=r.pathWin?behind+.116*sin(t*3.111):lerp(ahead,cam.wide?2.998:3.47,lead)
    if(!this.active||this.a!==a){this.active=true;this.x=gap;this.a=a}
    this.x=spring(this.x,gap,4.229,dt)
    const w=cam.units*cam.aspect
    const x=this.x-(1-ramp(-.865,.489,t))*(6+w*.273)+(r.pathWin?-1:1)*ramp(1.012,-.223,until)*(6+w)
    const z=-.968
    let hop=0,tilt=0
    for(const m of a.moves){
      if(m.pattern==='low')continue
      const d=clamp((r.t+(x+.166)/r.speed-m.at+.424)/.871)
      if(d>0&&d<1){hop=1.982*4*d*(1-d);tilt=.264*sin(2*PI*d)}
    }
    const g=this.vehicle
    g.position.set(x,hop+.003,z)
    g.rotation.z=tilt+.023*sin(r.time*12.234)
    const s=r.time*11.753,kick=sin(s)*.5+.5
    const skid=clamp((.196-this.x)*.511)
    for(const wheel of this.wheels)wheel.rotation.z=-(r.x+x)/.235
    this.chick.position.y=.024*sin(s+.36)+.042*hop
    this.chick.rotation.z=-.052+.066*sin(s)+.143*skid
    this.boot.rotation.z=-kick*1.692+.288-.318*hop
    this.boot.position.y=.738-.204*max(0,cos(s))
    this.boot.position.x=-.168-.164*kick
    this.head.rotation.z=-.139+.085*sin(s+.461)+.201*skid
    this.head.rotation.y=-.627-.32*sin(t*2.942)-.452*ramp(.866,0,t)+skid*.517
    this.eyes.scale.y=1-.964*ramp(.092,.021,abs((t+.904)%3.21-2.55))
    this.flipper.rotation.z=.309+ramp(.686,0,t)*(.778+.454*sin(s*1.493))+.58*skid+.211*hop
    this.ribbon.rotation.z=.196*sin(s+.916)-.125*hop
    this.ribbon.scale.y=.924+.227*sin(s*1.411)
    this.pole.position.x=road(a.end-.656)-r.x
    this.flag.rotation.y=.193*sin(s)-.062
    this.flag.scale.y=.96+.072*cos(s)
    shadow.put(x,.016,z,1.189,.434,.53*clamp(1-hop*.39))
  }
}
