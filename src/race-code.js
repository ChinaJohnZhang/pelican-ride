// Compact, local replay data shared by both kinds of challenge.
const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
export function encode(bytes){
  let text='',value=0,used=0
  for(const b of bytes){
    value=value<<8|b;used+=8
    while(used>=6){used-=6;text+=alphabet[value>>>used&63]}
  }
  if(used)text+=alphabet[(value<<(6-used))&63]
  return text
}
export function decode(token){
  let value=0,used=0
  const data=[]
  for(const c of token){
    const b=alphabet.indexOf(c)
    if(b<0)return []
    value=value<<6|b;used+=6
    if(used>=8){used-=8;data.push(value>>>used&255)}
  }
  return encode(data)===token?data:[]
}
// Detect truncated recordings and mismatched editions. The guest route is a
// sandbox either way, so the replayed score is never a trusted record.
export function check(points,data){
  let sum=0x6a17
  for(const b of [points&255,points>>8,points>>16,...data])sum=((sum^b)*859)&65535
  return sum
}
