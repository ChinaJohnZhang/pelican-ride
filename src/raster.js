// CPU depth buffer for WebViews with no WebGL context. Reuse the actual
// articulated meshes, skinning, lights, camera and world-space collision path.
// Opaque geometry uses the same reduced index range as a distant GPU view.
import {Matrix3,Matrix4,DoubleSide,BackSide,Frustum,Sphere} from 'three'
import {min,max,abs,clamp,sin,cos,PI,TAU,floor} from './math.js'
const matrix=new Matrix4(),instance=new Matrix4(),mvp=new Matrix4(),view=new Matrix4()
const normal=new Matrix3(),sphere=new Sphere()
const cache=new WeakMap()
function bake(g,eye){
  const {position:p,paint,finish}=g.attributes
  const index=g.index?.array,start=g.drawRange.start
  const count=min(index?.length||p.count,start+g.drawRange.count)-start
  const remap=new Int32Array(p.count).fill(-1),map=[],idx=new Uint32Array(count)
  for(let i=0;i<count;i++){
    const original=index?index[i+start]:i+start
    if(remap[original]===-1){remap[original]=map.length;map.push(original)}
    idx[i]=remap[original]
  }
  const n=map.length,base=new Float32Array(n*6),ids=Uint32Array.from(map)
  if(paint)for(let i=0,k=0;i<n;i++,k+=6){
    const j=ids[i],o=paint.getW(j)
    base[k]=paint.getX(j)*o*255;base[k+1]=paint.getY(j)*o*255;base[k+2]=paint.getZ(j)*o*255
    base[k+3]=finish?.getX(j)??.5;base[k+4]=finish?.getY(j)??0;base[k+5]=finish?.getZ(j)??0
  }
  return {n,ids,idx,base,start,count,eye}
}
function prepared(g,eye){
  const old=cache.get(g)
  if(old&&old.start===g.drawRange.start&&old.eye===eye&&old.count===min(g.index?.count||g.attributes.position.count,g.drawRange.start+g.drawRange.count)-old.start)return old
  const next=bake(g,eye);cache.set(g,next)
  return next
}
const toByte=x=>x>255?255:x<0?0:x|0
const rgb=(r,g,b)=>0xff000000|toByte(b)<<16|toByte(g)<<8|toByte(r)

