import {Model,paint,artTwo,brass,gold,steel,bronze,aged,cream,white,thread,hide,leather} from '../brdf.js'
import {axisZ,sides,plume,loftXYZ,sweep} from '../sculpt.js'
import {iron,black,coffee,scarlet,ivory,ember,beam,cold,axisX,flat,cherry,lime,melon,disc,jewel,lens} from './rig.js'
import {PI,TAU,cos,sin,lerp,abs,clamp,hash,spring,damped,mod} from '../math.js'

const sky=paint(0x57f1fe,.173,'satin',.37),ruby=paint(0xf51a40,.234,'satin',.193),amber=paint(0xff8928,.19,'metal',.149)
const sun=paint(0xffec53,.156,'satin',.64),liquid=paint(0x05c3af,.219),roseRed=paint(0xd81d5f,.329)
const turquoise=paint(0x1adfb5,.257),lapis=paint(0x004ca8,.212,'metal'),navy=paint(0x102455,.272)
const ink=paint(0x271833,.243),brocade=paint(0xfec947,.231,'metal',.12)
const paintGold=paint(0xffdc52,.411,'cloth',.2),chiffon=paint(0xff91ba,.647,'cloth')

// Celestial clock. The brass meridian, tilted equator and moon use
// independent axes. Two decorative comets counterbalance the carrier.
export function orrery({body:b,joint}){
  const blue=paint(0x516bff,.251),planet=paint(0x9a75ff,.213),pearl=paint(0xffefe3,.233,'satin',.381)
  b.pipe(brass,[[-1.673,1.17,.036],[-1.989,1.248,.036],[-2.219,1.515,.036]],.066,12,8)
  b.cyl(blue,-2.189,1.51,.035,.096,.188,.291,null,14)
  b.ring(gold,-2.189,1.388,.035,.164,.025,flat,19,6)
  const dial=new Model()
  dial.ring(gold,0,0,0,.531,.031,0,43,7)
  dial.ring(bronze,0,0,0,.59,.014,0,39,6)
  for(let i=0;i<18;i++){
    const a=i*TAU/18
    dial.egg(i%3?cream:sky,.579*cos(a),.579*sin(a),0,i%3?.021:.041,.039,.025,a,7)
  }
  const base=joint(dial,-2.178,1.978,.035,(m,{t})=>{m.rotation.y=.31*sin(.969*t)})
  const globe=new Model()
  globe.egg(planet,0,0,0,.306,.306,.306,null,20)
  for(let i=0;i<6;i++){
    const f=-.19+.079*i
    globe.cyl(i%2?blue:sky,0,f,0,Math.sqrt(.097-f*f),Math.sqrt(.097-f*f),i===3?.052:.021,null,23)
  }
  globe.ring(amber,0,0,0,.412,.027,flat,37,6)
  globe.ring(pearl,0,0,0,.456,.016,flat,37,6)
  globe.rod(brass,[0,-.516,0],[0,.52,0],.021,.022,8)
  globe.egg(pearl,.394,.058,.174,.092,.091,.091,null,12)
  joint(globe,0,0,0,(m,{t,dist})=>m.rotation.set(.171,t*.874+dist*.197,.42,'ZXY'),base)
  const moon=new Model()
  moon.ring(brass,0,0,0,.677,.011,0,43,5)
  moon.egg(sun,.677,0,0,.107,.106,.106,null,14)
  moon.ring(beam,.677,0,0,.137,.017,0,17,6)
  for(let j=1;j<=5;j++)moon.egg(j%2?sky:pearl,.679*cos(.139*j),.679*sin(.139*j),0,.055-j*.007,.018,.021,0,7)
  joint(moon,0,0,0,(m,{t,dist})=>m.rotation.set(-1.06,-.081,-t*.851-.197*dist,'XYZ'),base)
  return {width:4.959,height:2.762,center:-.498,exhaust:[-1.886,.75,0]}
}

