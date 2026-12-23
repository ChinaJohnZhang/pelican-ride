import {Model,paint,artTwo,gold,bronze,white,cream,coral,flame} from './brdf.js'
import {sides,axisZ,plume,sweep,loftXYZ} from './sculpt.js'
import {PI,TAU,sin,cos,abs,lerp} from './math.js'

const velvet=paint(0x50202c,.467,'wool')
const blush=paint(0xff8496,.681,'down')
const nose=paint(0x231527,.435,'hide')
const caramel=paint(0xc45123,.563,'down')
const lemon=paint(0xffdf49,.262,'satin',.17)
const pink=paint(0xef3971,.351,'cloth',.187)
const red=paint(0xd7112a,.576,'wool')
const cyan=paint(0x3ffff2,.343,'glass',.277)
const jade=paint(0x04aa94,.365,'glass',.154)
const night=paint(0x3f307b,.473,'down')
const milk=paint(0xffecc8,.709,'down')
const star=paint(0xfff5a1,.201,'satin',.719)
const sky=paint(0x5fcffb,.27,'glass',.287)
const spectrum=[0xff4578,0xff841a,0xffef5d,0x6cffab,0x26c6ef,0x7c64ff,0xff83ec].map(c=>paint(c,.336,'satin',.21))
function twinkle(b,c,x,y,z,r){
  b.egg(c,x,y,z,r,r*.245,r*.363,null,8)
  b.egg(c,x,y,z,r*.239,r,r*.36,null,8)
}
function grin(b,x,y,z,k=.056){
  b.pipe(nose,[[x-.011,y+.01,z-k],[x,y-.012,z],[x-.011,y+.01,z+k]],.009,9,5)
}
function petal(b,x,y,z,r,col=pink){
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    b.egg(col,x+.572*r*cos(a),y+.572*r*sin(a),z,.519*r,.424*r,.283*r,a,9)
  }
  b.egg(lemon,x,y,z+.025,.381*r,.381*r,.296*r,null,9)
}
function panda(b,c,a){
  // A dark mask with cream eyebrows, little charcoal paws and a banded tail.
  b.egg(c,-.173,-.083,0,.292,.279,.268,-.132,18)
  b.egg(velvet,-.09,-.193,0,.251,.199,.26,.153,18)
  b.egg(c,.032,.058,0,.374,.326,.391,-.055,24)
  for(const s of sides){
    b.egg(milk,-.037,.291,.264*s,.141,.154,.138,-.068,14)
    b.egg(caramel,.016,.296,.285*s,.106,.124,.109,-.149,11)
    b.egg(velvet,.084,.306,.279*s,.061,.085,.094,-.101,11)
    b.egg(milk,.264,-.004,.202*s,.119,.157,.17,[s*-.16,-s*.525,.12],15)
    b.egg(velvet,.343,.058,.186*s,.052,.103,.141,[s*.321,-s*.478,0],14)
    b.egg(milk,.308,.232,.151*s,.039,.047,.081,[-s*.303,-s*.45,.409],12)
    b.egg(blush,.343,.005,.284*s,.028,.027,.056,[0,-s*.432,.012],10)
    b.egg(velvet,.112,-.228,.166*s,.084,.153,.088,.724,12)
    b.egg(velvet,-.233,-.299,.142*s,.111,.094,.092,.198,12)
  }
  b.egg(cream,.358,-.007,0,.092,.091,.141,.111,14)
  b.egg(nose,.44,.017,0,.033,.032,.045,.095,10)
  grin(b,.452,-.051,0,.036)
  b.ring(jade,-.083,-.16,0,.271,.023,[1.61,-.024,.36],18,6)
  b.egg(gold,.236,-.192,.041,.06,.057,.051,null,11)
  return [.389,.093,.164,.067]
}
function sugar(b,c,a){
  b.egg(c,-.136,-.141,0,.268,.266,.239,-.437,18)
  b.egg(milk,.052,-.172,0,.141,.216,.172,.32,12)
  b.egg(c,.016,.09,0,.331,.295,.315,.014,22)
  for(const s of sides){
    sweep(b,c,[[-.072,.196,s*.144,.138],[-.121,.39,s*.204,.137],[-.199,.655,s*.344,.004]],14,12)
    sweep(b,blush,[[.035,.241,s*.166,.073],[-.005,.391,s*.215,.068],[-.143,.579,s*.311,.003]],12,9)
    for(let j=0;j<3;j++)plume(b,a,[[.337,-.038-j*.031,.098*s,.024,.031],[.227,-.052-j*.029,.243*s,.079,.066],[.113,-.021-j*.061,.347*s,.063,.043],[.066,-.001-j*.077,.417*s,.001,.001]],{steps:9,ribs:7})
    b.egg(blush,.241,.03,.218*s,.042,.027,.044,.021,9)
    b.egg(c,.066,-.228,.143*s,.08,.132,.075,.68,10)
    b.egg(a,.126,-.302,.151*s,.077,.062,.071,.356,10)
    b.egg(c,-.198,-.34,.139*s,.096,.077,.071,.146,11)
  }
  b.egg(milk,.286,.002,0,.113,.079,.121,-.178,13)
  b.egg(nose,.396,.024,0,.033,.029,.044,null,10)
  grin(b,.402,-.037,0,.039)
  petal(b,.011,.192,.32,.123,pink)
  b.ring(pink,-.021,-.153,0,.222,.027,[1.62,.027,.014],18,6)
  b.egg(pink,.183,-.185,.009,.054,.049,.051,null,11)
  for(const s of sides)b.egg(red,.158,-.183,.086*s,.044,.054,.079,[s*.414,0,0],11)
  return [.284,.122,.178,.066]
}
function narwhal(b,c,a){
  loftXYZ(b,c,'x',[[-.662,.142,0,.005,.003],[-.509,.054,0,.091,.12],[-.242,-.012,0,.198,.211],[.127,.016,0,.291,.316],[.32,.045,0,.247,.251],[.436,.034,0,.127,.143],[.462,.018,0,.001,.001]],19,3)
  b.tint((x,y,z)=>y<-.112+.055*cos(x*6-.911)+.042*x*x&&x>-.411?0xffecbb:null)
  const s0=[.215,.246,0],s1=[.593,.6,0]
  b.rod(lemon,s0,s1,.091,.009,12)
  const line=Array.from({length:24},(_,j)=>{
    const f=j/23,r=.084-.079*f,h=TAU*3.88*f
    return [lerp(s0[0],s1[0],f)+.7*r*cos(h),lerp(s0[1],s1[1],f)-.7*r*cos(h),r*sin(h)]
  })
  b.pipe(cream,line,.013,23,5)
  twinkle(b,star,.595,.596,.014,.083)
  // Crescent tail with the inside cut back, like the end of a ribbon.
  const rows=[]
  for(let j=0;j<=13;j++){
    const f=j/13,alpha=-1.713+3.411*f,p=sin(PI*f)
    rows.push([-.483-.269*cos(alpha),.093+.349*sin(alpha),.038*sin(alpha),.001+p*.106,.001+p*.047])
  }
  sweep(b,a,rows,24,10)
  b.ring(gold,-.234,.023,0,.291,.02,[.063,1.289,.467],26,6)
  b.egg(cyan,-.261,.286,.139,.048,.052,.051,.188,10)
  for(const s of sides){
    for(let i=0;i<3;i++)twinkle(b,star,-.11-.104*i,.069+.061*sin(i*4),(.25-i*.042)*s,.049-i*.008)
    b.egg(blush,.354,-.037,.214*s,.051,.034,.031,-.118,9)
  }
  grin(b,.449,-.036,0,.067)
  return [.382,.033,.201,.069]
}

