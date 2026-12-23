import {Model,paint,artTwo,brass,gold,steel,rim,bronze,aged,seam,hide,leather,cream,thread,white} from '../brdf.js'
import {group,mesh} from '../mesh.js'
import {PI,TAU,sin,cos,lerp,abs,min,max,clamp,hash,ramp,spring as relax} from '../math.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {Rig,iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,spring,lens,fender,ribbon} from './rig.js'

const fresh=paint(0x86cf2f,.33),syrup=paint(0xef2c45,.202),pit=paint(0x77101b,.361)
const chrome=paint(0xeef7fb,.179,'metal'),cocoa=paint(0x482018,.463,'hide')
const blueblack=paint(0x0a2960,.257),skyBlue=paint(0x07a6ee,.272)
// A short-wheelbase fruit-soda dragster. Large, sliced orange discs are
// part of the actual rolling wheels. The gas tank has a screw cap and fins.
export function soda(root,item){
  const rig=new Rig(root,item,{
    stance:0.447,seat:[-.294,1.291],hands:[.726,1.532,.412],hub:[.109,.519,.246],lamp:[1.289,1.183,0],
    lean:-.187,drive:1.13,width:3.48,height:1.781,center:-.143,exhaust:[-1.648,1.19,0],
    shadow:[[.282,.786,0,1.18,.457,.542],[-1.143,1.23,0,.967,.33,.39]]
  })
  const b=rig.body,{base,edge,light}=rig.c
  rig.wheel(-.889,.613,'citrus',{w:.137})
  rig.wheel(1.045,.441,'citrus',{w:.095})
  rig.fork(-.889,.613,.076,.513,.174,.094,iron)
  rig.fork(1.045,.441,.858,1.121,.154,.068,steel)
  for(const s of sides){
    const pt=[-.891,.618,.188*s],tp=[-.593,1.109,.174*s]
    b.rod(iron,pt,tp,.048,.032,10)
    const springPoints=Array.from({length:44},(_,i)=>{
      const u=i/43,a=TAU*5*u
      return [lerp(pt[0],tp[0],u)+.066*cos(a),lerp(pt[1],tp[1],u)-.03*cos(a),.186*s+.066*sin(a)]
    })
    b.pipe(brass,springPoints,.016,49,6)
    b.rod(base,[1.033,.46,.153*s],[.925,.817,.136*s],.063,.071,10)
  }
  fender(b,1.045,.441,.433,.116,.348,2.707,edge,ivory)
  fender(b,-.889,.613,.605,.146,.403,2.959,base,chrome)
  loftXYZ(b,iron,'x',[[-.542,.86,0,.047,.092],[-.177,.654,0,.262,.211],[.393,.595,0,.242,.203],[.689,.731,0,.091,.131],[.802,.82,0,.011,.062]],18,3)
  const tank=[[-.87,1.238,0,.033,.099],[-.693,1.199,0,.111,.208],[-.387,1.047,0,.206,.262],[-.054,.971,0,.228,.27],[.308,1.052,0,.286,.257],[.577,1.149,0,.251,.25],[.801,1.205,0,.129,.147],[.853,1.23,0,.032,.066]]
  loftXYZ(b,base,'x',tank,26,4)
  for(const s of sides){
    ribbon(b,ivory,[[-.779,1.229,.162*s,.15],[-.473,1.128,.251*s,.972],[-.115,1.047,.271*s,1.08],[.282,1.142,.252*s,1],[.684,1.239,.203*s,.01]],.073,.028)
    for(let j=0;j<4;j++)b.box(j%2?steel:iron,.39,.684+j*.048,.184*s,.287,.033,.126,-.071,.014)
    b.pipe(chrome,[[.61,.781,.184*s],[.348,.452,.192*s],[-.047,.402,.128*s],[-.543,.542,.169*s]],.032,17,7)
    for(let j=0;j<3;j++)b.egg(iron,.613+.069*j,1.037+.043*j,.223*s,.013,.057,.026,.356,8)
    b.egg(edge,.356,1.138,.264*s,.104,.107,.026,0,13)
    b.egg(fresh,.398,1.251,.26*s,.073,.034,.025,.594,9)
    b.ring(brass,.354,1.138,.284*s,.101,.007,0,18,5)
  }
  rig.saddle(cocoa,ivory,1.201)
  rig.bar(.79,1.266,.039,chrome,black,.026)
  b.egg(base,.936,1.195,0,.357,.281,.303,.063,22)
  b.egg(edge,.871,1.361,0,.271,.166,.247,.155,16)
  lens(b,1.289,1.183,0,.223,chrome)
  b.egg(steel,.713,1.473,.001,.11,.071,.138,-.472,13)
  b.egg(iron,.697,1.497,0,.082,.064,.109,-.473,12)
  for(const s of sides){
    b.egg(iron,.95,1.104,s*.303,.107,.069,.062,.03,9)
    b.egg(light,.986,1.106,s*.315,.09,.055,.055,.03,10)
    // Twin tapered rocket cowls hugging the fender.
    const z=.233*s
    loftXYZ(b,edge,'x',[[-1.581,1.074,z,.113,.114],[-1.431,1.069,z,.179,.158],[-1.108,1.052,z,.197,.187],[-.812,1.001,z,.151,.152],[-.628,.968,z,.014,.012]],18,3)
    b.ring(ivory,-1.303,1.063,z,.191,.024,axisX,23,7)
    b.ring(chrome,-1.541,1.08,z,.141,.029,axisX,20,6)
    b.rod(iron,[-1.632,1.091,z],[-1.517,1.069,z],.118,.096,14)
    b.ring(bronze,-1.633,1.09,z,.108,.015,axisX,18,6)
    b.egg(light,-1.643,1.092,z,.013,.095,.095,null,10)
    ribbon(b,base,[[-1.607,1.341,.203*s,.041],[-1.396,1.285,.271*s,1],[-1.066,1.189,.286*s,.1]],.127,.041)
  }
  loftXYZ(b,base,'x',[[-1.469,1.299,0,.064,.054],[-1.293,1.315,0,.127,.178],[-.976,1.336,0,.123,.17],[-.697,1.325,0,.052,.084]],14,2)
  b.rod(steel,[-1.497,1.299,0],[-1.415,1.302,0],.082,.086,14)
  b.egg(scarlet,-1.508,1.299,0,.04,.074,.074,null,11)
  const bubbles=new Model()
  for(let j=0;j<10;j++){
    const a=TAU*j/10
    const z=j%2?.24:-.24,d=.01+.031*hash(j+29)
    bubbles.egg(j%3===1?beam:light,cos(a)*.247,sin(a)*.17,z,d,d,d,null,7)
  }
  rig.joint(bubbles,-1.83,1.167,.005,(m,{t,boost})=>{
    m.rotation.z=-t*3.36
    m.scale.set(1+boost,.81+.291*sin(t*4.3),1)
  })
  return rig.seal()
}


