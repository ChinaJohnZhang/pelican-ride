import {Scene} from 'three'
import {Raster} from './raster.js'
import {min,max,cos,sin,floor,TAU,hash,clamp} from './math.js'

const color=(v,alpha=1)=>'rgba('+[v.x,v.y,v.z].map(n=>Math.round(n*255)).join(',')+','+alpha+')'

function landscape(g,w,h,env){
  const horizon=h*env.horizon.value,e=env.extent.value
  const a=w/e.x,b=h/e.y
  const paint=(tex,pos,alpha)=>{
    const image=tex.value?.image
    if(!image)return
    g.globalAlpha=alpha
    const x=w*.5-a*pos.value.x,y=horizon-b*(1-pos.value.y)
    g.drawImage(image,x,y,a,b)
    if(y>.5)g.drawImage(image,0,0,image.width,1,x,0,a,y+.5)
    if(y+b<h){
      // Continue the last stretch of water with a mirror reflection. An
      // extrapolated final row produces glaring vertical bands on tall screens.
      const depth=min(.19*b,h-y-b+.5)
      g.save()
      g.translate(x,y+b-.3);g.scale(1,-1)
      g.drawImage(image,0,image.height*(1-depth/b),image.width,image.height*depth,0,-depth,a,depth+.4)
      g.restore()
      if(y+b+depth<h){
        g.fillStyle=color(env.nearWater.value)
        g.fillRect(0,y+b+depth-1,w,h-y-b-depth+1)
      }
    }
    g.globalAlpha=1
  }
  g.fillStyle='#36b0dc';g.fillRect(0,0,w,h)
  paint(env.panorama,env.center,1)
  if(env.uBlend.value>0)paint(env.nextCoast,env.arrival,env.uBlend.value)
  const t=env.uClock.value
  if(env.uReef.value<.6){
    const sea=g.createLinearGradient(0,horizon,0,h)
    sea.addColorStop(0,color(env.deepWater.value,0))
    sea.addColorStop(.24,color(env.deepWater.value,.61))
    sea.addColorStop(.79,color(env.nearWater.value,.914))
    g.fillStyle=sea;g.fillRect(0,horizon,w,h-horizon)
    for(let i=0;i<239;i++){
      const k=hash(i+71),r=k*k
      const x=(((hash(151+i)*1.06+.0015*t-.00048*env.shift.value)*(1+r)+2000)%1.08-.04)*w
      const y=horizon+(h-horizon)*r+.002*h*sin(3.4*t+i*.753)
      g.fillStyle=i%3?'#d2fffd':'#ffe594'
      g.globalAlpha=.072+.23*(.5+.5*sin(i+.918*t))**5
      g.fillRect(x,y,(.018+.027*k)*w*hash(841+i),(.9+r*.9)*max(1,h/630))
    }
    g.globalAlpha=1
  }
}

function starField(g,w,h,u){
  const t=u.clock.value,x=u.origin.value.x*w,y=(1-u.origin.value.y)*h
  const r=w/u.size.value.x
  const shade=g.createRadialGradient(x,y,0,x,y,r*.9)
  shade.addColorStop(0,'#64e9ed');shade.addColorStop(.31,'#148ed2')
  shade.addColorStop(.64,'#154788');shade.addColorStop(1,'#0a224d')
  g.fillStyle=shade;g.fillRect(0,0,w,h)
  g.fillStyle='#c0f9ff24'
  const l=max(w,h)*2
  for(let i=0;i<16;i++){
    const a=TAU*i/16+t*.027
    g.beginPath();g.moveTo(x,y)
    g.lineTo(x+l*cos(a),y+l*sin(a));g.lineTo(x+l*cos(a+.2),y+l*sin(a+.2));g.fill()
  }
  for(let i=0;i<139;i++){
    const px=hash(241*i)*w,py=((hash(8741+i)+3-t*.019)%1)*h
    const f=r*(.003+.009*hash(i*41))*(.81+.33*sin(t*3.1+i))
    g.fillStyle=i%4?'#edffffd6':'#ffea91'
    g.beginPath();g.moveTo(px,py-f)
    for(let j=1;j<=8;j++){
      const a=TAU*j/8,k=j%2?.214:1
      g.lineTo(px+sin(a)*k*f,py-cos(a)*k*f)
    }
    g.fill()
  }
}
export class CanvasFilm{
  constructor(canvas){
    this.canvas=canvas
    this.ctx=canvas.getContext('2d',{alpha:false})
    this.raster=new Raster()
    this.scenery=new Scene()
    this.software=true
    this.info={render:{}}
  }
  setPixelRatio(f,quality=1){this.factor=f;this.quality=quality}
  setSize(w,h){
    // Pixel ratio can stay high on a slow, dense phone. Adjust the actual
    // canvas budget when frames fall behind. UI text remains native resolution.
    const q=this.quality??1
    const budget=min(this.factor<.87?396000:565000,q<.7?245000:q<.9?365000:565000)
    const ratio=min(max(this.factor,1.24*q),Math.sqrt(budget/(w*h)),1.75)
    const x=max(1,floor(w*ratio)),y=max(1,floor(h*ratio))
    if(this.canvas.width!==x)this.canvas.width=x
    if(this.canvas.height!==y)this.canvas.height=y
    this.raster.resize(x,y)
  }
  getDrawingBufferSize(size){return size.set(this.canvas.width,this.canvas.height)}
  resize(){}
  draw(lens,scene){
    const {output,env}=this
    const canvas=output||this.canvas
    const ctx=output?canvas.getContext('2d',{alpha:false}):this.ctx
    const raster=output?new Raster():this.raster
    if(output)raster.resize(canvas.width,canvas.height)
    landscape(ctx,canvas.width,canvas.height,env)
    raster.draw(ctx,scene,lens.camera,env.uNight.value)
    this.info.render.triangles=raster.faces
  }
  star(scene,camera,uniforms){
    starField(this.ctx,this.canvas.width,this.canvas.height,uniforms)
    this.raster.draw(this.ctx,scene,camera,0)
  }
}