function aurora(b,c,a){
  // A star lantern with a pleated cap and four long swimming streamers.
  b.egg(paint(0x604ac0,.416,'satin',.149),0,.037,0,.316,.257,.306,.039,22)
  const opal=paint(0xe9c7ff,.266,'satin',.331)
  for(let i=0;i<10;i++){
    b.grid(i%2===0?c:night,4,8,(u,v)=>{
      const w=(i+u)*TAU/10,j=sin(u*PI),q=v*v
      const r=(.447-.449*q+.039*j)*(.404+.596*(1-v)**.154)
      return [r*cos(w),.122+.372*v-.062*j*(1-v)**3,r*sin(w)]
    })
    const x=cos(i*TAU/10),z=sin(i*TAU/10)
    b.egg(a,.414*x,.139,.416*z,.03,.034,.034,null,9)
    if(i%2===0)twinkle(b,opal,.29*x,.383,.29*z,.051)
  }
  b.egg(cyan,0,.503,0,.061,.064,.061,0,9)
  b.ring(cyan,0,.334,0,.406,.016,[1.463,.003,.134],29,6)
  b.egg(pink,.077,.295,.39,.044,.048,.047,null,10)
  for(const s of sides){
    b.egg(blush,.238,-.069,.176*s,.041,.021,.037,-.121,11)
    b.rod(opal,[-.103,.411,.051*s],[-.203,.548,.093*s],.023,.012,6)
    b.egg(cyan,-.203,.553,.096*s,.03,.03,.03,null,8)
  }
  b.egg(inkPurple,.321,-.074,0,.016,.054,.046,null,11)
  b.egg(blush,.332,-.107,0,.011,.022,.029,null,8)
  return [.275,-.013,.147,.056]
}
const inkPurple=paint(0x241239,.38)
function swallow(b,c,a){
  b.egg(jade,-.187,-.035,0,.337,.18,.173,.075,17)
  b.egg(c,.11,.063,0,.289,.282,.272,-.193,22)
  b.egg(cream,.118,-.037,0,.273,.205,.244,.044,19)
  for(const s of sides){
    plume(b,c,[[-.346,-.011,.061*s,.081,.077],[-.522,-.053,.093*s,.083,.073],[-.73,-.211,.143*s,.043,.034],[-.886,-.322,.13*s,.003,.001]])
    plume(b,a,[[-.266,.112,.082*s,.081,.062],[-.498,.135,.117*s,.076,.065],[-.705,.201,.165*s,.034,.037],[-.889,.35,.191*s,.001,.001]])
    b.egg(cheekPink,.316,.012,.19*s,.039,.026,.042,.015,10)
    b.egg(a,.061,.314,.131*s,.053,.146,.047,[s*.394,-.781*s,.599],13)
    b.egg(lemon,-.028,-.202,.091*s,.088,.041,.054,.416,11)
  }
  b.egg(coral,.397,.05,0,.113,.042,.081,-.057,12)
  b.egg(flame,.389,.011,0,.096,.027,.066,.024,11)
  petal(b,.001,.171,.246,.105,blush)
  b.rod(caramel,[.431,.061,0],[.369,-.188,.192],.013,.012,6)
  petal(b,.371,-.187,.196,.102,pink)
  return [.339,.095,.166,.072]
}
const cheekPink=paint(0xff9094,.687,'down')
function bumble(b,c,a){
  b.egg(night,-.188,-.093,0,.351,.297,.302,.417,22)
  for(let i=0;i<6;i++){
    const d=.146-i*.107
    const radius=.318-.012*(i-1.5)**2
    b.egg(spectrum[i],d-.141,-.051+.461*d,0,.104,radius,radius,.551,14)
  }
  b.egg(c,.138,.092,0,.311,.301,.302,.001,21)
  b.egg(milk,.209,.068,0,.275,.244,.288,-.017,19)
  for(const s of sides){
    b.pipe(night,[[.132,.302,s*.096],[.152,.422,s*.188],[.107,.492,s*.243]],.021,11,6)
    for(const m of sides)b.egg(pink,.109+m*.028,.496,.25*s,.045,.073,.049,-m*.492,11)
    b.egg(night,.094,-.161,.253*s,.065,.071,.062,null,10)
    b.egg(night,-.169,-.334,.152*s,.067,.064,.067,null,10)
    b.egg(blush,.386,.018,.19*s,.039,.031,.046,.041,10)
  }
  b.egg(nose,.48,.032,.016,.018,.047,.069,.046,11)
  b.egg(pink,.49,.009,.016,.018,.026,.041,.047,10)
  b.rod(lemon,[-.396,-.235,.006],[-.607,-.353,.01],.098,.001,8)
  return [.433,.116,.155,.072]
}
function dragon(b,c,a){
  const fire=paint(0xff6a0c,.414,'satin',.177)
  const pearl=paint(0xfff9c3,.271,'satin',.32)
  b.egg(c,.106,.054,0,.319,.314,.342,-.027,22)
  b.egg(c,-.051,-.117,0,.246,.241,.254,.405,17)
  b.egg(milk,.111,-.166,0,.117,.164,.171,.171,13)
  b.egg(milk,.38,-.02,0,.166,.122,.185,.132,15)
  for(const s of sides){
    b.egg(c,-.065,-.284,.131*s,.105,.078,.076,.211,9)
    b.egg(c,.13,-.179,.137*s,.093,.103,.069,.298,12)
    b.egg(nose,.499,.035,s*.081,.023,.023,.026,null,9)
    b.egg(blush,.308,-.009,.272*s,.034,.036,.042,.163,8)
    sweep(b,pearl,[[.103,.245,.136*s,.088],[.038,.409,.168*s,.061],[-.087,.486,.243*s,.047],[-.143,.63,.274*s,.02]],13,8)
    sweep(b,pearl,[[.003,.434,.201*s,.047],[.059,.501,.222*s,.033],[.061,.588,.257*s,.011]],7,7)
    for(let i=0;i<4;i++){
      const d=i*.114
      plume(b,i%2?a:fire,[[.114,.211-d,.176*s,.056,.088],[-.056,.23-d,.289*s,.124,.084],[-.194,.283-1.239*d,.337*s,.085,.061],[-.34,.347-1.544*d,.317*s,.002,.002]])
    }
    b.egg(c,.021,.233,.28*s,.105,.052,.117,[s*.372,-.524*s,-.305],10)
    b.pipe(gold,[[.418,-.027,.137*s],[.399,-.101,.273*s],[.327,-.186,.332*s],[.224,-.233,.389*s],[.167,-.166,.386*s]],.011,12,5)
    b.egg(pearl,.166,-.164,.386*s,.026,.028,.027,null,8)
    b.egg(fire,.279,.216,.149*s,.103,.049,.124,[s*.481,-s*.289,.299],12)
  }
  b.egg(a,.05,.314,0,.113,.189,.107,.504,12)
  b.egg(fire,.175,.316,0,.074,.128,.071,.13,10)
  b.egg(cyan,.285,.259,.003,.059,.071,.053,null,11)
  b.egg(pearl,.269,-.269,0,.117,.117,.117,null,16)
  b.ring(gold,.269,-.269,0,.129,.012,[1.39,-.283,.213],14,5)
  grin(b,.536,-.064,0,.074)
  return [.338,.099,.222,.084]
}
export const rare={panda,sugar,narwhal,aurora,swallow,bumble,dragon}