// Spinning gold sun disc behind the falcon chariot. The iris in the centre
// is gimballed so that the eye remains level while its rays are turning.
export function horus({body:b,joint}){
  const goldLeaf=paint(0xffd248,.19,'metal',.113)
  for(const s of sides){
    b.rod(lapis,[-1.212,1.036,.348*s],[-1.907,2.013,.142*s],.083,.054)
    b.rod(goldLeaf,[-1.312,1.024,.383*s],[-1.978,1.978,.159*s],.024,.016,7)
    b.egg(liquid,-1.849,1.887,.144*s,.128,.149,.08,.389,10)
  }
  const disk=new Model()
  disc(disk,amber,0,0,0,.433,.139,24)
  disk.ring(sun,0,0,0,.423,.04,0,32,7)
  disk.ring(goldLeaf,0,0,0,.503,.024,0,32,6)
  for(let i=0;i<16;i++){
    const a=i*TAU/16,k=cos(a),l=sin(a),h=i%2?.643:.763
    const pt=(r,z=0)=>[r*k,r*l,z]
    disk.rod(i%2?goldLeaf:amber,pt(.472),pt(h),.083,.009,6)
    disk.egg(i%2?sun:turquoise,...pt(.493,.067),.052,.043,.029,a,8)
    disk.egg(sun,...pt(h),.028,.028,.028,0,6)
  }
  joint(disk,-1.947,2.026,0,(node,{dist,t})=>node.rotation.z=t*.514+.316*dist)
  const eye=new Model()
  for(const s of sides){
    disc(eye,lapis,0,0,.089*s,.374,.067,27)
    eye.ring(gold,0,0,.127*s,.349,.019,0,26,6)
    eye.egg(white,.011,.024,.149*s,.294,.152,.071,0,18)
    eye.egg(turquoise,.058,.023,.196*s,.149,.137,.065,0,14)
    eye.egg(navy,.072,.029,.242*s,.093,.097,.033,null,14)
    eye.egg(beam,.109,.069,.276*s,.028,.031,.018,null,8)
    eye.pipe(goldLeaf,[[-.343,.114,s*.197],[-.199,.187,s*.197],[.062,.203,s*.22],[.302,.105,s*.2]],.026,11,5)
    eye.pipe(amber,[[.037,-.114,s*.221],[-.051,-.241,s*.2],[-.251,-.189,s*.205],[-.191,-.125,s*.212]],.021,13,5)
  }
  joint(eye,-1.947,2.026,0,(node,{t,boost})=>node.rotation.y=.224*sin(3.84*t)+.283*boost)
  return {width:4.974,height:2.941,center:-.401,exhaust:[-1.752,.928,0]}
}

const petal=paint(0xff74a1,.384),green=paint(0x41833c,.419)
function blossom(b,x,y,z,s,r){
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    b.egg(i%2?petal:roseRed,x+.556*r*cos(a),y+.56*r*sin(a),z,.527*r,.348*r,.283*r,a,8)
  }
  b.egg(roseRed,x,y,z+s*.143*r,.604*r,.519*r,.381*r,-.39,9)
  b.egg(sun,x,y,z+s*.412*r,.217*r,.25*r,.225*r,0,8)
}

export function rose({body:b,joint}){
  const taffeta=paint(0x941349,.432,'cloth')
  // A quilted dome pushes through the original open folded hood. All four
  // curtains are separate pendulums, tied with twisted gold cords.
  for(let i=0;i<10;i++){
    const a=i*TAU/10
    const roof=(u,v)=>{
      const f=a+u*TAU/10,h=.54*PI*v
      const radius=cos(h)*(1+.085*sin(PI*u))
      return [-1.424+.809*radius*cos(f),2.219+.59*sin(h),.603*radius*sin(f)]
    }
    b.grid(i%2?roseRed:taffeta,6,12,roof,true)
    b.pipe(gold,Array.from({length:9},(_,j)=>roof(0,j/8)),.019,11,5)
  }
  b.egg(brocade,-1.421,2.812,0,.218,.079,.162,null,14)
  b.egg(roseRed,-1.421,2.926,0,.116,.146,.117,null,14)
  b.egg(beam,-1.389,2.979,.093,.04,.036,.036,null,7)
  for(const s of sides){
    const z=s*.56
    b.pipe(brocade,[[-2.129,1.313,.427*s],[-2.234,1.738,.534*s],[-2.061,2.217,z],[-1.405,2.309,z],[-.823,2.219,z],[-.834,1.356,.502*s]],.035,32,7)
    b.pipe(green,[[-2.115,1.431,z],[-2.229,2.197,z],[-1.438,2.313,z],[-.782,2.231,z]],.031,23,6)
    for(let j=0;j<6;j++)blossom(b,-2.098+.255*j,2.216+.073*sin(j*.626),.587*s,s,.121)
    const blind=new Model()
    for(const k of sides){
      const f=(u,v)=>{
        const w=.381+.073*sin(PI*v)-.247*sin(PI*v*.9)
        return [k*(.634+.131*sin(v*PI)-w*u),-.856*v+.063*sin(u*5.11),s*.063*sin(11.614*u+.81*v)]
      }
      blind.grid(k===1?petal:chiffon,12,17,f,k>0)
      blind.pipe(brocade,Array.from({length:8},(_,i)=>f(1,i/7)),.021,13,5)
      blind.egg(brocade,k*.644,-.54,.047*s,.141,.054,.069,.156*k,10)
      blind.egg(roseRed,k*.671,-.633,.044*s,.038,.119,.038,-.249*k,9)
    }
    joint(blind,-1.423,2.192,z,(m,{t,air})=>m.rotation.x=s*(-.046-.11*abs(sin(t*2.71))-.146*air))
  }
  return {width:4.728,height:3.187,center:-.309,exhaust:[-2.084,1.28,0]}
}

