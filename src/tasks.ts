import {addDays,dateOf,ids,patch,sameQuestion,type DayLoad,type Patch,type Plan,type PlanEntry,type Priority,type State} from './domain.ts'

export const defaultWeeklyLoads:Record<string,DayLoad>={
  '1':'轻量','2':'灵活','3':'轻量','4':'轻量','5':'灵活','6':'灵活','0':'灵活'
}
export const loadMinutes:Record<DayLoad,number>={'轻量':90,'灵活':240,'休息':0}
const priorityRank:Record<Priority,number>={'高':0,'中':1,'低':2}

export function weekdayOf(day:string){return String(new Date(day+'T12:00:00+08:00').getUTCDay())}
export function dayLoad(state:State,day:string):DayLoad{
  return state.settings.settings.dateLoads?.[day]??state.settings.settings.weeklyLoads?.[weekdayOf(day)]??defaultWeeklyLoads[weekdayOf(day)]
}
export function entryId(entry:PlanEntry,day:string,index=0){return entry.id??['legacy',day,entry.questionId??entry.title??index].join(':')}
export const entryQuantity=(entry:PlanEntry)=>Math.max(1,Math.floor(entry.quantity??1))
export function entryCompleted(state:State,day:string,entry:PlanEntry){
  const manual=Math.max(0,Math.floor(entry.completed??0))
  if(!entry.questionId)return Math.min(entryQuantity(entry),manual)
  const submitted=Object.values(state.attempts).some(a=>!a.demo&&a.planId===day&&sameQuestion(a.question.id,entry.questionId!))
  return Math.min(entryQuantity(entry),Math.max(manual,submitted?1:0))
}
export function entryRemaining(state:State,day:string,entry:PlanEntry){
  return Math.max(0,entryQuantity(entry)-entryCompleted(state,day,entry)-Math.max(0,entry.carried??0))
}
export function entryMinutes(state:State,day:string,entry:PlanEntry){
  const total=Math.max(5,entry.estimatedMinutes??(entry.questionId?35:30))
  return Math.ceil(total*entryRemaining(state,day,entry)/entryQuantity(entry))
}
export function entryTitle(state:State,entry:PlanEntry){return entry.title??(entry.questionId?state.questions[entry.questionId]?.title:undefined)??'未命名任务'}
export function entrySubject(state:State,entry:PlanEntry){return entry.subject??(entry.questionId?state.questions[entry.questionId]?.subject:undefined)??'高等数学'}
export function entryPriority(entry:PlanEntry):Priority{return entry.priority??(entry.reviewId?'高':'中')}
export function isEntryDone(state:State,day:string,entry:PlanEntry){return entryCompleted(state,day,entry)>=entryQuantity(entry)}
export function minimumReached(state:State,day:string,entry:PlanEntry){return !!entry.minimum&&entryCompleted(state,day,entry)>=Math.min(entryQuantity(entry),entry.minimum)}

function usedMinutes(state:State,plans:Record<string,Plan>,day:string){
  return (plans[day]?.entries??[]).reduce((sum,entry)=>sum+entryMinutes({...state,plans},day,entry),0)
}
function deterministicId(sourceDay:string,sourceId:string,targetDay:string,index:number){
  return ['move',sourceDay,sourceId,targetDay,index].join(':').replace(/[^\w:@.-]+/g,'-')
}
function firstDates(from:string,count=120){return Array.from({length:count},(_,index)=>addDays(from,index))}

