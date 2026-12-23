import { WebGLRenderer } from 'three'

class GraphicsError extends Error{}
export function createRenderer(canvas){
  // Some mobile GPUs accept the depth buffer but reject a multisampled
  // surface. Retrying with normal power and no MSAA keeps the same game.
  const get=options=>{
    try{return canvas.getContext('webgl2',options)}catch{return null}
  }
  const context=get({alpha:false,antialias:true,powerPreference:'high-performance'})||
    get({alpha:false,antialias:false})||get()
  if(!context){
    if(canvas.getContext('2d',{alpha:false}))return null
    throw new GraphicsError('Graphics unavailable')
  }
  if(context.isContextLost())throw new GraphicsError('WebGL 2 unavailable')
  const renderer=new WebGLRenderer({canvas,context,alpha:false,stencil:false})
  renderer.debug.onShaderError=(gl,program)=>{
    if(!gl.isContextLost())throw new GraphicsError(gl.getProgramInfoLog(program)||'Could not link graphics program')
  }
  return renderer
}

export function graphicFailure(error){
  clearTimeout(window.rideTimer)
  console.error(error)
  if(error instanceof GraphicsError){
    window.rideRetry('再试一次','无法显示 3D 画面，请更新或更换浏览器')
  }else window.rideRetry('画面加载失败，点此重试')
}

export function revealGame(restored=false){
  clearTimeout(window.rideTimer)
  const retry=document.getElementById('retry')
  if(!restored&&!retry.hidden&&!retry.dataset.slow)return
  retry.hidden=true
  delete retry.dataset.slow
  document.getElementById('issue').hidden=true
  document.getElementById('play').classList.remove('busy')
  document.documentElement.dataset.ready='true'
}

export function animate(game,canvas){
  let pending=false
  function schedule(){
    if(!game.ready||pending)return
    pending=true
    requestAnimationFrame(draw)
  }
  function draw(now){
    pending=false
    if(!game.ready)return
    try{game.frame(now)}catch(error){
      game.ready=false
      try{game.pause();game.music.silence(true)}catch{}
      // ANGLE can report LINK_STATUS=false one task before the loss event.
      // Keep input locked, but give recovery a chance before offering reload.
      setTimeout(()=>{
        if(!game.ready&&!game.lost)graphicFailure(error)
      },150)
      return
    }
    schedule()
  }
  // Registered after recoverGraphics. A successful restore needs one live
  // frame loop, even if the interrupted frame never queued its successor.
  canvas.addEventListener('webglcontextrestored',schedule)
  draw(performance.now())
}

// Three recreates its WebGL caches on restore, but the scene objects live
// on. Detach their old disposal handlers *during* loss. Otherwise the next
// bike change or rotation tries to delete buffers from the former context.
// These dispose calls drop GPU resources only. Keep the mesh data, decoded
// images, score and player state available for the first restored frame.
function releaseGraphics(game){
  const {scene,film,sky}=game.world
  game.world.prepared=false
  const seen=new Set()
  function release(item){
    if(!item||seen.has(item))return
    seen.add(item)
    item.dispose()
  }
  for(const root of [scene,film.scenery,film.backdrop,game.starStage?.scene,game.shipStage?.scene]){
    root?.traverse(node=>{
      release(node.geometry)
      if(node.isInstancedMesh)release(node)
      if(Array.isArray(node.material))node.material.forEach(release)
      else release(node.material)
    })
  }
  release(film.stencil)
  release(film.shadow)
  release(film.target)
  release(sky.env.uDetail.value)
  sky.views.forEach(release)
}

// A context loss can outlast a trip to another App. Keep the pause screen
// still, mute the sound and block both keyboard and touch until the first
// good replacement frame. Only the player can resume a run.
export function recoverGraphics(game,canvas,away,back){
  if(game.world.renderer.software)return
  const root=game.view.root
  const hint=document.getElementById('pause-hint')
  const ui=document.getElementById('safe')
  let timer,saved
  function lost(e){
    e?.preventDefault()
    if(game.lost)return
    game.lost=true
    game.ready=false
    delete document.documentElement.dataset.ready
    clearTimeout(window.rideTimer)
    away()
    root.classList.add('recovering')
    ui.inert=true
    saved=hint.textContent
    if(game.mode==='rest')hint.textContent='正在恢复画面…'
    else game.view.tip('正在恢复画面…',1880)
    timer=setTimeout(()=>{
      if(game.lost)window.rideRetry('重新加载','画面中断了，可以等它恢复')
    },4100)
    releaseGraphics(game)
  }
  canvas.addEventListener('webglcontextlost',lost)
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!game.lost)return
    const gl=game.world.renderer.getContext()
    try{
      game.resize()
      game.draw(0)
    }catch(error){
      if(gl.isContextLost())return
      clearTimeout(timer)
      graphicFailure(error)
      return
    }
    if(gl.isContextLost())return
    clearTimeout(timer)
    game.lost=false
    game.ready=true
    hint.textContent=saved
    const tip=document.getElementById('tip')
    if(tip.textContent==='正在恢复画面…')tip.hidden=true
    root.classList.remove('recovering')
    ui.inert=false
    revealGame(true)
    back()
  })
  if(game.world.renderer.getContext().isContextLost())lost()
}
