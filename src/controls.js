import { recoverGraphics } from './graphics.js'
import { $ } from './ui.js'
import {catalog,labels} from './collection.js'

const actionButtons=new Set(['today','start','wear','again','practice','trial-next','trial-again','restart','resume','volume','pause-volume','pause','dash'])
const jumpKeys=new Set(['Space','ArrowUp','KeyW'])
export function bindControls(game){
  const canvas=$('sea')
  const root=game.view.root
  const actions={
    'dress-star':()=>game.showGift(),'trial-star':()=>game.showGift(),'result-star':()=>game.showGift(),
    'star-dismiss':()=>game.closeGift(),'star-toggle':()=>game.toggleGift(),
    'gift-action':()=>game.giftAction(),album:()=>game.stampBook(),'album-back':()=>game.leaveBook(),
    'result-book':()=>game.stampBook(),'trial-book':()=>game.stampBook(),
    borrow:()=>game.borrow(),'ride-loan':()=>game.borrow(),
    today:()=>game.enterDaily(),'best-list':()=>game.board(0),'day-list':()=>game.board(1),
    'exit-duel':()=>game.leaveDuel(),'my-route':()=>game.leaveDuel(),
    'cup-now':()=>game.race(),'wave-rematch':()=>game.rematch(),'take-pal':()=>game.takePal(),
    start:()=>game.start(),again:()=>game.start(),restart:()=>game.racing?game.race(game.racing.tier):game.trying?game.practice(game.trying.bike):game.start(undefined,{fresh:true}),
    compare:()=>game.compare(),practice:()=>game.practice(),'trial-next':()=>game.chooseTrial(true),'trial-again':()=>game.chooseTrial(false),'trial-back':()=>game.leavePractice(),
    dash:()=>game.dash(),pause:()=>game.pause(),resume:()=>game.resume(),
    volume:()=>game.mute(),'pause-volume':()=>game.mute(),
    'result-back':()=>game.home(),'pause-home':()=>game.leavePractice(),
    closet:()=>game.dress(catalog.bike[game.progress.data.bike]),repack:()=>game.dress(),
    'next-prize':()=>game.chooseGoal(),
    'wardrobe-back':()=>game.closeDress(),
    previous:()=>game.choose(-1),forward:()=>game.choose(1),wear:()=>game.wear(),
    'export-save':()=>game.exportSave(),'import-save':()=>$('save-file').click(),
    records:()=>game.board(),'result-board':()=>game.board(),'board-back':()=>game.dismiss(),
    rematch:()=>game.rematch(),'save-card':()=>game.saveCard()
  }
  for(const name of ['result','trial','dress'])actions[name+'-orbit']=()=>game.showGift(true)
  for(const k of Object.keys(labels))actions['cat-'+k]=()=>game.category(k)
  for(let i=0;i<4;i++)actions['prize-'+i]=()=>game.reward(i)
  $('save-file').addEventListener('change',e=>{
    const file=e.target.files[0]
    e.target.value=''
    game.importSave(file)
  })
  const rail=$('page-index')
  rail.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-preview]')
    if(!btn||!game.ready||game.view.shown!=='dress')return
    const delta=Number(btn.dataset.preview)-game.item.id
    if(!delta)return
    if(e.detail)btn.blur()
    if(game.item.kind!=='bike')game.music.cue('ui')
    game.choose(delta)
  })
  rail.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&Math.abs(e.deltaX)<Math.abs(e.deltaY)){
      rail.scrollLeft+=e.deltaY*(e.deltaMode===1?18:1)
      e.preventDefault()
    }
  },{passive:false})
  // Opening the sound device may take a few tens of milliseconds. Do this
  // while the finger is down. No sound or ride starts until click confirms.
  $('start').addEventListener('pointerdown',e=>{
    if(e.button===0&&e.isPrimary&&game.ready)game.music.prime()
  },{passive:true})
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn||btn.disabled||!actions[btn.id]||btn.closest('[hidden]')||!game.ready)return
    if(!actionButtons.has(btn.id)&&!(game.item?.kind==='bike'&&['previous','forward'].includes(btn.id)))game.music.cue('ui')
    if(e.detail)btn.blur()
    actions[btn.id]()
  })
  // Use the first frame of a touch for the dash. This can also be a
  // second thumb while the primary finger is controlling a glide.
  $('dash').addEventListener('pointerdown',e=>{
    if(e.button===0&&game.ready&&game.view.shown==='hud'){
      e.preventDefault();game.dash()
    }
  })
  let pointer=null,keyboard=null,drag=null
  const hold=()=>game.hold(pointer!==null||keyboard!==null)
  game.clearInput=()=>{
    pointer=keyboard=drag=null
    game.ride?.local?.cancel?.()
    game.hold(false)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||!game.ready)return
    if(game.mode==='ride'){
      pointer=e.pointerId
      hold()
    }else if(game.mode==='dress'){
      drag={id:e.pointerId,x:e.clientX,turn:game.turn}
    }else return
    try{canvas.setPointerCapture(e.pointerId)}catch{}
    e.preventDefault()
  })
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId)game.orbit(drag.turn+(e.clientX-drag.x)*5.2/Math.min(innerWidth,innerHeight))
  })
  const lift=e=>{
    if(drag?.id===e.pointerId){game.orbit(null);drag=null}
    if(pointer===e.pointerId){
      if(e.type!=='pointerup'&&keyboard===null)game.ride?.local?.cancel?.()
      pointer=null;hold()
    }
  }
  window.addEventListener('pointerup',lift)
  window.addEventListener('pointercancel',lift)
  canvas.addEventListener('lostpointercapture',lift)
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('keydown',e=>{
    if(!game.ready||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return
    const key=e.code
    const page=game.view.shown
    if(key==='Escape'||key==='KeyP'){
      if(e.repeat)return
      e.preventDefault()
      if(page==='stamp-book')game.leaveBook()
      else if(page==='star-gift')game.closeGift()
      else if(page==='board')game.dismiss()
      else if(page==='rest')game.resume()
      else if(page==='hud')game.pause()
      else if(page==='dress')game.closeDress()
      else if(page==='medals')game.leavePractice()
      else if(page==='result')game.home()
      return
    }
    if(page==='board'||page==='star-gift'||page==='stamp-book')return
    if(page==='hud'&&['KeyX','ShiftLeft','ShiftRight'].includes(key)){
      e.preventDefault()
      if(!e.repeat)game.dash()
      return
    }
    if(page==='hud'&&game.ride?.post&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)){
      e.preventDefault()
      if(!e.repeat)game.ride.post.change(game.ride,key==='ArrowLeft'||key==='KeyA'?-1:1)
      return
    }
    if(page==='dress'&&['ArrowLeft','ArrowRight'].includes(key)){
      e.preventDefault()
      if(!e.repeat)game.choose(key==='ArrowLeft'?-1:1)
      return
    }
    if(!jumpKeys.has(key)&&key!=='Enter')return
    if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&(key==='Enter'||key==='Space'))return
    e.preventDefault()
    if(e.repeat)return
    if(game.mode==='ride'){
      if(keyboard===null){
        keyboard=key
        hold()
      }
    }else if(page==='rest')game.resume()
    else if(page==='dress')game.wear()
    else if(page==='medals')game.chooseTrial(true)
    else if(page==='home'||page==='result')game.start()
  })
  window.addEventListener('keyup',e=>{
    if(e.code===keyboard){
      keyboard=null
      hold()
    }
  })
  const away=()=>{
    game.pause()
    game.music.silence(true)
    game.lastFrame=0
  }
  const back=()=>{
    game.lastFrame=0
    if(game.mode!=='rest')game.music.silence(false)
  }
  window.addEventListener('blur',away)
  window.addEventListener('focus',back)
  window.addEventListener('pagehide',away)
  window.addEventListener('pageshow',back)
  document.addEventListener('visibilitychange',()=>document.hidden?away():back())
  window.addEventListener('resize',()=>game.resize())
  recoverGraphics(game,canvas,away,back)
}
