import {Model,paint,artTwo,artMaterial,brass,gold,steel,rim,bronze,aged,seam,hide,leather,cream,thread,white} from '../brdf.js'
import {mesh,Kit,group,clearShapes,surface} from '../mesh.js'
import {PI,TAU,sin,cos,lerp,abs,min,max,clamp,hash} from '../math.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {rimModel} from '../wheel-art.js'

export const iron=paint(0x1d2738,.33,'metal'),black=paint(0x181b27,.658,'rubber'),coffee=paint(0x612411,.532,'hide')
export const scarlet=paint(0xeb1d2b,.289),ivory=paint(0xfff4d2,.352),ember=paint(0xf4730f,.271)
export const beam=paint(0xfff8da,.123,'glass',.91),cold=paint(0x78faff,.182,'glass',.771)
export const axisX=[0,PI*.5,0],flat=[PI*.5,0,0]
export const cherry=paint(0xbc1132,.268),lime=paint(0x3cb944,.419)
export const melon=paint(0xffc723,.462)
export function fit(opts={}){
  return {
    seat:[-.444,1.417],hands:[.638,1.778,.44],hub:[-.139,.587,.282],
    lamp:[1.259,1.493,.002],lean:0,drive:1,
    stance:.338,width:3.69,height:1.983,center:0,exhaust:[-1.413,.638,0],contacts:[],
    ...opts
  }
}
export function disc(b,mat,x,y,z,r,d=.012,n=20){b.cyl(mat,x,y,z,r,r,d,axisZ,n)}
export function jewel(b,x,y,z,r,col=scarlet){
  for(const [k,w,c] of [[0,1,bronze],[.101,.899,gold],[.213,.706,col]])b.egg(c,x,y,z+k*r,w*r,w*r,.296*r,null,c===col?9:14)
  b.egg(beam,x-r*.211,y+r*.255,z+.481*r,r*.127,r*.091,r*.077,.45,7)
}
export function spring(b,a,end,w,n=6,tube=.018,mat=steel){
  const [x,y,z]=a
  const r=Array.from({length:n*7+1},(_,j)=>{
    const f=j/(n*7),phase=n*f*TAU
    return [lerp(x,end[0],f)+w*cos(phase),lerp(y,end[1],f),lerp(z,end[2],f)+w*sin(phase)]
  })
  b.pipe(mat,r,tube,n*8,5)
}
export function lens(b,x,y,z,r,mat=gold,glow=beam){
  b.egg(iron,x-.681*r,y,z,r*1.136,r*1.084,r*1.065,0,15)
  b.ring(mat,x,y,z,r,r*.124,axisX,23,7)
  b.egg(glow,x,y,z,.329*r,.934*r,.934*r,null,13)
  b.egg(white,x+r*.266,y+.315*r,z+.358*r,.084*r,.218*r,.246*r,null,8)
}
export function fender(b,x,y,r,w,start,end,c,trim=brass){
  const surfaceAt=(t,u)=>{
    const angle=lerp(start,end,t),k=PI*(u-.5)*.899
    const d=r+.041+w*.53*cos(k)
    return [x+cos(angle)*d,y+sin(angle)*d,sin(k)*w*1.238]
  }
  b.grid(c,25,8,surfaceAt,false)
  for(const side of [0,1]){
    b.pipe(trim,Array.from({length:22},(_,i)=>surfaceAt(i/21,side)),.014,24,6)
  }
}
export function ribbon(b,c,points,w,d=.064){
  plume(b,c,points.map(([x,y,z,k=1])=>[x,y,z,w*k,d*k]),{steps:19,ribs:11,line:false})
}
export function shadows(parent,s){
  const g=new Kit()
  for(const o of s.contacts){
    const {x,r,z=0,y=r,width=.096}=o
    if(o.runner)g.box(0,x,.129,z,r*2,.178,width*1.66)
    else g.ring(0,x,y,z,r-min(width,r*.217),min(r*.22,width),null,21,6)
    g.rod(0,[s.hub[0],s.hub[1],0],[x,y,z],.047,.044,6)
  }
  g.rod(0,[s.seat[0],s.seat[1],0],[s.hub[0],s.hub[1],0],.053,.076,6)
  g.rod(0,[s.hands[0],s.hands[1],0],[s.hub[0],s.hub[1],0],.044,.109,6)
  g.rod(0,[s.hands[0],s.hands[1],s.hands[2]],[s.hands[0],s.hands[1],-s.hands[2]],.054,.054,6)
  g.egg(0,s.seat[0],s.seat[1],0,.318,.095,.195,null,8)
  for(const row of s.shadow||[])g.box(0,...row)
  const geo=g.geometry()
  for(const key of ['normal','paint','finish'])geo.deleteAttribute(key)
  mesh(parent,geo).layers.set(1)
}