const cake=paint(0xf4ab4e,.66,'straw'),toast=paint(0xbe6829,.59)
const vanilla=paint(0xfff1cf,.418),mint=paint(0x42dbb4,.414),rose=paint(0xff779e,.392)
function fruit(b,x,y,z,r){
  b.egg(cherry,x,y,z,r,r*.917,r,.095,15)
  b.egg(syrup,x+.145*r,y+.313*r,z+.327*r,.781*r,.628*r,.7*r,.142,10)
  b.egg(beam,x-.214*r,y+.587*r,z+.74*r,.244*r,.139*r,.164*r,.691,8)
  b.pipe(aged,[[x,y+.79*r,z],[x+.22*r,y+1.64*r,z],[x+.941*r,y+2.46*r,z-.197*r]],.095*r,7,6)
  b.egg(lime,x+.895*r,y+1.886*r,z-.121*r,.85*r,.342*r,.237*r,.22,9)
}
function cone(b,x,y,z,ice){
  b.cyl(cake,x,y+.111,z,.126,.039,.222,null,14)
  for(const s of sides){
    for(let j=0;j<7;j++){
      const points=[]
      for(let k=0;k<6;k++){
        const a=j*TAU/7+k/5*s*2.014,w=.036+.089*k/5
        points.push([x+cos(a)*w,y+.218*k/5,z+sin(a)*w])
      }
      b.pipe(toast,points,.0058,7,4)
    }
  }
  b.ring(toast,x,y+.183,z,.115,.011,flat,15,5)
  b.egg(ice,x,y+.297,z,.177,.139,.172,null,15)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    b.egg(ice,x+.142*cos(a),y+.248,z+.137*sin(a),.044,.034,.04,0,6)
  }
  for(let i=0;i<11;i++){
    const a=i*2.414,w=.121*cos(i*.306)
    b.egg(i%3===1?toast:syrup,x+w*cos(a),y+.401-.027*w/.121,z+w*sin(a),.026,.015,.019,i,6)
  }
  fruit(b,x+.011,y+.459,z,.062)
}
// A delivery tricycle carrying a cherry parfait counter, with two separate
// front axles, a low step, an enamel sign and three wobbling cones.
export function bakery(root,item){
  const rig=new Rig(root,item,{
    stance:0.362,seat:[-.541,1.367],hands:[.545,1.658,.391],hub:[-.252,.543,.253],lean:.057,
    lamp:[1.893,.873,0],width:3.957,height:2.117,center:.011,drive:.914,exhaust:[-1.5,.77,.074],
    shadow:[[1.163,.963,0,1.277,.852,.944],[-1.379,1.273,0,.467,.369,.517]]
  })
  const b=rig.body,{base,edge,light}=rig.c
  rig.wheel(-1.197,.562,'classic',{w:.061})
  const fr=rig.wheel(1.238,.372,'floral',{z:.552,w:.043})
  rig.wheel(1.238,.372,'floral',{z:-.552,w:.043,geo:fr.geometry})
  fender(b,-1.197,.562,.552,.104,.332,3.159,base,ivory)
  rig.fork(-1.197,.562,-.242,.531,.105,.034)
  rig.fork(-1.197,.562,-.544,1.232,.127,.031,edge)
  b.rod(steel,[-.542,1.377,0],[-.242,.524,0],.049,.058)
  b.rod(base,[-.487,1.165,0],[-.242,.524,0],.068,.066)
  b.pipe(base,[[-.375,.683,0],[-.198,.482,0],[.159,.513,0],[.447,.951,0],[.51,1.421,0]],.07,19,9)
  b.pipe(ivory,[[-.421,.86,0],[-.144,.679,0],[.258,.851,0],[.467,1.167,0]],.028,13,8)
  rig.saddle(leather,ivory)
  rig.bar(.481,1.342,.031,brass,base,-.021)
  rig.transmission(-1.197,.562,.102)
  // Axle, painted boards and undercarriage.
  b.cyl(iron,1.238,.372,0,.065,.067,1.273,axisZ,12)
  b.box(cocoa,1.202,.504,0,1.306,.167,.873,null,.078)
  b.box(base,1.177,.858,0,1.179,.661,.863,null,.079)
  b.box(cream,1.179,1.172,0,1.313,.293,.939,null,.042)
  b.box(rose,1.183,.709,0,1.203,.056,.883,null,.02)
  b.box(brass,1.181,.624,0,1.226,.053,.909,null,.018)
  for(const s of sides){
    const z=.48*s
    b.box(gold,1.181,1.045,z,1.231,.037,.029,null,.011)
    for(let i=0;i<9;i++){
      const x=.64+i*.135,m=i%2===0?base:ivory
      b.box(m,x,1.179,z,.133,.232,.074,null,.015)
      b.egg(m,x,1.071,z,.068,.072,.039,0,11)
    }
    b.rod(brass,[.566,.522,z],[.566,1.287,z],.028,.034,8,true)
    b.rod(brass,[1.821,.522,z],[1.821,1.287,z],.028,.034,8,true)
    b.egg(brass,1.245,.371,s*.628,.066,.066,.039,null,10)
    // The shop sign hangs just above the front wheel.
    b.egg(brass,1.199,1.106,z+s*.045,.298,.241,.043,0,22)
    b.egg(vanilla,1.199,1.106,z+s*.059,.279,.224,.047,0,21)
    const w=z+s*.132
    for(const dir of sides){
      b.pipe(coffee,[[1.217,1.221,w],[1.219+dir*.041,1.135,w],[1.186+dir*.075,1.067,w]],.01,7,6)
      b.egg(cherry,1.184+dir*.072,1.058,w,.083,.078,.062,0,12)
      b.egg(beam,1.158+dir*.072,1.089,w+.049*s,.018,.018,.011,0,7)
    }
    b.egg(lime,1.286,1.202,w,.08,.032,.021,-.315,10)
  }
  b.box(base,1.177,1.332,0,1.378,.088,1.092,null,.042)
  b.box(ivory,1.177,1.368,0,1.386,.085,1.106,null,.041)
  for(let i=0;i<7;i++){
    const z=(i-3)*.132,c=i%2===0?base:ivory
    b.box(c,1.838,1.171,z,.079,.241,.128,null,.016)
    b.egg(c,1.841,1.066,z,.041,.057,.067,0,10)
  }
  lens(b,1.893,.873,0,.111,brass)
  for(let i=0;i<3;i++){
    const x=.8+.381*i,z=i%2?.162:-.103
    b.cyl(brass,x,1.44,z,.096,.101,.101,null,15)
    b.ring(bronze,x,1.483,z,.086,.011,flat,16,5)
    const scoop=new Model()
    cone(scoop,0,0,0,[mint,rose,vanilla][i])
    rig.joint(scoop,x,1.424,z,(m,{t,phase,boost})=>{
      m.rotation.z=.046*sin(t*4.1+i)+.026*cos(phase*2+i)-.102*boost
    })
  }
  for(const s of sides){
    b.rod(brass,[-1.192,.541,s*.122],[-1.59,1.217,s*.142],.021)
    b.rod(steel,[-1.192,.541,s*.122],[-1.025,1.202,s*.142],.017)
  }
  b.box(brass,-1.323,1.221,0,.772,.059,.418,null,.027)
  b.box(rose,-1.354,1.366,0,.57,.255,.408,null,.046)
  b.box(vanilla,-1.354,1.451,0,.601,.085,.434,null,.024)
  b.box(base,-1.354,1.374,0,.107,.274,.446,null,.017)
  for(const s of sides)b.ring(base,-1.353+.065*s,1.538,0,.058,.021,null,13,6)
  return rig.seal()
}

