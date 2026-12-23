import {Model,paint,artTwo,bronze,brass,gold,cream,white} from './brdf.js'
import {axisZ,sides,plume,sweep} from './sculpt.js'
import {clearShapes} from './mesh.js'
import {TAU,PI,sin,cos,abs,min,max,clamp,hash,ramp} from './math.js'
const ivory=paint(0xfff6de,.478,'cloth',.25),blue=paint(0x064264,.569,'cloth',.091)
const red=paint(0xe62931,.485,'satin',.136)
const yellow=paint(0xffcd54,.261,'satin',.458)
const mint=paint(0x018a99,.291,'metal',.192)
const coral=paint(0xfb6024,.445,'rubber',.174)
function station(){
  const b=new Model()
  for(const s of sides){
    const x=3.628*s
    b.cyl(bronze,x,-1.387,0,.266,.311,3.206,null,14)
    b.cyl(mint,x,.386,0,.302,.362,.726,null,14)
    for(let j=0;j<11;j++)b.cyl(j%2?red:ivory,x,.925+j*.47,0,.119,.12,.473,null,11)
    for(const y of [.167,.676,4.809,5.472,5.872]){
      b.cyl(gold,x,y,0,.189,.213,.146,null,16)
      b.cyl(bronze,x,y-.079,0,.204,.218,.062,null,16)
    }
    b.egg(yellow,x,6.094,0,.262,.287,.269,null,16)
    b.cyl(blue,x,6.386,0,.017,.132,.223,null,12)
    b.rod(gold,[x,5.371,0],[s*4.633,5.971,0],.043,.023,7)
    b.grid(red,15,4,(u,v)=>[x+s*.956*u,5.319+.583*u-.786*v*(1-u),.122*sin(u*5.083)],s<0)
    b.egg(gold,s*4.619,5.963,0,.067,.093,.063,null,8)
    b.ring(mint,x,.701,0,.32,.085,[PI*.5,0,0],19,6)
    for(let j=0;j<4;j++){
      const y=5.337+.216*j
      plume(b,j===3?ivory:yellow,[[s*.669,5.501,.179,.046,.041],[s*1.011,y,.221,.166,.097],[s*(1.299+j*.22),y+.136,.217,.11,.079],[s*(1.384+j*.267),y+.257,.134,.015,.01]],{steps:11,ribs:7})
    }
  }
  function ribbon(u,v,dz=0){return [(u-.5)*7.225,5.114+v*.617+.692*(u-.5)**2,.109*sin(13*u)+dz]}
  for(let i=0;i<24;i++)for(let j=0;j<2;j++){
    b.grid((i+j)%2===0?ivory:blue,3,2,(u,v)=>ribbon((u+i)/24,(v+j)/2))
  }
  for(const v of [0,1])b.pipe(red,Array.from({length:32},(_,i)=>ribbon(i/31,v,.015)),.051,32,6)
  b.cyl(bronze,0,5.592,.234,.944,.963,.195,axisZ,30)
  b.cyl(red,0,5.59,.348,.879,.923,.169,axisZ,30)
  b.ring(gold,0,5.59,.423,.873,.073,null,36,8)
  b.ring(yellow,0,5.59,.469,.774,.023,null,36,6)
  b.box(ivory,0,5.611,.469,1.08,.781,.126,-.092,.08)
  for(const s of sides)b.rod(coral,[.489*s,5.883-.052*s,.549],[.002,5.526,.546],.024,.024,7,true)
  b.egg(red,0,5.504,.538,.122,.113,.043,null,12)
  return b
}
export class Port{
  constructor(scene){this.scene=scene;this.g=null}
  tick(r,lens,effects,elapsed){
    if(!r||!r.trip||r.course.destination-r.x>42||lens.post>.36){
      if(this.g)this.g.visible=false
      return
    }
    if(!this.g){
      this.g=station().build(this.scene,0,0,0,artTwo)
      clearShapes()
    }
    const x=r.course.destination-r.x
    this.g.visible=true
    this.g.position.set(x,.018+(r.tide?.track.last||0),-.612)
    const angle=lens.yaw-.683
    this.g.rotation.y=angle
    for(const s of sides){
      effects.shine(x+s*3.628*cos(angle),6.129+(r.tide?.track.last||0),-.638-s*3.628*sin(angle),.794,0xffc23b,elapsed)
    }
    if(x<8.916)effects.streamers(x,elapsed)
  }
}
