import {grades} from './awards.js'
import cover from '../assets/cover.webp'
import {title,icon} from './art.js'
import {seals,sealCount,orbitGoal} from './stamps.js'
import {number} from './ui.js'
import {regions,bikes} from './collection.js'

const image=src=>new Promise((resolve,reject)=>{
  const a=new Image()
  a.onload=()=>resolve(a)
  a.onerror=reject
  a.src=src
})
// Ink the same stamps as the collection. A broken SVG decoder must not
// prevent a local postcard from being saved.
async function postmarks(g,bits){
  const owned=seals.filter((_,i)=>bits&(1<<i))
  if(!owned.length)return
  const images=await Promise.all(owned.map(([key,,,ink])=>{
    const svg=icon(key).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" ').replaceAll('currentColor',ink)
    return image('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)).catch(()=>null)
  }))
  for(let i=0;i<owned.length;i++){
    const art=images[i]
    if(!art)continue
    const x=970-i%4*70,y=89+Math.floor(i/4)*72
    g.save()
    g.translate(x,y)
    g.rotate(i%2?.127:-.132)
    g.fillStyle='#ffefb0'
    g.strokeStyle=owned[i][3];g.lineWidth=4
    g.beginPath();g.arc(0,0,30,0,Math.PI*2);g.fill();g.stroke()
    g.drawImage(art,-22,-22,44,44)
    g.restore()
  }
}
function rounded(g,x,y,w,h,r){
  g.beginPath()
  g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r)
  g.arcTo(x+w,y+h,x,y+h,r)
  g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r)
  g.closePath()
}
// Draw only while exporting. No live textures or draw calls in the race.
function goldWings(g){
  g.save()
  g.translate(530,662)
  const metal=g.createLinearGradient(0,-65,0,58)
  for(const [stop,shade] of [[0,'#ffe391'],[.24,'#fffac3'],[.53,'#ffca38'],[.88,'#e17d19'],[1,'#ffd062']])metal.addColorStop(stop,shade)
  g.lineJoin='round'
  g.shadowColor='#762f1177';g.shadowBlur=7;g.shadowOffsetY=4
  g.lineWidth=4;g.strokeStyle='#713113'
  for(const d of [-1,1]){
    g.save();g.scale(d,1)
    for(let i=2;i>=0;i--){
      const x=185-i*32,y=-64+i*31
      g.fillStyle=metal
      g.beginPath();g.moveTo(28,-21+i*19);g.bezierCurveTo(x*.67,y+32,x-26,y+8,x,y)
      g.quadraticCurveTo(x-9,y+46,28,10+i*14);g.closePath();g.fill();g.stroke()
    }
    g.restore()
  }
  g.beginPath();g.arc(0,0,52,0,Math.PI*2)
  g.fillStyle=metal;g.fill();g.stroke()
  g.shadowColor='transparent'
  g.beginPath();g.arc(0,0,42,0,Math.PI*2)
  g.fillStyle='#153b57';g.fill();g.strokeStyle='#fff9bc';g.lineWidth=3;g.stroke()
  g.fillStyle=metal;g.beginPath()
  for(let i=0;i<10;i++){
    const a=(i*.2-.5)*Math.PI,r=i%2?17:36
    g.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  }
  g.closePath();g.fill()
  g.restore()
}
export class Souvenir{
  prepare(){
    this.logo??=image(title).catch(()=>null)
  }
  async picture(ride,snapshot=null){
    this.prepare()
    const mark=await this.logo
    const art=snapshot||await image(cover).catch(()=>null)
    const c=document.createElement('canvas')
    c.width=1060;c.height=1216
    const g=c.getContext('2d')
    const sea=g.createLinearGradient(0,500,372,1200)
    sea.addColorStop(0,'#246771');sea.addColorStop(.45,'#12394a');sea.addColorStop(1,'#0b2334')
    g.fillStyle=sea
    g.fillRect(0,0,c.width,c.height)
    const w=snapshot?1060:1264,h=art?w*art.height/art.width:708
    if(art)g.drawImage(art,(1060-w)*.5,0,w,h)
    const fade=g.createLinearGradient(0,h-48,0,h+2)
    fade.addColorStop(0,'#17283900');fade.addColorStop(1,'#172839bf')
    g.fillStyle=fade;g.fillRect(0,h-48,1060,49)
    g.save()
    g.shadowColor='#230c09aa';g.shadowOffsetY=6;g.shadowBlur=9
    const markWidth=snapshot&&ride.pal?311:376
    g.translate(53,80);g.rotate(-.062)
    if(mark)g.drawImage(mark,0,0,markWidth,markWidth*mark.height/mark.width)
    g.restore()
    g.strokeStyle='#ffcf7a';g.lineWidth=4;g.strokeRect(20,20,1020,1176)
    await postmarks(g,this.seals)
    const mat=g.createLinearGradient(42,730,995,1130)
    mat.addColorStop(0,'#fffcef');mat.addColorStop(1,'#ffe4ae')
    g.fillStyle=mat
    g.shadowColor='#001a2fa0';g.shadowBlur=30;g.shadowOffsetY=12
    rounded(g,52,660,956,492,46);g.fill()
    g.shadowBlur=0;g.shadowColor='transparent'
    g.strokeStyle='#bf7936';g.lineWidth=3
    rounded(g,61,669,938,474,39);g.stroke()
    g.save()
    for(let j=0;j<30;j++){
      const x=89+j*29.6
      g.beginPath()
      g.moveTo(x,695);g.lineTo(x+10,681);g.lineTo(x+26,681);g.lineTo(x+16,695)
      g.fillStyle=j%2?'#258092':'#c8462b'
      g.fill()
    }
    g.beginPath();g.setLineDash([12,11])
    g.moveTo(93,1042);g.lineTo(967,1042)
    g.strokeStyle='#d6ae72';g.lineWidth=3;g.stroke()
    g.restore()
    if(sealCount(this.seals)>=orbitGoal)goldWings(g)
    const print=(str,x,y,size,color='#13374a',width=860)=>{
      g.fillStyle=color
      g.font='900 '+size+'px Ride,Coast,"PingFang SC","Microsoft YaHei",sans-serif'
      g.textAlign='center';g.textBaseline='middle'
      g.fillText(str,x,y,width)
    }
    const x=530
    print(regions[ride.region].name+'  ·  '+(ride.trip?.orbit===2?'星环飞碟':bikes[ride.bike].name),x,755,40,'#99512c',830)
    const score=number(ride.score)
    const size=score.length>8?99:score.length>=7?119:141
    g.font='900 '+size+'px Ride,Coast,sans-serif'
    const textWidth=Math.min(g.measureText(score).width,746)
    print(score,x-26,891,size,'#10364b',textWidth+.2)
    print('分',x+textWidth*.5+11,896+size*.118,43,'#10485a')
    print(number(ride.totalMeters)+' 米   ·   '+number(ride.totalFish)+' 条鱼',x,998,42,'#205368',840)
    const stage='第 '+number(ride.leg+1)+' 站'
    const medal=grades[ride.grade]?.label
    const badge=medal?medal+(ride.hits?'  抵达港口':'  无伤抵达'):'最长 '+number(ride.bestCombo)+' 连吃'
    const caption=(ride.trip?.duel?'同车挑战':ride.trip?.daily?'今日同车赛':stage)+'   ·   '+badge
    print(caption,530,1093,34,'#aa4922',824)
    return c
  }
  async save(ride,capture){
    let shot
    try{shot=capture?.()}catch{}
    const canvas=await this.picture(ride,shot)
    const a=document.createElement('a')
    a.href=canvas.toDataURL('image/png')
    a.download='鹈鹕飞车-'+ride.score+'分.png'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
}