// Edge functions in pixel centres. Interpolate reciprocal depth and vertex
// light, retaining thin spokes and one-pixel seams without painting over holes.
function triangles(bits,zbuf,width,height,v,idx,side,flip){
  const end=idx.length
  for(let j=0;j<end;j+=3){
    const a=idx[j]*6,b=idx[j+1]*6,c=idx[j+2]*6
    const za=v[a+2],zb=v[b+2],zc=v[c+2]
    if(!(za>0&&zb>0&&zc>0))continue
    const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
    const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay
    const det=ux*vy-uy*vx
    if((side!==2&&det*flip>.0)||abs(det)<.028)continue
    const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(width-1,floor(max(ax,bx,cx)))
    if(x0>x1)continue
    const y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(height-1,floor(max(ay,by,cy)))
    if(y0>y1)continue
    const inv=1/det,du=vy*inv,dv=-uy*inv,eu=-vx*inv,ev=ux*inv
    const u0=(x0-ax)*du+(y0-ay)*eu,v0=(x0-ax)*dv+(y0-ay)*ev
    const ra=v[a+3],ga=v[a+4],ba=v[a+5]
    const ru=v[b+3]-ra,gu=v[b+4]-ga,bu=v[b+5]-ba,zu=zb-za
    const rv=v[c+3]-ra,gv=v[c+4]-ga,bv=v[c+5]-ba,zv=zc-za
    // The long diagonals on a bridge, a spoke or a wing often cover less
    // than 1% of their box. Clip each scanline against all three half-planes
    // before walking the span. Tiny projected faces use the cheaper box.
    const area=(x1-x0+1)*(y1-y0+1)
    if(area>=96&&x1-x0>=7&&abs(det)<area*.83){
      const dw=-du-dv,iu=du?1/du:0,iv=dv?1/dv:0,iw=dw?1/dw:0
      const eps=.0001
      for(let y=y0;y<=y1;y++){
        const a=u0+(y-y0)*eu,b=v0+(y-y0)*ev,d=1-a-b
        let lo=0,hi=x1-x0
        if(du>0)lo=max(lo,(-a-eps)*iu)
        else if(du<0)hi=min(hi,(-a-eps)*iu)
        else if(a < -eps)continue
        if(dv>0)lo=max(lo,(-b-eps)*iv)
        else if(dv<0)hi=min(hi,(-b-eps)*iv)
        else if(b < -eps)continue
        if(dw>0)lo=max(lo,(-d-eps)*iw)
        else if(dw<0)hi=min(hi,(-d-eps)*iw)
        else if(d < -eps)continue
        const first=Math.ceil(lo),last=floor(hi)
        if(last<first)continue
        let u=a+first*du,v=b+first*dv,k=y*width+x0+first
        for(let x=first;x<=last;x++,u+=du,v+=dv,k++){
          const z=za+zu*u+zv*v
          if(z<=zbuf[k])continue
          zbuf[k]=z
          bits[k]=rgb(ra+ru*u+rv*v,ga+gu*u+gv*v,ba+bu*u+bv*v)
        }
      }
      continue
    }
    for(let y=y0;y<=y1;y++){
      let u=u0+(y-y0)*eu,w=v0+(y-y0)*ev,k=y*width+x0
      for(let x=x0;x<=x1;x++,k++,u+=du,w+=dv){
        if(u<-.0001||w<-.0001||u+w>1.0001)continue
        const z=za+zu*u+zv*w
        if(z<=zbuf[k])continue
        zbuf[k]=z
        bits[k]=rgb(ra+ru*u+rv*w,ga+gu*u+gv*w,ba+bu*u+bv*w)
      }
    }
  }
}

