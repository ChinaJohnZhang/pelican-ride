import {Model,artTwo,paint,gold,brass,steel,rim,aged,bronze,cream,white} from './brdf.js'
import {PI,TAU,sin,cos,min,max,abs} from './math.js'
import {axisZ,sides} from './sculpt.js'

const tyre=paint(0x231f29,.61,'rubber'),slick=paint(0x191e2b,.579,'rubber')
const tread=paint(0x393746,.651,'rubber'),dark=paint(0x122235,.319,'metal')
const chalk=paint(0xffedbe,.653,'rubber'),wood=paint(0x9e5829,.479,'timber')
const alloy=paint(0xb7c4d1,.21,'metal')
const gloss=paint(0xfff8cb,.28,'satin',.633)
const point=(a,r,z)=>[r*cos(a),r*sin(a),z]
function tire(b,r,w,mat,knobs){
  const rad=r-w
  const k=knobs?min(w*.33,.051):0
  b.ring(mat,0,0,0,rad-k,w,null,49,11)
  if(knobs){
    const n=knobs===1?24:15
    for(let i=0;i<n;i++){
      const a=i*TAU/n
      for(const s of sides){
        const pt=point(a,r-k*.87,w*.473*s)
        b.box(i%3?tread:tyre,...pt,k*1.62,r*TAU/n*.672,w*1.176,[s*.249,0,a,'ZXY'],k*.194)
      }
    }
  }else{
    for(const s of sides){
      b.ring(tread,0,0,s*w*.321,r-.082*w,.009,null,48,5)
      b.ring(slick,0,0,s*w*.479,r-.146*w,.008,null,49,5)
    }
  }
}
function fine(b,h,z,n,mat){
  for(let i=0;i<n;i++){
    const s=i%2?1:-1,a=TAU*i/n,t=a+s*.728
    b.rod(mat,point(a,.102*h,z*s),point(t,h*1.014,-z*.22*s),.0047,.007,5)
    b.rod(brass,point(t,.936*h,-z*.122*s),point(t,h*1.026,-z*.22*s),.012,.012,5)
  }
}
function orange(b,h,z,c){
  b.cyl(c.dark,0,0,0,h,h,z*1.62,axisZ,30)
  for(const s of sides){
    const d=z*s
    b.ring(chalk,0,0,d,h*.933,h*.078,null,43,6)
    b.cyl(chalk,0,0,d,h*.888,h*.888,.021,axisZ,32)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      b.grid(i%2?c.edge:c.base,6,5,(u,v)=>{
        const curve=.015*(1-abs(u-.5)*2)*s
        return point(a+(u-.5)*.696,(.153+.701*v)*h,d+s*(.017+curve))
      },s===1)
      b.egg(chalk,...point(a+.147,.631*h,d+s*.035),.04*h,.084*h,.006,a-.556,7)
    }
  }
}
function flower(b,h,z,c){
  for(let i=0;i<8;i++){
    const t=i*TAU/8
    b.egg(i%2?c.edge:c.base,...point(t,.527*h,0),h*.466,h*.193,z*.521,t,11)
    for(const side of sides)b.egg(c.light,...point(t,.398*h,side*z*.502),h*.219,h*.059,z*.119,t,8)
  }
  b.ring(c.edge,0,0,0,h*.684,.017,null,29,6)
}
function wax(b,h,z,c){
  fine(b,h,z,18,c.dark)
  const rad=h*.225
  for(let j=0;j<6;j++){
    const a=j*PI/3
    const x=h*.601*cos(a),y=h*.601*sin(a)
    for(const s of sides){
      const face=z*s*.697
      b.ring(iShade(j),x,y,face,rad,.022,PI/6,6,6)
      b.rod(gold,point(a,h*.163,face),point(a,h*.422,face),.037,.023,7)
      b.rod(c.dark,point(a,h*.79,face),point(a,h*1.022,face),.024,.036,7)
    }
  }
  function iShade(j){return j%2?c.edge:gold}
}
function fan(b,h,z,c,n,closed=false){
  if(closed)b.cyl(dark,0,0,0,h,h,z*1.197,axisZ,25)
  for(let i=0;i<n;i++){
    const a=i*TAU/n
    b.pipe(i%2?c.base:c.edge,[point(a,.133*h,0),point(a-.28,.497*h,0),point(a-.332,h*.719,0),point(a-.207,h*1.01,0)],.086*h,9,6)
    for(const s of sides){
      const q=z*s*.669
      b.rod(i%2?steel:c.light,point(a,.254*h,q),point(a-.34,.921*h,q),.034*h,.021*h,5)
      if(closed)b.ring(c.light,0,0,q,h*.772,.015,a,6,5,TAU/n*.681)
    }
  }
}
function iron(b,h,z,c){
  for(let i=0;i<12;i++){
    const t=i*TAU/12
    b.rod(c.edge,point(t,h*.064,0),point(t,h*1.044,0),.062*h,.093*h,6)
    for(const s of sides)b.egg(gold,...point(t,h*.914,s*z*.923),.032*h,.032*h,.018,null,6)
  }
  b.ring(c.base,0,0,0,h*.716,h*.063,null,29,5)
}
function rock(b,h,z,c){
  b.cyl(dark,0,0,0,h,h,z*.837,axisZ,16)
  for(const s of sides){
    const q=z*s
    b.cyl(c.base,0,0,q*.514,h*.823,h*.823,.031,axisZ,12)
    b.ring(alloy,0,0,q*.677,h*.819,.021,null,12,5)
    b.ring(c.edge,0,0,q*.73,h*.443,.023,null,18,5)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      b.cyl(dark,...point(a,h*.629,q*.668),h*.116,h*.116,.033,axisZ,6)
      b.cyl(steel,...point(a+.539,h*.297,q*.826),.018,.018,.019,axisZ,6)
    }
  }
}
export function rimModel(c,r,design,options={}){
  const b=new Model()
  const traditional=['floral','honey','classic','wagon','silk'].includes(design)
  const rail=design==='rail'
  const w=options.w||min(.115,r*(traditional?.11:.199))
  const h=r-1.676*w
  const z=max(.028,w*.721)
  if(rail){
    b.ring(steel,0,0,0,r-.034,.034,null,44,7)
    b.ring(c.dark,0,0,0,r-.068,.063,null,42,7)
    b.ring(citrine,0,0,0,h,.051,null,42,7)
  }else{
    tire(b,r,w,traditional?tyre:slick,options.knobs||0)
    if(traditional||design==='citrus')for(const s of sides){
      b.ring(chalk,0,0,w*.726*s,r-w*1.431,.291*w,null,47,6)
      b.ring(c.dark,0,0,w*.91*s,r-w*1.583,.052*w,null,47,5)
    }
    b.ring(options.trim||c.base,0,0,0,h,w*.517,null,43,8)
    for(const s of sides)b.ring(options.trim||c.light,0,0,s*w*.462,h,.012,null,41,5)
  }
  switch(design){
    case 'honey':wax(b,h,z,c);break
    case 'citrus':orange(b,h,z,c);break
    case 'floral':flower(b,h,z,c);break
    case 'race':fan(b,h,z,c,3,true);break
    case 'fan':fan(b,h,z,c,5);break
    case 'rail':iron(b,h,z,c);break
    case 'rover':rock(b,h,z,c);break
    case 'wagon':
      for(let i=0;i<14;i++){
        const a=i*TAU/14
        b.rod(wood,point(a,h*.129,0),point(a,h*1.044,0),.022,.03,7)
      }
      break
    default:fine(b,h,z,options.spokes||25,alloy)
  }
  const hub=options.hub||min(.114,r*.215)
  b.cyl(c.dark,0,0,0,hub,hub,w*1.819,axisZ,13)
  for(const s of sides){
    b.ring(gold,0,0,s*w*.957,hub,.013,null,16,6)
    b.cyl(c.light,0,0,s*w*.924,hub*.811,hub*.82,.029,axisZ,10)
  }
  return b.geometry()
}
const citrine=paint(0xf9c24a,.213,'metal')
