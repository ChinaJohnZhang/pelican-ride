import {Model,paint,artTwo,brass,gold,bronze,rim,cream,white,leather,thread,steel} from './brdf.js'
import {loftXYZ,sweep,plume,sides,axisZ} from './sculpt.js'
import {group,surface} from './mesh.js'
import {PI,TAU,sin,cos,abs,max,min,lerp,ramp,clamp} from './math.js'

const ink=paint(0x13304b,.758,'cloth'),blue=paint(0x12679c,.349),red=paint(0xd32b24,.49,'cloth')
const sun=paint(0xffb71d,.34,'satin',.11),lemon=paint(0xffda33,.41,'satin',.155)
const creamBand=paint(0xfff2ce,.693,'cloth')
const axisX=[0,PI*.5,0]
const oval=(b,mat,rows,seg=38)=>{
  loftXYZ(b,mat,'y',rows.map(([y,x,w,z])=>[y,x,0,w,z??w]),seg,2)
}
function piping(b,mat,point,r=.012,a=0,z=TAU,segments=36){
  const closed=a===0&&z===TAU,pts=[]
  for(let i=0;i<segments+(closed?0:1);i++)pts.push(point(lerp(a,z,i/segments)))
  b.pipe(mat,pts,r,segments,6,closed)
}
function loop(b,mat,x,y,w,d,r=.017){
  piping(b,mat,a=>[x+w*cos(a),y,-d*sin(a)],r)
}
function stitch(b,mat,x,y,w,d,r=.006,count=42){
  for(let i=0;i<count;i++){
    const a=TAU*i/count,z=TAU*(i+.537)/count
    b.rod(mat,[x+w*cos(a),y,-d*sin(a)],[x+w*cos(z),y,-d*sin(z)],r,r,4)
  }
}
function badge(b,mat,p,radius,tilt=0){
  const [x,y,z]=p
  const v=(i,t)=>{
    const a=i*PI*.2+tilt
    const r=(i%2?.489:1)*t*radius
    return [x+r*sin(a),y+r*cos(a),z+.029*(1-t)]
  }
  b.add(surface(10,3,(u,t,i)=>v(i,t),false,true),mat)
}
function souwester(b){
  const petrol=paint(0x108375,.44,'rubber')
  const shadow=paint(0x9e441a,.542)
  const arc=(a,r,lower=0)=>{
    const l=cos(a),q=.5-.5*l
    const x=-.089+(.554+.243*r+.139*r*q)*l
    return [x,.369-.09*r-.181*r*q*q+.043*r*cos(3*a)+lower,-(.526+.243*r)*sin(a)]
  }
  b.add(surface(42,5,(u,v)=>arc(TAU*u,v),true,true),sun)
  b.add(surface(42,3,(u,v)=>arc(TAU*u,v,-.031),false,true),paint(0xe5830a,.607))
  piping(b,sun,a=>arc(a,1,-.012),.022)
  piping(b,lemon,a=>arc(a,.93,.003),.009)
  oval(b,sun,[[.321,-.092,.548,.523],[.372,-.091,.63,.612],[.52,-.105,.559,.541],[.663,-.124,.416,.405],[.743,-.128,.273,.256],[.78,-.113,.095,.088],[.781,-.11,.001]])
  oval(b,petrol,[[.349,-.085,.615,.601],[.37,-.091,.64,.619],[.425,-.099,.622,.597],[.46,-.102,.596,.582]])
  loop(b,lemon,-.103,.47,.586,.578,.014)
  for(let i=0;i<6;i++){
    const a=i*TAU/6+.42,c=cos(a),s=sin(a)
    sweep(b,lemon,[[.578*c-.105,.478,.568*s,.008],[.535*c-.107,.555,.51*s,.009],[.342*c-.126,.711,.329*s,.008],[.102*c-.12,.778,.092*s,.004]],11,5)
  }
  b.egg(petrol,-.11,.783,0,.083,.03,.079,null,14)
  for(const s of sides){
    b.cyl(brass,-.123,.535,s*.528,.057,.057,.02,axisZ,16)
    b.cyl(shadow,-.123,.541,s*.54,.034,.034,.019,axisZ,12)
    b.cyl(petrol,.148,.467,s*.543,.084,.084,.015,[1.19*s,.47,0],15)
    b.egg(lemon,.155,.463,s*.558,.043,.046,.023,null,12)
  }
  b.cyl(gold,.53,.421,0,.091,.09,.041,[0,1.06,-1.16,'ZYX'],15)
}
// Anchor emblem with a stock, flukes and raised gold stitching.
function anchor(b,x,y,z,size=1){
  const p=(a,c,d=0)=>[x+.019*size,y+c*size,z+a*size]
  b.ring(gold,x+.018*size,y+.096*size,z,.034*size,.012*size,axisX,16,6)
  b.rod(gold,p(0,.064),p(0,-.099),.014*size,.014*size,7)
  b.rod(brass,p(-.061,.018),p(.061,.018),.013*size,.013*size,6)
  for(const s of sides){
    sweep(b,gold,[[...p(0,-.096),.019*size],[...p(.071*s,-.063),.017*size],[...p(.107*s,-.022),.013*size],[...p(.113*s,-.007),.001]],8,6)
    b.rod(gold,p(s*.071,-.037),p(.113*s,-.007),.013*size,.002,6)
  }
}
function captain(b){
  const peak=paint(0x132039,.254,'hide')
  const cloth=paint(0xfff9ed,.65,'cloth')
  const brim=(a,r,k=0)=>{
    const power=cos(a),x=.482*power-.039+.429*r*power*power
    return [x,.379-.096*r+.036*cos(a*2)+k,.597*sin(a)]
  }
  const pt=(u,v)=>brim((u-.5)*PI,v)
  b.add(surface(32,6,pt),peak)
  b.add(surface(32,3,(u,v)=>brim((u-.5)*PI,v,-.034),true),rim)
  piping(b,peak,a=>brim(a,1,-.016),.023,-PI*.5,PI*.5,30)
  piping(b,gold,a=>brim(a,.937,-.005),.01,-1.43,1.43,32)
  oval(b,cloth,[[.423,-.071,.606,.574],[.51,-.05,.653,.677],
    [.629,-.032,.743,.771],[.72,-.037,.735,.757],[.807,-.012,.572,.626],
    [.892,.06,.347,.382],[.919,.081,.144,.176],[.919,.101,.003]],42)
  for(let j=0;j<b.p.length;j+=3){
    if(b.p[j+1]<.493)continue
    b.p[j+1]+=.204*b.p[j]*ramp(.502,.614,b.p[j+1])
    b.n[j]-=.14
  }
  oval(b,ink,[[.313,-.08,.566,.545],[.352,-.082,.621,.606],[.513,-.073,.637,.63],[.539,-.074,.596,.592]])
  loop(b,gold,-.082,.347,.61,.603,.012)
  loop(b,brass,-.073,.529,.641,.658,.011)
  stitch(b,thread,-.074,.384,.624,.62,.0048,51)
  for(const s of sides){
    const rope=(offset)=>Array.from({length:13},(_,i)=>{
      const u=i/12,k=u*1.352
      return [.656*cos(k)-.073,.43+.047*u*u+offset,s*.641*sin(k)]
    })
    b.pipe(gold,rope(-.015),.017,21,7)
    b.pipe(brass,rope(.016),.015,21,7)
    b.cyl(gold,.067,.453,s*.635,.063,.063,.043,axisZ,14)
    b.egg(bronze,.067,.452,.663*s,.027,.027,.015,null,9)
  }
  b.egg(gold,.671,.675,0,.074,.194,.192,[0,0,-.121],18)
  b.egg(ink,.693,.675,0,.073,.17,.168,[0,0,-.121],17)
  anchor(b,.756,.659,0,1.033)
  for(const s of sides)for(let i=0;i<3;i++){
    const z=.222+i*.047
    b.egg(brass,.648-.027*i,.627+i*.023,s*z,.031,.022,.053,[s*.432,0,.43],8)
  }
}
function straw(b){
  const weave=paint(0xf4bc62,.776,'straw')
  const dark=paint(0xb96429,.78,'straw')
  const detail=paint(0xffe29e,.71,'wool')
  const brim=(a,f,k=0)=>{
    const edge=.483+f*.447
    return [-.099+edge*cos(a)*1.102,.414-.106*f+.116*f*f+.047*sin(a*3+.031)*f+k,edge*sin(a)]
  }
  b.add(surface(52,8,(u,v)=>brim(u*TAU,v),false,true),weave)
  b.add(surface(52,5,(u,v)=>brim(u*TAU,v,-.036),true,true),paint(0xd58738,.78,'straw'))
  for(let i=1;i<=7;i++){
    const f=i/7
    piping(b,i%2?detail:dark,a=>brim(a,f),i===7?.023:.006)
    if(i%2)piping(b,dark,a=>brim(a,f,-.035),.007)
  }
  oval(b,weave,[[.363,-.096,.604,.587],[.442,-.104,.624,.59],[.634,-.118,.534,.493],[.754,-.116,.408,.382],[.816,-.111,.187,.162],[.819,-.11,.009,.009]])
  loop(b,detail,-.114,.706,.469,.436,.008)
  loop(b,dark,-.111,.746,.413,.404,.005)
  oval(b,red,[[.371,-.106,.633,.607],[.434,-.095,.631,.612],[.519,-.106,.598,.576]])
  loop(b,leather,-.099,.398,.629,.611,.008)
  loop(b,gold,-.105,.524,.588,.574,.009)
  const leaf=paint(0x038465,.549,'down')
  for(let i=0;i<3;i++){
    b.egg(leaf,-.24+.223*i,.558+.039*sin(i*2),.584,.157,.057,.034,[0,.209,i===0?-.13:.77],10)
  }
  for(let j=0;j<6;j++){
    const u=j*TAU/6
    b.egg(j%2?paint(0xff5146,.546):paint(0xfe345d,.591),.054+.108*cos(u),.534+.104*sin(u),.632,.131,.097,.043,[-.152,.179,u-.136],13)
  }
  b.egg(sun,.054,.534,.677,.092,.093,.051,.189,13)
  for(let j=0;j<8;j++)b.egg(lemon,.054+.059*cos(j*PI*.25),.534+.059*sin(j*PI*.25),.713,.02,.02,.019,null,6)
}


