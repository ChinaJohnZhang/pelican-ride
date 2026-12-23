import {
  BufferGeometry, Float32BufferAttribute, BufferAttribute, Color, Group, Mesh, InstancedMesh,
  SphereGeometry, CylinderGeometry, BoxGeometry, TorusGeometry, CircleGeometry, TubeGeometry, ConeGeometry,
  CatmullRomCurve3, Matrix4, Matrix3, Vector3, Euler, Quaternion, ShaderMaterial, DoubleSide, DynamicDrawUsage
} from 'three'
import {compactAttribute,tile,levels,softwareMesh} from './detail.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {cos,sin,PI,TAU,clamp,lerp,hypot} from './math.js'

export const v3=(x=0,y=0,z=0)=>new Vector3(x,y,z)
export const group=(parent,x=0,y=0,z=0)=>{
  const g=new Group()
  g.position.set(x,y,z)
  parent?.add(g)
  return g
}
export function rgb(c){
  return v3((c>>16&255)/255,(c>>8&255)/255,(c&255)/255)
}
export function toRGB(target,c,k=1){
  const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255
  target.x=lerp(target.x,r,k);target.y=lerp(target.y,g,k);target.z=lerp(target.z,b,k)
}
export const lighting = {
  uShadow:{value:null}, uShadowMatrix:{value:new Matrix4()}, uShade:{value:0},
  uFog: {value:rgb(0xc4f6ff)}, uFill: {value:rgb(0xa3c6ed)}, uSun: {value:rgb(0xfff4e4)},
  uNight: {value:0}, uHaze: {value:0.019}, uClear:{value:14},
  uSunDir: {value:v3(.329,.774,.537).normalize()}, uClock: {value:0},
}
const vertexShader=`
  attribute vec4 paint;
  attribute vec3 finish;
  varying vec4 vPaint;
  varying vec3 vNormal, vView;
  varying vec2 vFinish;
  varying float vDepth;
  varying vec3 vWorld;
  void main() {
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      n=mat3(instanceMatrix)*n;
    #endif
    vec3 world=(modelMatrix*p).xyz;
    vWorld=world;
    vView=cameraPosition-world;
    vec4 viewP=viewMatrix*vec4(world,1.);
    vDepth=-viewP.z;
    vNormal = (vec4(normalMatrix*n,0.) * viewMatrix).xyz;
    vPaint=paint;
    vFinish=finish.xy;
    gl_Position=projectionMatrix*viewP;
  }
`
// A compact, deliberately palette-based lighting model. All paint and light inputs
// are authored in display space. AO is part of each mesh, never a fullscreen pass.
const fragmentShader=`
  uniform vec3 uSunDir,uFog,uFill,uSun;
  uniform float uNight,uClear,uHaze;
  uniform sampler2D uShadow;
  uniform mat4 uShadowMatrix;
  uniform float uShade;
  float contact(vec3 point,vec3 normal,float lit){
    if(uShade<.5||abs(point.x)>3.7||abs(point.z)>3.46)return 1.;
    vec3 uv=(uShadowMatrix*vec4(point+.027*normal,1.)).xyz*.5+.5;
    if(min(uv.x,uv.y)<.012||max(uv.x,uv.y)>.988)return 1.;
    float seen=0.;
    float ref=uv.z-.0019-.0022*(1.-lit);
    vec2 scale = vec2(.0038+.002*(1.-smoothstep(.0,1.,point.y)));
    for(int i=0;i<9;i++){
      float a=float(i)*2.39996;
      vec2 off=scale*vec2(cos(a),sin(a))*sqrt(float(i)*.127);
      seen+=step(ref,textureLod(uShadow,uv.xy+off,0.).r);
    }
    return seen/9.;
  }
  varying vec4 vPaint;
  varying vec3 vNormal,vView;
  varying vec2 vFinish;
  varying float vDepth;
  varying vec3 vWorld;
  void main() {
    vec3 N=normalize(vNormal);
    vec3 V=normalize(vView);
    vec3 albedo=vPaint.rgb;
    float occ=vPaint.a;
    float gloss=vFinish.x;
    float lit=dot(N,uSunDir);
    float visibility=contact(vWorld,N,max(0.,lit));
    float sky=N.y*.5+.5;
    float ambientSky=smoothstep(-.95,.8,N.y);
    float key=smoothstep(-.28,.42,lit)*.42+max(0.,lit)*.58;
    vec3 ambient=mix(uFill*vec3(.87,.87,.91),.83*uFill+vec3(.21),ambientSky);
    vec3 shade=ambient*.79+uSun*(.4*key);
    vec3 base=albedo*shade*occ;
    // Cool sky reflection and warm light bounced off the planks.
    base+=(vec3(.075,.09,.13)*(1.-key)*(.76+sky*.24)+vec3(.13,.070,.038)*pow(max(0.,-N.y),3.))*occ;
    float fresnel=pow(1.-clamp(dot(N,V),.0,1.),3.);
    float highlight=clamp(dot(N,normalize(V+uSunDir)),0.,1.);
    float spec=pow(highlight,mix(9.,66.,gloss))*gloss;
    float kicker=pow(clamp(dot(N,vec3(-.75,.47,-.46)),0.,1.),3.5);
    base+=uSun*(spec*.6+smoothstep(.987,.999,highlight)*gloss*.25)*occ;
    base+=(vec3(.75,.93,1.)*fresnel*(.1+sky*.12)+vec3(.98,.94,.8)*kicker*.27)*occ;
    base=mix(base,albedo*(.97+.12*max(.0,lit)),vFinish.y);
    base*=mix(vec3(.723,.768,.858),vec3(1.),visibility);
    base+=vec3(.024,.032,.056)*(1.-visibility);
    float d=max(.0,vDepth-uClear);
    float fog=1.-exp(-d*uHaze*(1.+d*.004));
    gl_FragColor=vec4(mix(base,uFog,clamp(fog,0.,.985)),1.);
  }
`
export const paintMat=new ShaderMaterial({uniforms:lighting,vertexShader,fragmentShader})
export const twoSide=paintMat.clone()
twoSide.uniforms=lighting
twoSide.side=DoubleSide