// A separate vertex program handles the moving pupils, white highlights and
// both lanes of the wave course. Keep it off the common painted-mesh path.
function special(v,k,x,y,z,j,g,m,eye,kind){
  const uniforms=m.uniforms
  let r=243,h=169,b=53
  if(eye){
    const u=(x*uniforms.side.value-uniforms.focus.value.x)*8.826,t=(y-uniforms.focus.value.y)*8.059
    const radius=t*t+u*u
    if(radius>1){r=255;h=243;b=220}
    else{
      const lit=(u+.303)**2+(t-.39)**2<.05||(u-.179)**2+(t-.517)**2<.014
      if(lit){r=h=b=255}
      else if((u-.035)**2+(t-.074)**2<.472){r=25;h=15;b=19}
      else{const amber=clamp(.467-t*.734);r=67+184*amber;h=26+99*amber;b=10+24*amber}
    }
  }else if(kind===1){
    const f=g.attributes.segment.array[j*3+1],behind=g.attributes.segment.array[j*3+2]
    const a=f<.1?1:0
    r=15+175*a;h=193-108*f+58*a-42*behind;b=248-81*f-33*behind
  }else if(kind===2){
    r=62;h=186;b=229
  }else if(kind===3){r=244;h=87+57*cos(j*.217);b=13}
  v[k+3]=r;v[k+4]=h;v[k+5]=b
}
function project(v,packed,g,m,matrix,halfW,halfH,night){
  const p=g.attributes.position.array,nn=g.attributes.normal,n=nn?.array
  const {ids,base,eye}=packed
  const q=mvp.elements,l=normal.elements,scale=nn?.normalized?1/32767:1
  const kind=eye?4:g.attributes.segment?1:m.uniforms?.entry?2:!g.attributes.paint?3:0
  const ghost=!!m.uniforms?.elapsed
  for(let i=0,k=0;i<ids.length;i++,k+=6){
    const j=ids[i],u=j*3,x=p[u],y=p[u+1],z=p[u+2]
    const w=q[3]*x+q[7]*y+q[11]*z+q[15]
    if(w<.144){v[k+2]=0;continue}
    const iw=1/w
    v[k]=(1+(q[0]*x+q[4]*y+q[8]*z+q[12])*iw)*halfW-.5
    v[k+1]=(1-(q[1]*x+q[5]*y+q[9]*z+q[13])*iw)*halfH-.5
    v[k+2]=iw
    if(kind){special(v,k,x,y,z,j,g,m,eye,kind);continue}
    const nx=n[u]*scale,ny=n[u+1]*scale,nz=n[u+2]*scale
    const dx=l[0]*nx+l[3]*ny+l[6]*nz,dy=l[1]*nx+l[4]*ny+l[7]*nz,dz=l[2]*nx+l[5]*ny+l[8]*nz
    const len=1/Math.sqrt(dx*dx+dy*dy+dz*dz+.0000001)
    const facing=clamp(abs(dz)*len)
    const light=clamp((-.36*dx+.77*dy+.518*dz)*len)
    const rim=(1-facing)**2,ambient=clamp(dy*len*.51+.51)
    const tag=base[k+5],glow=clamp(base[k+4]),rough=base[k+3],metal=tag===1
    const warmth=.51+ambient*.253+light*.431
    const gain=glow+(1-glow)*warmth*(1-.16*night)
    const spot=max(.0,(-.184*dx+.416*dy+.888*dz)*len)
    const spot2=spot*spot,spot4=spot2*spot2,spot8=spot4*spot4
    const spec=(spot8*spot8*spot8*(metal?121:42)*(1-rough*.82)+rim*(metal?69:19))*(1-glow)
    let r=base[k]*gain*1.09+spec,h=base[k+1]*gain+spec,b=base[k+2]*(gain*.938+.067+night*.105)+spec
    if(tag===6){r=32+100*ambient+spec;h=64+117*ambient+spec;b=90+130*ambient+spec}
    if(ghost){const a=(r+h+b)*.273;r=17+a*.39;h=54+a*.64;b=105+a*.88}
    v[k+3]=r;v[k+4]=h;v[k+5]=b
  }
}