function painter(b){
  const wine=paint(0x771439,.868,'wool')
  const scarlet=paint(0xef1d46,.774,'wool')
  oval(b,scarlet,[[.338,-.139,.567,.57],[.371,-.138,.672,.651],[.463,-.154,.738,.706],
    [.579,-.152,.688,.696],[.715,-.097,.45,.437],[.756,-.077,.211,.193],[.744,-.065,.049,.013]])
  for(let j=0;j<b.p.length;j+=3){
    const x=b.p[j],z=b.p[j+2],u=Math.atan2(x+.122,z)
    const f=ramp(.384,.548,b.p[j+1])
    b.p[j+1]+=f*(.092*x-.164*z+.018*cos(9*u))
    b.p[j]+=f*.043*sin(5*u)
    b.p[j+2]+=f*(.081+.027*sin(7*u))
  }
  oval(b,wine,[[.31,-.08,.573,.56],[.34,-.09,.605,.595],[.412,-.11,.639,.626]])
  stitch(b,paint(0xffad7e,.724,'cloth'),-.093,.345,.603,.598,.006,54)
  sweep(b,wine,[[-.063,.716,.024,.046],[-.085,.795,.019,.038],[-.139,.852,.034,.031],[-.187,.854,.058,.024]],11,7)
  // A pencil tucked behind the ear.
  const xy=t=>[-.79+.798*t,.074+.427*t,.444+.203*t]
  b.rod(sun,xy(.186),xy(.92),.044,.044,8)
  b.rod(apricotWood,xy(.92),xy(1.038),.044,.011,8)
  b.rod(ink,xy(1.038),xy(1.078),.012,.001,8)
  b.rod(steel,xy(.112),xy(.227),.05,.05,10)
  b.rod(paint(0xff9287,.738,'rubber'),xy(.025),xy(.12),.042,.045,10)
  b.cyl(brass,.067,.48,.704,.081,.081,.023,axisZ,16)
  b.cyl(ink,.067,.48,.721,.066,.066,.024,axisZ,16)
  badge(b,gold,[.062,.479,.741],.055,-.124)
}
const apricotWood=paint(0xffbd76,.776,'timber')
function regalia(b){
  const blue=paint(0x195fda,.143,'satin',.137),fuchsia=paint(0xef125d,.109,'satin',.131)
  const purple=paint(0x6f1f86,.82,'wool')
  const x0=-.114
  oval(b,purple,[[.371,x0,.55],[.499,x0,.538],[.638,x0,.484],[.714,x0,.366],[.784,x0,.156],[.787,x0,.01]])
  const points=8
  const crown=(a,t,offset=0)=>{
    const s=cos(points*a)
    const peak=1-Math.pow(.5-.5*s,.316)
    const y=lerp(.396,.661+.384*peak,t)
    const r=.553+t*(.051+.079*peak)+offset
    return [x0+r*cos(a),y,r*sin(a)]
  }
  b.add(surface(96,5,(u,v)=>crown(TAU*u,v),true,true),gold)
  b.add(surface(96,2,(u,v)=>crown(TAU*u,v,-.032),false,true),bronze)
  piping(b,brass,a=>crown(a,1),.019,0,TAU,96)
  oval(b,leather,[[.375,x0,.592],[.42,x0,.593],[.523,x0,.572]])
  loop(b,brass,x0,.385,.59,.59,.029)
  loop(b,gold,x0,.52,.584,.584,.024)
  for(let i=0;i<points;i++){
    const a=i*TAU/points
    b.egg(gold,...crown(a,1),.058,.061,.058,null,12)
    const dir=a-Math.PI*.5
    const key=i%2===0,k=key?.132:.079
    const jewel=(mat,r,w,d)=>{
      b.egg(mat,x0+cos(a)*r,.652,sin(a)*r,w,w*1.104,d,[0,-dir,.756,'YXZ'],8)
    }
    jewel(bronze,.593,k*1.113,.046)
    jewel(gold,.625,k,.051)
    jewel(key?blue:fuchsia,.649,k*.762,.061)
    const t=a+PI/points
    b.egg(creamBand,x0+.598*cos(t),.452,.598*sin(t),.031,.033,.036,null,8)
    b.egg(white,x0+.694*cos(a)-.023*sin(a),.683,.694*sin(a)+.023*cos(a),.019,.021,.018,null,7)
    for(let j=-1;j<=1;j++){
      const angle=a+j*.18
      b.egg(key?fuchsia:blue,x0+.601*cos(angle),.45,.601*sin(angle),.033,.033,.032,null,8)
    }
  }
}

