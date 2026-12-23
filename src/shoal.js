import { DoubleSide,ShaderMaterial } from 'three'
import {surfaceEnv,Model} from './brdf.js'
import {surface} from './mesh.js'
import {loftXYZ,sweep,plume,sides} from './sculpt.js'
import {sin,cos,lerp,PI,TAU,abs,max,min,ramp,clamp,hash} from './math.js'

// Pearlescent scales, glazed shell and enamel. The last channel is also a
// small skeletal mask for the tail, side fins, claws and walking legs.
const gloss=(color,rough=.42,lit=.1,type=0)=>[color,rough,lit,1,type]
const eye=gloss(0xfffbed,.37,.64),ink=gloss(0x23122a,.58,.433),glossy=gloss(0x20132a,.119,.32)
const glint=gloss(0xffffee,.31,.986),peach=gloss(0xff9872,.32,.23),apricot=gloss(0xffe2a2,.381,.39)
const ruby=gloss(0xe61621,.354,.156),red=gloss(0xff3721,.361,.208),scarlet=gloss(0xfa341b,.388,.191)
const tangerine=gloss(0xff6519,.435,.22),wine=gloss(0x991427,.564,.134),burnt=gloss(0xb93713,.514,.269)
const violet=gloss(0x8734a3,.423,.124),strawberry=gloss(0xe1246a,.385,.2)
const outline=gloss(0x64214a,.43,.184)
const vs=`
  uniform float uClock;
  attribute vec4 paint;
  attribute vec3 finish;
  varying vec4 vColor;
  varying vec3 vWorld,vNormal,vLook;
  varying vec3 vSurface;
  void main(){
    vec3 a=position;
    float kind=finish.z,u=uClock;
    float phase=sin(instanceMatrix[3].x*.37);
    if(kind>.5&&kind<1.5){
      float d=smoothstep(.114,.62,a.x);
      a.z+=d*.159*sin(u*12.3+phase*1.38);
      a.y+=d*.029*sin(u*9.7+phase*2.4);
    }else if(kind>1.5&&kind<2.5){
      float f=sin(u*9.6+phase*2.+a.y*3.)*.165;
      a.y+=f*(a.x+.32);
      a.z+=f*a.x*sign(a.z);
    }else if(kind>2.5&&kind<3.5){
      float d=smoothstep(.2,.485,a.y);
      a.x+=.107*sign(a.x)*d*sin(u*8.3+phase*4.);
    }else if(kind>3.5&&kind<4.5){
      float d=smoothstep(.46,1.02,abs(a.x));
      float p=u*14.+a.z*10.+sign(a.x)*1.57;
      a.x+=d*.071*sin(p);
      a.y+=d*.082*max(0.,cos(p));
    }
    vec4 w=modelMatrix*instanceMatrix*vec4(a,1.);
    vWorld=w.xyz;
    vLook=cameraPosition-w.xyz;
    vNormal=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
    vSurface=finish;
    vColor=paint;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`
const fs=`
  uniform float uNight,uTwilight;
  uniform vec3 uSunDir;
  varying vec4 vColor;
  varying vec3 vWorld,vNormal,vLook;
  varying vec3 vSurface;
  void main(){
    vec3 N=normalize(vNormal),V=normalize(vLook);
    if(dot(N,V)<0.)N=-N;
    vec3 base=vColor.rgb;
    float rough=vSurface.x;
    float lit=vSurface.y;
    float key=max(0.,dot(uSunDir,N));
    float fill=clamp(dot(N,vec3(.344,.469,.764))*.48+.52,.0,1.);
    float edge=pow(1.-max(0.,dot(V,N)),3.);
    vec3 refl=reflect(-V,N);
    vec3 color=mix(vec3(1.23,.874,.54),vec3(.561,.77,1.36),uNight);
    vec3 shadow=mix(vec3(.813,.668,.734),vec3(.589,.612,.862),uNight);
    vec3 light=shadow+key*.581*color+vec3(.169,.219,.23)*fill+max(0.,-N.y)*vec3(.16,.051,.019);
    light*=1.-.086*uTwilight;
    vec3 result=base*mix(light,vec3(1.),lit);
    float spec=pow(max(0.,dot(refl,uSunDir)),mix(110.,9.,rough))*.643;
    spec+=pow(max(0.,dot(refl,vec3(.33,.77,.518))),mix(129.,12.,rough))*.682;
    result+=spec*color*(1.-rough)*(1.-lit*.32);
    result+=max(0.,N.y)*.064*vec3(.857,.928,1.);
    result+=edge*color*vec3(.395,.428,.463)*(.543+.457*key)*(1.-lit);
    result*=vColor.w;
    gl_FragColor=vec4(result,1.);
  }
`
export const marine=new ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:DoubleSide,uniforms:surfaceEnv})

