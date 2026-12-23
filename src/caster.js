import { Kit,mesh } from './mesh.js'
import { sides } from './sculpt.js'

// Separate shadow geometry is parented to moving joints. Only its depth is
// sampled. The main scene never draws these meshes, including in previews.
function shadow(parent,kit){
  const g=kit.geometry()
  for(const key of ['normal','paint','finish'])g.deleteAttribute(key)
  const m=mesh(parent,g)
  m.layers.set(1)
  return m
}
export function castRider(actor){
  const color=0
  const body=new Kit()
  body.egg(color,-.071,-.041,0,.763,.388,.481,.083,12)
  body.egg(color,.277,.305,0,.476,.37,.377,.03,10)
  body.egg(color,-.638,.087,0,.39,.126,.24,-.147,8)
  shadow(actor.body,body)
  const head=new Kit()
  head.egg(color,-.028,-.022,0,.651,.588,.62,null,15)
  head.egg(color,.211,.485,0,.385,.136,.393,null,8)
  head.egg(color,1.05,-.178,0,.727,.127,.255,.027,11)
  head.egg(color,.808,-.319,0,.469,.265,.318,.096,10)
  shadow(actor.head.node,head)
  for(const wing of actor.wings){
    const arm=new Kit()
    arm.egg(color,.262,.012,0,.616,.188,.218,.031,10)
    arm.egg(color,.77,.024,0,.397,.137,.127,.03,8)
    shadow(wing.pivot,arm)
  }
  for(const leg of actor.legs){
    const a=new Kit()
    a.egg(color,.247,0,0,.298,.141,.139,.01,8)
    shadow(leg.upper,a)
    const b=new Kit()
    b.rod(color,[0,0,0],[.644,0,0],.071,.055,6)
    shadow(leg.shank,b)
    const c=new Kit()
    c.egg(color,0,.065,0,.2,.067,.103,0,8)
    shadow(leg.foot,c)
  }
}
