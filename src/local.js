// Some browsers restrict storage for a file opened directly from disk.
// Keep the current ride playable and let the caller report a failed save.
export function read(key){
  try{return window.localStorage.getItem(key)}catch{return null}
}
export function write(key,value){
  try{window.localStorage.setItem(key,value);return true}catch{return false}
}
export function remove(key){
  try{window.localStorage.removeItem(key)}catch{}
}
