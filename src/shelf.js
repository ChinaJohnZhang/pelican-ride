import {icon} from './art.js'
import {catalog,labels,owned} from './collection.js'

const atlas=new Map(Object.values(catalog).flat().map((item,i)=>[item,i]))
const rows=Math.ceil(atlas.size/8)
export function miniature(item){
  if(item.kind==='pal'&&!item.id)return '<span class="no-pal">'+icon('wing')+'</span>'
  const i=atlas.get(item),col=i%8,row=Math.floor(i/8)
  return `<span aria-hidden="true" class="miniature ${item.kind}" style="background-position:${100*col/7}% ${100*row/(rows-1)}%"></span>`
}

// Only bring a choice into view when navigation moves it out of sight.
// Updating the existing buttons keeps the user's scroll position and focus.
export function reveal(rail,animate=true){
  const choice=rail.querySelector('[aria-pressed=true]')
  if(!choice||!rail.clientWidth)return
  const x=choice.offsetLeft,w=choice.offsetWidth,left=rail.scrollLeft
  if(x-2<left||x+w+2>left+rail.clientWidth){
    const to=x+w*.5-rail.clientWidth*.5
    if(!animate||Math.abs(to-left)>rail.clientWidth*1.2||matchMedia('(prefers-reduced-motion:reduce)').matches)rail.scrollLeft=to
    else rail.scrollTo({left:to,behavior:'smooth'})
  }
}
export function shelf(rail,item,p){
  const {kind,id}=item
  const entries=catalog[kind]
  const changed=rail.dataset.category!==kind
  if(changed){
    rail.dataset.category=kind
    rail.setAttribute('aria-label',labels[kind])
    rail.innerHTML=entries.map(a=>`<button type="button" class="thumbnail" data-preview="${a.id}">${miniature(a)}<i>${icon('lock')}</i></button>`).join('')
    rail.scrollLeft=0
  }
  for(const a of entries){
    const el=rail.children[a.id],unlocked=owned(p,a)
    el.setAttribute('aria-label',a.name+(unlocked?'':'，未解锁'))
    el.setAttribute('aria-pressed',String(a.id===id))
    el.classList.toggle('unlocked',unlocked)
    el.title=a.name
    el.classList.toggle('perfect',kind==='bike'&&p.stars[a.id]===3)
  }
  reveal(rail,!changed)
}
