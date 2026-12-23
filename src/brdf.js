import {ShaderMaterial,DoubleSide,Color,DataTexture,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter,RGBAFormat,UnsignedByteType} from 'three'
import {rng,TAU,sin,cos,min,max,clamp,lerp,ramp} from './math.js'
import {lighting,v3,Kit,mesh} from './mesh.js'

// Authored materials. Coordinates on the skin are in metres, fixed to the
// relevant articulated part. Specular, fibre and SSS responses are independent.
const channel={satin:0,metal:1,hide:2,down:3,keratin:4,wool:5,glass:6,iris:7,fibre:8,timber:9,cloth:10,rubber:11,straw:12}
export const paint=(hex,rough=.54,style='satin',light=0,ao=1)=>[hex,rough,light,ao,channel[style]]
export const brass=paint(0xeeb053,.26,'metal'), gold=paint(0xffc24a,.175,'metal'), steel=paint(0xc0d2d2,.237,'metal')
export const bronze=paint(0x9b5a2c,.3,'metal'), aged=paint(0x684431,.37,'metal'), rim=paint(0x373336,.34,'metal')
export const leather=paint(0x74351b,.58,'hide'), hide=paint(0xa54e23,.5,'hide'), seam=paint(0x44221c,.65,'hide')
export const cream=paint(0xfff6e2,.76,'down'),white=paint(0xfff8ed,.73,'down'),warm=paint(0xf9e4c0,.79,'down')
export const tip=paint(0x2d3746,.65,'down'),deep=paint(0x142035,.65,'down'),flame=paint(0xff6d11,.51,'keratin')
export const coral=paint(0xff9a24,.4,'keratin'),charcoal=paint(0x25181b,.73),thread=paint(0xffdfa2,.68,'cloth')