export function reconcilePlans(state:State,today=dateOf(),rebalanceToday=false):Patch[]{
  const plans:Record<string,Plan>=Object.fromEntries(Object.entries(state.plans).map(([day,plan])=>[day,{...plan,entries:plan.entries.map(entry=>({...entry}))}]))
  const changed=new Set<string>()
  type Carry={sourceDay:string;sourceIndex:number;sourceId:string;entry:PlanEntry;remaining:number;perUnit:number}
  const carries:Carry[]=[]
  for(const day of Object.keys(plans).sort()){
    if(day>=today)continue
    plans[day].entries.forEach((entry,index)=>{
      const remaining=entryRemaining({...state,plans},day,entry)
      if(!remaining)return
      carries.push({sourceDay:day,sourceIndex:index,sourceId:entryId(entry,day,index),entry,remaining,perUnit:Math.max(5,(entry.estimatedMinutes??(entry.questionId?35:30))/entryQuantity(entry))})
    })
  }
  if(rebalanceToday){
    const todayPlan=plans[today]
    if(todayPlan){
      let kept=0
      const limit=loadMinutes[dayLoad(state,today)]
      const ranked=todayPlan.entries.map((entry,index)=>({entry,index,minutes:entryMinutes({...state,plans},today,entry)})).filter(x=>x.minutes>0)
        .sort((a,b)=>priorityRank[entryPriority(a.entry)]-priorityRank[entryPriority(b.entry)]||(a.entry.deadline??'9999').localeCompare(b.entry.deadline??'9999')||a.index-b.index)
      for(const item of ranked){
        if(kept+item.minutes<=limit){kept+=item.minutes;continue}
        const remaining=entryRemaining({...state,plans},today,item.entry)
        if(remaining)carries.push({sourceDay:today,sourceIndex:item.index,sourceId:entryId(item.entry,today,item.index),entry:item.entry,remaining,perUnit:Math.max(5,(item.entry.estimatedMinutes??(item.entry.questionId?35:30))/entryQuantity(item.entry))})
      }
    }
  }
  carries.sort((a,b)=>(a.entry.deadline??'9999-12-31').localeCompare(b.entry.deadline??'9999-12-31')||priorityRank[entryPriority(a.entry)]-priorityRank[entryPriority(b.entry)]||a.sourceDay.localeCompare(b.sourceDay)||a.sourceId.localeCompare(b.sourceId))
  for(const carry of carries){
    let remaining=carry.remaining
    let part=0
    const start=carry.sourceDay===today?addDays(today,1):today
    for(const target of firstDates(start)){
      if(!remaining)break
      const capacity=loadMinutes[dayLoad(state,target)]
      if(!capacity)continue
      const free=Math.max(0,capacity-usedMinutes(state,plans,target))
      const fit=Math.floor(free/carry.perUnit)
      if(fit<1)continue
      const amount=Math.min(remaining,fit)
      const source=plans[carry.sourceDay].entries[carry.sourceIndex]
      plans[carry.sourceDay].entries[carry.sourceIndex]={...source,carried:(source.carried??0)+amount,id:source.id??carry.sourceId,taskId:source.taskId??carry.sourceId}
      changed.add(carry.sourceDay)
      const taskId=carry.entry.taskId??carry.sourceId
      const id=deterministicId(carry.sourceDay,carry.sourceId,target,part++)
      const targetPlan=plans[target]??{id:target,entries:[],custom:true}
      plans[target]=targetPlan
      if(!targetPlan.entries.some(entry=>entry.id===id||entry.autoKey===id)){
        targetPlan.entries.push({...carry.entry,id,taskId,quantity:amount,completed:0,carried:0,estimatedMinutes:Math.round(carry.perUnit*amount),rescheduledFrom:carry.sourceDay,originalDate:carry.entry.originalDate??carry.sourceDay,autoKey:id,deadlineRisk:!!carry.entry.deadline&&target>carry.entry.deadline})
        changed.add(target)
      }
      remaining-=amount
    }
  }
  return [...changed].sort().map(day=>patch('plans',plans[day]))
}

export function updateTaskProgress(state:State,day:string,id:string,completed:number):Patch[]{
  const plan=state.plans[day]
  if(!plan)return []
  const entries=plan.entries.map((entry,index)=>entryId(entry,day,index)===id?{...entry,id:entry.id??id,completed:Math.min(entryQuantity(entry),Math.max(0,Math.floor(completed)))}:entry)
  return [patch('plans',{...plan,entries})]
}

export function setDateLoad(state:State,day:string,load:DayLoad):Patch[]{
  const settings={...state.settings.settings,dateLoads:{...state.settings.settings.dateLoads,[day]:load}}
  const interim={...state,settings:{settings}}
  return [patch('settings',settings),...reconcilePlans(interim,day,true)]
}

export function closeDay(state:State,day:string):Patch[]{
  const tomorrow=addDays(day,1)
  return reconcilePlans(state,tomorrow)
}

export function addTasks(state:State,day:string,entries:PlanEntry[]):Patch[]{
  const current=state.plans[day]??{id:day,entries:[],custom:true}
  return [patch('plans',{...current,custom:true,entries:[...current.entries,...entries.map(entry=>({...entry,id:entry.id??ids(),taskId:entry.taskId??ids(),quantity:entryQuantity(entry),completed:entry.completed??0,carried:entry.carried??0,priority:entryPriority(entry)}))]})]
}

export function moveEntry(state:State,from:string,id:string,to:string):Patch[]{
  if(from===to)return []
  const source=state.plans[from]
  if(!source)return []
  const index=source.entries.findIndex((entry,i)=>entryId(entry,from,i)===id)
  if(index<0)return []
  const entry=source.entries[index]
  const remaining=entryRemaining(state,from,entry)
  if(!remaining)return []
  const sourceEntry={...entry,id:entry.id??id,carried:(entry.carried??0)+remaining}
  const moved:{[key:string]:PlanEntry}={entry:{...entry,id:ids(),taskId:entry.taskId??id,quantity:remaining,completed:0,carried:0,estimatedMinutes:Math.ceil((entry.estimatedMinutes??30)*remaining/entryQuantity(entry)),rescheduledFrom:from,originalDate:entry.originalDate??from,autoKey:undefined,deadlineRisk:!!entry.deadline&&to>entry.deadline}}
  const target=state.plans[to]??{id:to,entries:[],custom:true}
  return [patch('plans',{...source,entries:source.entries.map((item,i)=>i===index?sourceEntry:item)}),patch('plans',{...target,custom:true,entries:[...target.entries,moved.entry]})]
}

export function unresolvedBefore(state:State,today:string){
  return Object.values(state.plans).filter(plan=>plan.id<today).flatMap(plan=>plan.entries.map((entry,index)=>({plan,entry,index,remaining:entryRemaining(state,plan.id,entry)}))).filter(row=>row.remaining>0)
}

export function deadlineRisks(state:State,today:string){
  return Object.values(state.plans).flatMap(plan=>plan.entries.map((entry,index)=>({plan,entry,index}))).filter(({plan,entry})=>entryRemaining(state,plan.id,entry)>0&&(entry.deadlineRisk||!!entry.deadline&&entry.deadline<plan.id||!!entry.deadline&&entry.deadline<today))
}
