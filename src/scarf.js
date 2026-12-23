import {Model,paint,artTwo} from './brdf.js'
import {group,mesh} from './mesh.js'
import {loftXYZ,sides} from './sculpt.js'
import {PI,sin,cos,ramp,max} from './math.js'
// Height along each rear fairing in the coordinates of the frame. Keep
// the scarf free at both ends and let it ride above the actual accessory.
function sweepHeight(bike){
  switch(bike.id){
    case 10:return bike.tuned?[2.791,.561,1.388]:[2.789,.508,.516]
    case 11:if(bike.tuned)return [2.935,1.194,1.252];break
    case 14:return bike.tuned?[3.152,.798,.847]:[2.541,.513,.773]
    case 16:if(bike.tuned)return [2.971,.949,1.064];break
  }
}
function streamer(parent,material,idx){
  const width=idx?.109:.132
  const len=idx?1.362:1.749
  const steps=46,ring=12,b=new Model()
  const sections=Array.from({length:steps+1},(_,j)=>{
    const t=j/steps
    return [-len+t*len,0,0,width*(1-.28*t+.056*sin(PI*3*t)),.037]
  })
  b.loft(material,'x',sections,ring)
  const geom=b.geometry(true)
  const attr=geom.attributes.position,pts=attr.array.slice(),cl=geom.attributes.paint
  for(let j=0;j<attr.count;j++){
    const row=Math.floor(j/(ring+1))
    if(row===4||row===5||row===8||row===9)cl.setXYZ(j,1,.882,.687)
    if(row===3||row===6||row===7||row===10)cl.setXYZ(j,.49,.042,.031)
  }
  const m=mesh(parent,geom,-.384,.414,idx?.024:.211,artTwo)
  m.frustumCulled=false
  return (t,speed,fly,hit,sweep)=>{
    const torso=parent.parent
    const pitch=torso.rotation.z
    const rate=7.12+.188*speed
    // Each ring moves as a cross-section. Sample its wave only once.
    for(let start=0;start<pts.length;start+=3*(ring+1)){
      const d=-pts[start]/len
      const a=t*rate-d*5.73+idx*.948
      const arc=sweep?1-ramp(0,1,d)*.167:1
      const k=(.184+.041*fly)*sin(a)
      let y=d*((idx?.028:.331)+k+.048*sin(a*1.5)+hit*.46)
      if(sweep){
        const [ceil,rise,stop]=sweep
        const along=-pts[start]*arc
        const wall=(ceil-torso.position.y-(m.position.x-along)*sin(pitch))/cos(pitch)-m.position.y
        const curve=sin(Math.min(along/rise,1)*PI*.5)
        const floor=wall*curve*(1-.58*ramp(stop,stop+1.149,along))
        const billow=.051+.084*sin(t*4.767+idx*.849-4.648*d)+.114*d*sin(t*5.612-7.63*d)
        y=max(y,floor+curve*billow)
      }
      const z=d*(.108*sin(a*.638)+.127)
      const twist=.173+.237*sin(a*.716),c=cos(twist),s=sin(twist)
      const x=pts[start]*arc+d*.047*sin(a+.5),tip=Math.max(0,d-.96)*4
      for(let i=start;i<start+3*(ring+1);i+=3){
        attr.array[i]=x+tip*pts[i+1]
        attr.array[i+1]=y+pts[i+1]*c-pts[i+2]*s
        attr.array[i+2]=z+pts[i+2]*c+pts[i+1]*s
      }
    }
    attr.needsUpdate=true
    geom.computeVertexNormals()
  }
}
export class Scarf{
  constructor(body,tint){
    this.wrap=group(body)
    const material=paint(tint,.81,'wool')
    const b=new Model()
    loftXYZ(b,material,'y',[
      [.238,.172,0,.458,.394],[.264,.117,0,.551,.46],
      [.312,.125,0,.583,.505],[.361,.146,0,.57,.487],[.41,.167,0,.54,.462],
      [.445,.183,0,.558,.491],[.49,.194,0,.519,.451],[.524,.251,0,.398,.373]
    ],40,3)
    b.occlude(.276,.608,0,.947,.341,.615,.52)
    b.egg(material,-.356,.382,.31,.209,.134,.13,.063,24)
    for(let i=-1;i<=1;i++)b.ring(material,-.382+i*.036,.385,.273,.129,.039,[0,PI/2,.22,'ZYX'],20,8)
    // Bias the collar toward the shoulders and overlap the breast feathers.
    for(let i=0;i<b.p.length;i+=3)b.p[i+1]+=.092*(.4-b.p[i])
    b.build(this.wrap)
    this.tail=[streamer(this.wrap,material,0),streamer(this.wrap,material,1)]
  }
  update(t,speed,fly,hit,bike){
    const sweep=bike&&sweepHeight(bike)
    for(const fn of this.tail)fn(t,speed,fly,hit,sweep)
  }
}
