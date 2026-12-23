import {ShaderMaterial,DoubleSide} from 'three'
import {Model,paint,artMaterial,surfaceEnv} from './brdf.js'
import {Batch,group} from './mesh.js'
import {sides,plume,sweep,loftXYZ} from './sculpt.js'
import {sin,cos,PI,TAU,clamp,max,min,abs,ramp,damped} from './math.js'
import {SEA} from './sky.js'
import {foam as wake} from './pier.js'

const aqua=paint(0x05acdf,.329,'satin',.216),deep=paint(0x2765c8,.288,'satin',.171)
const cream=paint(0xfff5d6,.551,'satin',.225),ice=paint(0xa9fffe,.449,'glass',.573)
const pearl=paint(0xfffefd,.357,'satin',.884),navy=paint(0x11345a,.336,'satin',.229)
const black=paint(0x0d1b35,.183),iris=paint(0x275582,.229,'glass',.216)
const fleck=paint(0x71ebef,.337,'satin',.42),rosy=paint(0xff9a90,.528,'satin',.356)
const blue=paint(0x117bc4,.3,'satin',.211)
const honey=paint(0xffd349,.412,'satin',.554)
const seaSkin=new ShaderMaterial({
  uniforms:surfaceEnv,side:DoubleSide,vertexShader:artMaterial.vertexShader,
  fragmentShader:artMaterial.fragmentShader.replace('vec3 n=normalize(vN);',`
    float water=vW.y+1.73-.044*sin(vW.x*4.15+uTide*3.77)*sin(vW.z*3.55+uClock*4.07);
    if(water<0.)discard;
    vec3 n=normalize(vN);
  `).replace('gl_FragColor=vec4(mix(finalC',`
    float crest=.25+.145*grain(vW.xz*7.).y;
    finalC=mix(finalC,vec3(.091,.453,.739),.53*(1.-smoothstep(.0,.614,water)));
    finalC=mix(finalC,vec3(.747,1.,.995),1.-smoothstep(.0,crest,water));
    gl_FragColor=vec4(mix(finalC`)
})

function whale(){
  const b=new Model()
  const hull=[
    [-2.613,.076,0,.023,.064],[-2.57,.096,0,.284,.35],[-2.423,.117,0,.562,.709],
    [-2.15,.103,0,.804,.914],[-1.634,.059,0,.983,1.131],[-1.054,.026,0,1.097,1.214],
    [-.44,.011,0,1.166,1.245],[.115,-.016,0,1.152,1.171],[.637,-.096,0,1.033,.974],
    [1.138,-.162,0,.811,.741],[1.606,-.241,0,.583,.547],[2.039,-.235,0,.397,.378],
    [2.417,-.092,0,.266,.246],[2.684,.164,0,.164,.185],[2.818,.41,0,.102,.119],[2.886,.483,0,.024,.027]
  ]
  loftXYZ(b,aqua,'x',hull,38,3)
  b.tint((x,y,z)=>{
    const lip=-.29-.087*x-.063*cos(x*1.973)
    if(y<lip+.062)return [0xfff4cc,ramp(lip+.074,lip-.048,y)]
    if(y>.346)return [0x1965cc,ramp(.293,1.112,y)*.777]
    return [0x00ccdf,ramp(.39,-.16,y)*.963]
  })
  // Short baleen grooves wrap the chin under the smile.
  for(let i=0;i<7;i++){
    const a=-2.38+.314*i,f=i/6
    const z=.709+.514*sin(.248+f*1.322)
    b.pipe(paint(0x76bfc6,.651,'satin',.24),[[a,-.261,z*.952],[a+.093,-.539,z*.883],[a+.211,-.893,z*.615]],.017,7,5)
  }
  for(const s of sides){
    // Face sits on the bulbous front quarter.
    const turns=[-.157*s,-.293*s,.084]
    b.egg(navy,-1.544,.278,1.046*s,.289,.327,.194,turns,17)
    b.egg(cream,-1.563,.263,1.071*s,.268,.283,.191,turns,16)
    b.egg(iris,-1.622,.279,1.172*s,.207,.231,.132,turns,17)
    b.egg(black,-1.655,.303,1.229*s,.172,.201,.103,turns,14)
    b.egg(pearl,-1.618,.401,1.333*s,.074,.082,.03,turns,10)
    b.egg(pearl,-1.757,.317,1.31*s,.034,.039,.019,turns,9)
    b.egg(rosy,-1.013,.054,1.203*s,.226,.098,.047,[-s*.032,.028*s,.07],14)
    sweep(b,navy,[[-1.908,.571,.868*s,.003],[-1.739,.662,.909*s,.041],
      [-1.551,.68,.952*s,.039],[-1.424,.638,.991*s,.006]],9,6)
    for(let j=0;j<9;j++){
      const q=j/8,x=-.832+q*2.194,y=.329+.242*sin(q*3.27)+.072*(j%2)
      const d=.038+.043*(.5+.5*cos(j*2.47))
      const z=(1.235-.026*Math.abs(x)-.289*max(0,x)**1.62)*Math.sqrt(max(.13,1-(y/(1.19-.18*max(0,x)))**2))
      b.egg(fleck,x,y,z*s,.127+(.07*(j%2)),d,.069,[-s*.46,s*.224*x,-.178*x],8)
    }
    // Small fin and a pair of raised flukes at the top of the tail.
    plume(b,deep,[[.682,.823,0,.076,.098],[1.029,.879,0,.244,.142],[1.308,.976,0,.154,.077],[1.497,1.167,0,.008,.009]],{steps:10,ribs:7})
    plume(b,blue,[[2.678,.261,.018*s,.121,.107],[2.854,.412,.169*s,.261,.113],[3.117,.607,.373*s,.225,.113],
      [3.414,.689,.612*s,.141,.093],[3.617,.657,.828*s,.004,.009]],{steps:10,ribs:7,plane:'y'})
  }
  sweep(b,navy,[[-2.621,-.061,.028,.031],[-2.538,-.069,.433,.038],
    [-2.379,-.113,.779,.042],[-2.121,-.131,.968,.046],
    [-1.871,-.026,1.056,.049],[-1.787,.089,1.106,.015]],16,6)
  b.egg(cream,-2.418,.314,.704,.153,.057,.032,[-.511,-.772,.132],9)
  b.egg(blue,-.086,1.132,-.017,.336,.079,.229,null,15)
  b.egg(navy,-.088,1.186,-.023,.191,.026,.076,null,11)
  return b.geometry()
}