export function rareFin(g,m,base,accent,s){
  const b=new Model(),c=paint(base,.581,'down'),a=paint(accent,.393)
  let x=0,y=0,z=0
  if(m==='panda'){
    x=-.278;y=-.124
    if(s===1){
      for(let i=0;i<7;i++){
        const u=i/6,k=.137+.041*sin(PI*u)
        b.egg(i%2?velvet:caramel,-.055-.501*u+.213*u*u,-.026+.502*u*u,.015,k,k*1.091,k*.986,-.35+u,12)
      }
    }else{
      b.egg(c,-.062,.013,-.013,.14,.144,.154,.091,10)
    }
  }
  if(m==='sugar'){
    x=-.232;y=-.221
    for(let i=0;i<(s===1?2:1);i++){
      const height=i===1?.656:s>0?.317:.035
      const back=i===1?-.296:s>0?-.545:-.625
      const loc=s>0?i*.111:-.174
      plume(b,c,[[.061,.011,loc,.021,.029],[-.143,.019,loc,.127,.094],[back*.652,height*.312,loc,.163,.143],[back*.911,height*.651,loc,.106,.089],[back,height,loc,.002,.003]])
      plume(b,milk,[[back*.627,height*.381,loc,.041,.073],[back*.813,height*.579,loc,.143,.125],[back*.988,height*.831,loc,.082,.081],[back*1.114,height+.057,loc,.001,.001]])
    }
  }
  if(m==='narwhal'){
    x=.074;y=-.052;z=.233*s
    plume(b,a,[[.076,.036,0,.031,.069],[-.03,-.018,s*.074,.075,.153],[-.181,-.155,.198*s,.095,.127],[-.312,-.222,.249*s,.003,.003]],{steps:14,plane:'y'})
    twinkle(b,star,-.195,-.179,.306*s,.049)
  }
  if(m==='aurora'){
    y=-.154;z=.103*s
    for(let j=-1;j<=1;j++){
      const q=j*.102,len=j?.431:.612
      const path=Array.from({length:9},(_,i)=>{
        const t=i/8
        return [q-.194*t+.117*sin(t*5.919+.8*j),-len*t,.092*s*sin(3.314*t+j),.047-.022*t]
      })
      sweep(b,j?sky:blush,path,19,6)
      twinkle(b,j?star:cyan,...path[8].slice(0,3),.066)
    }
  }
  if(m==='swallow'){
    x=-.068;y=.018;z=.166*s
    for(let i=0;i<5;i++){
      const d=.434-.056*i
      plume(b,[jade,c,cyan,sky,cream][i],[[0,0,.02*s,.051,.058],[-.135,.158-.068*i,.176*s,.086,.094],[-.229-.045*i,.261-.094*i,d*.796*s,.069,.075],[-.286-.064*i,.449-.147*i,d*s,.001,.001]],{steps:10,ribs:7})
    }
  }
  if(m==='bumble'){
    x=-.01;y=.057;z=.188*s
    for(let i=0;i<3;i++){
      const angle=[.166,.647,1.179][i],x=-.151-.115*i,y=.206-.114*i
      b.egg(spectrum[5-i*2],x,y,.117*s,.139,.25,.057,[s*.338,-.411*s,angle],14)
      b.egg(milk,x-.011,y+.044,.152*s,.086,.132,.031,[s*.338,-.387*s,angle],10)
      b.egg(cyan,x+.014,y-.037,.162*s,.03,.064,.036,null,9)
    }
  }
  if(m==='dragon'){
    x=-.151;y=-.195
    if(s>0){
      const path=[[-.008,.017,0,.17],[-.258,-.068,.021,.141],[-.403,.019,.061,.093],[-.514,.185,.087,.061],[-.657,.199,.084,.042]]
      sweep(b,c,path,21,12)
      sweep(b,milk,path.map(([x,y,z,r])=>[x,y-r*.64,z+r*.447,r*.283]),16,8)
      for(const j of [1,2,3])b.egg(a,path[j][0],path[j][1]+path[j][3],.051,.078,.102,.042,.414,9)
      for(let j=-1;j<=1;j++)b.egg(j?red:flame,-.66,.235+j*.051,.087,.177,.073,.058,.21-j*.482,11)
    }else{
      b.egg(white,-.101,-.102,0,.096,.062,.067,null,9)
      b.egg(white,-.192,-.136,.091,.124,.046,.057,null,9)
      b.egg(white,-.061,-.146,.127,.119,.041,.086,null,9)
    }
  }
  return b.build(g,x,y,z,artTwo)
}
export function animateFin(wing,m,s,move,flap){
  if(m==='bumble'||m==='swallow')wing.rotation.x=s*(flap*(m==='bumble'?.379:.527)-.194)
  else if(m==='narwhal')wing.rotation.x=.458*s*sin(move*.785)
  else if(m==='dragon'||m==='panda')wing.rotation.z=.217*sin(.962*move+s)
  else if(m==='sugar')wing.rotation.z=.128*sin(1.16*move+s)-.114
  else if(m==='aurora'){
    wing.rotation.z=.286*sin(.887*move+s)+.114
    wing.rotation.x=.248*cos(move+s)
    wing.scale.y=.896+.117*sin(move)
  }
}