export function fish(rare){
  const b=new Model()
  const body=gloss(rare?0x00ebec:0xffc611,.32,.412,1)
  const fin=gloss(rare?0x015fec:0xfd5411,.32,.31,1)
  const shimmer=rare?0xffffff:0xffffa7
  const wing=gloss(rare?0xffefb7:0xff820e,.296,.31,2)
  const rows=[
    [-.421,-.038,0,.013,.026],[-.385,.014,0,.132,.117],
    [-.274,.02,0,.234,.211],[-.087,.008,0,.282,.243],
    [.072,0,0,.257,.206],[.228,.001,0,.175,.117],[.327,0,0,.059,.062],[.394,0,0,.034,.02]
  ]
  loftXYZ(b,body,'x',rows,17,2)
  b.tint((x,y,z)=>{
    const belly=ramp(-.048,-.172,y+.063*x)
    if(belly)return [shimmer,belly*.987]
    return [rare?0x0b8df0:0xff7116,ramp(.123,.279,y)*.786]
  })
  for(const s of sides){
    plume(b,fin,[[.245,0,0,.035,.013],[.381,.061*s,0,.101,.054],[.52,.137*s,0,.087,.038],[.573,.213*s,0,.033,.017],[.566,.241*s,0,.001,.001]],{steps:7,ribs:6})
    const rot=[-.131*s,-.513*s,.007]
    b.egg(ink,-.273,.054,.187*s,.101,.115,.051,rot,10)
    b.egg(eye,-.283,.052,.204*s,.092,.103,.052,rot,10)
    b.egg(glossy,-.31,.051,.24*s,.061,.079,.031,rot,11)
    b.egg(glint,-.348,.092,.257*s,.027,.026,.015,null,7)
    b.egg(peach,-.188,-.053,.229*s,.068,.036,.018,rot,7)
    for(let i=0;i<3;i++){
      const x=.012+i*.074
      b.egg(gloss(shimmer,.31,.58,1),x,.131-i*.017,(.205-.024*i)*s,.023,.027,.014,[-s*.52,.417*s,.1],6)
    }
    if(rare){
      for(let i=0;i<3;i++){
        const t=i/2,z=s*.206
        const pts=[[-.062,.014,z,.041,.047],[.12,.1-.099*t,z*1.25,.103-.039*t,.045],[.269+.072*t,.173-.186*t,z*1.53,.063,.037],[.294+.092*t,.311-.254*t,z*1.85,.004,.003]]
        plume(b,i===0?gloss(0xfffefd,.37,.432,2):wing,pts,{steps:7,ribs:6})
      }
    }else{
      plume(b,wing,[[-.04,.012,.224*s,.026,.042],[.063,-.024,.252*s,.074,.057],[.168,-.092,.29*s,.047,.026],[.195,-.126,.294*s,.002,.007]],{steps:7,ribs:6})
    }
  }
  plume(b,fin,[[-.178,.238,0,.007,.024],[.021,.269,0,.088,.074],[.163,.245,0,.053,.023],[.199,.167,0,.011,.002]],{steps:7,ribs:6})
  b.egg(rare?gloss(0xff6c21,.416,.4):burnt,-.407,-.037,.043,.017,.032,.062,.218,8)
  b.egg(glint,-.061,.208,.176,.075,.024,.018,[-.51,.02,.045],8)
  return b.geometry()
}
export function heart(){
  const b=new Model()
  const paint=gloss(0xff1b4c,.311,.394)
  const g=surface(44,18,(u,v)=>{
    const a=TAU*u,t=Math.PI*v,r=sin(t)
    const x=.422*sin(a)**3
    const y=.0295*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+.047
    return [x*r,y*r,.23*cos(t)]
  },false,true)
  b.add(g,paint)
  b.tint((x,y)=>[0xff6e87,ramp(-.05,.308,y)])
  b.egg(glint,-.22,.221,.158,.082,.034,.017,.763,8)
  return b.geometry()
}


