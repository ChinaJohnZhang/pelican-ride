import {Model,paint,gold,brass,bronze,cream,white,thread,artTwo} from './brdf.js'
import {axisZ,sides,loftXYZ,sweep,plume} from './sculpt.js'
import {PI,TAU,min,max,abs,sin,cos,hash,lerp,ramp,clamp,floor,mod} from './math.js'
import {Batch,group,surface,clearShapes} from './mesh.js'
import {road} from './course.js'

const blue=paint(0x0565ad,.297,'satin',.196)
const deep=paint(0x133150,.332,'metal',.11)
const citrine=paint(0xffbc23,.291,'metal',.279)
const apricot=paint(0xf37823,.252,'satin',.169)
const pink=paint(0xfe5d91,.369,'satin',.43)
const scarlet=paint(0xe92446,.337,'cloth',.27)
const aqua=paint(0x08d9f7,.293,'glass',.411)
const ice=paint(0xc6ffff,.281,'glass',.741)
const green=paint(0x0cba82,.297,'satin',.326)
const ruby=paint(0xf42432,.33,'satin',.392)
const pale=paint(0xffd4db,.543,'cloth',.643)
const lemon=paint(0xffea68,.254,'satin',.683)
const beam=paint(0xfffedb,.221,'satin',.863)
const dark=paint(0x4a1723,.448,'hide')
const midnight=paint(0x493a89,.361,'satin',.215)
const oak=paint(0x96541a,.591,'timber')
const ink=paint(0x151831,.418)
const horizontal=[PI*.5,0,0]
const leafColor=paint(0x57ca35,.554,'down',.233)
function bloom(b,magenta=true){
  const near=magenta?pale:ice,flower=magenta?pink:aqua,shadow=magenta?scarlet:blue
  for(let j=0;j<5;j++){
    const a=j*TAU/5+PI*.5,x=cos(a),y=sin(a)
    b.egg(shadow,.512*x,.512*y,-.108,.569,.367,.227,a,11)
    for(const s of sides)b.egg(flower,.537*x+.103*s*y,.537*y-.103*s*x,.025,.494,.239,.221,a-s*.161,11)
    b.egg(near,.421*x,.421*y,.143,.373,.224,.121,a,10)
    for(let k=0;k<2;k++){
      const t=a+(k?.377:-.337)
      b.rod(apricot,[0,0,.219],[.414*cos(t),.412*sin(t),.319],.018,.012,5)
      b.egg(lemon,.414*cos(t),.412*sin(t),.317,.051,.051,.054,null,7)
    }
  }
  b.cyl(citrine,0,0,.273,.32,.357,.176,axisZ,20)
  b.egg(lemon,0,0,.352,.262,.266,.09,null,12)
  b.egg(beam,-.082,.091,.443,.099,.053,.022,.466,9)
}
export function star(b){
  const star=(r,z,c)=>{
    const pts=(i,f)=>{
      const a=i*TAU/10+.5*PI,n=i%2?.534:1
      return [r*n*f*cos(a),r*n*f*sin(a),z+.24*(1-f)]
    }
    b.add(surface(10,3,(u,v,i)=>pts(i,v),true,true),c)
    b.pipe(c,Array.from({length:10},(_,i)=>pts(i,1)),.055,40,6,true)
  }
  star(1.058,-.13,apricot)
  star(1,0,citrine)
  star(.761,.107,lemon)
  for(const s of sides){
    b.egg(dark,.159*s,.046,.317,.055,.107,.045,.019,10)
    b.egg(beam,.151*s,.091,.359,.022,.021,.021,null,6)
    b.egg(pink,.279*s,-.049,.285,.079,.052,.029,.091,7)
  }
  b.pipe(dark,[[-.081,-.057,.34],[0,-.111,.347],[.081,-.057,.34]],.016,8,5)
}
function windmill(b){
  for(let i=0;i<4;i++){
    const a=i*PI/2,pt=(x,y,z)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
    b.rod(oak,pt(-.097,0,0),pt(1.555,0,0),.076,.047,9,true)
    for(let j=0;j<5;j++)b.box(j%2?cream:ruby,...pt(.498+.213*j,.199,-.021),.228,.375-.024*j,.079,a,.037)
    b.rod(brass,pt(.331,.394,-.028),pt(1.463,.347,-.028),.029,.026,7)
  }
  b.cyl(deep,0,0,0,.306,.314,.341,axisZ,16)
  b.egg(scarlet,0,0,.215,.234,.24,.094,null,14)
  for(const s of sides)b.rod(beam,[-.112,s*.112,.308],[.112,s*-.112,.308],.033,.033,6,true)
}
function wheat(b){
  b.egg(apricot,.043,.001,-.075,.382,.881,.193,.14,12)
  for(let i=0;i<4;i++){
    for(const s of sides){
      b.egg(i%2?citrine:lemon,.201*s,-.29+i*.267,.021,.185,.298,.153,.742*s,10)
      b.egg(lemon,.214*s,-.251+i*.267,.152,.052,.144,.033,.802*s,8)
    }
  }
  b.rod(brass,[0,-1.08,0],[0,.686,0],.053,.037,8)
  b.egg(lemon,0,.832,.018,.139,.301,.104,.062,9)
  for(const s of sides)b.egg(leafColor,.184*s,-.726,0,.121,.343,.079,-.844*s,11)
}
function clam(b){
  const opal=paint(0xffe4ca,.124,'glass',.38)
  const violet=paint(0x995cd3,.271,'satin',.165)
  for(let j=-3;j<=3;j++){
    const a=j*.327
    b.egg(j%2?violet:pink,.48*sin(a),.71*cos(a)-.411,-.192,.196,.754,.186,-a,11)
  }
  b.egg(violet,0,-.477,.076,.863,.238,.545,.043,15)
  b.egg(pale,0,-.356,.079,.811,.166,.554,.041,14)
  b.egg(opal,0,.14,.323,.489,.49,.465,0,19)
  b.ring(ice,0,.126,.461,.452,.029,null,32,6)
  b.egg(beam,-.133,.306,.733,.119,.086,.056,.526,10)
  b.egg(beam,.199,-.07,.697,.042,.049,.028,0,8)
}
function lantern(b){
  const core=paint(0xff4626,.523,'cloth',.734)
  b.egg(core,0,0,0,.703,.873,.689,null,17)
  for(let j=0;j<10;j++){
    const a=j*TAU/10,x=cos(a),z=sin(a)
    b.pipe(j%2?scarlet:apricot,Array.from({length:9},(_,k)=>{
      const t=(k-4)*.264
      return [x*.699*cos(t),.861*sin(t),z*.699*cos(t)]
    }),.019,12,5)
  }
  for(const s of sides){
    b.cyl(bronze,0,.788*s,0,.373,.374,.142,null,16)
    b.cyl(citrine,0,.734*s,0,.419,.419,.064,null,16)
  }
  b.box(lemon,0,.003,.687,.601,.601,.065,PI*.25,.051)
  b.box(scarlet,0,.003,.715,.42,.42,.062,PI*.25,.034)
  b.egg(beam,0,.003,.751,.156,.156,.038,0,12)
  b.egg(lemon,0,-.904,0,.087,.094,.086,null,10)
  b.cyl(scarlet,0,-1.161,0,.065,.123,.385,null,9)
}
function thunder(b){
  const cloud=paint(0x3c327c,.714,'wool',.1)
  for(let i=-2;i<=2;i++)b.egg(i%2?midnight:cloud,.41*i,.49-.051*i*i,.063*i,.517,.646-.065*i*i,.492,.02,12)
  b.rod(lemon,[.195,.378,.457],[-.353,-.514,.467],.233,.163,5)
  b.rod(lemon,[-.378,-.493,.466],[.279,-.407,.467],.158,.114,6)
  b.rod(lemon,[.243,-.427,.467],[-.117,-1.354,.501],.144,.001,5)
  for(const s of sides)b.rod(beam,[.198*s,.499,.573],[.536*s,.69,.523],.048,.036,6,true)
}
function parasol(b){
  const edge=(t,u)=>{
    const radius=1.982*u
    return [radius*cos(t),.906*(1-u*u)+.126*abs(sin(t*5)),radius*sin(t)]
  }
  for(let j=0;j<10;j++){
    const t=TAU*j/10
    b.add(surface(6,6,(u,v)=>edge(t+u*TAU/10,v)),j%2?scarlet:cream)
    b.pipe(citrine,Array.from({length:7},(_,i)=>edge(t,i/6)),.023,9,5)
    b.egg(citrine,...edge(t,1),.066,.083,.066,null,9)
  }
  b.cyl(brass,0,.219,0,.044,.047,1.719,null,10)
  b.egg(lemon,0,1.058,0,.131,.183,.137,null,11)
}
function arch(b,frozen,heart=false){
  const mat=heart||frozen?aqua:citrine,sub=heart||frozen?blue:apricot,raise=frozen?2.104:1.314
  for(const s of sides){
    const x=1.485*s
    b.cyl(sub,x,-.45,-.065,.164,.241,raise*1.06,null,9)
    b.cyl(mat,x,-.451,-.052,.138,.234,raise*1.09,null,9)
    for(const y of [.528,-.754])b.box(mat,x,y*raise*.881-.343,.013,.565,.252,.549,null,.036)
    b.box(beam,x,.025,.169,.084,.853,.075,0,.021)
    if(frozen)b.cyl(ice,x,.962,0,.014,.213,1.172,null,6)
  }
  b.ring(sub,0,.241,-.065,1.49,.217,null,27,8,PI)
  b.ring(mat,0,.25,.008,1.492,.17,null,28,8,PI)
  b.ring(beam,0,.25,.136,1.48,.043,null,28,6,PI)
  if(frozen){
    for(let j=-2;j<=2;j++){
      const f=j*.204
      b.cyl(ice,1.398*sin(f),1.469*cos(f),-.09,.128,.009,.469+.18*cos(2*j),null,5)
    }
  }else if(heart){
    for(const s of sides)b.egg(scarlet,.154*s,.069,.041,.231,.394,.194,-.611*s,11)
  }else{
    b.cyl(apricot,0,.028,0,.546,.55,.178,axisZ,8)
    b.cyl(lemon,0,.028,.08,.487,.488,.114,axisZ,8)
    b.box(apricot,0,.018,.153,.367,.367,.054,PI/4,.028)
  }
}
function berg(b){
  b.box(blue,0,-.375,-.507,1,.642,2,null,.086)
  b.box(aqua,0,-.132,-.49,1,.224,2.042,null,.046)
  b.box(ice,0,-.06,-.49,1,.122,2.062,null,.043)
  for(let j=0;j<5;j++)b.cyl(j%2?aqua:ice,(j-2)*.201,-.5,.427,.086,.012,.4+.617*hash(j),null,5)
}

