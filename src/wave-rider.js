import {DoubleSide,ShaderMaterial} from 'three'
import {Pelican} from './rider.js'
import {disposeTree,clearShapes} from './mesh.js'
import {clamp,lerp,ramp,cos,spring} from './math.js'

// Blend from the line joining both wheels to the pitch of a free jump.
export function waterline(r,rig,pitch,scale=1){
  const lane=r.tide.track
  const front=lane.height(r.x+1.025*scale),rear=lane.height(r.x-1.025*scale)
  const grade=Math.atan2(front-rear,2.05*scale)
  const contact=1-ramp(0,.684,r.y-r.base)
  rig.mount.rotation.z=lerp(pitch,grade,contact)
  return contact*(.5*(front+rear)-r.base+scale*.955*(1-cos(grade)))
}

// Pearl and indigo keep the recording distinct across all 13 skies. Use
// opaque depth on the back lane so the player always draws in front.
export const projection=new ShaderMaterial({
  side:DoubleSide,uniforms:{elapsed:{value:0}},
  vertexShader:`
    attribute vec4 paint;
    varying vec4 tint;
    varying vec3 nrm,eye;
    varying float wy;
    void main(){
      vec4 p=vec4(position,1.);
      vec3 n=normal;
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
        n=mat3(instanceMatrix)*n;
      #endif
      vec4 w=modelMatrix*p;
      vec4 v=viewMatrix*w;
      tint=paint;
      wy=w.y;
      nrm=normalMatrix*n;
      eye=-v.xyz;
      gl_Position=projectionMatrix*v;
    }`,
  fragmentShader:`
    uniform float elapsed;
    varying vec4 tint;
    varying vec3 nrm,eye;
    varying float wy;
    void main(){
      vec3 n=normalize(nrm)*(gl_FrontFacing?1.:-1.);
      vec3 v=normalize(eye);
      vec3 sun=normalize(vec3(.41,.81,.6));
      float rim=pow(1.-clamp(dot(n,v),0.,1.),2.48);
      float key=clamp(dot(n,sun),0.,1.);
      float tone=dot(tint.rgb,vec3(.348,.481,.171))*max(.59,tint.a);
      float stripe=sin(wy*31.-elapsed*11.)*.038;
      float light=.137+tone*.724+key*.182+stripe;
      vec3 deep=vec3(.058,.074,.319);
      vec3 cool=vec3(.046,.543,.936);
      vec3 col=mix(deep,cool,smoothstep(.111,.674,light));
      col=mix(col,vec3(.719,.999,1.),smoothstep(.539,.972,light));
      float band=1.-smoothstep(.044,.119,abs(fract((wy-elapsed*2.28)*.158)-.5));
      col+=vec3(.019,.124,.128)*band;
      col+=vec3(.319,.499,.529)*rim;
      gl_FragColor=vec4(col,1.);
    }`
})
export class WaveRider{
  constructor(parent,gear){
    const rig=this.rig=new Pelican(parent,gear.style,gear.bike)
    rig.bike.tuned=gear.tuned
    rig.root.traverse(o=>{
      if(!o.isMesh)return
      if(!o.layers.isEnabled(0)){o.layers.disableAll();return}
      o.layers.set(0)
      if(o.geometry.attributes.paint&&!o.material.userData.owner)o.material=projection
    })
    this.scale=.782
    rig.root.scale.setScalar(this.scale)
    this.pitch=0
    clearShapes()
  }
  matches(gear){
    return gear&&gear.style===this.rig.style&&gear.bike===this.rig.bike.id&&!!gear.tuned===this.rig.bike.tuned
  }
  reset(){
    this.pitch=this.rig.time=this.rig.spread=0
    this.rig.phase=3.924
  }
  dispose(){disposeTree(this.rig.root)}
  update(body,x,visible,dt,offset){
    const rig=this.rig
    rig.root.visible=visible
    if(!visible)return
    const speed=body.speed/this.scale
    this.pitch=spring(this.pitch,body.ground?0:clamp(body.vy*.028,-.26,.325),15,dt)
    const lift=waterline(body,rig,this.pitch,this.scale)
    rig.root.position.set(x,body.y+offset+lift,-4.024)
    rig.bike.distance=body.x/this.scale-speed*dt
    rig.time=body.time-dt
    rig.tick(dt,{ride:body,menu:0,air:Number(!body.ground),glide:Number(body.gliding),
      boost:body.hot,speed,land:body.land,jump:body.jump,detail:false})
    projection.uniforms.elapsed.value=body.time
  }
}
