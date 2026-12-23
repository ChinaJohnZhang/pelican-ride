import {BufferGeometry,Float32BufferAttribute,Mesh,ShaderMaterial,DoubleSide,Color} from 'three'
import {Model,surfaceEnv,artTwo,paint,gold,brass,white} from './brdf.js'
import {group,disposeTree,clearShapes} from './mesh.js'
import {WaveRider,projection} from './wave-rider.js'
import {Swimmer} from './swimmers.js'
import {min,max,clamp,ramp,spring,sin,cos,lerp,PI,TAU,abs} from './math.js'
import {sides,axisZ} from './sculpt.js'

// The physics and the ribbon sample the very same analytic surface.
// Each lane has a curved crest, a foamy lip and a translucent undercurrent.
function riverMaterial(){
  return new ShaderMaterial({
    side:DoubleSide,uniforms:{...surfaceEnv,
      wash:{value:new Color()},flow:{value:0},rider:{value:0}},
    vertexShader:`
      varying vec3 channel;
      varying vec3 shape;
      varying vec3 local;
      uniform float uClock;
      attribute vec3 wave;
      attribute vec3 segment;
      void main(){
        local=position;
        channel=wave;
        shape=segment;
        vec3 p=position;
        // Break the outline of the ribbon's free edge, keeping the racing
        // surface stable so that wheels never slide through it.
        float edge=sin(position.x*3.41+uClock*4.)*.114+cos(position.x*9.03-uClock*5.)*.046;
        p.y+=edge*smoothstep(.61,1.,segment.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 channel,shape,local;
      uniform sampler2D uDetail;
      uniform float uClock,uNight,uTwilight,flow,rider;
      uniform vec3 wash;
      float paintLine(float x,float width){return 1.-smoothstep(width,width+.036,abs(x));}
      void main(){
        float t=uClock;
        float side=shape.y;
        float other=shape.z;
        float x=local.x;
        float z=shape.x;
        float depth=local.y;
        vec2 p=vec2(x*.066+.021*t,z*.107+side*.181);
        float grain=texture2D(uDetail,p*.043+vec2(t*.002,0.)).r;
        float ripple=texture2D(uDetail,p*.231+vec2(-.021*t,.009*t)).g;
        float choppy=sin(4.4*x+3.8*t+sin(2.*x-4.*t)+z*2.541);
        float u=side+.061*choppy+.089*(grain-.5);
        float crest=1.-smoothstep(.013,.114,abs(u-.026));
        float spark=pow(max(0.,sin(23.*p.x+15.*p.y+2.*t+ripple*6.)),13.);
        float d=channel.x;
        float down=channel.y;
        float start=channel.z;
        vec3 deep=mix(vec3(.026,.254,.502),wash*.572,.287);
        vec3 clear=mix(vec3(.096,.862,.876),wash,.486);
        vec3 col=mix(clear,deep,smoothstep(.031,.951,u));
        col+=(grain-.476)*.138+(ripple-.5)*.086;
        col+=vec3(.16,.221,.17)*spark;
        float stripes=paintLine(fract(ripple*.157+side*4.+x*.014)-.5,.009);
        col+=stripes*vec3(.041,.119,.106);
        vec3 foam=vec3(.902,1.,.963);
        float wave=paintLine(u-.439-(grain-.5)*.266,.015);
        col=mix(col,foam,.913*crest+.374*wave+.37*smoothstep(.932,.974,side));
        float a=1.-smoothstep(.076,.12,abs(z));
        if(side<.002){
          col=mix(clear,vec3(.922,1.,.92),.051+.201*grain+.166*ripple);
          col+=spark*.132;
          float shine=paintLine(z-.846,.037)+paintLine(z+.829,.021);
          col=mix(col,foam,.72*shine);
        }
        col=mix(col,vec3(.072,.359,.632),other*.287);
        if(other<.25){
          float area=1.-smoothstep(1.163,1.669,channel.y);
          float bell=paintLine(channel.y,.164);
          float badge=paintLine(side-.489,.293)*step(.2,side);
          float tick=abs(fract((d+.268*abs(side-.5)*3.87)*.693)-.5);
          float flag=1.-smoothstep(.11,.169,tick);
          float ahead=smoothstep(1.585,2.19,-d)*smoothstep(.67,1.436,start);
          col=mix(col,vec3(.95,1.,.864),badge*flag*ahead*.969);
          col=mix(col,vec3(.994,.557,.041),area*.861);
          col=mix(col,vec3(1.,.897,.182),area*(.674+.214*sin(t*7.)));
          col=mix(col,vec3(1.),bell*.964);
          float nearby=1.-smoothstep(.1,1.5,abs(x-rider));
          col+=vec3(.12,.21,.22)*flow*nearby;
        }
        col*=1.-uNight*.134;
        col+=uTwilight*vec3(.058,.02,.008);
        gl_FragColor=vec4(col,1.);
      }`
  })
}
const seaColors=[0x29cbeb,0xf399ec,0x6eeac3,0x99dcff,0xb7fbff,0x22ada4,0xffae51,0x8581ff,0x6045ff,0xe2ce62,0x57ffa1,0xdd76df,0xffb7d9]
function ribbon(track){
  const positions=[],segment=[],wave=[],idx=[]
  const s=11,n=Math.ceil((track.finish+92)*s)
  const lanes=[
    [[-1,0],[-.866,0],[0,0],[.861,0],[1,0],[1.028,.084],[1.042,.28],[1.012,.636],[.964,1]],
    [[-1,0],[-.86,0],[.84,0],[1,0],[1.02,.08],[.989,.413],[.924,1]]
  ]
  // Interleave both courses so that only the visible strip has to be drawn.
  const stride=lanes[0].length+lanes[1].length
  for(let i=0;i<=n;i++){
    const x=i/s-39,o=track.at(x)
    const low=x-o.low,y=track.height(x)
    const start=x-o.start
    for(let other=0;other<2;other++){
      const course=lanes[other]
      const a=positions.length/3
      for(let j=0;j<course.length;j++){
        const [z,f]=course[j]
        positions.push(x,y+other*track.separation-f*(other?.811:1.231),other?z*1.178-4.058:z*1.736)
        segment.push(z,f,other)
        wave.push(low,abs(low),start)
        if(i>0&&j>0){
          const b=a+j
          idx.push(b-stride-1,b-1,b,b-stride-1,b,b-stride)
        }
      }
    }
  }
  const g=new BufferGeometry()
  for(const [k,v] of Object.entries({position:positions,wave,segment})){
    g.setAttribute(k,new Float32BufferAttribute(v,3))
  }
  g.setIndex(idx)
  g.userData.tile=s*(stride-2)*6
  return g
}
const pearl=paint(0xeffff9,.145,'glass',.838)
const rim=paint(0xffcf4a,.259,'metal',.421)
const red=paint(0xfb5527,.437,'satin',.284)
const teal=paint(0x058ca5,.231,'metal',.235)
const blue=paint(0x17264f,.449,'cloth',.126)
const flag=paint(0xfff9ce,.428,'cloth',.41)
function charm(){
  const b=new Model()
  b.ring(rim,0,0,0,.584,.101,null,26,8)
  b.ring(pearl,0,0,.031,.513,.035,null,26,6)
  b.egg(pearl,0,0,0,.346,.346,.346,null,18)
  b.egg(teal,-.051,-.114,.124,.283,.246,.214,null,14)
  b.egg(pearl,.094,.116,.304,.078,.089,.072,null,10)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    b.box(i%2?red:rim,.636*cos(a),.636*sin(a),.032,.184,.166,.144,a+PI/4,.018)
  }
  return b
}
function buoy(){
  const b=new Model()
  b.egg(red,0,-.091,0,.377,.394,.363,null,13)
  b.cyl(flag,0,.026,0,.368,.381,.154,null,14)
  b.cyl(blue,0,.426,0,.041,.056,.636,null,8)
  for(let j=0;j<2;j++){
    const c=j===0?rim:flag,y=.65+j*.397
    for(const s of sides)b.rod(c,[s*.364,y,0],[.001,y+.266,0],.102,.103,8,true)
  }
  return b
}
function wake(){
  const b=new Model()
  for(let j=0;j<10;j++){
    const a=j/10
    b.egg(j%3?white:pearl,-1.63*a,.055+.067*sin(a*12.17),.106*sin(a*37),.173+.139*a,.086+.064*a,.212+.173*a,null,7)
  }
  return b
}
export class TideArt{
  constructor(scene,preload=false){
    this.root=group(scene)
    this.root.visible=false
    if(preload){
      // No approach to hide a first compilation in a race. Let the
      // renderer see both materials without building a course or a rider.
      this.material=riverMaterial()
      const shaders=new Mesh(new BufferGeometry(),[this.material,projection])
      shaders.visible=false
      this.root.add(shaders)
    }
  }
  // Reuse the ghost rider when retrying the same recorded race.
  echo(gear){
    if(this.rider?.matches(gear)){
      this.rider.reset()
      return
    }
    this.rider?.dispose()
    this.rider=gear?new WaveRider(this.root,gear):null
  }
  prepare(r){
    const {track,tier}=r.tide
    if(!this.balls){
      this.material??=riverMaterial()
      const ball=charm().build(this.root,0,0,0,artTwo)
      const float=buoy().build(this.root)
      this.balls=[];this.posts=[]
      for(let j=0;j<7;j++){
        const b=ball.clone(),p=float.clone()
        this.balls.push(b);this.posts.push(p)
        this.root.add(b,p)
      }
      this.trail=wake().build(this.root,0,0,0,artTwo)
      this.surf=this.trail.clone()
      this.root.add(this.surf)
      ball.removeFromParent();float.removeFromParent()
    }
    if(this.track!==track){
      const key=r.tide.echo?-r.trip.seed:r.trip.seed
      if(this.course!==key){
        this.river?.geometry.dispose()
        this.river?.removeFromParent()
        this.river=new Mesh(ribbon(track),this.material)
        this.root.add(this.river)
        this.river.frustumCulled=false
        this.course=key
      }
      this.track=track
      this.echo(r.tide.echo?r.trip.echo:null)
      if(r.tide.echo){
        if(this.animal)this.animal.g.visible=false
      }else if(this.animal?.kind!==tier){
        if(this.animal)disposeTree(this.animal.g)
        this.animal=new Swimmer(this.root,tier)
      }
      this.material.uniforms.wash.value.setHex(seaColors[r.region])
      this.material.uniforms.wash.value.convertLinearToSRGB()
      clearShapes()
    }
  }
  update(r,cam,fx,dt){
    if(!r?.tide){
      this.root.visible=false
      return
    }
    this.prepare(r)
    const {track,animal}=this
    this.root.visible=true
    const cup=r.tide
    const t=r.time
    this.river.position.x=-r.x
    const tile=this.river.geometry.userData.tile
    const distance=Math.ceil(min(39,cam.units*cam.aspect*.79+8))
    this.river.geometry.setDrawRange((Math.floor(r.x)+39-distance)*tile,(distance*2+2)*tile)
    this.material.uniforms.rider.value=r.x
    this.material.uniforms.flow.value=cup.press
    let count=0
    for(const wave of track.waves){
      if(wave.end<r.x-19||wave.start>r.x+39||count>=this.posts.length)continue
      const x=wave.low-r.x
      const buoy=this.posts[count]
      buoy.visible=true
      buoy.position.set(x,.063*sin(t*5.517+wave.id),-1.611)
      buoy.rotation.y=cam.yaw
      buoy.scale.setScalar(cup.current===wave&&cup.now?1.214:.927)
      const ball=this.balls[count++]
      ball.visible=wave.ring&&!cup.collected.has(wave.id)&&r.x<wave.end+11
      if(ball.visible){
        const y=wave.rise+3.724+.084*sin(t*6)
        const px=wave.end-r.x
        ball.position.set(px,y,.147)
        ball.rotation.set(.105*sin(4*t),cam.yaw+.182*cos(3.16*t),t*2.133)
        fx.shine(px,y,-.129,1.326,0xffda25,t)
        fx.glitter(px,y,.781,wave.id,t,'parcel')
      }
    }
    for(let i=count;i<this.posts.length;i++)this.posts[i].visible=this.balls[i].visible=false
    const u=min(cup.rivalX,track.finish+7),z=-4.024,x=u-r.x
    const seen=abs(x)<cam.units*cam.aspect*.86+5&&u<track.finish+7
    if(animal)animal.g.visible=seen&&!this.rider
    if(this.rider){
      const rival=cup.echo.body
      this.rider.update(rival,x,seen,dt,track.separation)
      this.trail.visible=seen&&rival.ground
      if(this.trail.visible){
        this.trail.position.set(x-.83,track.height(u-.83)+.056,z)
        this.trail.rotation.z=Math.atan(track.slope(u-.83))
        this.trail.scale.set(.964,.84+.261*cos(t*19),.73)
      }
    }else if(seen){
      const foe=animal.g
      const ang=Math.atan(track.slope(u))
      const y=track.height(u)+track.separation
      const w=track.at(u)
      const hop=sin(clamp((u-w.lip)/(w.end+2.362-w.lip))*PI)**2
      const lift=hop*[.336,1.374,2.546][cup.tier]
      foe.position.set(x,y+.477+lift+.078*cos(t*5.918),z)
      foe.rotation.set(.213*sin(t*6.12),-.484-.156*sin(t*3.17),ang*.769+.173*cos(8.791*t))
      foe.scale.setScalar(animal.scale)
      animal.move(t,hop)
      this.trail.position.set(x-.362,y+.086-.438*sin(ang),z)
      this.trail.rotation.z=ang
      this.trail.scale.set(1.227+.171*sin(t*26),.916+.381*sin(t*19),.877)
      this.trail.visible=lift<.713
    }else this.trail.visible=false
    this.surf.visible=r.ground&&r.down
    if(this.surf.visible){
      const a=Math.atan(track.slope(r.x-1.09))
      this.surf.position.set(-1.11,track.height(r.x-1.11)+.065,.123)
      this.surf.rotation.z=a
      this.surf.scale.set(.822,.86+.271*cos(t*17),.811)
    }
  }
}