// Each chassis has a separate longitudinal profile, control points for the
// rider, and a set of mechanical joints. No full vehicle stays in GPU memory
// after switching models. Symmetric parts reuse one geometry.
export class Rig{
  constructor(parent,item,s){
    this.spec=fit(s)
    this.root=parent
    this.body=new Model()
    this.wheels=[]
    this.joints=[]
    this.c={
      base:paint(item.base,.263),edge:paint(item.edge,.242,'satin',.051),
      light:paint(item.accent,.226,'satin',.263),dark:iron
    }
  }
  joint(b,x,y,z,animate,parent=this.root){
    const node=b?b.build(parent,x,y,z,artTwo):group(parent,x,y,z)
    if(animate)this.joints.push(state=>animate(node,state))
    return node
  }
  wheel(x,r,design='classic',opts={}){
    const z=opts.z||0,y=opts.y??r
    const geometry=opts.geo||rimModel(this.c,r,design,opts)
    const wheel=mesh(opts.parent||this.root,geometry,x,y,z,artTwo)
    if(opts.contact!==false)this.spec.contacts.push({x,r,y,z,width:opts.w||r*.146})
    this.wheels.push({wheel,r})
    return wheel
  }
  fork(x,y,a,b,w=.148,thick=.047,c=this.c.base){
    const g=this.body
    for(const s of sides){
      g.rod(c,[x,y,s*w],[a,b,.417*w*s],thick*.791,thick,10,true)
      g.cyl(iron,x,y,w*s,.063,.069,.066,axisZ,10)
      g.cyl(brass,x,y,(w+.039)*s,.047,.053,.021,axisZ,7)
    }
  }
  bar(x,y,w=.034,col=steel,grip=coffee,bend=.05){
    const b=this.body
    const [fx,fy,z]=this.spec.hands
    const top=[fx+.081,fy-.079,0]
    b.rod(col,[x,y,0],top,w*1.479,w*1.135,12,true)
    b.cyl(brass,...top,.066,.067,.177,axisZ,12)
    for(const s of sides){
      b.pipe(col,[top,[fx+.062,fy+bend*.27,.171*s],[fx+.041,fy+bend,(z-.171)*s],[fx,fy,(z+.103)*s]],w,13,8)
      b.cyl(grip,fx,fy,z*s,w+.03,w+.03,.253,axisZ,12)
      for(let j=-3;j<=3;j++)b.ring(j%3?grip:brass,fx,fy,(z+.039*j)*s,w+.03,.008,null,12,5)
      b.cyl(col,fx,fy,(z+.143)*s,w+.031,w+.029,.027,axisZ,13)
    }
  }
  saddle(c=leather,trim=thread,scale=1){
    const [x,y]=this.spec.seat,b=this.body
    const a=(n,v,w,h)=>[x+n*scale,y+v,0,w,h]
    loftXYZ(b,c,'x',[a(-.361,-.009,.008,.063),a(-.28,.009,.08,.201),a(-.112,.013,.086,.218),a(.052,-.004,.082,.196),a(.22,-.014,.063,.107),a(.341,-.036,.016,.061)],18,2)
    for(const s of sides)b.pipe(trim,[[x-.325*scale,y-.011,s*.158],[x-.186*scale,y-.021,s*.212],[x+.019*scale,y-.043,s*.186],[x+.229*scale,y-.057,s*.096]],.011,13,5)
    b.box(iron,x,y-.082,0,.329,.081,.174,null,.038)
  }
  transmission(x,y,rad=.116,col=iron){
    const b=this.body,[cx,cy]=this.spec.hub
    const tv=.171
    disc(b,col,x,y,tv,rad,.029,17)
    disc(b,brass,x,y,tv+.013,rad*.764,.024,16)
    b.ring(col,x,y,tv,rad,.016,null,17,6)
    b.ring(col,cx,cy,tv,.204,.017,null,27,6)
    for(const s of sides){
      b.rod(col,[x,y+s*rad,tv],[cx,cy+s*.196,tv],.017,.019,6)
      const steps=18
      for(let j=0;j<steps;j++){
        const f=(.5+j)/steps
        b.egg(j%2?brass:aged,lerp(x,cx,f),lerp(y+s*rad,cy+.196*s,f),.183,.014,.014,.008,0,5)
      }
    }
  }
  seal(){
    const b=this.body,s=this.spec
    b.cyl(iron,s.hub[0],s.hub[1],0,.114,.114,.355,axisZ,16)
    b.occlude(s.seat[0],s.seat[1]+.14,0,1.38,.791,.765,.354)
    b.occlude(s.hub[0],s.hub[1],0,.325,.325,.221,.206)
    this.frame=b.build(this.root,0,0,0,artTwo)
    this.body=null
    return this
  }
}
