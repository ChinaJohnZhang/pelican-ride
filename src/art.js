import title from '../assets/title.webp'

const marks={
  saucer:'<g transform="rotate(-13 16 16)" stroke="#261754" stroke-width="1.65"><path fill="#29e9ff" d="M10 21 7 28l6-2 3 5 3-5 6 2-3-7Z"/><ellipse cx="16" cy="18" rx="12" ry="6.5" fill="#9758ff"/><path d="M7 16Q6 5 16 5t9 11" fill="#a4fff3"/><path stroke-width="1.3" d="m16 5 0-3"/><circle cx="16" cy="2.9" r="1.8" fill="#ffcd33"/><path fill="#a6f25c" d="M10 15c-.4-9 12-9 12 0Z"/><path d="m14 12 .1 1m4-1 .1 1"/><ellipse cx="16" cy="17.7" rx="14.5" ry="4.3" fill="#6444db"/><path d="M3 18Q16 22 29 18" stroke="#ffd866" stroke-width="1.35"/><g fill="#fff3ac" stroke-width="1.1"><circle cx="6" cy="17.6" r="1.8"/><circle cx="16" cy="19" r="2.2"/><circle cx="26" cy="17.6" r="1.8"/></g></g>',
  wheel:'<g stroke="#78311a" stroke-width="2.7"><path d="M13 1H19L20 4 23 5 26 4 29 8 28 11 29 13 31 14V19L28 20 27 23 28 26 24 29 21 28 19 29 18 31H13L12 28 9 27 6 28 3 24 4 21 3 19 1 18V13L4 12 5 9 4 6 8 3 11 4 13 3Z" fill="#ffdc46"/><circle cx="16" cy="16" r="10.3" fill="#f55519" stroke-width="1.6"/></g><path fill="#fff48f" d="M16 7L18.7 12.6 25 13.5 20.5 18 21.5 24 16 21 10.5 24 11.5 18 7 13.5 13.3 12.6Z"/>',
  pennant:'<path fill="none" stroke="currentColor" stroke-width="3.3" d="M6 28V3"/><path d="M8 4C15 0 21 10 29 4V19C21 25 15 15 8 19Z"/>',
  shield:'<path fill="#4ef2f5" stroke="#112a4a" stroke-width="2.6" d="M16 1Q23 5 29 5C29 17 26 25 16 31C6 25 3 17 3 5Q9 5 16 1Z"/><path fill="#147bce" d="M16 6L25 9Q24 21 16 26Q8 21 7 9Z"/><path fill="#fffdf3" d="M16 8L18 14L23 15L18 17L16 23L14 17L9 15L14 14Z"/>',
  blossom:'<g fill="#ffc1db" stroke="#d94868" stroke-width="1.8"><path d="M11 11C2 -2 27 -2 21 11C36 4 33 22 24 21C32 33 17 33 16 25C11 35 -2 31 8 21C-4 21 -1 5 11 11Z"/><circle fill="#ffdd49" cx="16" cy="16" r="5"/></g>',
  grain:'<path stroke="#ffcc3a" stroke-width="3.6" d="M7 30L23 7"/><path fill="#ffdf64" d="M23 10Q19 0 29 2Q31 12 23 10M17 16Q9 14 15 5Q22 10 17 16M20 18Q23 12 31 15Q26 23 20 18M12 23Q4 21 8 13Q15 15 12 23M14 25Q17 19 25 23Q20 30 14 25"/>',
  ice:'<path d="M16 3V29M3 10L29 22M3 22L29 10M10 6L16 10L22 6M10 26L16 22L22 26" stroke="#aafaff" stroke-width="3.4" fill="none"/>',
  pearl:'<circle cx="16" cy="16" r="13" stroke="#68dee6" stroke-width="3"/><circle fill="#fff" cx="12" cy="10" r="4"/>',
  lamp:'<ellipse fill="#ff503f" cx="16" cy="15" rx="13" ry="12"/><path stroke="#ffdb68" stroke-width="3.8" d="M11 3H21M11 26H21M16 28V31"/>',
  arch:'<path fill="#ffdb6a" d="M1 28V10L16 2L31 10V28H23V16Q16 7 9 16V28Z"/>',
  map:'<path fill="#ffc655" stroke="#482619" stroke-width="2.1" d="M2 7L11 4L21 8L30 5V25L21 29L11 25L2 28Z"/><path fill="#ffe9ac" d="M11 5L21 9V28L11 24Z"/><path d="M6 19Q8 13 15 17T25 12" fill="none" stroke="#bb5a35" stroke-width="2.7" stroke-dasharray="1 4"/><path d="M21 15L27 9M21 9L27 15" stroke="#b92a13" stroke-width="3"/>',
  bike:'<g fill="none" stroke="currentColor" stroke-width="2.7"><circle cx="7" cy="21.5" r="5.1"/><circle cx="25" cy="21.5" r="5.1"/><path d="M7 21.5L12.5 12H21L15.5 21.5H7M16 21.5L11.1 8M8.5 8H14M25 21.5L20.5 6H24"/></g>',
  paw:'<path d="M5 24C5 20 9 14 14 13C20 11 27 20 27 24Q27 30 20 28Q16 26 12 28Q5 30 5 24Z"/><ellipse cx="5" cy="12.4" rx="3.4" ry="4.5" transform="rotate(-27 5 12)"/><ellipse cx="12.4" cy="7.2" rx="3.4" ry="4.5"/><ellipse cx="20.5" cy="7.2" rx="3.4" ry="4.5"/><ellipse cx="27" cy="12.4" rx="3.4" ry="4.5" transform="rotate(27 27 12)"/>',
  ball:'<circle cx="16" cy="16" r="14" fill="#fff7d9" stroke="#9f420b" stroke-width="2"/><path d="M5 8 Q17 7 19 12 Q18 3 12 3 Q8 4 5 8 M19 12 Q24 11 30 17 Q30 10 24 5 Q20 5 19 12 M19 12 Q21 21 6 25 Q11 31 21 29 Q27 20 19 12" fill="#f3352f"/><path d="M19 12Q13 9 2 16Q2 21 6 25Q6 15 19 12 M19 12 Q31 17 26 26 Q24 28 23 28 Q29 19 19 12" fill="#09bcdc"/><circle cx="19" cy="12" r="4.1" fill="#ffb51f"/>',
  badge:'<path d="M16 1L20 10L31 12L23 19L25 30L16 25L6 30L8 19L1 12L11 10Z" stroke="#8c4520" stroke-width="2" fill="currentColor"/>',
  parcel:'<g stroke="#803417" stroke-width="2.1"><path fill="#ff7639" d="M4 13H28V28H4Z"/><path fill="#ff9b35" d="M2 9H30V15H2Z"/><path fill="#ffdb61" d="M13 9H19V28H13ZM16 9Q4 9 8 4Q12 0 16 9Q20 0 24 4Q28 9 16 9"/></g>',
  play: '<path d="M10 5Q7 3.4 7 8V24Q7 28.4 10.8 26.6L25.6 18.4Q29.2 16.1 25.6 13.7Z"/>',
  pause:'<rect x="6" y="5" width="7.6" height="22" rx="2.7"/><rect x="18.4" y="5" width="7.6" height="22" rx="2.7"/>',
  sound:'<path d="M4 10.8H9L15.3 5.4Q18 3.5 18 7V25Q18 28.6 15.3 26.5L9 21.2H4Q2 21.2 2 19V13Q2 10.8 4 10.8Z"/><path fill="none" stroke="currentColor" stroke-width="3" d="M22 11Q26.5 16 22 21M26 6.5Q34 16 26 25.5"/>',
  silent:'<path d="M4 10.8H9L15.3 5.4Q18 3.5 18 7V25Q18 28.6 15.3 26.5L9 21.2H4Q2 21.2 2 19V13Q2 10.8 4 10.8Z"/><path fill="none" stroke="currentColor" stroke-width="3" d="M22.5 12.4L29.7 19.6M22.5 19.6L29.7 12.4"/>',
  top:'<path stroke="#173759" stroke-width="2.1" fill="#ffb31c" d="M4 5H28Q31 5 30 9Q29 16 22 17H10Q3 16 2 9Q1 5 4 5ZM5.4 8.4Q6 13.1 11 14V8.4ZM26.6 8.4H21V14Q26 13.1 26.6 8.4Z" fill-rule="evenodd"/><path stroke="#173759" stroke-width="2.1" fill="#ffc316" d="M8 3H24Q26 3 25 8Q25 17 18 20V24L22 25Q24 25 24 29H8Q8 25 10 25L14 24V20Q7 17 7 8Q6 3 8 3Z"/><path fill="#ffe97a" d="M8.1 4.5H22.8Q22 14 11.2 15Q8 11 8.1 4.5Z"/><path d="M16 6.2L17.6 9.5L21.4 10L18.7 12.6L19.3 16.4L16 14.5L12.7 16.4L13.3 12.6L10.6 10L14.4 9.5Z" fill="#ee8b0f"/>',
  shirt:'<path d="M11 4Q16 11 21 4L26 6L31 12L26.5 17L23.9 15V27H8.1V15L5.5 17L1 12L6 6Z" fill="#2ecdf1" stroke="currentColor" stroke-width="2.5"/><path d="M16 11L17.8 14.9L22 15.5L19 18.4L19.8 22.5L16 20.6L12.2 22.5L13 18.4L10 15.5L14.2 14.9Z" fill="#fff49b"/>',
  home:'<path d="M2 15L13.6 4.3Q16 2 18.4 4.3L30 15Q31 17 29 18H26.5V26Q26.5 29 24 29H19V20C19 17.7 13 17.7 13 20V29H8Q5.5 29 5.5 26V18H3Q.7 17 2 15Z"/>',
  retry:'<path d="M27 9A12.8 12.8 0 1 0 27 23" fill="none" stroke="currentColor" stroke-width="4.3"/><path d="M18.6 11L29.5 13L28.4 2Z" stroke="currentColor" stroke-width="2.8"/>',
  back:'<path d="M20.6 5L9 16L20.6 27" fill="none" stroke="currentColor" stroke-width="5.4"/>',
  next:'<path d="M11.4 5L23 16L11.4 27" fill="none" stroke="currentColor" stroke-width="5.4"/>',
  close:'<path d="M7 7L25 25M25 7L7 25" fill="none" stroke="currentColor" stroke-width="5.3"/>',
  save:'<path d="M6 15L16 24L26 15M16 4V22M5 26V29H27V26" fill="none" stroke="currentColor" stroke-width="4.2"/>',
  heart:'<path fill="#f52f50" stroke="#142f5a" stroke-width="2.8" d="M16 8.1C8-1 1 6.2 1.9 13C2.4 19 10 25 16 29C22 25 29.6 19 30.1 13C31 6.2 24-1 16 8.1Z"/><path fill="#ff6372" d="M16 10C7 .6 1.4 10.2 5.5 16Q12 22 23.7 14Q31 4.7 22.2 6.2Q19.7 6.1 16 10Z"/><path fill="none" stroke="#ffddd9" stroke-width="3" d="M7 12Q7.5 8.9 10 9"/>',
  fish:'<path stroke="currentColor" stroke-width="2.6" fill="#ff9a10" d="M21 15Q31 5 30.1 11L28 16.5L30.3 23Q31 27 20 19ZM8 10Q18-1 20 11Z"/><path stroke="currentColor" stroke-width="2.6" fill="#ffd43d" d="M2 16C2 5.5 19 4 24.4 16C19 28 2 26.5 2 16Z"/><circle cx="9.2" cy="15.2" r="2.1"/><path stroke="#fff49c" stroke-width="2" d="M11 11Q14 10.5 16 12"/><path d="M15 15L20 17L16 20Z" fill="#ef8200"/>',
  spark:'<path d="M16 0Q17 13 30.5 16Q17 18 16 32Q13.5 18 1.5 16Q14 13 16 0Z"/>',
  lock:'<path d="M8 13V10C8 0 24 0 24 10V13" fill="none" stroke="currentColor" stroke-width="3.8"/><rect x="4" y="12" width="24" height="17" rx="4"/><path stroke="white" stroke-width="3.2" d="M16 19V23"/>',
  check:'<path d="M4 17L12.6 25L28 7" fill="none" stroke="currentColor" stroke-width="5"/>',
  bolt:'<path d="M17.6 1.6L5.9 16.4Q4.5 18.3 6.9 18.3H13L10.1 29.2Q9.6 31.2 11.4 29.8L26.6 13.6Q28 11.8 25.6 11.8H18.8L23.3 2.5Q23.9 1.1 22.4 1.1H18.8Q18.1 1 17.6 1.6Z" fill="#fffad5" stroke="#ffc743" stroke-width="1.7"/><path d="M18.5 3.8L9.2 15.7H17L13 25L24.2 14H15.8L21 3.8Z" fill="#fffefa"/>',
  ring:'<ellipse cx="16" cy="16" rx="11.4" ry="13.4" fill="none" stroke="#cb6208" stroke-width="5.2"/><ellipse cx="16" cy="15.4" rx="11.5" ry="13.4" fill="none" stroke="#ffdc49" stroke-width="3.1"/><path fill="#fff8c0" d="M12 8L13.5 13.5L20 15L13.7 17L12 22L10.5 17L5 15L10.5 13.5Z"/>',
  wave:'<path fill="#17cceb" d="M3 23Q10 22 10 16Q11 6 21 6Q28 6 30 16Q23 10 22 16Q21 23 29 22L27 27H5Z"/><path fill="none" stroke="#fff" stroke-width="2.8" d="M2 24Q9 24 11 17Q14 3 26 9M17 25Q20 27 29 24"/><circle fill="#fff" cx="6" cy="12" r="2.9"/>',
  mail:'<rect x="1" y="5" width="30" height="22" rx="3" fill="#ffda81"/><rect x="2.5" y="6.5" width="27" height="19" rx="2" fill="#fffbe1"/><path d="M3 8L16 17L29 8" fill="none" stroke="#d77639" stroke-width="2"/><circle cx="16" cy="17" r="4.8" fill="#e72c24"/><circle cx="15" cy="16" r="1.3" fill="#ffb473"/>',
  flag:'<g transform="rotate(9 15 16)"><path d="M5 30V3" stroke="#ffcf72" stroke-width="3"/><path fill="#fff2c0" d="M6 4C13 0 20 8 29 4V22C20 26 13 18 6 22Z"/><path fill="#193046" d="M6 4Q9 2 14 3V9Q9 8 6 10ZM14 9L21 10V16L14 15ZM21 4Q26 5 29 4V10Q26 11 21 10ZM6 16Q9 14 14 15V21Q9 20 6 22ZM21 16Q26 17 29 16V22Q26 23 21 22Z"/><path fill="none" stroke="#ffc557" stroke-width="1.8" d="M6 4C13 0 20 8 29 4V22C20 26 13 18 6 22Z"/><circle cx="5" cy="3" r="2" fill="#ffea93"/></g>',
  wing:'<path fill="currentColor" d="M1 4Q26 6 28 24Q20 28 12 25Q9 24 7 21L15 21Q6 19 4 14H12Q3 12 1 4Z"/>'
}
export function icon(name,cls=''){
  return '<svg aria-hidden="true" class="icon '+cls+'" viewBox="0 0 32 32" fill="currentColor" stroke-linejoin="round" stroke-linecap="round">'+marks[name]+'</svg>'
}
export function logo(){
  return '<img class="logo" alt="鹈鹕飞车" draggable="false" src="'+title+'">'
}
export {title}