const wax=paint(0xffc026,.23,'satin',.13),pollen=paint(0xff9d0a,.217,'glass',.109),glaze=paint(0xf87205,.2,'glass',.052)
const ebony=paint(0x391c11,.358,'metal'),loam=paint(0x8c4017,.249)
const gossamer=paint(0xfcffff,.287,'glass',.151)
// A penny-farthing. The front fork spans a honeycomb disc and the long
// leaf spring follows the rear quadrant all the way to the tiny caster.
export function bee(root,item){
  const rig=new Rig(root,item,{
    stance:0.377,seat:[-.296,1.726],hands:[.638,2.088,.435],hub:[.304,.882,.274],lean:.04,
    lamp:[1.329,1.714,0],width:3.658,height:2.462,center:-.076,drive:.85,exhaust:[-1.414,1.183,0],
    shadow:[[-1.238,1.092,0,.547,.613,.479]]
  })
  const b=rig.body,{base,edge,light}=rig.c
  rig.wheel(.662,.927,'honey',{w:.076})
  rig.wheel(-1.384,.284,'rail',{w:.044})
  const rail=[[-1.381,.293,0],[-1.117,.663,0],[-.719,.907,0],[-.483,1.321,0],[-.301,1.579,0],[.055,1.823,0],[.343,1.913,0],[.667,1.937,0]]
  b.pipe(ebony,rail,.071,44,11)
  b.pipe(brass,rail.map(([x,y,z])=>[x,y+.018,.062]),.016,33,6)
  b.pipe(wax,rail.map(([x,y,z])=>[x+.131,y-.061,z]),.04,33,7)
  rig.fork(-1.384,.284,-.981,.751,.097,.04,ebony)
  rig.fork(.662,.927,.59,1.929,.143,.051,loam)
  b.rod(brass,[.311,.873,0],[.686,.936,0],.117,.136)
  for(const s of sides){
    b.rod(ebony,[.332,.88,.116*s],[.56,1.821,.134*s],.049,.042)
    b.rod(brass,[.699,.921,.141*s],[.628,1.604,.097*s],.025,.041)
    b.pipe(bronze,[[.319,.887,.154*s],[.089,.993,.152*s],[-.294,1.652,.125*s]],.029,11,6)
    spring(b,[-.463,1.439,.098*s],[-.463,1.638,.098*s],.048,4,.013,bronze)
  }
  fender(b,-1.384,.284,.307,.066,.16,3.416,base,bronze)
  fender(b,.662,.927,.932,.092,.696,2.346,base,bronze)
  b.rod(ebony,[-.181,1.625,0],[-.268,1.723,0],.068,.074)
  rig.saddle(ebony,base,1.019)
  rig.bar(.619,1.921,.03,brass,cocoa,-.107)
  // Beeswax enamelled lamp, twin antennae.
  b.pipe(ebony,[[.604,1.978,0],[.996,1.962,0],[1.133,1.758,0]],.039,10,8)
  b.egg(ebony,1.091,1.712,0,.218,.152,.142,.075,15)
  b.egg(wax,1.151,1.722,0,.163,.167,.157,.075,15)
  lens(b,1.329,1.714,0,.126,brass)
  for(const s of sides){
    b.pipe(ebony,[[1.215,1.779,.071*s],[1.291,1.91,.121*s],[1.357,1.942,.155*s]],.012,9,6)
    b.egg(base,1.361,1.95,.156*s,.027,.029,.028,0,7)
  }
  // A ceramic honey jar slung behind the saddle.
  const x=-1.219
  b.pipe(ebony,[[-1.595,.846,0],[-1.344,.751,0],[-.827,.819,0],[-.558,1.151,0]],.054,18,9)
  loftXYZ(b,loam,'y',[[.73,x,0,.164,.144],[.776,x,0,.272,.252],[1.016,x,0,.366,.304],[1.228,x,0,.304,.262],[1.298,x,0,.252,.191],[1.367,x,0,.298,.213]],24,3)
  b.egg(wax,x,1.35,0,.302,.075,.24,0,18)
  b.egg(bronze,x,1.435,0,.22,.076,.174,0,16)
  b.egg(ebony,x,1.513,0,.08,.063,.071,0,12)
  for(let i=0;i<11;i++){
    const a=TAU*i/11,f=hash(713+i)
    b.egg(pollen,x+.263*cos(a),1.319,.209*sin(a),.069,.055,.058,0,9)
    if(i%3===0){
      const h=.079+f*.114
      const z=sin(a)
      b.pipe(pollen,[[x+.273*cos(a),1.328,.211*z],[x+.31*cos(a),1.274,.253*z],[x+.359*cos(a),1.33-h,.299*z]],.034,10,7)
      b.egg(pollen,x+.357*cos(a),1.333-h,.299*z,.043,.063,.045,null,10)
    }
  }
  for(const s of sides){
    const z=s*.311
    disc(b,brass,x,1.028,z,.189,.023,6)
    disc(b,wax,x,1.028,z+s*.017,.159,.022,6)
    b.egg(ebony,x,1.029,z+s*.049,.114,.072,.021,0,14)
    for(const d of sides){
      b.egg(wax,x+.034*d,1.03,z+s*.062,.018,.069,.016,null,9)
      b.egg(gossamer,x+.035*d,1.096,z+s*.078,.047,.025,.013,.687*d,9)
    }
    const wing=new Model()
    for(const [fx,h,r,a] of [[-.254,.357,.413,-.995],[-.276,.167,.287,-.51]]){
      wing.egg(brass,fx,h,0,r+.01,.142,.038,a,17)
      wing.egg(gossamer,fx,h,0,r,.118,.047,a,16)
      wing.pipe(steel,[[0,0,.031],[fx,h,.047],[fx*1.66,h*1.72,.028]],.008,9,5)
    }
    rig.joint(wing,-.584,1.459,s*.158,(m,{t,air})=>{
      m.rotation.x=s*(.483+(.258+air*.286)*sin(t*(air?27:10)))
      m.rotation.z=sin(t*7)*.106
    })
  }
  return rig.seal()
}


