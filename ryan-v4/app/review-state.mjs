import {addDays,dateOf} from './reward-dates.mjs';

export const nextSlot = review => review?.slots.filter(slot=>!slot.attemptId)
  .sort((a,b)=>a.date.localeCompare(b.date))[0];
export const reviewStatus = review => review.evidenceId?'已掌握':review.correctedAt?'待复练':'待订正';

const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
function validDay(day){
  if(typeof day!=='string'||!dayPattern.test(day))return false;
  const d=new Date(day+'T12:00:00+08:00');
  return Number.isFinite(d.getTime()) && dateOf(d)===day;
}
export function reviewAction(state,event){
  let action;
  try{action=JSON.parse(event.value);}catch{return;}
  const r=state.reviews[event.target];
  if(!r || r.latestWrongId!==action?.wrongId)return;
  if(action.kind==='correct' && !r.correctedAt){
    r.correctedAt=event.at;
    r.slots=[1,3,7,14].map(n=>({id:event.id+'-'+n,date:addDays(dateOf(event.at),n)}));
  }else if(action.kind==='variant' && typeof action.variant==='string' && action.variant!==r.id &&
      typeof action.point==='string' && action.point.trim() && action.point.length<=200){
    r.variantId=action.variant;
    r.variantPoint=action.point.trim();
  }else if(action.kind==='date' && validDay(action.day)){
    const slot=r.slots.find(s=>s.id===action.slot && !s.attemptId);
    if(slot)slot.date=action.day;
  }
}

// Replay immutable V4 attempts and explicit review actions. Repeat attempts and self-ratings
// cannot establish mastery. Each retained evidence ID refers to a distinct submitted variant.
export function reviewAttempt(state,event,attempt,query,previouslySeen){
  const original=query.get('review');
  const linked=state.reviews[original];
  const related=linked && query.get('focus')===event.target && linked.latestWrongId===query.get('cycle') &&
    (linked.questionId===event.target || linked.variantId===event.target);
  if(event.result==='incorrect' && !attempt.peeked){
    const r=(related?linked:state.reviews[event.target]) || {
      id:event.target,questionId:event.target,subject:attempt.question.subject,unit:'',chapter:'',
      originId:event.id,slots:[],archive:[],evidenceIds:[],evidencePoints:{}
    };
    if(r.slots.length)r.archive.push(r.slots);
    Object.assign(r,{latestWrongId:event.id,correctedAt:undefined,evidenceId:undefined,slots:[]});
    state.reviews[r.id]=r;
  }else if(event.result==='correct' && related && linked.correctedAt){
    const slot=nextSlot(linked);
    if(slot && query.get('slot')===slot.id && dateOf(event.at)>=slot.date)slot.attemptId=event.id;
    if(event.target===linked.variantId && event.target!==linked.questionId && !attempt.peeked && !previouslySeen){
      linked.evidenceId=event.id;
      linked.evidenceIds.push(event.id);
      linked.evidencePoints[event.id]=linked.variantPoint;
    }
  }
}
