import {cupsWon} from './tide.js'

// One continuous postal route. Only metres actually travelled unlock
// permanent items. Fish and points stay useful inside a race without being
// a currency players have to hoard or spend.
export const regions=[
  ['晴空港',0,'穿环、追信和鲸背接力','port','coast'],
  ['樱花渡',2.4,'借花瓣风柱飞上枝头','cherry','breeze'],
  ['麦穗湾',12.5,'上下换轨，避开风车','mill','mill'],
  ['云顶城',35,'从云间跳台接力起飞','city','cloud'],
  ['雪松湖',70,'在冰门前蓄力漂移','snow','ice'],
  ['珊瑚宫',120,'潜入海底搜集珍珠','reef','dive'],
  ['灯火江',180,'踩准鼓点点亮花灯','lantern','beat'],
  ['雷鸣峡',260,'躲开雷云追回急件','tempest','storm'],
  ['月海',340,'趁低重力收集星群','lunar','moon'],
  ['金沙遗迹',420,'金门加分，蓝门补心','ruins','vault'],
  ['极昼冰川',500,'迎着极光攀上冰峰','polar','frost'],
  ['天空花园',580,'换道接力送花','garden','garden'],
  ['彩虹尽头',692,'挑战全航线接力','prism','prism']
].map(([name,km,perk,sky,rule],i)=>({name,km,perk,sky,rule,id:i,kind:'region'}))

export const outfits=[
  ['追风邮差',0,'每封信多得 50 分',0xdd241b],
  ['柠檬雨季',.24,'落水时获救一次',0x167f94],
  ['港湾船长',3.9,'开局就能冲刺',0xe02525],
  ['海盐草帽',17.2,'隔得更远也能吸到鱼',0x138f91],
  ['莓果画家',42,'穿过金环得双倍分',0xbf2351],
  ['海风之王',81,'每站抵挡一次伤害',0x793290],
  ['云朵厨师',134,'每个礼物多得 150 分',0xe94931],
  ['深海探险家',196,'落水不掉血，限两次',0x008ecd],
  ['星辰魔术师',244,'五连吃的加分翻倍',0x70359c],
  ['花间信使',308,'吃到蓝鱼多充 2 格',0xf14b77],
  ['玉兔领航员',372,'空中再多跳一次',0x4d91ca],
  ['寻宝船长',436,'撞飞障碍多得 100 分',0xa71c27],
  ['北境雪绒',484,'鲸背完美起跳多得 200 分',0x0787ac],
  ['极光精灵',532,'冲刺多持续一秒',0x17c6ad],
  ['玫瑰骑士',596,'完成挑战时恢复一颗心',0x9e0c3c],
  ['长空之翼',644,'收齐一组奖励再得 500 分',0x2267bb],
  ['金羽传说',708,'开局能冲刺并抵挡一次伤害',0x9c1824]
].map(([name,km,perk,scarf],i)=>({name,km,perk,scarf,id:i,kind:'style'}))

export const upgrades=[
  '飞信双翼','气泡双缸','樱桃顶篷','蜂后翼甲','三旋飞翼','破冰雪犁','彩虹喷泉','升降尾翼',
  '雷电星环','行李车厢','星球仪','金隼日轮','采矿臂','折叠光翼','玫瑰花轿','越野履带','双旗龙珠'
]
// Stable ids connect each model to its drive geometry, effect and Ride rule.
export const bikes=[
  ['海风号',0,0x078486,0x15bcbc,0xf4bf4c,'classic','每 10 连吃多得 40 分'],
  ['橙子汽水',1.55,0xeb4718,0xff9d19,0xffed8c,'sun','16 条鱼就能冲刺'],
  ['樱桃餐车',9.1,0xd72f61,0xff99a7,0xffeece,'petal','每收 2 份礼物回 1 颗心'],
  ['蜂蜜高轮',28,0xf1a51a,0xffe774,0x663217,'honey','遇到螃蟹自动跳起'],
  ['海燕号',59,0x146dcf,0x22ceed,0xbdeaff,'wing','滑翔时下降速度减半'],
  ['雪夜邮车',106,0x2c3a68,0x58c5f4,0xb1fff9,'snow','冲出断桥还能滑半秒'],
  ['青瓷小鲸',164,0x028887,0x16e5b5,0x80fef5,'sea','落水浮起，每 20 秒一次'],
  ['绯红流星',228,0xc70e20,0xff7041,0xffda59,'star','贴近障碍冲刺多冲 2 秒'],
  ['紫电独轮',292,0x612ca3,0xcd5bf0,0x90f4ff,'bolt','二段跳电掉前方路障'],
  ['乌金快线',324,0x242433,0x495369,0xeab349,'wing','撞飞路障续冲半秒，最多 2 秒'],
  ['新月摇篮',388,0x2c2565,0x8271dc,0xffffb1,'moon','10 连吃吸鱼 5 秒'],
  ['太阳神',452,0xe07818,0xffd55c,0xffffbc,'sun','挑战全中，冲刺充满'],
  ['星云漫游',516,0x631f7e,0xeb57d4,0xc8f2ff,'star','每站把前 2 个货箱变礼物'],
  ['白昼彗星',564,0x95d9df,0xfcf9ed,0x61faee,'snow','二段跳落地后无敌 1 秒'],
  ['花园舞会',628,0xb91152,0xff80a8,0xfce88d,'petal','蝴蝶帮你捡回错过的礼物'],
  ['雷雨之后',660,0x19374e,0x12aff7,0xd675ff,'bolt','跳起落地时震开前方路障'],
  ['虹鳞龙舟',724,0xff3c70,0xffb934,0x80fffe,'rainbow','冲刺自动穿环和投递']
].map(([name,km,base,edge,accent,finish,perk],i)=>({name,km,base,edge,accent,finish,id:i,kind:'bike',perk,upgrade:upgrades[i]}))

