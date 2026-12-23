import {railHeight} from './relay.js'
import {Batch,group} from './mesh.js'
import {Model,paint,artMaterial,brass,gold,bronze,steel,cream} from './brdf.js'
import {sides,axisZ,plume} from './sculpt.js'
import {PI,TAU,sin,cos,clamp,lerp,ramp,min,max,abs,floor,hash} from './math.js'

const goldrim=paint(0xffba24,.24,'metal',.304)
const lemon=paint(0xffe979,.29,'satin',.507)
const ember=paint(0xd8610d,.44,'metal',.182)
const mint=paint(0x0acbc8,.283,'satin',.337)
const azure=paint(0x0081a1,.305,'metal',.185)
const ivory=paint(0xfff6db,.461,'satin',.557)
const ink=paint(0x193151,.445,'metal',.072)
const coral=paint(0xf1412b,.359,'satin',.214)
const flame=paint(0xff7817,.38,'satin',.32)
const cranberry=paint(0xc71230,.328,'satin',.247)
const ice=paint(0xaffdff,.367,'glass',.71)
const timber=paint(0xe9ac69,.57,'timber',.02)

function skyRing(){
  const b=new Model()
  b.ring(ember,0,0,0,1.692,.161,null,53,9)
  b.ring(goldrim,0,0,.018,1.673,.156,null,56,11)
  b.ring(lemon,0,0,.137,1.669,.062,null,51,7)
  b.ring(ivory,0,0,.064,1.542,.035,null,51,6)
  b.ring(flame,0,0,-.004,1.823,.038,null,52,6)
  for(let i=0;i<12;i++){
    const a=TAU*i/12,x=cos(a),y=sin(a)
    if(i%3===0){
      b.box(ember,1.689*x,1.689*y,.085,.472,.472,.25,a+.25*PI,.097)
      b.box(goldrim,1.691*x,1.691*y,.144,.431,.431,.244,a+.25*PI,.089)
      b.box(i%2?mint:coral,1.691*x,1.691*y,.228,.286,.286,.177,a+.25*PI,.071)
      b.egg(ivory,1.691*x-.036,1.691*y+.058,.314,.068,.033,.012,.42,7)
    }else{
      b.egg(goldrim,1.664*x,1.664*y,.17,.094,.127,.052,a,8)
      b.egg(ivory,1.672*x,1.672*y,.204,.056,.099,.022,a,7)
    }
  }
  return b.geometry()
}
function vane(s){
  const b=new Model()
  for(let j=2;j>=0;j--){
    const d=j*.172
    plume(b,j===2?goldrim:j===1?lemon:ivory,[
      [-.031*s,.012-d*.237,-.017,.031,.048],[.191*s,.114-d*.643,0,.166,.079],
      [.41*s,.207-d*1.02,-.019,.12,.065],[(.667-d*.32)*s,.406-d*1.31,-.063,.053,.031],
      [(.78-d*.598)*s,.569-d*1.517,-.137,.004,.002]
    ],{steps:10,ribs:7})
  }
  return b.geometry()
}