const noise=()=>{
  const size=256,data=new Uint8Array(size*size*4),r=rng(3911)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+y*size)
    data[i]=r()*255;data[i+1]=r()*255;data[i+2]=r()*255;data[i+3]=r()*255
  }
  const map=new DataTexture(data,size,size,RGBAFormat,UnsignedByteType)
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter
  map.wrapS=map.wrapT=RepeatWrapping;map.generateMipmaps=true;map.needsUpdate=true
  return map
}
export const surfaceEnv={
  ...lighting,
  uDetail:{value:noise()},
  uReflection:{value:null},
  uTwilight:{value:0},
  uActor:{value:0},
  uTide:{value:0}
}
const vs=`
  attribute vec4 paint;
  attribute vec3 finish;
  varying vec4 vPaint;
  varying vec3 vN, vW, vLocal, vFinish;
  varying float vDistance;
  void main(){
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      mat3 basis=mat3(instanceMatrix);
      n/=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
      n=basis*n;
    #endif
    vec4 wc=modelMatrix*p;
    vN=(vec4(normalMatrix*n,0.)*viewMatrix).xyz;
    vW=wc.xyz;
    vLocal=position;
    vPaint=paint;
    vFinish=finish;
    vec4 view=viewMatrix*wc;
    vDistance=-view.z;
    gl_Position=projectionMatrix*view;
  }
`
const fs=`
  varying vec4 vPaint;
  varying vec3 vN,vW,vLocal,vFinish;
  varying float vDistance;
  uniform vec3 uSunDir,uSun,uFill,uFog;
  uniform sampler2D uReflection, uDetail;
  uniform float uShade,uNight,uHaze,uClear,uTwilight,uClock,uTide;
  uniform sampler2D uShadow;
  uniform mat4 uShadowMatrix;

  vec4 grain(vec2 coord){return texture2D(uDetail,coord/256.)-.5;}
  float contact(vec3 point,vec3 normal,float lit){
    if(uShade<.5||abs(point.x)>4.6||abs(point.z)>3.8)return 1.;
    vec3 uv=(uShadowMatrix*vec4(point+.023*normal,1.)).xyz*.5+.5;
    if(min(uv.x,uv.y)<.012||max(uv.x,uv.y)>.988)return 1.;
    float seen=0.;
    float ref=uv.z-.00185-.0018*(1.-lit);
    float scale = .0034+.003*(1.-smoothstep(.0,1.,point.y));
    for(int i=0;i<10;i++){
      float a=float(i)*2.39996;
      vec2 off=scale*vec2(cos(a),sin(a))*sqrt(float(i)*.118);
      seen+=step(ref,textureLod(uShadow,uv.xy+off,0.).r);
    }
    return seen*.10;
  }
  vec3 panorama(vec3 r,float variation){
    float x=.5+r.x*.44+r.z*.064;
    float y=.35+.65*r.y;
    vec3 tex=texture2D(uReflection,clamp(vec2(x,y),.012,.988),variation).rgb;
    vec3 ground=vec3(.122,.059,.063)+vec3(.63,.3,.1)*(1.-smoothstep(-.95,-.43,r.y));
    return mix(ground,tex,smoothstep(-.33,-.07,r.y));
  }
  float pow5(float p){float q=p*p;return q*q*p;}
  float stripes(float x,float softness){
    return smoothstep(1.-softness,1.,cos(x));
  }
  void main(){
    vec3 n=normalize(vN);
    vec3 V=normalize(cameraPosition-vW);
    vec3 albedo=vPaint.rgb;
    float occ=clamp(vPaint.w,.11,1.2);
    float rough=vFinish.x;
    float kind=vFinish.z;
    float metal=0., fibre=0., fuzz=0., glow=vFinish.y;
    float juicy=0.;
    vec3 p=vLocal;
    vec2 uv=vec2(p.x-p.z*.69,p.y+p.z*.596);
    vec2 woodUv=vec2(p.x-p.y*.6,p.z-p.y*.392);
    vec4 g=grain(uv*245.);
    vec4 fine=grain(uv*75.);
    vec4 macro=grain(uv*8.);
    if(kind<.5){
      albedo+=vec3(.038*g.g+.02*fine.x);
      n=normalize(n+g.xyz*.029);
    }else if(kind<1.5){
      metal=1.;
      float value=.13*g.x+.076*fine.y+.052*macro.z;
      n=normalize(n+(vec3(fine.r*.033)+g.zxy*.081)*rough);
      albedo*=1.+value;
    }else if(kind<2.5){
      float value=.21*g.x+.24*fine.y+.24*macro.z;
      albedo*=1.+value;
      n=normalize(n+g.xyz*.223+fine.zxy*.081);
    }else if(kind<3.5 || (kind>7.5 && kind<8.5)){
      fibre=1.;fuzz=step(7.5,kind);
      float t=uv.y+uv.x*.32+.19*uv.x*uv.x+.042*macro.y;
      vec4 streak=grain(vec2(uv.x*23.,t*362.));
      vec4 tuft=grain(vec2(uv.x*14.,t*107.));
      float value=.101*g.g+.026*fine.z+.087*streak.g+.052*tuft.y+.031*macro.x;
      albedo*=1.+value;
      n=normalize(n+.137*streak.rgb+.1*g.rgb+.083*tuft.xyz);
    }else if(kind<4.5){
      juicy=1.;
      float line=grain(vec2(uv.x*66.+uv.y*21.+macro.y*2.,uv.y*18.)).x;
      float wrinkle=grain(vec2(uv.x*121.+macro.y+sin(uv.y*38.),uv.y*27.+macro.x)).x;
      line+=wrinkle*.77;
      albedo*=1.+.083*g.x+.062*fine.z+.039*line+.035*macro.y;
      n=normalize(n+g.xyz*.153+fine.xyz*.064+.049*line);
    }else if(kind<5.5|| (kind>9.5&&kind<10.5)){
      fibre=.6;
      float x=uv.x*215.,y=uv.y*245.;
      float phase=y+3.28*sin(x*.5);
      float pattern=cos(x+1.97*sin(y))*.42+sin(phase)*.48;
      float fade=1.-smoothstep(.79,4.2,fwidth(x)+fwidth(y));
      albedo*=1.+.27*g.g+.145*pattern*fade+.124*fine.z+.067*macro.x;
      n=normalize(n+g.xyz*.24+fine.xyz*.094+fade*vec3(sin(x),cos(phase),cos(y))*.118);
    }else if(kind<6.5){
      vec3 R=reflect(-V,n);
      vec3 refl=panorama(R,.45);
      vec2 skyUV=clamp(vec2(.301+R.x*.26,.488+R.y*.259),.017,.996);
      vec3 clouds=texture2D(uReflection,skyUV,1.).rgb;
      refl=mix(refl,clouds,.638);
      float edge=pow5(1.-clamp(dot(n,V),0.,1.));
      vec3 outC=mix(albedo,refl*vec3(.944,1.026,1.12),.789);
      outC+=vec3(.52,.59,.61)*smoothstep(.986,.999,dot(R,normalize(vec3(-.219,.867,.432))));
      outC*=.67+.492*smoothstep(-.43,.88,-R.y);
      outC=mix(outC,vec3(1.,.85,.54),edge*.62);
      outC+=vec3(.99,.797,.472)*pow(max(.0,dot(R,normalize(vec3(.13,.928,.388)))),161.)*.58;
      outC+=vec3(.95,1.,1.)*pow(max(.0,dot(R,normalize(vec3(-.14,.72,.677)))),38.)*.72;
      gl_FragColor=vec4(outC*occ,1.);return;
    }else if(kind<7.5){
      // Convex eye surface. Its painted brown iris and two catchlights are meshes.
      vec3 R=reflect(-V,n);
      vec3 sky=panorama(R,1.);
      float r=smoothstep(.07,.51,R.y);
      vec3 result=albedo*(vec3(1.,.85,.72)+max(.0,-n.y)*vec3(.48,.37,.11));
      result+=sky*(.08+r*.23);
      result+=pow(max(0.,dot(R,normalize(vec3(-.6,.58,.44)))),180.)*.7;
      gl_FragColor=vec4(result*occ,1.);return;
    }else if(kind<9.5){
      float seed=fract(p.x*57.+.1);
      vec2 st=woodUv;
      vec4 m=grain(st*vec2(3.9,1.41));
      st.x+=.038*m.x+.02*sin(st.y*2.6+st.x*3.);
      vec4 fibres=grain(st*vec2(167.,4.));
      vec4 veins=grain(st*vec2(53.,1.76));
      vec4 ribs=grain(st*vec2(16.,1.07));
      float value=(fibres.b*.36+veins.z*.38+ribs.x*.22)+.14*g.x;
      float u=vW.x+uTide;
      float shade=grain(vec2(u*.826,vW.z*1.14)).g+.52*grain(vec2(u*3.1,vW.z*3.98)).r;
      float pool=smoothstep(.078,.35,shade);
      albedo*=1.+value;
      albedo*=mix(vec3(1.),vec3(.553,.631,.806),pool*.83);
      albedo*=.94+.033*sin(u*7.);
      n=normalize(n+vec3(fibres.g*.163+veins.z*.1,g.z*.08,fine.z*.057));
    }else if(kind>11.5){
      float r=length(vec2(p.x+.106,p.z));
      float a=atan(p.z,p.x+.106);
      float braid=cos(r*223.+p.y*124.+.767*sin(a*118.));
      float wrap=sin(a*124.+r*17.);
      float detail=1.-smoothstep(1.7,6.6,fwidth(r)*209.);
      albedo*=1.+.163*fine.r+.129*g.y+detail*(.126*braid+.093*wrap);
      n=normalize(n+g.xyz*.16+detail*vec3(braid*.217,wrap*.109,wrap*.126));
      fibre=.4;
    }else{
      n=normalize(n+g.xyz*.112);
      albedo*=1.+.16*g.g+.126*fine.z;
    }

    vec3 L=normalize(uSunDir),H=normalize(L+V);
    float NoL=dot(n,L),NoV=abs(dot(n,V));
    float key=max(0.,NoL);
    float fres=pow5(1.-clamp(NoV,.0,1.));
    float through=1.-smoothstep(.02,.68,NoV);
    float shadow=contact(vW,n,key);
    float skyLight=smoothstep(-.72,.85,n.y);
    float scatter=smoothstep(-.53,.49,NoL);
    float bounce=max(.0,-n.y);
    float fill=smoothstep(-.5,.86,dot(n,vec3(.47,.4,.79)));

    vec3 keyColor=mix(vec3(1.15,.809,.45),vec3(.63,.79,1.17),uNight);
    keyColor=mix(keyColor,vec3(1.22,.629,.27),uTwilight);
    vec3 ambient=mix(vec3(.57,.427,.386),vec3(.744,.796,.892),skyLight);
    ambient+=vec3(.336,.19,.084)*bounce+vec3(.152,.126,.102)*fill;
    ambient=mix(ambient,ambient*vec3(.598,.71,.985),uNight*.81);
    ambient+=vec3(.139,.128,.118)*fibre*(1.-key*.927);
    vec3 reflected=vec3(.037,.136,.18)*(1.-max(.0,n.x))*(1.-skyLight);
    vec3 base=albedo*(ambient*mix(.831,1.,shadow)+keyColor*((.43-.129*fibre)*key+.132*scatter)*mix(.14,1.,shadow));
    base+=reflected*(.43+.57*(1.-albedo.r));
    float spec=pow(max(0.,dot(n,H)),mix(300.,8.,sqrt(rough)))*(.89-.82*rough)*1.68;
    vec3 R=reflect(-V,n);
    float studio=pow(max(0.,dot(R,normalize(vec3(.47,.63,.62)))),mix(137.,6.,rough));
    if(metal>.5){
      vec3 refl=panorama(R,1.+rough*4.);
      float line=pow(max(.0,1.-abs(R.y-.35)),9.);
      refl=vec3(.104,.082,.068)+pow(max(vec3(.0),refl),vec3(1.32))*1.14+vec3(.72,.53,.28)*line;
      base=mix(base,albedo*refl,.874);
      base+=vec3(1.,.81,.62)*pow(max(.0,dot(n,H)),62.)*1.45;
    }
    base+=spec*keyColor*shadow;
    base+=studio*vec3(1.,.97,.863)*(.53-.477*rough);
    base+=vec3(.88,.945,1.)*fres*(.105+.159*(1.-rough));
    float rim=through*mix(.016,.78,scatter);
    base+=keyColor*rim*(.29+.272*fibre+.17*juicy)*(.49+.51*shadow);
    base+=vec3(1.,.317,.057)*juicy*(.147*bounce+.14*through);
    base=mix(base,base+keyColor*(.052+.072*through),fuzz);
    base+=juicy*vec3(.127,.083,.04);
    base+=fibre*albedo*.052;
    base*=mix(vec3(.366,.257,.29),vec3(1.),occ*occ);
    base=mix(base,albedo,glow);
    if(kind>8.5&&kind<9.5){
      vec2 cone=vec2((vW.x-4.1)*.318,vW.z*.884);
      float lamp=(1.-smoothstep(.026,1.,dot(cone,cone)))*max(.0,n.y);
      base+=vec3(.483,.302,.073)*(uNight+.25*uTwilight)*lamp;
    }
    // A gentle filmic shoulder keeps white down warm in backlight.
    vec3 hi=max(vec3(.0),base-.84);
    vec3 finalC=min(vec3(.84),base)+.181*(1.-exp(-hi*5.38));
    float d=max(0.,vDistance-uClear);
    float fog=1.-exp(-d*uHaze*.51);
    gl_FragColor=vec4(mix(finalC,uFog,min(.9,fog)),1.);
  }
`
export const artMaterial=new ShaderMaterial({uniforms:surfaceEnv,vertexShader:vs,fragmentShader:fs})
export const artTwo=new ShaderMaterial({uniforms:surfaceEnv,vertexShader:vs,fragmentShader:fs,side:DoubleSide})
export class Model extends Kit{
  build(parent,x=0,y=0,z=0,mat=artMaterial){return mesh(parent,this.geometry(),x,y,z,mat)}
  tint(fn,start=0){
    const c=this.c
    for(let i=start;i<this.p.length;i+=3){
      const j=i/3*4
      const col=fn(this.p[i],this.p[i+1],this.p[i+2],this.n[i],this.n[i+1],this.n[i+2])
      if(col===undefined||col===null)continue
      const [hex,k=1,ao=1]=typeof col==='number'?[col]:col
      c[j]=lerp(c[j],(hex>>16&255)/255,k)
      c[j+1]=lerp(c[j+1],(hex>>8&255)/255,k)
      c[j+2]=lerp(c[j+2],(hex&255)/255,k)
      c[j+3]*=ao
    }
    return this
  }
  vertex(c,x,y,z,nx,ny,nz,shade=1){
    const [hex,r=.5,e=0,o=1,kind=0]=c
    this.p.push(x,y,z)
    this.n.push(nx,ny,nz)
    this.c.push((hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255,o*shade)
    this.f.push(r,e,kind)
  }
}
