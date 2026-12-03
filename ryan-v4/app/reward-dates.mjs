// Minimal browser dependencies for the original src/rewards.ts. Dates use the study desk's calendar.
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
export function dateOf(value=new Date()){
  const parts=Object.fromEntries(calendar.formatToParts(new Date(value)).map(p=>[p.type,p.value]));
  return [parts.year,parts.month,parts.day].join('-');
}
export function addDays(day,count){
  const date=new Date(day+'T12:00:00+08:00');date.setUTCDate(date.getUTCDate()+count);return dateOf(date);
}
export const lastGrade=attempt=>attempt?.grades.at(-1);
export const pointKey=({subject,unit,chapter,point})=>[subject,unit,chapter,point].join('|');
export const ids=()=>crypto.randomUUID();
export const patch=(table,value)=>({table,id:value.id,value});
export const sameQuestion=(a,b)=>a===b; // The installed V4 release already uses reconciled stable IDs.
