import {ShaderMaterial,Vector2} from 'three'
import {Model,paint,cream} from './brdf.js'
import {group,surface} from './mesh.js'
import {sweep,hairs} from './sculpt.js'
import {TAU,PI,sin,cos,rng,max,abs} from './math.js'

const dark=paint(0x38171a,.688,'down')
function eyeMaterial(sign){
  const mat=new ShaderMaterial({
    uniforms:{side:{value:sign},focus:{value:new Vector2(.041,.021)}},
    vertexShader:`
      varying vec3 vWorld,normalV;
      varying vec2 xy;
      uniform float side;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vWorld=w.xyz;
        xy=vec2(position.x*side,position.y);
        normalV=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      uniform vec2 focus;
      uniform float side;
      varying vec2 xy;
      varying vec3 vWorld,normalV;
      float oval(vec2 p,vec2 pos,float r) {return 1.-smoothstep(r-.011,r+.011,length(p-pos));}
      void main(){
        vec3 n=normalize(normalV);
        vec3 view=normalize(cameraPosition-vWorld);
        vec2 p=(xy-focus)*vec2(8.826,8.059);
        float d=length(p);
        float angle=atan(p.y,p.x);
        float sky=smoothstep(-.39,.78,p.y);
        vec3 bone=mix(vec3(1.,.957,.875),vec3(.57,.369,.292),smoothstep(.076,.193,xy.y+xy.x*.216));
        bone*=.86+.1*dot(n,view)+.045*smoothstep(.011,.158,-xy.y+.047);
        bone*=1.-.148*smoothstep(.737,1.,length((xy-vec2(0.,.021))*vec2(5.,6.86)));
        float ridges=.085*cos(angle*48.+cos(d*9.4))+.06*sin(angle*89.+sin(angle*7.));
        vec3 iris=mix(vec3(.963,.494,.115),vec3(.099,.027,.046),smoothstep(-.861,.51,p.y));
        iris*=.847+(.92-d)*.645+ridges;
        iris=mix(iris,vec3(.166,.042,.037),smoothstep(.841,.982,d));
        vec3 pupil=vec3(.031,.011,.018)+.057*sky;
        iris=mix(iris,pupil,oval(p,vec2(.035,.074),.691));
        iris+=vec3(.18,.103,.021)*oval(p,vec2(-.043,-.797),.127);
        vec3 col=mix(iris,bone,smoothstep(.982,1.006,d));
        col+=vec3(.094,.153,.238)*sky*smoothstep(.11,.19,p.y+.132*sin(p.x*3.11))*(1.-smoothstep(.64,.98,d));
        vec2 h=vec2(-.324,.39)+n.xy*.056;
        col+=.07*oval(p,h,.279);
        col+=.939*oval(p,h,.196);
        col+=.72*oval(p,h+vec2(.419,.167),.078);
        col+=.616*oval(p,vec2(.483,-.572),.063);
        col+=vec3(.158,.095,.043)*(1.-smoothstep(.3,1.,length(p+vec2(.37,.06))));
        gl_FragColor=vec4(col,1.);
      }`
  })
  mat.userData.owner='rider'
  return mat
}
export function createEye(parent,sign){
  const joint=group(parent,.502,.051,.374*sign)
  joint.rotation.order='YXZ'
  joint.rotation.y=sign===1?.952:PI-.952
  joint.rotation.x=-.029
  const lids=group(joint)
  const lens=new Model(),eye=new Model()
  const shape=(a,t)=> {
    const x=cos(a)*t,k=sin(a)*t
    return [x*.19*sign,(k<0?.119:.172)*k-x*.009-.003,.061-.069*(.81*t*t+.19*t**4)+.012*max(0,-k)]
  }
  lens.add(surface(48,14,(a,v)=>shape(TAU*a,v),sign>0,true),cream)
  const mat=eyeMaterial(sign)
  lens.build(lids,0,0,0,mat)
  const upper=[],lower=[]
  for(let i=0;i<=18;i++){
    const t=i/18,a=PI*t
    const pt=shape(a,1)
    upper.push([pt[0],pt[1],pt[2]+.009,.005+.014*sin(t*PI)**.814])
    const q=shape(-a,1)
    lower.push([q[0],q[1]+.003,q[2]+.009,.002+.005*sin(t*PI)])
  }
  sweep(eye,dark,upper,29,8)
  sweep(eye,paint(0xad6d56,.56,'hide'),lower,21,6)
  eye.add(surface(36,5,(u,v)=>{
    const f=shape(TAU*u,1+.234*v)
    f[2]=-.017-.037*v+.016*sin(PI*v)+.013*max(0,-sin(TAU*u))
    return f
  },sign>0,true),paint(0xffe3c5,.69,'down'))
  for(let i=0;i<7;i++){
    const a=(.68+.046*i)*PI
    const [x,y,z]=shape(a,1)
    const len=.01+.004*i
    sweep(eye,dark,[[x*.96,y*.96,z+.005,.0056],[x-.4*len*sign,y+.009,z+.014,.004],[x-len*sign,y+.021+len*.574,z+.008,.0002]],4,4)
  }
  eye.build(lids)
  const brow=new Model()
  const knots=[[-.165*sign,.172,-.066,.001],[-.095*sign,.232,-.035,.017],[.014*sign,.255,-.039,.026],[.126*sign,.205,-.06,.001]]
  sweep(brow,dark,knots,18,8)
  hairs(brow,rng(sign+650),knots,4,.001,.0024,dark)
  const eyebrow=brow.build(joint)
  return {lids,focus:mat.uniforms.focus.value,eyebrow,sign}
}
