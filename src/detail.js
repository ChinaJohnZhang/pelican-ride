import {BufferAttribute,Float16BufferAttribute,DataUtils} from 'three'

// Artwork stays in display colours. Preserve values above one (bright spots
// and a few translucent materials), and exact integer shader channel ids.
export function compactAttribute(values,kind){
  if(kind==='normal'){
    const a=new Int16Array(values.length)
    for(let i=0;i<a.length;i++)a[i]=Math.round(Math.min(1,Math.max(-1,values[i]))*32767)
    return new BufferAttribute(a,3,true)
  }
  if(kind==='paint'&&!values.some(v=>v<0||v>1)){
    const a=new Uint8Array(values.length)
    for(let i=0;i<a.length;i++)a[i]=Math.round(255*values[i])
    return new BufferAttribute(a,4,true)
  }
  const a=new Float16BufferAttribute(values.length,kind==='paint'?4:3)
  for(let i=0;i<values.length;i++)a.array[i]=DataUtils.toHalfFloat(values[i])
  return a
}

// The original surfaces are parametric. A second index range can follow
// the same silhouette, seams, joints, colours and smooth normals with
// fewer samples when the bird is small. The two views share every vertex.
const steps=(n,min)=>Math.min(n,Math.max(min,Math.round(n*.55)))
// The game owns one canvas. Pick the sampling grid before building any of
// the scenery, including the pieces that are built lazily after a ride.
export let softwareMesh=false
export function chooseMeshDensity(software){softwareMesh=!!software}
function rasterSteps(n,minimum,fraction){
  return Math.min(n,Math.max(minimum,Math.round(n*fraction)))
}
export function tile(g,offset,start){
  const p=g.parameters
  let w,h,reverse=false,sphere=false,loop=false
  if(g.type==='SphereGeometry'){
    w=p.widthSegments;h=p.heightSegments
    reverse=sphere=true
  }else if(g.type==='TorusGeometry'){
    w=p.tubularSegments;h=p.radialSegments
    loop=true
  }else if(g.type==='TubeGeometry'){
    w=p.radialSegments;h=p.tubularSegments
    reverse=true
  }else if(g.userData.grid){
    ;[w,h,reverse]=g.userData.grid
  }else return null
  if(!Number.isInteger(w)||!Number.isInteger(h)||(w+1)*(h+1)!==g.attributes.position.count)return null
  const x=softwareMesh?rasterSteps(w,loop?Math.min(14,Math.ceil(w*.71)):w>=22?9:4,loop?.43:.31):steps(w,w>=21?13:6)
  const y=softwareMesh?rasterSteps(h,loop?4:h>=18?6:3,.33):steps(h,loop?4:h>=19?10:5)
  if(x===w&&y===h)return null
  return {w,h,x,y,offset,start,reverse,sphere,end:start+g.index.count}
}
export function levels(geometry,indices,cells){
  if(!cells?.length||!softwareMesh&&indices.length<720){
    geometry.setIndex(indices)
    return
  }
  const data=softwareMesh?[]:indices.slice()
  let tail=0
  for(const {w,h,x,y,offset,start,reverse,sphere,end} of cells){
    for(;tail<start;tail++)data.push(indices[tail])
    tail=end
    let v=0
    for(let j=1;j<=y;j++){
      const vn=Math.round(j*h/y)*(w+1)
      let u=0
      for(let i=1;i<=x;i++){
        const un=Math.round(i*w/x)
        const a=offset+v+u,b=offset+v+un,c=offset+vn+u,d=offset+vn+un
        if(reverse){
          if(!sphere||j>1)data.push(a,c,b)
          if(!sphere||j<y)data.push(b,c,d)
        }else data.push(a,b,c,b,d,c)
        u=un
      }
      v=vn
    }
  }
  for(;tail<indices.length;tail++)data.push(indices[tail])
  if(softwareMesh){
    geometry.setIndex(data)
    return
  }
  if(data.length>=indices.length*1.89){
    geometry.setIndex(indices)
    return
  }
  geometry.setIndex(data)
  geometry.setDrawRange(0,indices.length)
  geometry.userData.full=indices.length
}
export function distant(group,reduced){
  group.traverseVisible(obj=>{
    const g=obj.geometry,n=g?.userData.full
    if(n)g.setDrawRange(reduced?n:0,reduced?g.index.count-n:n)
  })
}