const makers={
  pink:b=>bloom(b,true),aqua:b=>bloom(b,false),mill:windmill,wheat,star,clam,lamp:lantern,
  thunder,parasol,gold:b=>arch(b,false,false),heart:b=>arch(b,false,true),ice:b=>arch(b,true),berg,
  hoop:b=>b.ring(lemon,0,0,0,1,.061,null,34,6),
  green:b=>b.ring(green,0,0,0,1,.11,null,31,6),
  rim:b=>b.ring(beam,0,0,0,1,.027,null,21,5),
  pinkPetal:b=>b.egg(pink,0,0,0,.114,.237,.046,.117,8),
  whitePetal:b=>b.egg(pale,0,0,0,.131,.26,.04,.094,8)
}
export class FestivalArt{
  constructor(parent){
    this.root=group(parent)
    this.batches={}
  }
  get(key){
    if(!this.batches[key]){
      const g=new Model()
      makers[key](g)
      const count=key.endsWith('Petal')?108:key==='rim'?57:16
      this.batches[key]=new Batch(this.root,g.geometry(),count,artTwo)
      clearShapes()
    }
    return this.batches[key]
  }
  petals(ride,camera,time,x){
    for(let i=0;i<58;i++){
      const z=-4.836+4.13*hash(i+72)
      const side=mod(47*hash(i+232)-time*(1.917+hash(i+37)*.87)-x*.445,47)-12
      if(side< -camera.ax*camera.units*camera.aspect-3||side>(1-camera.ax)*camera.units*camera.aspect+6)continue
      const y=mod(hash(i+411)*13-time*(1.16+.607*hash(i+272)),13)-2
      const t=time*1.944+i*2.1
      this.get(i%3?'pinkPetal':'whitePetal').put(side+.556*cos(t),y+.218*sin(t),z,hash(911+i)*.443+.444,[t*.7,t,t*.775])
    }
  }
  column(o,r,x,t){
    const center=x-(o.x-road(o.t-.718))
    for(let j=0;j<43;j++){
      const k=mod(hash(j+291)*.811+j/38+t*.585,1)
      const y=7.88*k-.722
      const u=k*10.04+hash(113*j)*8.66
      const size=(.422+.481*hash(6+j))*sin(k*PI)
      this.get(j%2?'pinkPetal':'whitePetal').put(center+(2.9+hash(j)*1.63)*cos(u),y,-1.739+1.07*sin(u),size,[k*12,u,u*.418])
    }
    for(let j=0;j<5;j++){
      const f=mod((t+.36*j)*.55,1)
      this.get('rim').put(center+.771*f,f*7-.451,-2.031,(1-f*.51)*2.866,[1.573,.066*sin(j),.031])
    }
  }
  garden(r,lens,t,fx){
    const a=r.act,post=r.post
    for(let j=0;j<a.posts.length;j++){
      const o=a.posts[j],x=(o.x-r.x)*post.xScale
      if(x>62||x< -4.517||o.off)continue
      const y=o.y,rotation=[0,-PI*.5,sin(t*2.24)*.104,'YXZ']
      const scale=ramp(62,45,x)
      if(scale<.004)continue
      for(const s of sides){
        const red=(s===1)===o.red
        this.get(red?'pink':'aqua').put(x,y,s*o.z,1.394*scale,rotation)
        this.get('rim').put(x+.241,y,s*o.z,2.056*scale,rotation)
        fx.shine(x,y,s*o.z,1.922,red?0xff72a4:0x64faff,t)
      }
      if(j===post.index){
        this.get(o.red?'pink':'aqua').put(.114,r.y+4.619,r.z,.513*scale,rotation)
        fx.shine(.199,r.y+4.631,r.z,.761,0xffffff,t)
      }
    }
  }
  update(r,lens,t,fx,route,ocean,region,travel,reduced){
    if(!reduced&&region===1)this.petals(r,lens,t,travel)
    if(!reduced&&region===5){
      for(let j=0;j<25;j++){
        const x=mod(hash(731+j)*32-travel*.315,32)-9
        const y=mod(hash(926+j)*17+t*(.749+.67*hash(j+23)),17)-2.51
        const z=-.912-4.344*hash(j+73)
        this.get('rim').put(x,y,z,.045+hash(16+j)*.146,[0,lens.yaw,0])
      }
    }
    if(r?.post&&r.act.kind==='garden')this.garden(r,lens,t,fx)
    if(r&&lens.post<.371){
      const w=lens.units*lens.aspect
      const ahead=min(53,(1-lens.ax)*w*1.54+5)
      const behind=lens.ax*w+4
      const face=x=>Math.atan2(lens.camera.position.x-x,lens.camera.position.z)
      for(const a of r.course.acts){
        if(!a.local||r.x<a.left-ahead||r.x>a.right+behind)continue
        const id=a.kind
        if(id==='storm'&&r.local?.shield>.028&&r.act===a){
          const k=r.local.shield
          this.get('parasol').put(-.028,r.y+4.415,-.531,k,[.051,.235*t,.05*cos(t*2)],max(.471,k),k)
        }
        if(id==='dive'){
          for(let j=0;j<36;j++){
            const x=mod(hash(j+17)*29-r.x*.714,29)-7,y=mod(hash(j+46)*15+t*(.964+1.277*hash(j+817)),15)-1.766
            this.get('rim').put(x,y,-.975-4.22*hash(j+78),.041+hash(715+j)*.173,[0,face(x),0])
          }
        }
        if(id==='cloud'){
          for(let j=0;j<=a.n;j++){
            const x=road(a.start+.767+j*1.61)-r.x
            if(x>ahead||x< -behind)continue
            route.cloud.put(x,-.415,-.116,2.695,[0,.131,0],1.441,2.114)
            route.arrow.put(x,.217+.091*cos(t*5),.421,.726,[0,face(x),0])
          }
        }
        for(const o of a.steps){
          const x=o.x-r.x,y=o.y,d=o.t-r.t
          if(x>ahead||x< -behind)continue
          const yaw=face(x),rot=[0,yaw,.159*sin(3.62*t+o.id),'YXZ']
          if(id==='breeze'&&o.high)this.column(o,r,x,t)
          if(id==='frost'){
            const span=road(a.steps[o.j+1]?.t||o.t+.746)-o.x
            this.get('berg').put(x+span*.5,o.height,0,span+.018,null,1,1)
          }
          if(id==='mill'&&(!o.off||o.delivered)){
            const h=o.high?1.574:6.283
            this.get('mill').put(x,h,0,.947,[0,yaw,t*1.714+o.j,'YXZ'])
          }
          const pulse=.985+.063*sin(t*4.321+o.j)
          if(id==='ice'){
            this.get('ice').put(x,1.82,-.617,1.273,[0,yaw-.628,0])
            if(!o.off){
              const ready=d<.33
              const s=clamp(d/.913,.024,1)
              this.get(ready?'green':'hoop').put(x,1.799,.319,1.175+s*.582,[0,yaw,0])
              fx.shine(x,1.814,.398,ready?1.846:.817,ready?0x3fff83:0xffffcb,t)
            }
          }else if(id==='beat'){
            this.get('lamp').put(x,2.103,-.335,(o.delivered?1.134:1)*pulse,rot)
            if(!o.off){
              const close=d<.26
              this.get(close?'green':'hoop').put(x,2.146,.219,clamp(1.034+d*.957,.937,2.28),[0,yaw,0])
              this.get('rim').put(x,2.146,.223,1.067,[0,yaw,0])
            }
            if(o.delivered)fx.shine(x,2.124,.447,2.105,0xffce66,t)
          }else if(id==='vault'){
            if(!o.off){
              const retreat=ramp(3.742,.194,x)
              const depth=-.137-1.778*retreat
              const scale=1.084+.031*retreat
              this.get('gold').put(x,y,depth,scale,[0,yaw-.252,0])
              this.get('heart').put(x,o.high?1.999:6.107,depth,scale,[0,yaw-.252,0])
            }else if(x> -4&&o.delivered)fx.shine(x,y,-1.129,2.314*ramp(-4,0,x),0xffdd66,t)
          }else if(!o.off){
            if(id==='storm'){
              if(o.thunder){
                this.get('thunder').put(x,5.194,0,.94,rot)
                fx.weather(x,5.147,d,t)
              }else{
                ocean.letter.put(x,2.073,0,1.813,rot)
                fx.shine(x,2.073,-.411,.777,0xffffdf,t)
              }
            }else{
              const key={breeze:'pink',mill:'wheat',cloud:'star',moon:'star',dive:'clam',frost:'star'}[id]
              if(id==='mill')rot[2]+=.332
              this.get(key).put(x,y,.32,(id==='frost'?.615:.849)*pulse,rot)
              fx.shine(x,y,-.342,1.381,key==='pink'?0xff6ba5:key==='clam'?0x60ffff:0xffd642,t+o.id)
              if(id==='moon'&&abs(x)<9)fx.orbit(x,y,t)
            }
          }
        }
      }
    }
    for(const b of Object.values(this.batches))b.flush()
  }
}