export class Raster{
  constructor(){
    this.layer=document.createElement('canvas')
    this.ctx=this.layer.getContext('2d')
    this.frustum=new Frustum()
    this.v=new Float32Array(8192*6)
    this.particles=[]
    this.shadow=[]
  }
  resize(w,h){
    if(this.w===w&&this.h===h)return
    this.layer.width=this.w=w;this.layer.height=this.h=h
    this.z=new Float32Array(w*h)
    this.frame=this.ctx.createImageData(w,h)
    this.bits=new Uint32Array(this.frame.data.buffer)
  }
  draw(ctx,scene,camera,night){
    const {bits,z,w,h,frustum}=this
    bits.fill(0);z.fill(0)
    this.particles.length=this.shadow.length=0
    this.faces=0
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    const vp=matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(vp)
    scene.traverseVisible(o=>{
      if(!o.isMesh||!o.layers.isEnabled(0)||!o.material.visible)return
      const g=o.geometry,m=o.material,attr=g.attributes,eye=m.userData?.owner==='rider'
      if(attr.source&&attr.form){this.particles.push(o);return}
      if(attr.strength){this.shadow.push(o);return}
      if(!attr.paint&&!attr.segment&&!m.uniforms?.entry&&!(attr.uv&&attr.normal&&attr.position.usage===35048))return
      if(!g.drawRange.count)return
      if(!g.boundingSphere)g.computeBoundingSphere()
      const dynamic=attr.position.usage===35048
      const count=o.isInstancedMesh?o.count:1
      for(let i=0;i<count;i++){
        let model=o.matrixWorld
        if(o.isInstancedMesh){
          o.getMatrixAt(i,instance)
          model=instance.premultiply(model)
        }
        sphere.copy(g.boundingSphere).applyMatrix4(model)
        if(!dynamic&&!frustum.intersectsSphere(sphere))continue
        const info=prepared(g,eye)
        if(!info.n)continue
        if(info.n*6>this.v.length)this.v=new Float32Array(info.n*8)
        mvp.multiplyMatrices(vp,model)
        view.multiplyMatrices(camera.matrixWorldInverse,model)
        normal.getNormalMatrix(view)
        project(this.v,info,g,m,model,w*.5,h*.5,night)
        const flip=(model.determinant()<0?-1:1)*(m.side===BackSide?-1:1)
        triangles(bits,z,w,h,this.v,info.idx,m.side===DoubleSide?2:0,flip)
        this.faces+=info.idx.length/3
      }
    })
    this.shadows()
    this.ctx.putImageData(this.frame,0,0)
    ctx.drawImage(this.layer,0,0)
    this.sprites(ctx,camera)
  }
  shadows(){
    const {bits,z,w,h}=this
    for(const o of this.shadow)for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,instance)
      const q=mvp.multiplyMatrices(matrix,instance.premultiply(o.matrixWorld)).elements
      if(q[15]<=0)continue
      const zoom=1/q[15],x=(1+q[12]*zoom)*w*.5,y=(1-q[13]*zoom)*h*.5
      const a=max(1,abs(q[0])*zoom*w*.5),b=max(1,abs(q[9]-q[13]*zoom*q[11])*zoom*h*.5)
      const s=o.geometry.attributes.strength.array[i]*.73
      const x1=min(w,Math.ceil(x+a)),y1=min(h,Math.ceil(y+b))
      for(let j=max(0,floor(y-b));j<y1;j++)for(let l=max(0,floor(x-a));l<x1;l++){
        const k=l+j*w
        if(z[k]>zoom*1.018||!bits[k])continue
        const d=1-((j-y)/b)**2-((l-x)/a)**2
        if(d<0)continue
        const u=1-s*d,c=bits[k]
        bits[k]=rgb((c&255)*u,((c>>8)&255)*u,((c>>16)&255)*u+11*(1-u))
      }
    }
  }
  sprites(ctx,camera){
    const w=this.w,h=this.h,f=h*.5*camera.projectionMatrix.elements[5]
    for(const o of this.particles){
      const {source,paint,form}=o.geometry.attributes,p=source.array,c=paint.array,d=form.array
      const q=mvp.multiplyMatrices(matrix,o.matrixWorld).elements
      for(let i=0;i<o.geometry.instanceCount;i++){
        const j=i*4,k=i*3,x=p[j],y=p[j+1],z=p[j+2],type=d[k+2]
        const dz=q[3]*x+q[7]*y+q[11]*z+q[15]
        if(dz<.19)continue
        const X=(1+(q[0]*x+q[4]*y+q[8]*z+q[12])/dz)*w*.5,Y=(1-(q[1]*x+q[5]*y+q[9]*z+q[13])/dz)*h*.5
        if(X<0||Y<0||X>=w||Y>=h||this.z[floor(Y)*w+floor(X)]>1.01/dz)continue
        const sx=d[k]*f/dz,sy=d[k+1]*f/dz
        if(sx<.45||sy<.45||sx>w)continue
        ctx.save()
        ctx.translate(X,Y);ctx.rotate(-p[j+3]);ctx.scale(sx,sy)
        ctx.fillStyle=ctx.strokeStyle='rgb('+floor(c[j]*255)+','+floor(c[j+1]*255)+','+floor(c[j+2]*255)+')'
        ctx.globalAlpha=clamp(c[j+3])*(type===0?.075:type===7?.14:.85)
        ctx.beginPath()
        if(type===1||type===4){
          const n=type===1?8:10
          for(let a=0;a<n;a++){
            const r=a%2?(type===1?.22:.51):1,ang=a*TAU/n
            ctx.lineTo(r*sin(ang),-r*cos(ang))
          }
          ctx.closePath()
        }else ctx.arc(0,0,type===0?.64:.82,0,2*PI)
        if(type===6){ctx.lineWidth=.14;ctx.stroke()}else ctx.fill()
        ctx.restore()
      }
    }
  }
}
