// A stamp is a permanent milestone computed from the local career.
// Keep the order stable so the same symbols can be printed on each postcard.
export const seals=[
  ['heart','初航','完成骑行或试骑','#da315c',p=>!!p.mail],
  ['ring','渔获','累计吃到 250 条鱼','#e7850c',p=>p.fish>=250],
  ['badge','新星','试骑拿到一颗星','#f1a518',p=>p.stars.some(Boolean)],
  ['flag','到站','主线抵达一站','#2058bf',p=>p.stops>0],
  ['mail','投递','完成 3 份委托','#158e94',p=>p.orders>=3],
  ['wave','破浪','赢得一座潮汐杯','#ff6c32',p=>p.cups.some(n=>n>=100000)],
  ['home','远行','累计骑行 10 公里','#7354d2',p=>p.mileage>=10000],
  ['wing','无伤','主线无伤到站','#e84695',p=>p.marks.some(m=>m&2)]
]
export const stampBits=p=>seals.reduce((mask,[,,,,met],i)=>met(p)?mask|(1<<i):mask,0)
export const sealCount=bits=>seals.reduce((n,_,i)=>n+((bits>>i)&1),0)
export const orbitGoal=4
export const unlocked=p=>sealCount(stampBits(p))>=orbitGoal
