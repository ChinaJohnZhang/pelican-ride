import {Companion} from './companion.js'
import {hatchling} from './finale.js'
import {group,mesh,clearShapes} from './mesh.js'
import {Model,paint,artTwo,cream,gold,brass,bronze} from './brdf.js'
import {flat,beam,scarlet} from './vehicles/rig.js'
import {PI,TAU,sin,cos,max,ramp,damped,lerp} from './math.js'

const jade=paint(0x078d8b,.242,'satin',.101)
const deep=paint(0x103958,.273,'metal',.157)
const ruby=paint(0xc32622,.31,'satin',.274)
const shell=paint(0xffde7b,.252,'keratin',.194)
const inner=paint(0xfff7cf,.326,'satin',.381)
const gild=paint(0xffae22,.162,'metal',.239)
const crystal=paint(0x34efff,.143,'glass',.608)
const pivot=.611,foot=.58,parts=8

function cradle(root){
  const b=new Model()
  b.cyl(bronze,0,.086,0,1.236,1.183,.147,0,56)
  b.cyl(deep,0,.179,0,1.163,1.221,.167,0,56)
  b.cyl(ruby,0,.262,0,1.046,1.146,.145,0,56)
  b.cyl(gold,0,.352,0,.885,1.059,.102,0,56)
  b.cyl(jade,0,.417,0,.951,.879,.117,0,56)
  b.cyl(gild,0,.493,0,.973,.959,.076,0,56)
  b.egg(inner,0,.507,0,.931,.217,.931,0,27)
  for(const [y,r,c] of [[.081,1.204,gold],[.185,1.214,gild],[.321,1.059,gold],[.481,.941,gold]]){
    b.ring(c,0,y,0,r,.038,flat,57,6)
  }
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    const x=sin(a),z=cos(a)
    b.egg(i%2?cream:beam,x*1.193,.139,z*1.193,.033,.032,.033,0,7)
    b.egg(i%2?gold:brass,x*1.126,.261,z*1.126,.057,.058,.059,0,8)
    if(!(i%3)){
      b.egg(gold,x*1.263,.168,z*1.263,.099,.1,.045,[0,a,0],10)
      b.egg(crystal,x*1.289,.17,z*1.289,.066,.064,.056,[0,a,0],11)
    }
  }
  b.build(root)
}

// The eight curved shell segments are hinged at the rim of a shared bowl.
// Their edges meet at the same polar coordinates before opening.
function petal(){
  const b=new Model()
  const shape=(u,v,out=0)=>{
    const a=lerp(-1.046,PI*.5,v),k=(u-.5)*TAU/parts
    const radius=(1.067*(1-.169*sin(a))+out)*cos(a)
    return [sin(k)*radius,1.794+(1.405+out)*sin(a)-foot,cos(k)*radius-pivot]
  }
  b.grid(shell,14,28,(u,v)=>shape(u,v))
  b.grid(inner,12,21,(u,v)=>shape(u,v,-.046),true)
  const trim=(c,fn,r=.021,n=24)=>b.pipe(c,Array.from({length:n+1},(_,i)=>fn(i/n)),r,n,6)
  for(const s of [0,1]){
    trim(gild,v=>shape(s,v),.025,23)
    trim(inner,v=>shape(.042+.916*s,v,.007),.009,23)
  }
  const arch=u=>.331+.233*sin(PI*u)
  const down=u=>.728-.142*sin(PI*u)
  b.grid(jade,15,10,(u,v)=>shape(u,v*arch(u),.014))
  b.grid(ruby,15,12,(u,v)=>shape(u,lerp(down(u),1,v),.008))
  trim(gold,u=>shape(u,arch(u),.026),.036)
  trim(cream,u=>shape(u,arch(u)-.034,.024),.016)
  trim(gold,u=>shape(u,down(u),.021),.027)
  trim(beam,u=>shape(u,down(u)+.025,.018),.009)
  trim(gold,u=>shape(u,.783,.019),.019)
  trim(gold,u=>shape(u,.169+.071*sin(PI*u),.023),.017)
  for(let i=1;i<=5;i++){
    const u=i/6
    b.egg(i===3?crystal:inner,...shape(u,.169+.071*sin(PI*u)+.041,.022),.028,.029,.03,0,8)
  }
  const [x,y,z]=shape(.5,.426,.032)
  b.egg(gild,x,y,z,.145,.231,.083,0,14)
  b.egg(ruby,x,y,z+.059,.111,.182,.068,0,12)
  b.egg(beam,x-.031,y+.051,z+.124,.036,.061,.012,-.23,9)
  for(const side of [-1,1]){
    const u=.5+side*.338
    b.egg(gold,...shape(u,.52,.014),.038,.073,.029,-.454*side,9)
  }
  return b.geometry()
}

export class DragonEgg{
  constructor(parent){
    const root=this.root=group(parent)
    const crown=this.crown=group(root)
    cradle(root)
    const part=petal()
    this.panels=Array.from({length:parts},(_,i)=>{
      const mount=group(crown)
      mount.rotation.y=TAU*i/parts
      return mesh(mount,part,0,foot,pivot,artTwo)
    })
    this.baby=new Companion(root)
    this.baby.set(hatchling.id)
    root.traverse(x=>{if(x.isMesh)x.layers.enable(1)})
    clearShapes()
  }
  show(prize,fx,reduced){
    const t=reduced?4:prize.clock
    this.root.visible=true
    const wobble=sin(21*t)*ramp(0,.143,t)*(1-ramp(.328,.642,t))
    this.crown.rotation.z=.081*wobble
    this.crown.rotation.y=.127*wobble+.136+.258*ramp(.43,1.633,t)
    for(let i=0;i<parts;i++){
      const panel=this.panels[i],shift=(i%2)*.048
      const open=ramp(.409+shift,1.181+shift,t)
      const flex=damped(max(0,t-1.169-shift),17,6)
      panel.rotation.x=open*(i%2?1.483:1.269)+flex*.106
      panel.scale.setScalar(1-open*(i%2?.611:.58))
    }
    const grow=ramp(.473,1.166,t)
    const settle=damped(max(0,t-1.192),14,5)
    const breath=reduced?0:sin(t*3.38)
    this.baby.tick(t,{menu:0})
    const g=this.baby.g
    g.visible=grow>.018
    g.position.set(.021+.03*breath,1.076+.922*grow+.412*sin(PI*grow)+.061*breath+.093*settle,.043)
    g.scale.setScalar(.47+1.956*grow+.138*settle)
    g.rotation.set(.042*breath,-1.747+.628*grow+(reduced?0:.317*sin(t*1.894)),.161*sin(PI*grow)+.064*breath)
    if(!reduced)fx.unbox(t,prize.size)
  }
}