// Seaplane wings are separate airfoils. Hinges fold them aft when the
// wheels touch down. The struts and outer lights move with the wing.
function airfoil(b,s){
  const foil=(u,v)=>{
    const a=TAU*u
    const chord=(.347-.063*v)*Math.sqrt(min(1.001-v, .09)/.09)
    const x=cos(a)*chord
    return [x-.353*v,.114*v+.021*(1-cos(a)**2)+sin(a)*(.071-.019*v)*(1+.227*cos(a)),s*v*1.206]
  }
  b.grid(skyBlue,23,25,foil,s>0)
  for(const [c,f,t] of [[ivory,.691,.809],[scarlet,.809,.899],[ivory,.899,.927]]){
    b.grid(c,23,6,(u,v)=>{
      const [x,y,z]=foil(u,lerp(f,t,v))
      return [x+.007*cos(u*TAU),y+.006*sin(u*TAU),z]
    },s>0)
  }
  b.pipe(blueblack,Array.from({length:14},(_,i)=>foil(.5,i/14)),.013,14,6)
  b.egg(s>0?scarlet:cold,-.259,.113,s*1.186,.09,.038,.046,0,10)
  b.rod(steel,[-.147,-.014,s*.027],[-.288,.026,s*.832],.033,.017,7,true)
}
export function swallow(root,item){
  const rig=new Rig(root,item,{
    stance:0.409,seat:[-.411,1.421],hands:[.569,1.695,.426],hub:[.042,.618,.261],
    lamp:[1.549,1.213,0],lean:-.092,width:4.229,height:2.104,center:-.061,
    exhaust:[-1.933,1.206,0],drive:1.038,
    shadow:[[.493,.998,0,1.778,.535,.481],[-1.272,1.223,0,1.497,.293,.291],[-1.659,1.578,0,.33,.755,.112]]
  })
  const b=rig.body,{base,edge,light}=rig.c
  const r=rig.wheel(.942,.36,'fan',{z:.343,w:.069})
  rig.wheel(.942,.36,'fan',{z:-.343,w:.069,geo:r.geometry})
  rig.wheel(-1.417,.245,'race',{w:.049})
  for(const s of sides){
    b.rod(blueblack,[.943,.359,s*.343],[.491,.907,s*.187],.036,.078)
    b.rod(steel,[.943,.359,s*.343],[1.122,.844,s*.14],.033,.054)
    b.rod(scarlet,[.943,.359,s*.343],[.718,.632,s*.268],.047,.054)
    b.cyl(brass,.945,.36,s*.423,.061,.071,.031,axisZ,8)
    b.rod(iron,[-1.417,.245,s*.07],[-1.528,1.193,s*.084],.024,.035)
    b.rod(steel,[-1.414,.278,s*.064],[-.89,1.158,s*.087],.024,.034)
    b.rod(blueblack,[-1.43,.408,s*.074],[-1.481,.743,s*.087],.044,.038)
  }
  // Ribbed monocoque, pinstripe and a swept vertical tail fin.
  const body=[[-2.084,1.22,0,.016,.015],[-1.84,1.226,0,.106,.091],[-1.348,1.187,0,.164,.147],[-.665,1.104,0,.217,.215],[-.19,.956,0,.29,.223],[.291,1.015,0,.345,.249],[.903,1.138,0,.378,.308],[1.19,1.196,0,.332,.317],[1.445,1.206,0,.206,.191],[1.531,1.211,0,.081,.1]]
  loftXYZ(b,base,'x',body,24,4)
  for(const s of sides){
    ribbon(b,ivory,body.slice(1,-1).map(([x,y,z,ry,rz],i)=>[x,y+.009,s*(rz*.979+.004),min(1,ry*4.5)]),.068,.013)
    ribbon(b,scarlet,body.slice(1,-1).map(([x,y,z,ry,rz])=>[x,y-.096,s*(rz*.963+.001),min(1,ry*4.5)]),.029,.016)
    b.egg(ivory,-1.028,1.195,s*.184,.142,.145,.034,null,17)
    b.egg(scarlet,-1.028,1.195,s*.214,.102,.103,.016,null,14)
    b.egg(blueblack,-1.028,1.195,s*.228,.052,.052,.013,null,10)
    b.egg(edge,-1.714,1.266,s*.334,.217,.037,.521,[0,-s*.326,0],19)
    for(let j=0;j<3;j++){
      const x=1.028-j*.105
      b.egg(iron,x,1.279-j*.021,s*.305,.036,.082,.028,.19,11)
      b.egg(steel,x+.019,1.284-j*.021,s*.309,.021,.074,.026,.19,9)
    }
  }
  loftXYZ(b,base,'y',[[1.211,-1.603,0,.36,.102],[1.364,-1.66,0,.353,.066],[1.676,-1.811,0,.22,.061],[1.874,-1.87,0,.135,.041],[1.902,-1.889,0,.039,.009]],18,3)
  for(const s of sides){
    ribbon(b,ivory,[[-2.018,1.76,s*.024,.471],[-1.879,1.718,s*.055,1],[-1.644,1.666,s*.036,.743]],.064,.015)
    ribbon(b,scarlet,[[-2.021,1.646,s*.029,.431],[-1.824,1.592,s*.064,1],[-1.555,1.525,s*.048,.701]],.049,.016)
  }
  b.rod(steel,[.04,.64,0],[.679,1.161,0],.109,.057)
  b.rod(blueblack,[.04,.636,0],[-.741,1.141,0],.093,.057)
  b.rod(brass,[-.417,1.175,0],[-.417,1.412,0],.089,.074)
  rig.saddle(leather,thread,1.04)
  rig.bar(.61,1.337,.036,steel,blueblack,.018)
  b.egg(blueblack,.791,1.481,0,.162,.26,.294,.191,16)
  b.egg(cold,.814,1.503,0,.16,.23,.286,.166,16)
  b.ring(brass,1.191,1.193,0,.324,.027,axisX,25,7)
  b.ring(blueblack,1.306,1.189,0,.306,.045,axisX,25,7)
  b.rod(iron,[1.368,1.199,0],[1.825,1.199,0],.163,.11)
  for(const s of sides){
    const w=new Model()
    airfoil(w,s)
    b.egg(steel,.762,1.038,.32*s,.136,.096,.099,null,13)
    rig.joint(w,.764,1.033,s*.351,(m,{t,glide,boost,air,parked,menu,dt})=>{
      const k=parked?.891+.097*cos(t*1.79):menu?.319:max(glide,boost,.253*air)
      const f=m.userData.wing=relax(m.userData.wing??k,k,12,dt)
      m.rotation.y=-s*1.029*(1-f)
      m.rotation.x=s*(.148-.282*f+.038*sin(t*6))
    })
  }
  const prop=new Model()
  for(const s of sides){
    plume(prop,blueblack,[[0,0,0,.031,.067],[0,.294*s,0,.058,.079],[0,.547*s,0,.046,.111],[0,.679*s,.024,.031,.086],[0,.718*s,.026,.004,.035]],{plane:'x',steps:17,ribs:11,twist:.324})
    prop.egg(melon,0,.603*s,.011,.047,.063,.115,[0,.136,0],13)
    prop.egg(ivory,0,.683*s,.025,.033,.05,.081,null,10)
  }
  rig.joint(prop,1.717,1.2,0,(m,{t,dist,glide,parked})=>{
    m.rotation.x=parked?.578+2.04*t:dist*2.127+t*6.6
  })
  b.egg(scarlet,1.804,1.203,0,.184,.136,.136,null,18)
  b.ring(ivory,1.838,1.203,0,.133,.017,axisX,20,7)
  b.egg(beam,1.976,1.206,0,.035,.049,.049,null,12)
  rig.spec.lamp=[1.992,1.211,0]
  return rig.seal()
}