// Finishes for the later ports. Build only the piece that is being worn.
const teal=paint(0x007b86,.33,'satin')
const ruby=paint(0xe61542,.113,'glass',.21)
const starGlass=paint(0x20ebff,.142,'glass',.38)
const ivory=paint(0xfff4dd,.812,'wool')
const rose=paint(0xfa588b,.691,'cloth')
function band(b,color,height=.456,x=-.09){
  oval(b,color,[[.326,x,.592,.577],[.364,x,.624,.608],[height,x,.6,.594]])
  loop(b,brass,x,.35,.616,.61,.011)
  loop(b,gold,x,height,.606,.594,.016)
}
function cameo(b,x,y,z,size,shape,face=false){
  const p=face?axisX:null,delta=face?[1,0]:[0,1]
  for(const [c,k,d] of [[bronze,1.05,0],[gold,.987,.041],[ink,.782,.092],[shape,.674,.168]]){
    const w=k*size
    b.egg(c,x+delta[0]*size*d,y,z+delta[1]*size*d,w,w*1.06,size*.4,p,c===shape?8:15)
  }
  b.egg(white,x+size*(face?.494:-.22),y+size*.297,z+size*(face?.184:.501),size*.133,size*.144,size*.133,null,7)
}
function chef(b){
  const linen=paint(0xfff8ec,.797,'cloth')
  oval(b,linen,[[.328,-.085,.553],[.424,-.098,.629],[.65,-.116,.59],[.822,-.144,.55],[.926,-.15,.306],[.968,-.16,.022]])
  // A fluted toque rolled into seven soft lobes.
  for(let j=0;j<7;j++){
    const a=j*TAU/7+.18,c=cos(a),s=sin(a)
    const x=-.147+c*.469
    b.egg(linen,x,.89+.055*c,.45*s,.324,.298+.024*s,.333,.135,17)
    for(const i of [-1,0,1]){
      const t=a+i*.203
      b.egg(linen,-.105+.587*cos(t),.566,.571*sin(t),.032,.176,.036,-.122*c,9)
    }
  }
  b.egg(linen,-.138,1.019,.028,.522,.281,.49,.036,19)
  band(b,red,.472)
  stitch(b,thread,-.087,.411,.621,.609,.0062,43)
  // Crossed kitchen implements through a brass napkin ring.
  for(const s of sides){
    const line=t=>[-.148+s*.141*t,.545+.158*t,.643+.009*s]
    b.rod(gold,line(-1),line(1),.016,.014,8,true)
    if(s>0)b.egg(gold,...line(1.2),.044,.071,.017,-.66,10)
    else{
      b.egg(brass,...line(.85),.041,.036,.019,.65,10)
      for(let i=-1;i<=1;i++){
        const t=line(.91)
        t[0]+=i*.025;t[1]+=i*.024
        b.rod(gold,t,[t[0]-.056,t[1]+.066,t[2]],.012,.009,5)
      }
    }
  }
  b.ring(brass,-.147,.536,.651,.108,.017,null,21,6)
}
function diver(b){
  const midnight=paint(0x064367,.366,'rubber'),patina=paint(0x2798ac,.21,'metal')
  oval(b,midnight,[[.281,-.09,.546],[.376,-.092,.639],[.49,-.103,.607],[.689,-.119,.467],[.81,-.127,.266],[.838,-.143,.021]])
  band(b,patina,.47)
  for(let j=0;j<4;j++){
    const a=j*PI*.5
    sweep(b,brass,[[.596*cos(a)-.083,.448,.599*sin(a),.023],[.56*cos(a)-.11,.56,.56*sin(a),.021],[.387*cos(a)-.12,.744,.381*sin(a),.019],[-.143,.836,0,.021]],16,6)
  }
  for(const s of sides){
    b.cyl(bronze,-.362,.372,.577*s,.161,.176,.11,axisZ,20)
    b.cyl(gold,-.362,.372,.644*s,.135,.143,.054,axisZ,21)
    b.cyl(teal,-.362,.372,.681*s,.106,.116,.036,axisZ,19)
    for(let i=-1;i<=1;i++)b.box(midnight,-.362,.374+i*.047,.699*s,i?.128:.166,.023,.013,0,.006)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      b.egg(cream,-.362+.145*cos(a),.372+.145*sin(a),s*.666,.014,.014,.013,null,6)
    }
    for(let i=0;i<3;i++)b.egg(gold,.083+i*.088,.415,s*(.584-.041*i),.019,.019,.019,null,7)
  }
  b.cyl(bronze,.414,.637,0,.21,.234,.196,[0,0,-1.345],22)
  b.cyl(midnight,.548,.666,0,.191,.21,.11,[0,0,-1.345],22)
  b.ring(gold,.592,.681,0,.191,.037,[0,1.57,.226,'ZYX'],28,9)
  b.egg(paint(0xd4ffff,.157,'glass',.89),.606,.686,0,.086,.177,.177,.221,16)
  b.egg(white,.657,.76,.041,.037,.032,.057,.217,11)
  // Air hose with a coral tip.
  const hose=[[-.532,.331,-.327],[-.854,.302,-.412],[-.916,.65,-.363],[-.939,1.06,-.361],[-.886,1.121,-.35]]
  b.pipe(teal,hose,.071,25,8)
  b.rod(red,[-.936,1.05,-.361],[-.91,1.185,-.35],.09,.101,15)
  b.rod(gold,[-.919,1.14,-.353],[-.917,1.157,-.351],.1,.1,15)
}
function magic(b){
  const black=paint(0x211947,.54,'wool'),amethyst=paint(0x7b2fca,.377)
  oval(b,black,[[.302,-.086,.536],[.333,-.1,.81,.787],[.361,-.116,.856,.817],[.384,-.11,.693],[.388,-.096,.553],[.469,-.122,.545],[.92,-.183,.563],[1.143,-.203,.621],[1.181,-.205,.598],[1.195,-.205,.03]])
  loop(b,gold,-.113,.358,.854,.825,.018)
  loop(b,amethyst,-.204,1.151,.627,.633,.024)
  oval(b,amethyst,[[.396,-.097,.579],[.485,-.116,.578],[.586,-.138,.562]])
  loop(b,gold,-.134,.588,.562,.562,.011)
  for(let i=0;i<8;i++)badge(b,i%3?gold:cream,[.233-.105*i,.824+.139*sin(i*1.9),.552-.012*(i-3)**2],i%2?.039:.063,i*.796)
  for(const s of sides) b.egg(ruby,-.027+.133*s,.501,.587,.166,.118,.067,.131*s,14)
  cameo(b,-.029,.501,.641,.079,lemon)
  plume(b,white,[[-.26,.471,.523,.022,.034],[-.58,.751,.54,.118,.047],[-.839,1.08,.481,.128,.057],[-1.074,1.19,.41,.001,.001]],{line:true,steps:19})
  b.egg(gold,-.384,.524,.543,.063,.087,.048,.571,10)
}
function garland(b){
  const leaf=paint(0x26a260,.516,'cloth'),petals=[rose,ivory,paint(0xeb2446,.714),paint(0xff9aa4,.659)]
  loop(b,leaf,-.11,.396,.567,.592,.071)
  for(let j=0;j<12;j++){
    const t=j*TAU/12+.161
    const x=-.095+.607*cos(t),y=.435+.04*cos(3*t),z=.608*sin(t)
    const k=1+.25*sin(j*3.764)
    for(let i=0;i<3;i++){
      const a=t+i*1.19
      b.egg(leaf,x+.129*cos(a),y+.073,z+.125*sin(a),.165,.069,.084,[.19,-a,.738],9)
    }
    for(let i=0;i<5;i++){
      const a=i*TAU/5+.32*j,dx=.089*k*cos(a),dy=.101*k*sin(a)
      b.egg(petals[j%4],x+cos(t)*(.064+dy*.46)-dx*sin(t),y+dy*.91,z+sin(t)*(.064+dy*.46)+dx*cos(t),.107*k,.061*k,.089*k,[.071,-t,a],11)
    }
    b.egg(lemon,x+.129*cos(t),y+.051,z+.129*sin(t),.069*k,.079*k,.072*k,null,10)
  }
  for(const s of sides){
    sweep(b,rose,[[-.636,.423,.275,.079],[-.98,.414+.228*s,.286,.086],[-1.246,.355+.273*s,.307,.018]],13,7,.426)
    b.egg(rose,-.769,.398+s*.094,.294,.217,.106,.076,s*-.381,15)
  }
  cameo(b,-.637,.408,.517,.094,lemon)
}
function rabbit(b){
  const snow=paint(0xffffff,.823,'wool'),mist=paint(0x83cdfa,.714,'cloth')
  oval(b,snow,[[.284,-.102,.556],[.407,-.101,.628],[.601,-.117,.521],[.741,-.141,.387],[.787,-.148,.01]])
  band(b,mist,.442)
  for(const s of sides){
    const r=[.319*s,.161*s,s>0?.326:-.052]
    const x=s>0?-.315:.096,z=s*.297
    b.egg(snow,x,.941,z,.162,.499,.144,r,21)
    b.egg(rose,x+.126,.988,z+.034*s,.072,.356,.091,r,17)
    b.egg(snow,-.386,.239,.573*s,.215,.224,.144,-.289,16)
    b.egg(mist,-.386,.257,.698*s,.151,.138,.053,-.285,14)
    if(s>0)badge(b,cream,[-.387,.271,.759],.107,.29)
    b.egg(mist,.263,.477,.486*s,.074,.071,.073,0,11)
  }
  b.egg(gold,.507,.489,0,.046,.105,.115,null,14)
  b.egg(ink,.535,.49,0,.04,.087,.09,null,12)
  b.egg(lemon,.567,.49,0,.028,.057,.059,null,12)
}
function buccaneer(b){
  const felt=paint(0x211c25,.749,'wool')
  oval(b,felt,[[.338,-.105,.579],[.41,-.105,.603],[.724,-.101,.541],[.861,-.096,.33],[.916,-.093,.011]])
  band(b,red,.473)
  const brim=(a,v,k=0)=>{
    const l=.5-.5*cos(3*a-.37)
    const w=.497+.554*v+.091*v*l-.292*v*v*(1-l)
    return [-.127+cos(a)*w,.395+v*v*(.637-.537*l)+k,.957*w*sin(a)]
  }
  b.add(surface(68,8,(u,v)=>brim(TAU*u,v)),felt)
  b.add(surface(68,5,(u,v)=>brim(TAU*u,v,-.041),true),ink)
  piping(b,brass,a=>brim(a,1,-.019),.027,0,TAU,72)
  piping(b,gold,a=>brim(a,.926,-.04),.009,0,TAU,72)
  const base=[-.349,.444,.713,.016,.016]
  plume(b,red,[base,[-.506,.872,.64,.126,.046],[-.793,1.184,.562,.145,.054],[-1.094,1.228,.417,.001,.002]],{steps:19,line:true})
  // Crossed silver keys with a pearl.
  for(const s of sides){
    const k=y=>[.629+.092*y,.732+y,.081+s*y*1.083]
    b.rod(brass,k(-.116),k(.099),.024,.021,8,true)
    b.ring(gold,...k(.126),.036,.015,axisX,11,5)
  }
  cameo(b,.649,.761,.071,.087,ivory,true)
}


