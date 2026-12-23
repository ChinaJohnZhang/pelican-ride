import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4} from 'three'
import {Bicycle} from '../src/bike.js'
import {bikes} from '../src/collection.js'

const identity=new Matrix4()
const placed=parts=>parts.every(p=>{
  p.holder.updateMatrix()
  return p.holder.visible&&p.holder.matrix.equals(identity)
})
test('17 workshop animations fit the same live components, settle exactly and can be skipped at any frame',()=>{
  const bike=new Bicycle(new Group())
  for(const {id,upgrade} of bikes){
    bike.set(id)
    bike.tuned=true
    const kit=bike.extra,root=kit.root
    const before=root.children.length
    const parts=new Set()
    root.traverse(o=>{if(o.geometry)parts.add(o)})
    bike.assemble()
    const f=bike.assembly,first=f.parts
    assert.ok(first.length>0&&first.length===before,upgrade)
    assert.equal(placed(first),false)
    for(const p of first)assert.equal(p.holder.visible,false)
    for(let j=0;j<78;j++){
      bike.update(1/30,j*.1,j/30,{parked:j<19})
      bike.root.updateMatrixWorld(true)
      root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
    }
    assert.equal(bike.assembly,null)
    assert.ok(placed(first),upgrade)
    for(let j=0;j<15;j++){
      bike.assemble(true)
      const fit=bike.assembly
      fit.pose(j*.053)
      assert.equal(first,fit.parts)
      assert.equal(root.children.length,before)
      if(j%3===0)bike.settle()
      else bike.tuned=j%3===1
      assert.ok(placed(first))
      assert.equal(bike.assembly,null)
      bike.tuned=true
      assert.equal(bike.extra,kit)
      const now=new Set()
      root.traverse(o=>{if(o.geometry)now.add(o)})
      assert.equal(parts.size,now.size)
      for(const o of parts)assert.ok(now.has(o))
    }
    bike.assemble()
    bike.set((id+1)%bikes.length)
    assert.equal(bike.assembly,null)
    assert.equal(bike.tuned,false)
  }
})
test('carriage rolls its distance while approaching and stops on the coupling',()=>{
  const b=new Bicycle(new Group())
  b.set(9);b.tuned=true;b.assemble()
  const fit=b.assembly,car=fit.parts.find(p=>p.roll)
  assert.ok(car)
  const wheel=car.holder.children[0].children[0]
  let last=-10
  for(const t of [.06,.22,.45,.62,.751]){
    fit.pose(t)
    b.update(0,0,0,{})
    const x=car.holder.position.x
    assert.ok(x>last)
    assert.ok(Math.abs(wheel.rotation.z+x/.29)<1e-10)
    last=x
  }
  assert.equal(last,0)
})
test('the two tracks move along their own axles, then line up on the truck',()=>{
  const b=new Bicycle(new Group())
  b.set(15);b.tuned=true;b.assemble()
  const fit=b.assembly
  const [left,right]=fit.parts.map(p=>p.holder)
  fit.pose(.276)
  assert.ok(left.position.z<0&&right.position.z>0)
  assert.equal(left.children[0].scale.z,-1)
  assert.equal(right.children[0].scale.z,1)
  fit.pose(.552)
  assert.equal(Math.abs(left.position.z),0)
  assert.ok(right.position.z>0)
  fit.finish()
  assert.ok(placed(fit.parts))
})
