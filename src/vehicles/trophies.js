import {Model,artTwo} from '../brdf.js'
import {group,clearShapes} from '../mesh.js'
import {airmail,bubbles,canopy,hive,biplane,plough,fountain} from './delivery.js'
import {spoiler,coil,carriage,excavator,prism,treads} from './motors.js'
import {orrery,horus,rose,lantern} from './fables.js'

const plans=[airmail,bubbles,canopy,hive,biplane,plough,fountain,spoiler,coil,carriage,orrery,horus,excavator,prism,rose,treads,lantern]

// Three stars change only the mechanical assembly, never the hit box or
// the motion model. Every detachable part lives under its original chassis.
export function trophy(bike){
  const root=group(bike.root),body=new Model(),moves=[]
  const joint=(shape,x,y,z,fn,parent=root)=>{
    const node=shape?shape.build(parent,x,y,z,artTwo):group(parent,x,y,z)
    if(fn)moves.push(state=>fn(node,state))
    return node
  }
  const size=plans[bike.id]({root,body,joint,bike})
  const frame=body.p.length?joint(body,0,0,0):null
  root.traverse(o=>{if(o.isMesh)o.layers.enable(2)})
  clearShapes()
  return {root,moves,frame,spec:{...bike.base,...size}}
}
