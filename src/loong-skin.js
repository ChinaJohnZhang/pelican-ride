import {Mesh,ShaderMaterial,BufferGeometry,Float32BufferAttribute,DynamicDrawUsage,DoubleSide} from 'three'
import {TAU,cos,sin,hypot} from './math.js'

// One continuous tapered surface along the animated spine. A staggered
// scallop follows its local coordinates, so the enamel slides with the body.
function scales(){
  return new ShaderMaterial({
    side:DoubleSide,
    vertexShader:`
      varying vec3 N,V;
      varying vec2 v;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        V=-p.xyz;
        N=normalMatrix*normal;
        v=uv;
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec3 N,V;
      varying vec2 v;
      void main(){
        vec3 n=normalize(N),eye=normalize(V);
        float y=cos(v.x*6.283185);
        vec3 sun=normalize(vec3(-.272,.91,.538));
        float light=max(0.,dot(n,sun));
        float rim=pow(1.-clamp(dot(n,eye),0.,1.),2.17);
        float spine=smoothstep(.07,.92,y);
        vec3 base=mix(vec3(.992,.645,.036),vec3(.899,.119,.009),spine*.706);
        float row=v.y*22.;
        float u=v.x*10.;
        float arc=fract(u)-.5;
        float lower=fract(row*.5)-.433+.215*arc*arc*4.;
        float next=fract(u+.5)-.5;
        float upper=fract(row*.5+.5)-.433+.215*next*next*4.;
        float dist=min(abs(lower),abs(upper));
        float a=clamp(fwidth(dist),.011,.24);
        float shadow=1.-smoothstep(.037,.101+a,dist);
        float line=1.-smoothstep(.015,.037+a*.44,dist);
        float tiny=1.-smoothstep(.026,.085,length(fwidth(v)));
        base*=1.-.41*shadow*tiny;
        base=mix(base,vec3(1.,.894,.174),line*tiny);
        float seam=1.-smoothstep(.028,.099,abs(fract(v.y*22.+.321*(1.+y))-.5));
        vec3 belly=mix(vec3(1.,.913,.662),vec3(.934,.614,.195),seam*.78);
        base=mix(base,belly,1.-smoothstep(-.664,-.587,y));
        base=mix(base,vec3(1.,.914,.199),1.-smoothstep(.011,.046,abs(y+.599)));
        vec3 col=base*(vec3(.733,.512,.378)+vec3(.472,.616,.546)*light);
        col+=vec3(.991,.526,.214)*rim*.762;
        col+=vec3(1.,.926,.533)*pow(max(0.,dot(normalize(eye+sun),n)),36.)*.541;
        gl_FragColor=vec4(col,1.);
      }
    `
  })
}
const sides=28
export class LoongSkin{
  constructor(parent,n){
    const geo=new BufferGeometry()
    const uv=[],idx=[],row=sides+1
    this.p=new Float32BufferAttribute((n+1)*row*3,3).setUsage(DynamicDrawUsage)
    this.n=new Float32BufferAttribute((n+1)*row*3,3).setUsage(DynamicDrawUsage)
    this.cross=[]
    for(let i=0;i<=n;i++)for(let j=0;j<=sides;j++){
      const a=j/sides
      uv.push(a,i/n)
      if(!i)this.cross.push([cos(a*TAU),sin(a*TAU)])
      if(!i||!j)continue
      const k=i*row+j
      idx.push(k-row-1,k-1,k,k-row-1,k,k-row)
    }
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geo.setAttribute('position',this.p)
    geo.setAttribute('normal',this.n)
    geo.setIndex(idx)
    const m=new Mesh(geo,scales())
    parent.add(m)
    m.frustumCulled=false
  }
  follow(frame){
    let k=0
    const count=frame.length-1
    for(let i=0;i<=count;i++){
      const q=frame[i],a=frame[Math.max(i-1,0)],b=frame[Math.min(i+1,count)]
      const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
      const h=hypot(dx,dz),d=hypot(h,dy)
      const zx=dz/h,zz=-dx/h
      const yx=-dx*dy/(d*h),yy=h/d,yz=-dz*dy/(d*h)
      const r=.672*(1-.589*(i/count)**2)
      for(const [up,side] of this.cross){
        const x=zx*side+yx*up,y=yy*up,z=zz*side+yz*up
        this.p.setXYZ(k,q.x+r*x,q.y+r*y,q.z+r*z)
        this.n.setXYZ(k++,x,y,z)
      }
    }
    this.p.needsUpdate=this.n.needsUpdate=true
  }
}
