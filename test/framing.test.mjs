import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Group} from 'three'
import {Bicycle} from '../src/bike.js'
import {bikes} from '../src/collection.js'
import {Lens} from '../src/camera.js'

test('side view shows the rear of every vehicle while retaining the approach to a jump',()=>{
  const b=new Bicycle(new Group())
  const screens=[[320,568],[390,844],[412,915],[430,932,54,34],[768,1024],[1024,768],[1366,768],[844,390,0,21,44]]
  const camera=new Lens()
  for(const {id,name} of bikes){
    b.set(id)
    for(const tuned of [false,true]){
      b.tuned=tuned
      const chassis=b.spec
      for(const [width,height,top=0,bottom=0,pad=0] of screens){
        camera.resize(width,height,{top,bottom,left:pad,right:pad})
        for(const more of [{},{hot:1},{match:1},{octo:1},{trick:1},{elevate:1,flight:1}]){
          camera.set({menu:0,chassis,...more},1)
          const tip=camera.project(chassis.center-chassis.width*.5,.839,.245).x
          const contact=camera.project(chassis.center+chassis.width*.5,.815,.245).x
          const hazard=camera.project(6.477,1.17,.02).x
          const why=JSON.stringify({width,height,name,tuned,more,tip,contact,hazard})
          assert.ok(tip>pad,why)
          assert.ok(contact<width-pad,why)
          if(!Object.keys(more).length)assert.ok(hazard<width-pad,why)
        }
      }
    }
  }
})
