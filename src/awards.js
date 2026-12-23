// A grade belongs to one delivery. It cannot be assembled by combining
// a clean attempt and a different high-scoring attempt in the passport.
export const grades=[
  null,
  {label:'B',bonus:200},
  {label:'A',bonus:500},
  {label:'S',bonus:1000},
  {label:'S+',bonus:1800}
]
export function deliveryGrade(r){
  if(!r.arrived||r.trial||r.tide)return 0
  const clean=r.hits===0
  if(clean&&r.perfects>=4)return 4
  return 1+Number(clean)+Number(r.stamps>=4)
}
export function gradeHint(r){
  if(r.grade===4)return '四项全中 · 全程无伤'
  if(r.grade===3)return '再拿 '+(4-r.perfects)+' 项全中升 S+'
  if(r.grade===2)return r.hits?'四项达标 · 无伤升 S':'无伤 · 再过 '+(4-r.stamps)+' 项升 S'
  return '再过 '+(4-r.stamps)+' 项升 A'
}
export function secondChance(r){
  const advice={
    water:'遇到断桥，按住滑翔',
    crate:'箱子前连点两次跳过去',
    puff:r.flying?'对准金环，绕开河豚':'河豚飞来时，从下面过',
    crab:'螃蟹靠近时轻点跳过',
    lane:'提前换边，对准下一圈',
    storm:'雷云来时按住挡雷',
    mill:'轻点一下就能换层'
  }
  return advice[r.reason]||'连点二段跳 · 按住滑翔'
}
// Short active phrases also make a failed attempt a useful checkpoint.
export function remainingTask(order){
  const n=order.goal-order.value
  const lines={
    fish:'再吃 '+n+' 条鱼',ring:'再穿 '+n+' 个金环',letter:'再追回 '+n+' 封信',
    whale:'鲸背再借力 '+n+' 次',send:'再投递 '+n+' 封信',gift:'再收 '+n+' 份礼物',
    dash:'再冲刺 '+n+' 次',gold:'再吃 '+n+' 条蓝鱼',top:'再上高架 '+n+' 次',
    flap:'再用 '+n+' 次二段跳',smash:'再冲破 '+n+' 个障碍',chain:'再来 '+n+' 次五连吃',
    land:'再着陆 '+n+' 次',stamp:'再过 '+n+' 项挑战',km:'再骑 '+n+' 米',
    timed:'鲸背再完美起跳 '+n+' 次',soar:'再滑翔 '+n+' 秒',score:'再得 '+n+' 分'
  }
  return lines[order.id]
}
