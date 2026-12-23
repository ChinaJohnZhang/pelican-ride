import {group,Batch,v3} from './mesh.js'
import {Model,paint,artTwo,cream,white,deep,coral} from './brdf.js'
import {plume,sides,loftXYZ} from './sculpt.js'
import {PI,TAU,sin,cos,mod,ramp,min,max,clamp,lerp,hash} from './math.js'

const sand=paint(0xfff8d5,.782,'down',.173)
const navy=paint(0x1e395c,.762,'down',.15)
const butter=paint(0xffd392,.498,'satin',.217)
function flock(){
  const body=new Model()
  body.egg(sand,0,0,0,.524,.149,.173,.123,11)
  body.egg(cream,.445,.088,0,.194,.174,.161,.089,10)
  body.rod(coral,[.5,.063,0],[.831,.024,0],.076,.011,6)
  for(const s of sides){
    body.egg(navy,.499,.127,s*.142,.029,.031,.029,0,6)
    body.egg(white,-.555,-.023,.071*s,.304,.034,.096,[0,.18*s,0],8)
  }
  const wings=sides.map(s=>{
    const b=new Model()
    b.egg(sand,-.047,.031,.402*s,.242,.073,.577,[s*-.325,.097,.064],10)
    for(let j=0;j<4;j++){
      const k=j*.13
      b.egg(j===0?sand:navy,-.161-k*.262,.124-k*.149,(.991-.589*k)*s,.108,.043,.535-k*.32,[.338*s,-(.469+k)*s,0],8)
    }
    return b.geometry()
  })
  return {body:body.geometry(),wings}
}
// Farther layers are drawn into the scenery buffer. They move against the
// camera's travel, while the sky retains its slower independent sweep.
const p=v3()
export class Coast {
  constructor(scene){
    const g=this.g=group(scene)
    const gulls=flock()
    this.birds=new Batch(g,gulls.body,10,artTwo)
    this.wings=gulls.wings.map(geo=>new Batch(g,geo,10,artTwo))
  }
  update(lens,shift,t,sky,reduced){
    const night=sky.env.uNight.value
    this.g.visible=!reduced&&night<.572&&sky.zone!==8&&sky.zone!==11&&lens.post<.441
    if(!this.g.visible)return
    for(let j=0;j<2;j++){
      const depth=lens.dist*(j?1.72:1.93)
      const w=lens.focal*depth*lens.aspect
      const h=lens.focal*depth
      const start=mod((j?.732:1.112)-(shift*.054+t*(j?.393:.316))/max(12,w),1.71)-.34
      for(let k=0;k<4;k++){
        const side=k%2?1:-1
        const phase=.465*k+t*(2.83+.11*k)+j*2.42
        const fx=start+(.077+.016*sin(phase*.361))*Math.ceil(k*.5)*(j?1:-1)
        if(fx<-.07||fx>1.07)continue
        const fy=(j?.228:.29)+.022*k*side+.027*sin(phase*.425)
        const r=ramp(-.07,.13,fx)*ramp(1.07,.889,fx)*ramp(.572,.41,night)
        if(r<.032)continue
        const scale=r*(j?.317:.431)*Math.min(1.182,h*.077)
        p.set((fx-lens.ax)*w,(lens.ay-fy)*h,-depth).applyMatrix4(lens.camera.matrixWorld)
        const tilt=.288*sin(phase*.57)
        const yaw=lens.yaw+(j?PI+.33:-.52)+tilt*.32
        const roll=.129*sin(phase-.287)
        this.birds.put(p.x,p.y,p.z,scale,[tilt,yaw,roll,'YXZ'])
        for(let n=0;n<2;n++){
          const angle=sides[n]*(-.23+.408*sin(phase*1.865)*ramp(-1,.12,cos(phase*.44)))
          this.wings[n].put(p.x,p.y+.049*scale,p.z,scale,[tilt+angle,yaw,roll,'YXZ'])
        }
      }
    }
    this.birds.flush()
    for(const w of this.wings)w.flush()
  }
}
