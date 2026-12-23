import {$} from './ui.js'
import {seals,stampBits,sealCount,orbitGoal} from './stamps.js'
import {bikes} from './collection.js'

export function updateMilestones(game){
  const p=game.progress.data
  const bits=stampBits(p)
  const count=sealCount(bits)
  const fresh=game.outcome?.newStamps||0
  game.souvenir.seals=bits
  $('dress-star').hidden=!p.mail
  $('dress').classList.toggle('with-star',!!p.mail)
  $('dress-orbit').hidden=false
  $('dress-orbit').lastElementChild.textContent=count>=orbitGoal?'星环飞碟':'集章换飞碟'
  $('dress-orbit').classList.toggle('new',!!game.outcome?.newOrbit)
  for(const page of ['result','trial']){
    const ship=$(page+'-orbit'),star=$(page+'-star'),book=$(page+'-book')
    ship.hidden=!game.outcome?.newOrbit
    star.hidden=!ship.hidden||!(fresh&1)
    book.hidden=!!game.duel||!ship.hidden||!star.hidden
    book.lastElementChild.textContent=fresh?'新印章 × '+sealCount(fresh):'集章册 '+count+'/'+seals.length
    book.classList.toggle('new',!!fresh)
  }
}

export function orbitText(game){
  const p=game.progress.data
  const count=sealCount(stampBits(p))
  const earned=count>=orbitGoal,on=p.orbit===2
  $('star-label').textContent=earned?'集章奖励':'集章换飞碟'
  $('star-name').textContent='星环飞碟'
  $('star-hint').textContent=earned?(on?'已装备，主线骑行时出发':'主线骑行可用，原车保留'):'再集 '+(orbitGoal-count)+' 枚印章解锁'
  $('star-toggle').hidden=true
  const button=$('gift-action')
  button.hidden=false
  button.textContent=earned?(on?'换回'+bikes[p.bike].name:'换上飞碟'):'查看集章册'
  $('album').hidden=!earned
  $('star-dismiss').textContent='返回'
}

export function showAlbum(game){
  const page=game.view.shown
  if(!['star-gift','stamp-book','result','medals'].includes(page))return
  if(page!=='stamp-book')game.bookFrom=page
  const bits=stampBits(game.progress.data)
  seals.forEach((item,i)=>{
    const node=$('seal-'+i),earned=!!(bits&(1<<i))
    node.classList.toggle('marked',earned)
    node.lastElementChild.textContent=earned?'已集到':item[2]
  })
  const count=sealCount(bits)
  $('collected').textContent=count+' / '+seals.length
  $('book-perk').textContent=count>=orbitGoal?'星环飞碟和金翼战报已解锁':'再集 '+(orbitGoal-count)+' 枚解锁星环飞碟和金翼战报'
  if(game.outcome)game.outcome.newStamps=0
  $('album').classList.remove('new')
  if(page!=='stamp-book')game.view.show('stamp-book')
}
