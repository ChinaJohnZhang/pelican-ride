import {SphereGeometry,PlaneGeometry,DoubleSide,Mesh,ShaderMaterial,Vector3} from 'three'
import {Model,artTwo,paint,gold} from './brdf.js'
import {Batch,clearShapes,group} from './mesh.js'
import {Loong} from './loong.js'
import {flightHeight} from './procession.js'
import {sin,cos,min,max,PI,TAU,clamp,mod,lerp,abs,ramp} from './math.js'
import {sides,sweep} from './sculpt.js'

const amber=paint(0xffa412,.274,'metal',.342)
const lime=paint(0xffed62,.288,'metal',.471)
const glint=paint(0xfffdcf,.273,'satin',.858)
const red=paint(0xe01c10,.391,'cloth',.214)
const silk=paint(0xff4d14,.331,'cloth',.384)
const cherry=paint(0xbe1135,.471,'cloth')
const dark=paint(0x681b20,.473,'timber')
const bronze=paint(0x923700,.37,'metal',.113)
const blue=paint(0x24cecb,.31,'glass',.24)
const ivory=paint(0xfff3d7,.46,'down',.246)
const ringX=[0,PI*.5,0],ringY=[PI*.5,0,0]

function streamer(root){
  const mat=new ShaderMaterial({
    uniforms:{
      elapsed:{value:0},advance:{value:0},target:{value:0},glide:{value:0},
      glow:{value:0},fade:{value:0},charged:{value:0}
    },
    side:DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 p;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        p=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      uniform float elapsed,advance,target,glide,fade,glow,charged;
      varying vec3 p;
      float line(float x,float k){
        float a=max(.019,fwidth(x));
        return 1.-smoothstep(k,k+a,abs(x));
      }
      void main(){
        float t=elapsed;
        float x=p.x+advance;
        float z=abs(p.z);
        float border=sin(x*.73+.37*sin(t))*.077;
        float edge=z-border;
        float band=sin(x*.37-z*.55)*.31+.19*cos(x*.86+z*1.05);
        float hot=1.-smoothstep(.31,1.53,abs(p.z-target));
        float lane=exp(-1.48*abs(p.z-glide))*(1.-smoothstep(-1.1,.59,p.x));
        float angle=abs(fract((x-.606*abs(p.z-target))*.212)-.5);
        float turn=line(angle,.046)*hot;
        vec3 sea=mix(vec3(.012,.434,.637),vec3(.04,.841,.824),.51+band*.441-glow*.043);
        sea=mix(sea,vec3(.009,.286,.507),.94*smoothstep(2.772,5.35,edge));
        vec3 fire=vec3(1.,.553,.025),shine=vec3(1.,.986,.693);
        sea=mix(sea,vec3(.373,.991,.962),lane*.716);
        sea=mix(sea,vec3(.766,.964,1.),line(z-1.53,.014)*.301);
        sea=mix(sea,vec3(1.,.594,.074),hot*glow*.415);
        sea=mix(sea,shine,turn*glow*smoothstep(.627,2.116,p.x)*.825);
        sea=mix(sea,fire,line(edge-4.858,.171));
        sea=mix(sea,shine,line(edge-4.872,.056)+line(edge-4.422,.018)*.817);
        float diamond=abs(fract(x*.351)-.5)*1.66+abs(edge-4.588);
        sea=mix(sea,shine,line(diamond-.192,.044));
        float flecks=sin(x*2.59+p.z*.681+sin(p.z*12.19+sin(x*3.)))+sin(x*1.168-p.z*19.714);
        sea+=.198*smoothstep(1.575,1.98,flecks);
        sea=mix(sea,vec3(1.,.77,.14),charged*.25);
        float fog=smoothstep(12.,45.,p.x);
        float alpha=(.846+.13*hot-.262*fog)*(1.-smoothstep(4.899,5.376,edge))*(1.-smoothstep(24.,52.,p.x));
        gl_FragColor=vec4(sea,alpha*fade);
      }`
  })
  const ribbon=new Mesh(new PlaneGeometry(68,11),mat)
  ribbon.position.set(19,flightHeight-.181,0)
  ribbon.rotation.set(-PI*.5,0,0)
  ribbon.renderOrder=1
  root.add(ribbon)
  return mat.uniforms
}
function cloud(){
  const b=new Model()
  for(const [x,y,z,r] of [[0,.583,0,1.17],[.542,.01,.797,.715],[.077,.134,-.927,.927],[-.396,.048,.976,.902],[-.727,.12,-1.64,.529],[.211,.041,1.91,.583]]){
    const i=b.p.length
    b.egg(ivory,x,y,z,r,r*.79,r,null,14)
    b.tint((u,v)=>[0x929fec,ramp(.783,-.583,v)*.841],i)
  }
  return b.geometry()
}
function lantern(){
  const b=new Model()
  b.ring(gold,0,.897,0,.121,.035,ringX,14,5)
  b.egg(lime,0,1.041,0,.063,.129,.061,null,9)
  b.egg(red,0,0,0,.733,.783,.736,null,13)
  for(let i=0;i<9;i++){
    const a=i*TAU/9
    b.egg(i%2?silk:red,.483*cos(a),0,.483*sin(a),.298,.716,.291,null,8)
  }
  for(const s of sides){
    b.cyl(dark,0,s*.731,0,.356,.373,.174,null,10)
    b.cyl(gold,0,s*.672,0,.388,.396,.069,null,10)
    b.ring(amber,0,s*.431,0,.663,.036,ringY,16,5)
  }
  b.cyl(cherry,0,-1.234,0,.121,.204,.855,null,8)
  b.egg(lime,0,-.928,0,.172,.195,.172,null,8)
  b.egg(blue,0,-1.138,0,.114,.097,.114,null,8)
  return b.geometry()
}
function luminous(){
  const b=new Model()
  b.egg(amber,0,0,0,.693,.71,.71,null,19)
  b.egg(lime,-.103,.108,-.033,.629,.586,.613,null,18)
  b.egg(glint,-.565,.278,-.184,.161,.186,.166,null,12)
  b.ring(bronze,0,0,0,.903,.096,ringX,30,8)
  b.ring(glint,-.034,0,0,.934,.044,ringX,32,7)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    b.egg(i%2?glint:gold,0,cos(a)*.976,sin(a)*.976,.093,.211,.087,[a,0,0],8)
  }
  for(const s of sides){
    b.egg(silk,0,.07,1.051*s,.186,.216,.16,null,9)
    sweep(b,lime,[[0,.117,1.033*s,.114],[.011,.283,1.273*s,.161],[.131,.49,1.493*s,.066],[.189,.744,1.554*s,.008]],11,7)
  }
  return b
}


export class ProcessionArt{
  constructor(scene){
    this.root=group(scene)
    this.root.visible=false
  }
  prepare(){
    if(this.dragon)return
    const root=this.root
    this.dragon=new Loong(root)
    this.lights=new Batch(root,lantern(),18,artTwo)
    this.banks=new Batch(root,cloud(),24,artTwo)
    this.path=streamer(root)
    this.shield=ward(root)
    this.pearl=luminous().build(root,0,0,0,artTwo)
    const halo=new Model()
    halo.ring(lime,0,0,0,1.154,.048,ringY,30,7)
    halo.ring(glint,0,0,0,1.05,.03,ringY,26,6)
    this.mark=halo.build(root)
    this.lip=new Vector3()
    clearShapes()
  }
  update(r,lens,fx,m,reduced){
    const root=this.root
    root.visible=!!m&&m.blend>.017
    if(!root.visible)return
    this.prepare()
    const {a,blend:f,current:o}=m
    const t=r.t,age=t-a.start,left=a.end-t,p=a.phase
    const end=ramp(2.891,1.711,left)
    const far=ramp(2.022,.031,left)
    const win=m.guard>0?end:0
    const form=ramp(.282,.979,f)
    const flight=flightHeight
    const drift=reduced?0:1
    const charge=1-ramp(.053,1.64,t-m.guard)
    const elapsed=t-m.guard
    this.shield.visible=elapsed<1.697
    if(this.shield.visible){
      const swell=ramp(0,.36,elapsed)
      this.shield.position.set(0,r.y+1.932,r.z)
      this.shield.scale.setScalar(1.47+1.327*swell)
      this.shield.material.uniforms.pulse.value=ramp(1.645,.529,elapsed)*swell
      this.shield.material.uniforms.time.value=t
      if(!reduced)for(let i=0;i<9;i++){
        const e=TAU*i/9+elapsed*2.968
        const radius=2.568+.287*elapsed
        fx.shine(-.725,r.y+1.887+radius*sin(e),r.z+radius*cos(e),1.067*charge,0xffd858,t)
      }
    }
    const motion=age*(reduced?.6:1)
    const path=this.path
    path.elapsed.value=motion
    path.advance.value=r.x*1.946
    path.target.value=o?.z||0
    path.glide.value=r.z
    path.fade.value=form
    path.glow.value=o?ramp(o.open-.017,o.open+.213,t):0
    path.charged.value=charge
    for(let j=0;j<11;j++){
      const x=mod(6.46*j-r.x*1.323,71.06)-13
      const alpha=ramp(-13,-6,x)*ramp(55,36,x)*form
      if(alpha<=.011)continue
      for(const s of sides){
        const y=flight-1.48+.41*sin(motion*1.234+j*3.26+s)
        const z=6.419+.647*sin(j*9.194+s*.539)
        this.banks.put(x,y,z*s,alpha*2.27,[0,.221*s,-.148],alpha*1.209,alpha*1.466)
      }
    }
    this.banks.flush()
    for(let j=0;j<7;j++){
      const x=mod(10.133*j-r.x*1.963,70.931)-11.36
      const alpha=ramp(-8,-1,x)*ramp(54,34,x)*form
      if(alpha<=.011)continue
      for(const s of sides){
        const z=5.736+.329*sin(motion*.866+j)
        const y=flight+1.951+.431*cos(motion*2.265+1.649*j+s)
        this.lights.put(x,y,s*z,alpha*.789,[.147*s,0,.129*sin(motion*1.566+s*2.44+j)])
        fx.shine(x,y,s*z,alpha*1.378,0xff8d32,t)
      }
    }
    this.lights.flush()
    const dragon=this.dragon
    const body=dragon.root
    const since=o?t-o.open:10
    const open=ramp(-.302,-.047,since)*ramp(.439,.116,since)
    const beat=(t-a.start)*1.381
    const yaw=.763*sin(beat*.388+p)+.123*cos(beat*.813-p)
    const forward=18.128+drift*1.741*cos(beat*.826)+5.72*(1-form)-.842*open-6.543*win
    const depth=lens.dist+forward
    const fy=lens.safe.y+lens.safe.h*(lens.wide?.311:.286)
    const elevation=lens.pitch+Math.atan((fy-lens.ay)*lens.focal)
    const height=lens.camera.position.y-Math.tan(elevation)*depth
    const unit=depth*lens.focal*lens.safe.h
    const size=min(.092,.14*lens.ratio)*unit
    const sway=drift*sin(beat*.724+p)
    const lead=o?o.z:0
    body.scale.setScalar(size*ramp(.376,.997,f))
    body.visible=form>.031
    body.position.set(forward,height+.541*sin(beat*2.398)-open*.371+far*10.66,1.426*sway+.441*lead)
    body.rotation.set(.093*cos(p+beat)*drift,PI+yaw,-.071*drift+far*.569)
    const blink=1-ramp(.009,.085,abs(mod(age+.53,3.837)-1.336))
    dragon.animate(motion,p,open,win,-yaw,blink)
    const sphere=this.pearl
    const u=clamp(since/1.443)
    sphere.visible=!!o&&since>-.063
    this.mark.visible=!!o&&since>0
    if(o&&sphere.visible){
      // Launch from the moving lower lip, then settle on the indicated
      // current. Arrival coincides with the exact fixed-step scoring plane.
      const k=ramp(-.046,.451,u)
      const lip=dragon.head.localToWorld(this.lip.set(1.497,-.638,0))
      const h=lerp(lip.y,flight+2.117,k)+1.438*sin(u*PI)
      const x=lerp(lip.x,0,u)
      const z=lerp(lip.z,o.z,k)
      const grow=ramp(-.068,.105,since)
      sphere.position.set(x,h,z)
      sphere.scale.setScalar(grow*(1.017+.073*sin(t*9)))
      sphere.rotation.x=.26*sin(t*5.219)
      this.mark.position.set(x,flight-.133,o.z)
      this.mark.scale.setScalar(grow*(1.09+.092*sin(14*t)))
      fx.shine(x-.521,h,z,2.657,0xff9d16,t)
      fx.glitter(x,h,1.26,o.id,t,'sun',z)
      if(!reduced)for(let j=1;j<5;j++)fx.shine(x+.613*j,h+.114*j,z,1.271-.194*j,0xffdb48,t+.29*j)
    }
  }
}


function ward(root){
  const shell=new ShaderMaterial({
    uniforms:{pulse:{value:0},time:{value:0}},
    transparent:true,depthWrite:false,side:DoubleSide,
    vertexShader:`
      varying vec3 n,viewP;
      varying vec2 v;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        viewP=-p.xyz;
        n=normalMatrix*normal;
        v=uv;
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      uniform float pulse,time;
      varying vec3 n,viewP;
      varying vec2 v;
      void main(){
        float dotV=abs(dot(normalize(viewP),normalize(n)));
        float rim=pow(1.-dotV,2.2);
        float band=sin(22.*v.y+15.*time+sin(v.x*37.6991)*.8);
        float etch=smoothstep(.915,.988,band);
        vec3 warm=mix(vec3(1.,.496,.013),vec3(1.,1.,.653),clamp(rim*1.39+etch*.41,0.,1.));
        vec3 col=mix(vec3(.223,.966,1.),warm,smoothstep(.16,.62,rim+etch*.35));
        gl_FragColor=vec4(col,(.016+rim*(.851+.611*etch))*pulse);
      }
    `
  })
  const mesh=new Mesh(new SphereGeometry(1,38,21),shell)
  mesh.renderOrder=2
  root.add(mesh)
  return mesh
}
