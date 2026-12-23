import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Scene,Vector3} from 'three'
import {Kit} from '../src/mesh.js'
import {compactAttribute,distant} from '../src/detail.js'
import {Pelican} from '../src/rider.js'
import {bikes} from '../src/collection.js'

test('compact vertex data preserves material, light, sign and above-white values',()=>{
  const n=compactAttribute([-.96,-1,.125],'normal')
  assert.equal(n.getY(0),-1)
  assert.ok(Math.abs(n.getX(0)+.96)<.00002)
  const p=compactAttribute([.279,.625,1,.549],'paint')
  assert.ok(Math.abs(p.getY(0)-.625)<.002)
  const t=compactAttribute([.187,.15,12,.442,.02,3],'finish')
  assert.deepEqual([t.getZ(0),t.getZ(1)],[12,3])
  const light=compactAttribute([1.05,.3,.77,1.29],'paint')
  assert.ok(Math.abs(light.getW(0)-1.29)<.001)
})
test('near and far triangles preserve the face orientation on curved surfaces',()=>{
  const b=new Kit()
  b.egg(0xffcc99,1,1,0,.7,.6,.8,.4,24)
  b.ring(0x55bb77,0,1,0,.611,.071,[.2,.12,0],47,12)
  b.pipe(0xef0124,[[0,0,0],[1,1,.02],[2,1,0]],.11,22,12)
  b.loft(0xffffff,'y',Array.from({length:24},(_,i)=>[i*.11,.1,.1,.62]),30)
  const g=b.geometry(),idx=g.index.array
  const a=new Vector3(),v=new Vector3(),c=new Vector3(),n=new Vector3()
  assert.ok(idx.length>g.userData.full&&idx.length<1.6*g.userData.full)
  for(let i=0;i<idx.length;i+=3){
    const read=(v,j)=>v.fromBufferAttribute(g.attributes.position,idx[i+j])
    read(a,0);read(v,1);read(c,2)
    n.fromBufferAttribute(g.attributes.normal,idx[i])
    const orient=v.sub(a).cross(c.sub(a)).dot(n)
    assert.ok(orient>1e-8,'inverted triangle at '+i+' of '+idx.length)
  }
})
test('all bikes keep animated joints and return to the complete close-up index range',()=>{
  const scene=new Scene()
  const actor=new Pelican(scene,0)
  const used=new Set()
  for(const {id} of bikes){
    actor.bike.set(id)
    actor.dress(id)
    actor.pal.set(id)
    actor.tick(1/60,{speed:11,menu:0})
    const total=far=>{
      distant(scene,far)
      let count=0
      scene.traverseVisible(o=>{
        if(!o.isMesh)return
        const g=o.geometry,{start,count:n}=g.drawRange
        if(!used.has(g)){
          used.add(g)
          const {position}=g.attributes
          const index=g.index
          for(let j=0;j<index.count;j++)if(index.array[j]>=position.count)assert.fail('out of bounds')
          for(const attr of Object.values(g.attributes))assert.equal(attr.count,position.count)
        }
        if(g.userData.full){
          assert.equal(start,far?g.userData.full:0)
          assert.ok(n>0&&n+start<=g.index.count)
        }
        count+=Math.min(n,g.index.count)
      })
      return count
    }
    const full=total(false)
    const compact=total(true)
    assert.ok(compact<full*.68)
    assert.equal(total(false),full)
  }
})