function face(b,x,y,z,boss=false){
  for(const s of sides){
    const u=x+s*(boss?.219:.209),a=boss?.162:.187
    const off=boss?-.017:-.02
    b.egg(boss?outline:wine,u,y+.027,z-.048,a*1.165,.232,.176,null,12)
    b.egg(eye,u,y,z,a,.208,.166,null,14)
    b.egg(ink,u+off-.011*s,y-.006,z+.125,.106,.138,.056,[0,-.255,-.02],12)
    b.egg(glossy,u+off-.011*s,y-.006,z+.153,.081,.107,.046,[0,-.255,-.02],12)
    b.egg(glint,u+off-.049,y+.052,z+.193,.034,.036,.016,null,8)
    b.egg(glint,u+off+.031,y+.017,z+.198,.012,.012,.007,null,6)
    const kink=boss?.153:.117
    sweep(b,ink,[[x+.009*s,y+.059,z+.144,.008],[x+.081*s,y+.085,z+.174,.045],
      [x+.261*s,y+.179,z+.158,.061],[x+.383*s,y+.222,z+.096,.047],
      [x+.496*s,y+kink+.078,z+.016,.004]],12,7)
  }
}
export function crabBody(){
  const b=new Model()
  loftXYZ(b,ruby,'y',[
    [-.401,-.02,0,.044,.041],[-.349,0,.021,.437,.322],[-.233,0,.016,.618,.435],
    [-.027,0,0,.725,.504],[.087,0,-.023,.746,.493],[.176,0,-.044,.693,.468],
    [.264,0,-.063,.571,.423],[.303,0,-.082,.425,.338],[.335,0,-.044,.027,.069]
  ],24,2)
  b.tint((x,y,z)=>y<0?[0xff9548,ramp(-.065,-.19,y)*.905]:[0xff6933,ramp(-.013,.254,y)*.849])
  b.occlude(0,.162,.415,.63,.224,.254,.245)
  for(const s of sides){
    b.rod(ruby,[.191*s,.174,.191],[.218*s,.34,.226],.147,.118,9)
    b.rod(wine,[.46*s,-.07,.029],[.821*s,.103,.024],.12,.099,8)
    b.egg(red,.623*s,.014,.022,.143,.114,.12,.15*s,9)
    for(let j=0;j<3;j++){
      const f=j/2
      b.egg(peach,s*(.436+.102*f),-.015+.042*f,.407-.081*f,.037-.009*f,.029,.028,null,7)
      b.egg(scarlet,s*(.619+.073*f),.147-.117*f,-.069-.067*f,.112,.094,.099,null,7)
    }
    b.egg(apricot,s*.39,.212,-.118,.116,.129,.144,null,10)
  }
  face(b,0,.311,.336)
  sweep(b,ink,[[-.181,-.169,.478,.009],[-.113,-.114,.493,.031],[0,-.061,.502,.038],[.113,-.114,.493,.031],[.181,-.168,.478,.009]],11,7)
  sweep(b,peach,[[-.079,-.137,.492,.001],[0,-.115,.504,.013],[.073,-.131,.489,.002]],6,5)
  return b.geometry()
}
export function legs(){
  const b=new Model()
  const cl=gloss(0xdd2520,.37,.182,4),ch=gloss(0xa61a24,.371,.138,4)
  for(const s of sides)for(let i=0;i<4;i++){
    const z=(i-1.5)*.271
    const x=.928-.112*abs(i-1.34),y=-.176-.071*cos(i*1.83)
    b.rod(ch,[.32*s,-.149,z*.88],[x*s,y,z],.081,.071,6)
    b.egg(cl,.705*x*s,lerp(-.147,y,.56),z*.939,.161,.104,.103,-.186*s,7)
    b.egg(cl,x*s,y,z,.089,.084,.081,null,8)
    sweep(b,cl,[[x*s,y,z,.082],[s*(x+.07),y-.089,z*1.076,.077],[s*(x+.119),-.436,z*1.186,.044],[s*(x+.097),-.544,z*1.303,.005]],6,6)
  }
  return b.geometry()
}
export function claw(s){
  const b=new Model(),pinch=gloss(0xfc3321,.33,.166,3)
  loftXYZ(b,pinch,'y',[
    [-.168,0,0,.014,.019],[-.119,-.016*s,0,.15,.116],
    [.011,.014*s,0,.261,.226],[.155,.021*s,0,.274,.195],[.285,.019*s,0,.167,.08],[.314,.011*s,0,.048,.026]
  ],16,2)
  b.tint((x,y,z)=>[0xff832f,ramp(.14,.31,y)*.575])
  const edge=b.p.length
  loftXYZ(b,pinch,'y',[
    [.119,.084*s,0,.164,.172],[.25,.139*s,0,.175,.163],[.345,.164*s,.006,.123,.108],
    [.459,.132*s,.025,.073,.061],[.528,.091*s,.041,.039,.036],[.576,.045*s,.049,.002,.002]
  ],13,2)
  loftXYZ(b,pinch,'y',[
    [.113,-.13*s,0,.124,.154],[.276,-.168*s,0,.12,.117],
    [.408,-.137*s,0,.061,.081],[.453,-.071*s,.036,.032,.042],[.46,-.035*s,.031,.002,.002]
  ],13,2)
  b.tint((x,y,z)=>[0xffbd71,ramp(.305,.536,y)*.835],edge)
  b.egg(gloss(0xffd1a1,.19,.623,3),.121*s,.068,.192,.082,.026,.024,-.429*s,8)
  return b.geometry()
}
export function puffer(){
  const b=new Model()
  b.egg(violet,0,0,0,.721,.708,.653,null,26)
  b.tint((x,y,z)=>y<-.02?[0xffb7b1,ramp(-.092,-.216,y+.043*x)*.997]:[0xdc4ab3,ramp(.06,.687,y)*.937])
  b.occlude(-.031,.119,.575,.604,.324,.244,.354)
  const tips=b.p.length
  for(let i=0;i<12;i++){
    const a=TAU*(i+.42)/12,u=cos(a),v=sin(a)
    const len=.923+.076*hash(i+957)
    b.rod(strawberry,[.59*u,.59*v,.04],[len*u,len*v,.045],.157,.007,10)
    b.egg(strawberry,.671*u,.668*v,.013,.137,.121,.134,a,9)
  }
  b.tint((x,y)=>[0xff8c56,ramp(.74,.961,Math.hypot(x,y))],tips)
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=.426+.071*i
      b.egg(peach,x*s,-.104+.07*i,.519-.061*i,.053,.041,.042,null,8)
      b.egg(violet,x*s*.832,.462-.071*i,.344-.033*i,.061,.071,.068,null,8)
    }
    for(let j=0;j<3;j++){
      const q=j*.106-.14
      b.egg(j%2?peach:strawberry,s*.734,q-.144,.207,.234,.088,.076,[0,-.267*s,s*(q*2.814-.026)],9)
    }
  }
  face(b,-.044,.124,.532,true)
  b.ring(strawberry,-.063,-.204,.613,.126,.069,null,17,8)
  b.ring(tangerine,-.063,-.204,.676,.109,.052,null,17,8)
  b.egg(ink,-.063,-.204,.648,.109,.109,.043,null,12)
  b.egg(peach,-.071,-.256,.686,.057,.022,.009,null,7)
  return b.geometry()
}