const cache = new Map()
const primitive=(k,create)=>{
  if(!cache.has(k)) cache.set(k,create())
  return cache.get(k)
}
const orientY = v3(0,1,0)
const unit=v3(1,1,1)
const m=new Matrix4(), normal=new Matrix3(),q=new Quaternion(),p=v3(),n=v3(),s=v3(),e=new Euler()
function rot(r) {
  if(r?.isQuaternion) return r
  if(typeof r==='number') e.set(0,0,r)
  else if(r) e.set(r[0],r[1],r[2],r[3]||'XYZ')
  else return q.identity()
  return q.setFromEuler(e)
}
// Build many small shapes into a single draw per independently animated part.
// Paint can be 0xRRGGBB or [0xRRGGBB, gloss, emission, local ambient].
export class Kit {
  constructor(){this.p=[];this.n=[];this.c=[];this.f=[];this.index=[]}
  add(geometry,paint,x=0,y=0,z=0,sx=1,sy=1,sz=1,r,shade){
    const pos=geometry.attributes.position,nn=geometry.attributes.normal,idx=geometry.index
    m.compose(p.set(x,y,z),rot(r),s.set(sx,sy,sz))
    normal.getNormalMatrix(m)
    const offset=this.p.length/3
    const [color,gloss=.13,emission=0,ao=1,kind=0]=typeof paint==='number'?[paint]:paint
    const red=(color>>16 & 255)/255, green=(color>>8 & 255)/255, blue=(color&255)/255
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(m)
      n.fromBufferAttribute(nn,i).applyMatrix3(normal).normalize()
      this.p.push(p.x,p.y,p.z)
      this.n.push(n.x,n.y,n.z)
      this.c.push(red,green,blue,ao*(shade?shade(p,n):1))
      this.f.push(gloss,emission,kind)
    }
    if(idx&&idx.count>=72){
      const patch=tile(geometry,offset,this.index.length)
      if(patch)(this.tiles||=[]).push(patch)
    }
    if(idx) for(let i=0;i<idx.count;i++) this.index.push(offset+idx.array[i])
    else for(let i=0;i<pos.count;i++) this.index.push(i+offset)
    return this
  }
  egg(c,x,y,z,rx,ry=rx,rz=rx,r,seg=16,shade){
    return this.add(primitive('s'+seg,()=>new SphereGeometry(1,seg,Math.ceil(seg*.65))),c,x,y,z,rx,ry,rz,r,shade)
  }
  box(c,x,y,z,w,h,d,r,radius=0){
    if(softwareMesh&&radius<.023)radius=0
    const g=radius>0?primitive('b'+[w,h,d,radius],()=>new RoundedBoxGeometry(w,h,d,1,radius)):primitive('b',()=>new BoxGeometry(1,1,1))
    return radius?this.add(g,c,x,y,z,1,1,1,r):this.add(g,c,x,y,z,w,h,d,r)
  }
  cyl(c,x,y,z,a,b,h,r,seg=14,open=false){
    if(softwareMesh)seg=Math.min(seg,Math.max(Math.max(a,b)>.16?10:5,Math.round(seg*.49)))
    const l=Math.max(a,b),top=+(a/l).toFixed(4),bottom=+(b/l).toFixed(4)
    return this.add(primitive('c'+[top,bottom,seg,+open],()=>new CylinderGeometry(top,bottom,1,seg,1,open)),c,x,y,z,l,h,l,r)
  }
  rod(c,a,b,rad,rad2=rad,seg=12,cap=false){
    const diff=v3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h=diff.length()
    if(h<1e-7) return this
    const orient=q.setFromUnitVectors(orientY,diff.normalize())
    this.cyl(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,rad2,rad,h,orient,seg)
    if(cap){this.egg(c,...a,rad,rad,rad,null,seg);this.egg(c,...b,rad2,rad2,rad2,null,seg)}
    return this
  }
  ring(c,x,y,z,major,minor,r,seg=36,radial=8,arc=TAU){
    return this.add(primitive('t'+[major,minor,radial,seg,arc],()=>new TorusGeometry(major,minor,radial,seg,arc)),c,x,y,z,1,1,1,r)
  }
  pipe(c,points,r,steps=0,seg=8,closed=false){
    const path=new CatmullRomCurve3(points.map(a=>v3(...a)),closed)
    return this.add(new TubeGeometry(path,steps||points.length*4,r,seg,closed),c)
  }
  // Lofts through elliptical sections. X sections are [x,y,z,ry,rz].
  // Y sections are [y,x,z,rx,rz]. Optional partial circumference for bands.
  loft(c,axis,rings,seg=28,a=0,b=TAU,shade){
    return this.add(loft(axis,rings,seg,a,b),c,0,0,0,1,1,1,null,shade)
  }
  grid(c,cols,rows,fn,flip=false){
    return this.add(surface(cols,rows,fn,flip),c)
  }
  occlude(x,y,z,rx,ry,rz,strength=.3){
    for(let i=0,j=3;i<this.p.length;i+=3,j+=4){
      const d=((this.p[i]-x)/rx)**2+((this.p[i+1]-y)/ry)**2+((this.p[i+2]-z)/rz)**2
      this.c[j]*=1-strength*Math.max(0,1-d)**2
    }
    return this
  }
  geometry(deform=false){
    const geom=new BufferGeometry()
    geom.setAttribute('position',new Float32BufferAttribute(this.p,3))
    geom.setAttribute('normal',deform?new Float32BufferAttribute(this.n,3):compactAttribute(this.n,'normal'))
    geom.setAttribute('paint',compactAttribute(this.c,'paint'))
    geom.setAttribute('finish',compactAttribute(this.f,'finish'))
    levels(geom,this.index,deform?null:this.tiles)
    return geom
  }
  build(parent,x=0,y=0,z=0,mat=paintMat){
    return mesh(parent,this.geometry(),x,y,z,mat)
  }
}
export function mesh(parent,geometry,x=0,y=0,z=0,mat=paintMat) {
  const object=new Mesh(geometry,mat)
  object.position.set(x,y,z);parent?.add(object);return object
}
export function surface(cols,rows,fn,flip=false,join=false){
  const pts=[],idx=[]
  for(let j=0;j<=rows;j++){
    for(let i=0;i<=cols;i++){
      pts.push(...fn(i/cols,j/rows,i,j))
      if(i===cols||j===rows)continue
      const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1
      if(flip) idx.push(a,c,b,b,c,d)
      else idx.push(a,b,c,b,d,c)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(pts,3))
  geometry.userData.grid=[cols,rows,flip]
  geometry.setIndex(idx); geometry.computeVertexNormals()
  if(join){
    const ns=geometry.attributes.normal
    for(let j=0;j<=rows;j++){
      const i=j*(cols+1),end=i+cols
      const v=v3().fromBufferAttribute(ns,i).add(v3().fromBufferAttribute(ns,end)).normalize()
      ns.setXYZ(i,v.x,v.y,v.z);ns.setXYZ(end,v.x,v.y,v.z)
    }
  }
  return geometry
}
function loft(axis,rings,seg,a,b) {
  return surface(seg,rings.length-1,(u,_,i,j)=>{
    const [x,y,z,rad1,rad2=rad1]=rings[j],t=lerp(a,b,u)
    if(axis==='x')return [x,y+cos(t)*rad1,z+sin(t)*rad2]
    if(axis==='y')return [y+cos(t)*rad1,x,z-sin(t)*rad2]
    return [y+cos(t)*rad1,z+sin(t)*rad2,x]
  },false,Math.abs(b-a-TAU)<1e-3)
}

export class Batch{
  constructor(parent,geo,count,mat=paintMat){
    const g=new InstancedMesh(geo,mat,count)
    g.frustumCulled=false;g.instanceMatrix.setUsage(DynamicDrawUsage)
    parent.add(g);this.mesh=g; this.used=0
  }
  put(x,y,z,k=1,rotation=null,sy=k,sz=k){
    if(this.used>=this.mesh.instanceMatrix.count)return
    this.mesh.setMatrixAt(this.used++,m.compose(p.set(x,y,z),rot(rotation),s.set(k,sy,sz)))
  }
  flush(){const g=this.mesh;g.count=this.used;g.visible=!!g.count;g.instanceMatrix.needsUpdate=true; this.used=0}
}
export function disposeTree(o){
  o.traverse(obj=>{if(obj.isMesh){obj.geometry.dispose();if(obj.material?.userData?.owner==='rider')obj.material.dispose();if(obj.isInstancedMesh)obj.dispose()}})
  o.removeFromParent()
}
export function clearShapes(){cache.clear()}

// Build one hidden subassembly at a time. If a ride is restored or the
// renderer skips straight to the action, complete it before showing it.
export function prepareModel(actor,immediate=false){
  if(actor.built)return true
  const job=actor.buildJob??=actor.parts()
  do{
    if(job.next().done){
      actor.buildJob=null
      actor.built=true
      clearShapes()
      return true
    }
  }while(immediate)
  return false
}
