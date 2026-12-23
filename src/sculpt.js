import {BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3} from 'three'
import {v3,surface} from './mesh.js'
import { Model,paint,artTwo,cream,tip } from './brdf.js'
import {PI,TAU,clamp,min,max,abs,sqrt,cos,sin,lerp,smooth,ramp,rng} from './math.js'

export const sides=[-1,1],axisZ=[PI/2,0,0]
export function spline(rings,t){
  const k=clamp(t)*(rings.length-1),j=Math.floor(k),u=k-j
  const a=rings[max(0,j-1)],b=rings[j],c=rings[min(j+1,rings.length-1)],d=rings[min(j+2,rings.length-1)]
  return b.map((y,i)=>y+.5*u*((c[i]-a[i])+u*((2*a[i]-5*y+4*c[i]-d[i])+u*(3*(y-c[i])+d[i]-a[i]))))
}
export function loftXYZ(model,material,axis,points,seg=24,subdiv=3){
  const n=(points.length-1)*subdiv
  const rows=[]
  for(let i=0;i<=n;i++){
    const f=spline(points,i/n)
    f[3]=max(.00015,f[3]);f[4]=max(.00015,f[4])
    rows.push(f)
  }
  model.loft(material,axis,rows,seg)
  return model
}
// A tapered, curved, closed section generated in parallel-transport frames.
export function sweep(b,c,stations,seg=16,radial=8,flat=1,offset=0){
  const curve=new CatmullRomCurve3(stations.map(a=>v3(a[0],a[1],a[2])),false,'catmullrom')
  const steps=seg,frames=curve.computeFrenetFrames(steps,false)
  const centers=curve.getSpacedPoints(steps)
  const radii=centers.map((_,i)=>spline(stations,i/steps)[3])
  const g=surface(radial,steps,(s,t,i,j)=>{
    const point=centers[j],r=max(.0001,radii[j])
    const p=point.clone().addScaledVector(frames.normals[j],r*cos(TAU*s+offset)).addScaledVector(frames.binormals[j],r*flat*sin(TAU*s+offset))
    return p.toArray()
  },false,true)
  b.add(g,c);return b
}

export function plume(model,c,stations,{steps=11,ribs=9,side=1,plane='z',twist=0,line=false}={}){
  const section=(v,t)=>{
    const [x,y,z,h,d]=spline(stations,v)
    const w=cos(t)*max(.0001,h),depth=sin(t)*max(.0001,d)+twist*w
    if(plane==='z')return [x,y+w,z+depth]
    if(plane==='y')return [x,y+depth,z+w]
    return [x+w,y,z+depth]
  }
  const reversed=plane==='x'?stations[stations.length-1][1]>stations[0][1]:(stations[stations.length-1][0]<stations[0][0])!==(plane==='y')
  const g=surface(ribs,steps,(u,v)=>section(v,u*TAU),reversed,true)
  model.add(g,c)
  if(line){
    const k=stations.map(([x,y,z,h,d])=>[x,y,z+side*d*.981])
    model.pipe([0xf6dfbd,.7,.04,.84,3],k,.0036,steps,4)
  }
}
// Tapered down, combed from the area-weighted triangles of a curved skin.
// The root and tip have different normals to catch grazing sunlight naturally.
export function groom(mesh,{count=2100,seed=17,from=0,until=mesh.index.length,brush,colors,segments=2}={}){
  const p=mesh.p,n=mesh.n,idx=mesh.index,r=rng(seed)
  const v1=v3(),v2=v3(),v3p=v3(),f=v3(),pos=v3(),norm=v3(),dir=v3(),brushDir=v3(),side=v3(),root=v3(),tip=v3(),end=v3(),sample=v3(),temp=v3()
  let sum=0
  const cdf=[]
  for(let k=from;k<until;k+=3){
    v1.fromArray(p,idx[k]*3)
    v2.fromArray(p,idx[k+1]*3).sub(v1)
    v3p.fromArray(p,idx[k+2]*3).sub(v1)
    sum+=v2.cross(v3p).length()
    cdf.push(sum)
  }
  const b=new Model()
  for(let j=0;j<count;j++){
    const t=sum*r()
    let l=0,u=cdf.length-1
    while(l<u){const mid=(l+u)>>1;if(cdf[mid]<t)l=mid+1;else u=mid}
    const i=from+l*3,a=idx[i]*3,m=idx[i+1]*3,c=idx[i+2]*3
    const r1=sqrt(r()),r2=r(),w1=1-r1,w2=r1*(1-r2),w3=1-w1-w2
    pos.fromArray(p,a).multiplyScalar(w1).addScaledVector(v2.fromArray(p,m),w2).addScaledVector(v3p.fromArray(p,c),w3)
    norm.fromArray(n,a).multiplyScalar(w1).addScaledVector(v2.fromArray(n,m),w2).addScaledVector(v3p.fromArray(n,c),w3).normalize()
    const data=brush(pos,norm,r)
    if(!data)continue
    const [x,y,z,len=.08,fluff=.035,width=.01]=data
    dir.set(x,y,z)
    dir.addScaledVector(norm,-dir.dot(norm)).normalize()
    brushDir.copy(dir).multiplyScalar(len)
    side.crossVectors(norm,dir).normalize()
    root.copy(pos).addScaledVector(norm,-.005)
    end.copy(pos).add(brushDir).addScaledVector(norm,fluff)
    const bend=(r()-.5)*len*.314
    const shade=.886+.17*r()
    const col=colors?.(pos,norm,r)||[0xfff1d6,.75,0,1,8]
    let ix=b.p.length/3
    for(let j=0;j<=segments;j++){
      const u=j/segments
      sample.copy(root).lerp(end,u).addScaledVector(side,bend*sin(u*PI)).addScaledVector(norm,len*.105*sin(u*PI))
      temp.copy(norm).addScaledVector(dir,.24*u).normalize()
      const off=width*(1-u*.925)*.5
      for(const k of sides){
        tip.copy(sample).addScaledVector(side,k*off)
        f.copy(temp).addScaledVector(side,.173*k)
        b.vertex(col,tip.x,tip.y,tip.z,f.x,f.y,f.z,lerp(shade*.88,shade*1.07,u))
      }
      if(j>0){b.index.push(ix-2,ix,ix-1,ix-1,ix,ix+1)}
      ix+=2
    }
  }
  return b
}
export function hairs(model,random,points,density,start,end,material){
  const c=material||[0xfff4df,.74,0,1,8]
  for(let i=0;i<density;i++){
    const k=(random()-.5),spl=(random()-.5)
    const path=points.map(([x,y,z,w],j)=>{
      const t=j/(points.length-1)
      return [x+(random()-.5)*.045*t,y+k*w*(1+t*.3)+random()*.025*t,z+w*spl*.78,(1-.94*t)*(start+(end-start)*random())]
    })
    sweep(model,c,path,7,3)
  }
}
