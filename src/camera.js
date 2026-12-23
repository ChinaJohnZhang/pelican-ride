import {radius} from './orbit.js'
import {PerspectiveCamera, Vector3} from 'three'
import { clamp,max,min,sin,cos,PI,lerp,ramp,smooth,spring } from './math.js'
export class Lens {
  constructor(){
    this.camera=new PerspectiveCamera(38,1,.15,255)
    this.camera.rotation.order='YXZ'
    this.projected=new Vector3()
    this.follow=this.kick=0
    this.resize(1200,800)
  }
  resize(w,h,insets={}){
    const {top=0,bottom=0,left=0,right=0}=insets
    this.width=w;this.height=h
    this.safe={x:left/w,y:top/h,w:max(.35,1-(left+right)/w),h:max(.32,1-(top+bottom)/h)}
    const aspect=this.aspect=w/h
    this.ratio=aspect*this.safe.w/this.safe.h
    this.wide=this.ratio>=1.08
    this.camera.aspect=aspect
  }
  track(y,flight=0,elevate=0,surf=0){
    const mobile=ramp(1.33,.5,this.ratio)
    const move=y*.16+max(0,y-2.1)*.634
    return lerp(lerp(move+elevate*.45,2.273+.233*y,flight)*(1-.58*mobile),(1.742+.078*y)*(1-.46*mobile),surf)
  }
  set({garage=null,parcel=null,chassis=null,crown=0,tide=null,raceWin=0,match=0,dragon=0,octo=0,sling=0,relay=0,trick=0,orbit=0,feast=0,menu=1,result=0,dress=0,hot=0,hit=0,airY=0,flight=0,elevate=0,surf=0,post=0,pace=0,time=0,turn=0,reduced=false},dt){
    const {camera:c,aspect,safe,ratio:r,wide}=this
    this.menu=menu
    const mobile=ramp(1.4,.51,r)
    const horizon=lerp(lerp(.328+.061*mobile,.258+.035*mobile,post),wide?.425:.461,menu)
    const compact=!wide?ramp(589,396,this.height*safe.h):0
    const room=wide?crown:Math.min(1,crown)
    const home=wide?max(5.012+room*.946,8.815/r):max(dress?8.929+compact*.73:9.856+compact*.45,5.17/r)+.942*dress+room*(dress?1.539:3.32)
    const homeX=wide?.7-min(.08,max(0,r-1.97)*.11):.5
    const homeY=wide?.522+.029*room:.51+.019*dress+.032*room
    // A trailer changes the rear overhang. Give that extra length its own
    // screen space while keeping as much advance warning of the next jump.
    const tail=chassis?max(0,chassis.width*.5-chassis.center+.291):0
    // A wide monitor used to show nearly three seconds of empty runway.
    // Close in on the road and open up again before high jumps and flight.
    // Portrait needs the opposite: more lookahead at the faster cadence.
    const approach=ramp(1.24,2.28,r)*(1-elevate)*(1-flight)*(1-surf)
    const view=max(10.86-1.69*approach+2.06*elevate+flight*.663+surf*2.645,(10.31+.96*pace+elevate*.59)/r)
    const pivot=lerp(.253,.258,mobile)
    const margin=max(0,tail-pivot*view*r)
    const gameH=view+margin/r
    const gameX=lerp((pivot*view*r+margin)/(gameH*r)+raceWin*(.028+.093*mobile)+hot*(.094-.036*mobile),.5,post)
    const gameY=lerp(lerp(.615,.616,mobile)+hot*.017+.027*elevate-.067*flight-(.106+.008*mobile)*surf,.653-.022*mobile,post)
    const zoom=lerp(lerp(gameH+hot*(.76-.68*mobile),max(12.28,11.432/r),post),home,menu)
    this.post=post
    this.units=lerp(zoom,wide?max(5.36+.815*room,8.44/r):max(10.706+compact*2.921,5.941/r)+room*2.395,result)/safe.h
    this.follow=spring(this.follow,lerp(this.track(airY,flight,elevate,surf),airY,post)*(1-menu)*(1-result),8.7+post*7,dt)
    const jolt=reduced?0:hit*hit
    this.ax=safe.x+safe.w*(lerp(lerp(gameX,homeX,menu),wide?.284:.5,result)+jolt*.008*sin(time*111))
    this.ay=safe.y+safe.h*(lerp(lerp(gameY,homeY,menu),wide?.546+.019*room:.222-.045*compact+.035*room,result)+jolt*.012*sin(time*86))
    this.garage=!!garage
    // Long vehicles, especially the two-carriage train, need the actual
    // axle-to-axle centre on the result and title cameras.
    const near=Math.max(menu,result)
    const stretch=chassis?Math.max(0,chassis.width-4.604):0
    const centre=chassis&&near&&!garage&&!parcel?chassis.center*near*ramp(3.49,4.37,chassis.width):0
    if(stretch&&!garage)this.units+=stretch*near*(wide?1.99:1.134)/(safe.h*r)
    if(garage){
      this.units=max(garage.width*1.113/(r*(wide?.494:.944)),garage.height*1.195/(wide?.82:.37))/safe.h
      this.ax=safe.x+safe.w*(wide?.713:.5)
      this.ay=safe.y+safe.h*(wide?.515:.521)
    }
    this.feast=feast
    if(feast){
      this.units=lerp(this.units,max(5.592,6.537/r)/safe.h,feast)
      this.ax=lerp(this.ax,safe.x+safe.w*(wide?.239:.121),feast)
      this.ay=lerp(this.ay,safe.y+safe.h*.526,feast)
    }
    if(tide){
      this.units=max(tide.echo?20.451:15.983,14.833/r)/safe.h
      this.ax=safe.x+safe.w*(.302+.11*ramp(-.52,6,tide.lead))
      this.ay=safe.y+safe.h*.599
      this.follow=tide.echo?3.261+.165*airY:2.465+.117*airY
    }
    if(trick){
      const view=max(13.508,11.642/r)
      this.units=lerp(this.units,view/safe.h,trick)
      this.ax=lerp(this.ax,safe.x+safe.w*(.345+.049*mobile),trick)
      this.ay=lerp(this.ay,safe.y+safe.h*(.563-.052*mobile),trick)
      this.follow=lerp(this.follow,1.764+.612*airY,trick)
    }
    this.displace=0
    if(relay){
      this.units=lerp(this.units,max(15.329,12.786/r)/safe.h,relay)
      this.ax=lerp(this.ax,safe.x+safe.w*.5,relay)
      this.ay=lerp(this.ay,safe.y+safe.h*(wide?.711:.59),relay)
      this.follow=lerp(this.follow,0,relay)
    }
    if(sling){
      const extra=max(0,tail-3.616)
      this.units=lerp(this.units,max(19.131,(17.945+extra*2)/r)/safe.h,sling)
      this.ax=lerp(this.ax,safe.x+safe.w*.5,sling)
      this.ay=lerp(this.ay,safe.y+safe.h*.525,sling)
      this.follow=lerp(this.follow,3.79,sling)
    }
    if(dragon){
      const view=max(14.248,13.876/r)+.643*max(0,tail-2.46)
      this.units=lerp(this.units,view/safe.h,dragon)
      this.ax=lerp(this.ax,safe.x+safe.w*.5,dragon)
      this.ay=lerp(this.ay,safe.y+safe.h*(wide?.636:.608),dragon)
      this.follow=lerp(this.follow,4.964,dragon)
    }
    if(octo){
      const extra=max(0,tail-2.559)
      const view=max(11.412,(14.148+extra)/r)
      this.displace=octo*(4.429-extra*.5)
      this.units=lerp(this.units,view/safe.h,octo)
      this.ax=lerp(this.ax,safe.x+safe.w*.5,octo)
      this.ay=lerp(this.ay,safe.y+safe.h*.579,octo)
      this.follow=lerp(this.follow,1.463,octo)
    }
    if(match){
      const extra=max(0,tail-2.694)
      const view=max(11.268,(11.683+extra)/r)
      this.units=lerp(this.units,view/safe.h,match)
      this.ax=lerp(this.ax,safe.x+safe.w*(.5-(3.108-.5*extra)/(view*r)),match)
      this.ay=lerp(this.ay,safe.y+safe.h*.579,match)
      this.follow=lerp(this.follow,1.446,match)
    }
    if(orbit){
      this.units=lerp(this.units,max(18.473,12.819/r)/safe.h,orbit)
      this.ax=lerp(this.ax,safe.x+safe.w*.5,orbit)
      this.ay=lerp(this.ay,safe.y+safe.h*(wide?.503:.461),orbit)
      this.follow=lerp(this.follow,radius-1.737,orbit)
    }
    if(parcel){
      const {size,frame,clock}=parcel
      const f=ramp(.614,1.358,clock)
      const w=size.width+(1-f)*.354+.758
      const h=size.height+1.179*(1-f)+1.042
      this.units=max(h/frame.h,w/(r*frame.w))/safe.h
      this.ax=safe.x+safe.w*frame.x
      this.ay=safe.y+safe.h*frame.y
      this.displace=size.center
      this.follow=size.height*.5+.247+(1-f)*.353-1.737
    }
    if(this.portrait){
      this.units=this.portrait.scale
      this.ax=this.portrait.x
      this.ay=this.portrait.y
      this.follow=0
    }
    this.fov=lerp(lerp(43+hot*2+post*14.3,32,Math.max(result,menu)),33,feast)
    this.fov=parcel?27.34:lerp(this.fov,64.51,orbit)
    this.focal=2*Math.tan(this.fov*PI/360)
    this.dist=this.units/this.focal
    this.horizon=safe.y+safe.h*lerp(horizon,wide?.434:.404,result)
    if(parcel)this.horizon=this.ay-safe.h*.214
    if(dragon)this.horizon=lerp(this.horizon,safe.y+safe.h*.303,dragon)
    if(sling)this.horizon=lerp(this.horizon,safe.y+.518*safe.h,sling)
    this.pitch=Math.atan((this.ay-this.horizon)*this.focal)*(1-orbit)
    const float=reduced?0:.028*sin(time*.61)
    this.yaw=lerp(lerp(lerp(-.118-.331*mobile+.215*hot,-PI*.5,post),.439+float,menu),.456,result)+turn
    if(parcel)this.yaw=reduced?.333:.296+.145*sin(parcel.clock*1.12)-.489*sin(ramp(.292,1.287,parcel.clock)*PI)
    if(tide)this.yaw=-.127
    if(trick)this.yaw=lerp(this.yaw,.044,trick)
    if(sling)this.yaw=lerp(this.yaw,.049,sling)
    if(relay)this.yaw=lerp(this.yaw,.056,relay)
    if(octo)this.yaw=lerp(this.yaw,-.043,octo)
    if(match)this.yaw=lerp(this.yaw,.012,match)
    if(garage)this.yaw=.346+turn+float
    if(feast)this.yaw=lerp(this.yaw,-.101,feast)
    const x=sin(this.yaw),z=cos(this.yaw),d=this.dist*cos(this.pitch)
    this.s=x;this.c=z
    c.position.set(x*d+(garage?.center??centre)+this.displace,lerp((garage?garage.height*.511:1.737)+this.follow,2.449+airY,feast)+this.dist*sin(this.pitch),z*d)
    c.rotation.set(-this.pitch,this.yaw,0,'YXZ')
    c.fov=this.fov
    c.updateProjectionMatrix()
    const m=c.projectionMatrix
    m.elements[8]=1-2*this.ax
    m.elements[9]=2*this.ay-1
    c.projectionMatrixInverse.copy(m).invert()
    c.updateMatrixWorld()
  }
  project(x,y,z=0){
    const a=this.projected.set(x,y,z).project(this.camera)
    return {x:(a.x*.5+.5)*this.width,y:(.5-.5*a.y)*this.height}
  }
  // A band tracks the camera pivot during the title-to-ride travelling shot.
  // Its scale is independent of field of view; objects in each band parallax.
  band(obj,fx,baseY,depth,scale=1){
    const {ax,c,s,camera,focal,aspect}=this
    const width=depth*focal*aspect
    const lateral=(fx-ax)*width
    obj.position.set(camera.position.x+c*lateral-s*depth,baseY,camera.position.z-s*lateral-c*depth)
    obj.scale.setScalar(scale)
    obj.rotation.y=this.yaw
  }
}
