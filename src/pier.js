import { PlaneGeometry, ShaderMaterial, InstancedBufferAttribute, DoubleSide } from 'three'
import {Kit,Batch,group,v3} from './mesh.js'
import {clamp,lerp,cos,sin,PI,floor,max,min,mod,hash} from './math.js'
import {SEA} from './sky.js'
import {softwareMesh} from './detail.js'

export class Shadows {
  constructor(scene){
    const g=new PlaneGeometry(2,2)
    g.rotateX(-PI/2)
    this.v=new InstancedBufferAttribute(new Float32Array(80),1)
    g.setAttribute('strength',this.v)
    const mat=new ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 vPos;
        varying float darkness;
        attribute float strength;
        void main(){
          vPos=uv*2.-1.;
          darkness=strength;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 vPos;
        varying float darkness;
        void main(){
          float a=1.-smoothstep(.04,1.,length(vPos));
          gl_FragColor=vec4(.075,.075,.205,a*darkness);
        }`
    })
    this.batch=new Batch(scene,g,80,mat)
    this.batch.mesh.renderOrder=2
  }
  put(x,y,z,w,d,k=.4,angle=0){
    this.v.array[this.batch.used]=k
    this.batch.put(x,y,z,w,[0,angle,0],1,d)
  }
  flush(){this.v.needsUpdate=true;this.batch.flush()}
}

import {surfaceEnv,paint,Model,artMaterial,artTwo,brass,gold,steel,rim,bronze,aged,seam} from './brdf.js'
import {TAU,abs} from './math.js'
import {sides,axisZ} from './sculpt.js'

const L=.768,width=3.326,span=L*7
const timber=color=>paint(color,.683,'timber')
const sun=[0xe09252,0xcf8151,0xd28a59,0xe1935d,0xd98a52,0xd98455]
const wood=timber(0x8d4e32),dark=timber(0x683520),wet=timber(0x413336)
const iron=paint(0x334454,.4,'metal'),rope=paint(0xe0aa68,.755,'wool'),coil=paint(0xb67845,.733,'wool')
const cream=paint(0xffe9be,.652,'wool'),vermilion=paint(0xb92219,.641,'cloth')
export function foam(parent){
  const g=new PlaneGeometry(2,2)
  g.rotateX(-PI/2)
  const mat=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,uniforms:surfaceEnv,
    vertexShader:`
      varying vec2 xy;
      varying float phase;
      void main(){
        vec4 anchor=instanceMatrix*vec4(position,1.);
        xy=position.xz;
        phase=instanceMatrix[3].z;
        gl_Position=projectionMatrix*modelViewMatrix*anchor;
      }
    `,
    fragmentShader:`
      uniform sampler2D uDetail;
      uniform float uClock,uNight,uTwilight;
      varying vec2 xy;
      varying float phase;
      void main(){
        float t=uClock;
        vec2 p=xy*vec2(1.,1.18);
        float r=length(p);
        vec2 seed=vec2(t*.539+phase,t*.726);
        vec4 n=texture2D(uDetail,(p*vec2(11.,13.)+seed)/256.);
        float breakUp=texture2D(uDetail,(p*vec2(24.,36.)-seed*.7)/256.).b;
        float surface=r+(.75*n.g+.16*breakUp-.455)*.121;
        float trail=exp(-2.35*abs(p.x+.021*(breakUp-.5)))*smoothstep(-.05,.43,p.y)*(1.-smoothstep(.22,1.,r));
        float pool=(1.-smoothstep(.03,.77,surface))*.69+trail*.38;
        float crest=.312+.027*sin(3.4*t+phase)+.011*sin(2.*t+p.y*32.);
        float delta=abs(surface-crest);
        float ring=(1.-smoothstep(.016,.085,delta))*(.54+n.r*.614);
        ring+=.418*(1.-smoothstep(.016,.058,abs(surface-crest*1.74)))*smoothstep(.286,.755,n.b);
        vec3 white=mix(vec3(.905,.997,.978),vec3(.298,.74,.94),uNight);
        white=mix(white,vec3(1.,.73,.447),uTwilight*.664);
        vec3 shade=mix(vec3(.031,.287,.341),vec3(.012,.058,.145),uNight);
        float fade=smoothstep(.179,.232,r);
        gl_FragColor=vec4(mix(shade,white,clamp(ring,.0,1.)),clamp(max(ring*fade,pool),0.,.891));
      }
    `
  })
  mat.forceSinglePass=true
  return new Batch(parent,g,60,mat)
}
function plank(idx){
  const b=new Model()
  const grain=timber(sun[idx])
  const half=width/2
  b.box(dark,0,-.164,0,1,.208,width-.317)
  b.box(timber(0x86452e),0,-.276,0,1,.065,width-.218)
  b.box(grain,0,-.075,0,.995,.151,width+.041*hash(idx+743),0,.018)
  for(const s of sides){
    b.box(wood,0,-.206,1.502*s,.998,.114,.114)
    b.box(timber(0xbe7440),0,-.172,1.56*s,1,.04,.023)
    const x=(idx%2?.287:-.266)*s
    if(!softwareMesh)for(const a of sides){
      b.cyl(wood,a*.313,.0,1.374*s,.044,.048,.006,null,7)
      b.cyl(steel,a*.313,.003,1.374*s,.028,.029,.006,null,8)
    }
    b.box(timber(0x81432d),x,-.076,half*s,.09,.106,.008)
    b.box(timber(0x995738),x*.61,-.036,half*s,.038,.044,.008)
  }
  b.tint((x,y,z)=>[0x643322,Math.min(.43,Math.max(0,Math.abs(x)-.411)*2.98+(y<-.149?.13:0))])
  return b.geometry()
}
function supports(edge=0){
  const b=new Model()
  for(const s of sides){
    const z=1.278*s
    b.cyl(dark,0,-.932,z,.143,.181,1.587,null,11)
    b.cyl(wet,0,-1.509,z,.158,.18,.413,null,11)
    b.cyl(iron,0,-.497,z,.184,.197,.153,null,12)
    b.cyl(aged,0,-.631,z,.184,.184,.056,null,12)
    if(edge>=0)b.rod(wood,[0,-1.37,z],[1.145,-.253,z],.087,.104,6)
    if(edge<=0)b.rod(wood,[0,-1.37,z],[-1.145,-.253,z],.087,.104,6)
  }
  b.box(wood,0,-.364,0,.358,.174,3.196)
  b.box(iron,0,-.369,1.603,.139,.112,.018)
  b.cyl(aged,0,-.366,1.64,.038,.038,.044,axisZ,7)
  return b.geometry()
}
function mooring(){
  const b=new Model()
  b.cyl(wood,0,.253,0,.117,.142,.975,null,14)
  b.cyl(timber(0xe4985d),0,.736,0,.108,.117,.031,null,12)
  b.cyl(iron,0,.228,0,.131,.151,.281,null,13)
  b.cyl(aged,0,.071,0,.174,.174,.085,null,12)
  for(let j=0;j<3;j++)b.ring(rope,0,.46+j*.057,0,.134,.034,axisZ,14,6)
  b.cyl(aged,0,.619,0,.129,.136,.036,null,13)
  b.cyl(bronze,0,.746,0,.028,.03,.018,null,7)
  b.rod(rope,[.107,.54,.081],[.073,.36,.113],.029,.018,6)
  return b.geometry()
}
function rail(){
  const b=new Model()
  const path=Array.from({length:7},(_,i)=>{
    const t=i/6
    return [span*t,.552-.324*sin(t*PI),-.063*sin(t*PI)]
  })
  b.pipe(rope,path,.043,18,8)
  return b.geometry()
}
function preserver(){
  const b=new Model()
  b.ring(vermilion,0,0,0,.314,.099,null,32)
  for(let i=0;i<4;i++){
    b.ring(cream,0,0,0,.312,.104,i*PI/2+.516,7,8,.53)
    b.ring(rope,0,0,.025,.415,.021,i*PI/2+.668,5,6,.218)
  }
  b.ring(coil,0,0,-.011,.461,.015,null,24,5)
  b.rod(rope,[0,.366,0],[0,.672,-.117],.023)
  return b.geometry()
}
function edgeZone(){
  const b=new Model()
  b.box(iron,0,-.021,0,.252,.108,width+.061)
  for(let i=0;i<9;i++){
    const z=i*.366-1.464
    b.box(paint(0xffb71e,.44,'satin',.53),0,.037,z,.253,.012,.186,[0,.241,0])
  }
  b.box(vermilion,0,-.194,0,.204,.271,width+.038)
  b.box(cream,0,-.161,0,.241,.064,width+.058)
  return b.geometry()
}

export class Pier{
  constructor(scene){
    const g=this.g=group(scene)
    const batch=(geom,count)=>new Batch(g,geom,count,artMaterial)
    this.tiles=sun.map((_,i)=>batch(plank(i),47))
    this.legs=batch(supports(),36)
    this.shore=batch(supports(1),24)
    this.foam=foam(g)
    this.knots=batch(mooring(),17)
    this.ropes=batch(rail(),17)
    this.life=batch(preserver(),9)
    this.edges=batch(edgeZone(),12)
    this.batches=[...this.tiles,this.legs,this.shore,this.foam,this.knots,this.ropes,this.life,this.edges]
  }
  support(x,edge=0){
    if(!edge)this.legs.put(x,0,0)
    else this.shore.put(x,0,0,1,[0,edge>0?0:PI,0])
    for(const sign of sides)this.foam.put(x,SEA+.007,sign*1.278,1.029)
  }
  tick(travel,holes,cam,shadows,phase=0){
    const screenWidth=cam.units*cam.aspect
    const left=screenWidth*cam.ax,rightEdge=screenWidth*(1-cam.ax)
    const forward=cam.c<-.02
    const behind=min(46,3.27+(forward?rightEdge:left)/max(.25,abs(cam.c)-cam.s*left/cam.dist))
    const ahead=min(64,3.94+(cam.displace||0)+(forward?left:rightEdge)/max(.25,abs(cam.c)+cam.s*rightEdge/cam.dist))
    const low=floor((travel+phase-behind)/L), high=low+Math.ceil((behind+ahead)/L)
    const right=high*L-phase-travel
    for(let i=low;i<=high;i++){
      let a=i*L-phase,b=a+L
      for(const h of holes){
        if(b<h.left)break
        if(a>=h.right)continue
        if(a<h.left)b=h.left
        else if(b>h.right)a=h.right
        else{a=b;break}
      }
      if(b-a<.016)continue
      const x=(a+b)*.5-travel
      const id=mod(i,6)
      this.tiles[id].put(x,0,0,b-a,null,1,1)
      if(b-a<L*.9)continue
      if(i%5===0&&!holes.some(h=>a<h.right+1.118&&b>h.left-1.118)) {
        this.support(x)
        if(i%15===0)this.life.put(x,-.695,1.697,.871,.168)
      }
      if(i%7===0&&!cam.garage){
        this.knots.put(x,0,-1.526)
        shadows?.put(x+.266,.012,-1.385,.791,.318,.406,-.276)
        if(!holes.some(h=>h.left<b+span&&h.right>a))this.ropes.put(x,0,-1.526)
      }
    }
    for(const h of holes){
      if(h.right-travel< -behind||h.left-travel>right)continue
      for(const [edge,sign] of [[h.left,-1],[h.right,1]]){
        if(edge-travel>right||edge-travel< -behind)continue
        this.edges.put(edge-travel+.124*sign,0,0)
        this.support(edge-travel+.248*sign,sign)
      }
    }
    for(const b of this.batches)b.flush()
  }
}
