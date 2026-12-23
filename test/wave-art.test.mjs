import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Group} from 'three'
import {WaveRider} from '../src/wave-rider.js'
import {TideReplay} from '../src/tide.js'
import {decodeWave} from '../src/wave-invite.js'
import {ghostRecording} from '../scripts/wave.mjs'

test('all 17 projected riders have valid joints, wheels and scarf surfaces before tick one, mid-air and on landing',()=>{
  const group=new Group()
  for(let bike=0;bike<17;bike++){
    const trip=decodeWave(ghostRecording({bike,style:16-bike,tier:bike%3}).token)
    const replay=new TideReplay(trip)
    const rider=new WaveRider(group,trip.echo)
    const body=replay.body
    let frame=0
    for(const target of [0,1,120,258,351,392,530]){
      while(frame<target){replay.step(1/120);frame++}
      rider.update(body,0,true,.016,5.521)
      group.updateMatrixWorld(true)
      group.traverseVisible(o=>{
        if(!o.matrixWorld.elements.every(Number.isFinite))assert.fail('bike '+bike+' invalid transform at '+target)
        const a=o.geometry?.attributes?.position
        if(a&&(target===0||a.version>0)&&!a.array.every(Number.isFinite))
          assert.fail('bike '+bike+' invalid surface at '+target)
      })
    }
    assert.equal(rider.rig.bike.id,bike)
    assert.equal(rider.rig.bike.tuned,true)
    rider.dispose()
    assert.equal(group.children.length,0)
  }
})