function flipper(s){
  const b=new Model()
  plume(b,blue,[[-.151,.048,.011,.141,.124],[.081,.016,.078*s,.284,.161],
    [.468,-.053,.262*s,.276,.122],[.935,-.027,.511*s,.17,.079],[1.166,.117,.739*s,.004,.004]
  ],{steps:16,ribs:12})
  b.tint((x,y,z)=>[0x78f1f1,ramp(-.089,-.268,y)*.776])
  return b.geometry()
}

export class Pod {
  constructor(scene){
    this.root=group(scene)
    this.foam=wake(this.root)
    this.body=new Batch(this.root,whale(),5,seaSkin)
    this.fins=sides.map(s=>new Batch(this.root,flipper(s),5,seaSkin))
  }
  update(ride,cam,fx,shadow){
    const {root,foam}=this
    const act=ride?.act
    root.visible=act?.kind==='surf'
    if(!root.visible)return
    const {t,time:u,surf}=ride
    const w=cam.units*cam.aspect
    for(const o of act.pod){
      const x=o.x-ride.x
      if(x< -w*cam.ax-6||x>w+8)continue
      const until=o.t-t
      const elapsed=t-o.t
      const d=o.done?t-o.done:0
      const p=o.power?1:.32
      const h=ramp(1.733,.776,until)*ramp(1.619,.412,elapsed)
      if(h<=0)continue
      const lift=-.914-2.577*(1-h)+.067*sin(u*3.763+o.id)*ramp(.082,.637,abs(until))
      const bob=damped(d,10.619,3.281)*.644*p
      const y=lift+bob-.231*sin(PI*ramp(.152,-.048,until))
      const tilt=.069*sin(u*4.931+o.id*27)*ramp(.03,.826,abs(until))+.155*bob
      this.body.put(x,y,0,1,tilt)
      for(let i=0;i<2;i++){
        const flap=.346*sin(u*6.092+.366*o.id+i*1.163)
        this.fins[i].put(x+.086,y-.13,1.004*sides[i],1,[-.217*sides[i],-.126*sides[i],flap+tilt])
      }
      if(h>.516){
        foam.put(x-.546,SEA+.017,.038,6.79,null,1,3.762)
        shadow.put(x-.191,SEA-.012,0,4.133,2.184,.24)
        fx.splash(x,h,u,o.id)
      }
      if(!o.done&&until<1.034)fx.beat(x,until,surf.armed,cam)
      if(d>0&&d<.656)fx.fountain(x,y+1.06,d,p)
    }
    this.body.flush()
    for(const b of this.fins)b.flush()
    foam.flush()
  }
}