// Silk festival flags and a revolving pearl suspended on a gold curl.
export function lantern({body:b,joint}){
  const vermilion=paint(0xf91c23,.422,'cloth'),tide=paint(0x008387,.466,'cloth')
  b.pipe(brass,[[1.247,.637,0],[1.926,.409,0],[2.584,.729,0],[2.729,1.075,0],[2.668,1.262,0]],.031,21,8)
  const spark=new Model()
  spark.egg(ruby,0,0,0,.254,.264,.253,null,18)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    spark.pipe(i%2?amber:sun,Array.from({length:14},(_,j)=>{
      const l=PI*j/13,k=a+.694*sin(2*l)+.44*l
      return [.271*sin(l)*cos(k),.271*cos(l),.271*sin(l)*sin(k)]
    }),.021,13,5)
  }
  spark.ring(paintGold,0,0,0,.325,.016,0,21,6)
  for(const s of sides){
    for(let j=0;j<3;j++){
      const k=j*.11
      plume(spark,j%2?sun:amber,[[.021,.087*s,0,.063,.046],[.174,(.138+k)*s,.013,.081,.036],
        [.432-.408*k,(.159+k)*s,0,.052,.039],[.647-k,(.383+k)*s,.011,.003,.002]],{steps:11,ribs:7})
    }
  }
  joint(spark,2.651,1.501,0,(m,{t,boost})=>{
    m.rotation.y=.426*sin(t*6.331)
    m.rotation.z=.167*sin(t*4.238)+.37*boost
    m.position.y=1.534+.106*sin(t*4.129)
  })
  const core=new Model()
  core.ring(sun,0,0,0,.352,.022,flat,22,5)
  for(const s of sides)core.egg(beam,.352*s,0,0,.051,.051,.051,0,7)
  joint(core,2.651,1.501,0,(m,{t})=>{
    m.rotation.x=t*3.471
    m.position.y=1.534+.106*sin(t*4.129)
  })
  for(const s of sides){
    const g=new Model()
    const h=s===1?1.555:1.814
    g.cyl(ink,0,h*.5,0,.02,.043,h,null,8)
    g.cyl(gold,0,h*.5,0,.016,.019,h,null,7)
    g.egg(brocade,0,h,0,.063,.097,.063,0,9)
    g.cyl(amber,0,h-.066,0,.04,.044,.093,null,8)
    const point=(u,v)=>[-u*(.916+.239*Math.abs(2*v-1)),h-.098-.671*v-.118*u+.061*sin(6.244*u),
      s*(.139*sin(u*6.51)+.217*u)]
    g.grid(s>0?vermilion:tide,22,5,point)
    for(const v of [0,1])g.pipe(paintGold,Array.from({length:15},(_,i)=>point(i/14,v)),.022,16,6)
    g.pipe(paintGold,Array.from({length:16},(_,i)=>point(1,i/15)),.016,19,5)
    g.ring(brocade,-.408,h-.441,s*.103,.168,.029,null,16,7)
    g.egg(sun,-.416,h-.437,s*.12,.086,.131,.072,.164,11)
    for(let j=0;j<2;j++){
      const q=point(1,j)
      g.pipe(j?vermilion:paintGold,[q,[q[0]-.192,q[1]+.021,q[2]+.05*s],[q[0]-.364,q[1]-.039,q[2]+.155*s]],.031,9,6)
    }
    joint(g,s===1?-1.118:-.999,1.076,.258*s,(m,{t,air,boost})=>{
      m.rotation.z=.327+.081*sin(t*4.381+s)+air*.062+.138*boost
      m.rotation.y=s*(.397+.264*sin(t*4.71+s))
      m.rotation.x=s*(.188+.064*sin(t*4.717+s))
    })
  }
  return {width:6.619,height:3.132,center:.107,exhaust:[-2.437,1.196,0]}
}