function goldenRail(){
  const b=new Model()
  // The foreground edge stays just behind the tyres. The path can be
  // entered from below without any opaque geometry covering the face.
  b.box(ink,0,-.204,-.964,1,.243,1.894)
  b.box(azure,0,-.192,-.156,1,.168,.283)
  b.box(mint,0,-.167,-.043,1,.064,.061)
  b.box(goldrim,0,-.29,-.057,1,.069,.116)
  b.box(goldrim,0,-.064,-.061,1,.117,.134)
  b.box(lemon,0,-.015,-.087,1,.034,.188)
  for(let i=0;i<4;i++){
    b.box(timber,(i-1.5)*.25,-.042,-.973,.246,.083,1.665)
  }
  return b.geometry()
}
function railPost(){
  const b=new Model()
  b.box(ink,0,-.205,-.945,.213,.327,1.945,null,.043)
  b.box(goldrim,0,-.2,.004,.254,.286,.078,null,.034)
  b.box(mint,0,-.207,.067,.123,.123,.074,.785,.021)
  b.cyl(ink,0,.318,-1.772,.074,.103,.675,null,9)
  b.cyl(brass,0,.12,-1.772,.113,.132,.171,null,10)
  b.cyl(goldrim,0,.616,-1.772,.122,.093,.077,null,9)
  b.egg(lemon,0,.758,-1.772,.113,.148,.112,null,11)
  return b.geometry()
}
function balloonCloud(){
  const b=new Model()
  const color=paint(0xfff1cd,.693,'down',.43)
  for(const [x,y,z,r] of [[0,.156,0,.463],[-.489,.175,.044,.297],[.395,.117,.052,.336],[.722,.16,0,.181],[-.216,.157,.179,.274]]){
    const start=b.p.length
    b.egg(color,x,y,z,r,r*.85,r*.92,null,10)
    b.tint((x,y,z)=>[0x96cff9,ramp(.25,-.247,y)*.985],start)
  }
  return b.geometry()
}
function gate(){
  const b=new Model()
  // A curling brass nose and two illuminated chevrons at the fork.
  for(let i=0;i<2;i++){
    const z=i===0?-.147:-1.669
    b.pipe(goldrim,[[.669,-.227,z],[.152,-.237,z],[-.021,-.166,z],[-.116,-.069,z],[-.108,.059,z],[-.018,.092,z]],.078,8,6)
    b.egg(lemon,.039,.089,z,.115,.114,.103,null,8)
  }
  b.cyl(goldrim,.072,.755,-1.651,.058,.067,1.484,null,10)
  b.egg(lemon,.072,1.534,-1.651,.113,.114,.116,null,9)
  b.grid(coral,9,3,(u,v)=>[.092+u*.928,1.392-.589*(v+(1-2*v)*u*.374)-.103*u+.038*sin(6*u),-1.648+.129*sin(6*u)],true)
  for(const s of sides){
    b.rod(ivory,[.282,.89,-1.511],[.287,1.33,-1.511],.039,.037,6)
    b.rod(ivory,[.285,1.316,-1.511],[.296+s*.097,1.147,-1.511],.04,.036,6)
  }
  return b.geometry()
}
function buoy(){
  const b=new Model(),rot=[PI*.5,0,0]
  b.cyl(ink,0,.073,0,.941,1.031,.144,null,24)
  b.cyl(goldrim,0,.171,0,.886,.996,.095,null,24)
  b.cyl(azure,0,.251,0,.744,.86,.171,null,18)
  b.ring(ice,0,.247,0,.83,.029,rot,24,7)
  b.cyl(mint,0,.302,0,.757,.868,.098,null,24)
  for(let i=0;i<8;i++)b.ring(i%2?ivory:coral,0,.348,0,.816,.125,[PI*.5,-i*TAU/8,0,'YXZ'],5,7,TAU/8+.011)
  return b.geometry()
}
function up(){
  const b=new Model()
  for(let i=0;i<2;i++)for(const s of sides){
    const q=.29*i
    b.rod(ember,[s*.419,q,0],[0,.251+q,0],.097,.1,7)
    b.rod(lemon,[s*.419,q,.057],[0,.251+q,.057],.082,.087,7)
    b.egg(ivory,0,.251+q,.078,.091,.085,.062,null,7)
  }
  return b.geometry()
}
export class Route {
  constructor(scene){
    const g=this.root=group(scene)
    this.batches=[]
    const batch=(geo,n)=>{
      const b=new Batch(g,geo,n,artMaterial)
      this.batches.push(b)
      return b
    }
    this.hoop=batch(skyRing(),8)
    this.vanes=sides.map(s=>batch(vane(s),8))
    this.span=batch(goldenRail(),48)
    this.pier=batch(railPost(),48)
    this.cloud=batch(balloonCloud(),19)
    this.gate=batch(gate(),6)
    this.pad=batch(buoy(),6)
    this.arrow=batch(up(),6)
  }
  update(ride,cam,fx,shadow){
    this.root.visible=!!ride
    if(!ride)return
    const {time:t,x:s,course}=ride
    const width=cam.units*cam.aspect,front=width*(1-cam.ax)
    const ahead=min(77,front/max(.22,cam.c+cam.s*front/cam.dist)+4)
    const behind=width*cam.ax+4
    if(cam.post>.4){for(const b of this.batches)b.flush();return}
    const a=course.crossing
    const relay=a?.decided&&a.kind==='relay'&&ride.t<a.end+2
    const tracks=relay?[...course.decks,{left:a.left-1.52,right:a.right+7.29,h:railHeight,style:3}]:course.decks
    for(const d of tracks){
      const x=d.left-s,len=d.right-d.left,h=d.h
      if(x>ahead||x+len< -behind)continue
      const n=Math.ceil(len/2.714)
      const span=len/n
      for(let i=0;i<=n;i++){
        const p=x+i*span
        if(p>ahead||p< -behind-span)continue
        if(i<n)this.span.put(p+.5*span,h,0,span+.008,null,1,1)
        if(i>0&&i<n)this.pier.put(p,h,0)
        if((i%3===0||i===n)&&d.style!==3){
          this.cloud.put(p,h-.398+.046*sin(2*t+i),-.78,1.024+.126*cos(i*t*.07))
          fx.shine(p,h+.767,-1.612,.27,0xffe191,t+i)
        }
      }
      if(d.style===3)continue
      this.gate.put(x,h,0)
      this.gate.put(x+len,h,-1.78,1,[0,PI,0])
    }
    for(const o of course.hoops){
      if(o.off)continue
      const x=o.x-s,y=o.y
      if(x>ahead||x< -behind)continue
      const a=Math.atan2(cam.camera.position.x-x,cam.camera.position.z)-.832
      this.hoop.put(x,y,0,1,[0,a,0])
      for(let i=0;i<2;i++){
        const u=1.75*sides[i]
        this.vanes[i].put(x+cos(a)*u,y+.083,-sin(a)*u,1,[0,a,sides[i]*sin(t*5.1)*.242,'YXZ'])
      }
      fx.halo(x,y,a,t,o.id)
    }
    for(const o of course.springs){
      const x=o.x-s
      if(x>ahead||x< -behind)continue
      const bounce=o.off?.29:ramp(-1,1,cos(t*7.3))*.184+.951
      this.pad.put(x,0,0,1,null,bounce,1)
      shadow.put(x,.018,0,1.347,1.147,.63)
      if(!o.off){
        this.arrow.put(x,.726+.17*sin(7*t),0,1,[0,cam.yaw,0])
        fx.shine(x,1.04,-.134,.862,0xffef5a,t*3.718)
      }
    }
    for(const b of this.batches)b.flush()
  }
}