function snowCap(b){
  const fleece=paint(0xffe4b6,.897,'wool')
  const knit=paint(0x126997,.795,'cloth')
  oval(b,knit,[[.213,-.128,.575],[.472,-.129,.668],[.708,-.134,.61],[.873,-.111,.389],[.947,-.151,.076],[.95,-.15,.002]])
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    sweep(b,teal,[[.667*cos(a)-.136,.467,.667*sin(a),.016],[.598*cos(a)-.121,.733,.6*sin(a),.011],[.392*cos(a)-.123,.865,.399*sin(a),.012],[-.15,.941,0,.003]],13,6)
  }
  for(const s of sides){
    b.egg(knit,-.378,.186,.575*s,.281,.343,.149,-.197,17)
    b.egg(fleece,-.408,.155,.651*s,.244,.281,.158,-.23,15)
    for(let i=0;i<9;i++){
      const t=i*TAU/9
      b.egg(fleece,-.405+.185*cos(t),.142+.176*sin(t),.688*s,.075,.128,.08,-.164,9)
    }
    b.egg(red,-.392,.214,s*.79,.062,.058,.036,.18,10)
    b.pipe(creamBand,[[-.389,.19,s*.81],[-.41,-.041,.749*s],[-.497,-.296,.683*s]],.018,12,6)
    b.egg(red,-.501,-.296,s*.688,.078,.086,.071,.032,13)
  }
  for(let i=-5;i<=5;i++){
    const t=i*.249
    b.egg(fleece,.665*cos(t)-.115,.459,.614*sin(t),.153,.187,.164,.092,12)
  }
  b.egg(fleece,-.19,.986,0,.177,.172,.17,.024,16)
  cameo(b,.689,.482,0,.128,starGlass,true)
}
function aurora(b){
  const jade=paint(0x108974,.38,'metal')
  const emerald=paint(0x0afea3,.182,'glass',.368)
  oval(b,jade,[[.327,-.104,.545],[.42,-.09,.584],[.526,-.13,.536],[.66,-.176,.359],[.723,-.181,.002]])
  band(b,teal,.422)
  for(const s of sides){
    for(let j=0;j<4;j++){
      const y=.39+.086*j,x=-.923+.134*j,z=s*(.511-.035*j)
      sweep(b,j%2?emerald:starGlass,[[-.187,.408,z,.058],[-.5,.462+j*.06,z+.113*s,.112],[x,y+.185,z+.07*s,.096],[x-.272,y+.358+.069*j,z,.002]],16,7,.75)
      sweep(b,gold,[[-.18,.399,z,.016],[-.543,.443+j*.072,z+s*.213,.013],[x,y+.196,z+s*.169,.009],[x-.272,y+.358+.069*j,z,.003]],15,5)
    }
    for(let j=0;j<4;j++){
      const a=j*.286+.121,x=.618*cos(a)-.109,z=.622*sin(a)*s
      const h=.312-.061*j
      b.egg(gold,x,.42+h*.482,z,.054,h*.571,.082,[s*.321,0,.151],12)
      b.egg(emerald,x+.017,.437+h*.582,z+.042*s,.047,h*.476,.071,[s*.321,0,.151],7)
    }
    cameo(b,-.19,.407,.646*s,.132,emerald)
  }
  cameo(b,.533,.562,0,.162,starGlass,true)
  b.egg(white,.504,.787,0,.046,.074,.052,0,9)
}
function knight(b){
  const silver=paint(0x7998be,.258,'metal'),burgundy=paint(0xbf1240,.702,'down')
  oval(b,silver,[[.284,-.125,.569],[.372,-.118,.653],[.532,-.121,.617],[.742,-.122,.464],[.891,-.126,.239],[.916,-.117,.029]])
  band(b,bronze,.408)
  for(const s of sides){
    b.egg(silver,-.408,.226,.53*s,.298,.267,.153,.091,17)
    b.ring(brass,-.389,.293,s*.661,.148,.023,null,22,6)
    b.egg(gold,-.398,.289,s*.667,.132,.122,.046,0,16)
    b.egg(ruby,-.398,.29,s*.696,.084,.081,.061,0,9)
    // The visor sits high, clear of the moving eyes.
    sweep(b,silver,[[-.37,.296,.642*s,.068],[.157,.448,.627*s,.14],[.532,.589,.397*s,.15],[.677,.594,0,.165]],20,9)
    for(const k of [-1,1])sweep(b,gold,[[-.349,.289+k*.043,.674*s,.02],[.161,.449+k*.119,.69*s,.017],[.542,.592+k*.138,.442*s,.018],[.761,.595+k*.146,0,.021]],17,6)
    for(let j=0;j<5;j++){
      const a=.216+j*.219
      b.egg(ink,-.075+.877*cos(a),.59-.086*j*j/16,.795*s*sin(a),.033,.087,.031,.066,8)
    }
  }
  sweep(b,gold,[[.559,.486,0,.035],[.252,.818,0,.039],[-.18,.927,0,.046],[-.739,.519,0,.025]],22,7)
  b.cyl(brass,-.17,.918,0,.108,.136,.114,null,19)
  for(let j=0;j<5;j++){
    const z=(j-2)*.059
    plume(b,j%2?ruby:burgundy,[[-.112,.853,z,.036,.035],[-.244,1.109,z,.147,.08],[-.619,1.18+.034*j,z*1.3,.166,.085],[-.971,1.032+.036*j,z,.137,.059],[-1.233,.687+.075*j,z,.001,.001]],{steps:16,line:j===4})
  }
}
function skyLord(b,imperial=false){
  const blue=paint(0x185fb4,.318,'cloth'),lapis=paint(0x134181,.207,'metal')
  const scarlet=paint(0xc02232,.446,'cloth')
  const inner=imperial?scarlet:blue
  oval(b,inner,[[.334,-.119,.589],[.435,-.121,.589],[.572,-.121,.506],[.688,-.128,.392],[.768,-.131,.012]])
  band(b,imperial?lapis:gold,.472)
  for(const s of sides){
    for(let j=0;j<(imperial?7:5);j++){
      const h=.44+j*(imperial?.121:.117)
      const x=-1.177+j*(imperial?.101:.078)
      const z=s*(.656-.012*j)
      const pl=(material,taper,offset)=>{
        const m=z+s*offset
        plume(b,material,[[.055,.411,m,.016,.036],[-.237,.466+j*.036,m+s*.047,.113*taper,.036],[-.612+.075*j,h-.041,m+s*.081,.115*taper,.067],[x+.186,h-.041,m+s*.057,.079*taper,.044],[x,h+.034,m,.001,.001]],{steps:16,line:j===4})
      }
      pl(imperial?bronze:gold,1.11,.008)
      pl(imperial?gold:ivory,.841,.026)
    }
    for(let j=0;j<6;j++){
      const a=.187+.207*j
      b.egg(gold,-.085+.579*cos(a),.542,.593*s*sin(a),.066,.128,.058,[s*.392,.16,-.476],12)
      b.egg(imperial?ruby:starGlass,-.071+.612*cos(a),.49,.638*s*sin(a),.041,.053,.052,.214,9)
    }
    cameo(b,.028,.44,s*.712,.153,imperial?ruby:starGlass)
  }
  if(imperial){
    for(let j=-2;j<=2;j++){
      const y=.883+.143*(2-abs(j))
      const z=.187*j
      b.rod(brass,[.197,.538,.695*z],[.06,y,z],.126,.021,9)
      b.egg(gold,.069,y,z,.054,.119,.072,-.046,9)
      b.egg(lapis,.151,y-.182,z,.079,.128,.063,.319,9)
    }
    b.egg(ruby,.134,1.064,0,.096,.172,.082,.191,9)
  }
  cameo(b,.541,.559,0,imperial?.205:.152,imperial?ruby:starGlass,true)
  b.egg(gold,.538,.773,0,.056,.125,.058,.105,9)
}
const designers=[null,souwester,captain,straw,painter,regalia,chef,diver,magic,garland,rabbit,buccaneer,snowCap,aurora,knight,skyLord,b=>skyLord(b,true)]

export function accessory(parent,style){
  const b=new Model(),node=group(parent)
  designers[style](b)
  b.build(node,0,0,0,artTwo)
  return node
}