export const pals=[
  ['独自骑行',0,'轻装出发','none',0,0],
  ['泡泡鱼',.78,'每吃 10 条鱼多得 30 分','fish',0x058de6,0xffe678],
  ['蜜糖蜂',6.2,'每个礼物多带 3 条鱼','bee',0xffb20f,0x4a251d],
  ['小信鸽',22,'每封信额外充 3 格','bird',0xfff9dc,0x4786be],
  ['棉花鲸',50,'鲸背起跳时多得 80 分','whale',0x12afe1,0xfdf6de],
  ['围巾企鹅',93,'冲刺撞障碍多得 60 分','penguin',0x162541,0xf0efdb],
  ['珍珠水母',149,'吸鱼距离增加','jelly',0x2ecdcf,0xfff6cf],
  ['团团狸',212,'每 20 连吃多得 200 分','panda',0xe3652b,0xffdda1],
  ['小雷云',276,'每次冲刺延长半秒','cloud',0xac97dd,0xffdb41],
  ['星星兔',356,'每次二段跳多得 15 分','bunny',0xfff5e1,0xfe8ab3],
  ['月牙鲸',404,'穿过金环多得 80 分','narwhal',0x6a4cca,0xffdd81],
  ['砂糖狐',468,'每个礼物多得 100 分','sugar',0xe99830,0xffecd4],
  ['极光水母',548,'每次投递额外充 5 格','aurora',0x7762e4,0x40f9c5],
  ['春日青鸟',612,'每次完成挑战多得 150 分','swallow',0x0fbbc3,0xffdf7e],
  ['彩虹蜂',676,'每 10 连吃多充 2 格','bumble',0xff61ad,0x4040b8],
  ['金色幼龙',740,'每站帮你挡住一次伤害','dragon',0xffad2a,0xe63e15]
].map(([name,km,perk,model,base,accent],i)=>({name,km,perk,model,base,accent,id:i,kind:'pal'}))

export const seaTeam=[
  ['冲浪龟',1,'落水时帮你浮起来一次',0x49d789,0xb8f259],
  ['飞毯鳐',9,'滑翔时每条蓝鱼多得 60 分',0x521b9c,0xba52ee],
  ['追光豚',24,'鲸背完美起跳充满冲刺',0x0094f0,0x1ae2f7],
  ['冠冕虎鲸',39,'挑战全中恢复一颗心',0x172339,0xef2b38]
].map(([name,cups,perk,base,accent],i)=>({name,cups,perk,base,accent,id:16+i,kind:'pal',swimmer:i}))
pals.push(...seaTeam)
export const catalog={style:outfits,bike:bikes,pal:pals,region:regions}
export const labels={style:'装扮',bike:'单车',pal:'伙伴',region:'航线'}
export const route=Object.values(catalog).flat().filter(x=>x.km>0).sort((a,b)=>a.km-b.km)
export const threshold=item=>Math.round(item.km*1000)
export function owned(data,item){
  if(item?.cups)return cupsWon(data)>=item.cups
  return !!item&&(item.kind==='style'&&item.id<=(data.legacy||0)||data.mileage>=threshold(item))
}
export function activeSlot(data,kind){
  const index=data[kind]||0
  return owned(data,catalog[kind][index])?index:0
}
export function nextPrize(data){
  return route.find(x=>!owned(data,x))||null
}
export function progressWindow(data){
  const next=nextPrize(data)
  let from=0
  if(!next)return {next:null,fraction:1,remaining:0}
  for(const p of route){
    if(threshold(p)>data.mileage)break
    from=threshold(p)
  }
  return {next,fraction:(data.mileage-from)/(threshold(next)-from),remaining:threshold(next)-data.mileage}
}
export function distance(m){
  if(m<1000)return m+' 米'
  const km=Math.ceil(m/10)/100
  return km+' 公里'
}
export const legacyOutfit=fish=>[36,120,300,600,1200].filter(n=>fish>=n).length
