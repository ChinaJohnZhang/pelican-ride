import { animate,graphicFailure,revealGame } from './graphics.js'
import { World } from './world.js'
import { Game } from './game.js'
import { $ } from './ui.js'

async function boot(){
  if(!$('retry').hidden&&!$('retry').dataset.slow)return
  const game=new Game()
  const canvas=$('sea')
  const world=new World(canvas,game.outfit)
  await game.attach(world)
  animate(game,canvas)
  if(game.ready)revealGame()
}
boot().catch(graphicFailure)
