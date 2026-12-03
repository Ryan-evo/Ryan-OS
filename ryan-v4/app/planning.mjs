import {addTasks,dayLoad,entryCompleted,entryRemaining,entryQuantity,entryTitle,reconcilePlans,closeDay,
  setDateLoad,updateTaskProgress,loadMinutes,moveEntry,defaultWeeklyLoads,entryMinutes,weekdayOf} from './task-rules.mjs';
import {reviewAction,reviewAttempt} from './review-state.mjs';
import {dateOf} from './reward-dates.mjs';
import {button,el,heading,link,modules,section} from './ui.mjs';
import {recordEvent} from './storage.mjs';

const subjects={math:'高等数学',economics_choice:'经济学',economics_definition:'经济学',word_bank:'英语',careful_reading:'英语'};
const weekdays=[['1','周一'],['2','周二'],['3','周三'],['4','周四'],['5','周五'],['6','周六'],['0','周日']];
const defaultReminder='背完单词后，打开今日学习';
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
function applyAction(state,action,eventId){
  const {day,entry,id}=action;
  if(!datePattern.test(day))return;
  const settings=state.settings.settings;
  const plan=state.plans[day];
  let patches=[];
  if(action.kind==='weekly'){
    const loads=Object.fromEntries(weekdays.filter(([key])=>Object.hasOwn(loadMinutes,action.loads?.[key]))
      .map(([key])=>[key,action.loads[key]]));
    if(Object.keys(loads).length===7)settings.weeklyLoads=loads;
    return;
  }
  if(action.kind==='reminder' && typeof action.enabled==='boolean' && typeof action.text==='string'){
    settings.reminderEnabled=action.enabled;
    settings.reminderText=action.text.trim().slice(0,160)||defaultReminder;
    return;
  }
  if(action.kind==='clear-load'){
    delete settings.dateLoads?.[day];
    return;
  }
  if(action.kind==='reorder' || action.kind==='remove'){
    const index=plan?.entries.findIndex(task=>task.id===id)??-1;
    if(index<0)return;
    const movable=entry=>entry && !entry.carried && entryCompleted(state,day,entry)===0;
    if(!movable(plan.entries[index]))return;
    if(action.kind==='remove')plan.entries.splice(index,1);
    else if(action.delta===1 || action.delta===-1){
      const neighbor=index+action.delta;
      if(movable(plan.entries[neighbor]))[plan.entries[index],plan.entries[neighbor]]=[plan.entries[neighbor],plan.entries[index]];
    }
    return;
  }
  if(action.kind==='add' && entry?.title && (!entry.questionId||Object.hasOwn(subjects,entry.module))){
    const exists=state.plans[day]?.entries.some(e=>e.id===eventId || entry.questionId && entry.questionId===e.questionId);
    if(!exists)patches=addTasks(state,day,[{...entry,id:eventId,taskId:eventId}]);
  }else if(action.kind==='load' && Object.hasOwn(loadMinutes,action.load))patches=setDateLoad(state,day,action.load);
  else if(action.kind==='count' && Number.isFinite(action.count))patches=updateTaskProgress(state,day,id,action.count);
  else if(action.kind==='close')patches=closeDay(state,day);
  else if(action.kind==='carry')patches=reconcilePlans(state,day);
  else if(action.kind==='move' && datePattern.test(action.to)){
    patches=moveEntry(state,day,id,action.to);
    // The old function creates a new move ID. Tie it to the stored action on every replay.
    if(patches.length)patches.at(-1).value.entries.at(-1).id=eventId;
  }
  for(const p of patches)state[p.table][p.id]=p.value;
}

export function planningState(events){
  const state={attempts:{},plans:{},reviews:Object.create(null),questions:{},settings:{settings:{id:'settings'}}};
  const sessions=new Map(),seen=new Set();
  for(const e of [...events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
    if(e.type==='view'){seen.add(e.target);continue;}
    if(e.type==='settings' && e.route.startsWith('#/review/')){reviewAction(state,e);continue;}
    if(e.type==='session'){try{sessions.set(e.route,JSON.parse(e.value));}catch{}continue;}
    if(e.type==='settings' && e.target==='planner'){
      let action;
      try{action=JSON.parse(e.value);}catch{continue;}
      if(action && typeof action==='object')applyAction(state,action,e.id);
      continue;
    }
    if(e.type!=='submit' && e.type!=='submit-assisted')continue;
    const training=sessions.get(e.route);
    const module=training?.ids?.includes(e.target)?training.module:e.route.startsWith('#/legacy-exams/')?'math':e.route.match(/^#\/(?:public-)?practice\/([^/]+)\//)?.[1];
    if(!Object.hasOwn(subjects,module))continue;
    const query=new URLSearchParams(e.route.split('?')[1]);
    const date=query.get('plan');
    const plan=state.plans[date];
    const planId=plan?.entries.some(task=>task.questionId===e.target)?date:undefined;
    state.attempts[e.id]={question:{id:e.target,subject:subjects[module]},submittedAt:e.at,planId,
      peeked:e.type==='submit-assisted',grades:e.result?[{result:e.result==='correct'?'正确':'错误'}]:[]};
    reviewAttempt(state,e,state.attempts[e.id],query,seen.has(e.target));
    seen.add(e.target);
    if(planId===dateOf(e.at) && plan.entries.every(task=>!task.questionId || entryCompleted(state,date,task)>0))plan.metGoal=true;
  }
  return state;
}

function choice(label,options){
  return el('select',{'aria-label':label},options.map(([value,title])=>el('option',{value},title)));
}
export async function planningPage(ctx,selectedDay){
  const today=dateOf(),day=datePattern.test(selectedDay)?selectedDay:today;
  let state=planningState(ctx.events);
  const content=el('div'),message=el('p',{role:'status'}),route='#/plan/'+day;
  let busy=false;
  async function save(action){
    if(busy)return;
    busy=true;
    try{
      const e=await recordEvent('settings','planner',JSON.stringify({day,...action}),route);
      ctx.events.push(e);state=planningState(ctx.events);render();message.textContent='计划已保存。';
    }catch(error){message.textContent=error.message;}finally{busy=false;}
  }
  const date=el('input',{type:'date',value:day,'aria-label':'计划日期',onchange:e=>{
    if(e.target.value)location.hash='#/plan/'+e.target.value;
  }});
  const load=choice('当日负荷',Object.entries(loadMinutes).map(([key,n])=>[key,key+' · '+n+' 分钟']));
  const loadOptions=Object.entries(loadMinutes).map(([key,n])=>[key,key+' · '+n+' 分钟']);
  const clearLoad=button('恢复每周默认',()=>save({kind:'clear-load'}));
  load.addEventListener('change',()=>save({kind:'load',load:load.value}));
  const weekFields=weekdays.map(([key,label])=>{
    const field=choice(label,loadOptions);
    field.value=state.settings.settings.weeklyLoads?.[key]??defaultWeeklyLoads[key];
    return {key,label,field};
  });
  const reminderEnabled=el('input',{type:'checkbox',checked:state.settings.settings.reminderEnabled,'aria-label':'在首页显示学习提醒'});
  const reminderText=el('input',{'aria-label':'提醒文字',maxlength:160,value:state.settings.settings.reminderText??defaultReminder});
  const preferences=el('details',{},el('summary',{},'每周默认与学习提醒'),
    el('div',{class:'training-filters'},weekFields.map(({label,field})=>el('label',{},label,field))),
    button('保存每周学习量',()=>save({kind:'weekly',loads:Object.fromEntries(weekFields.map(({key,field})=>[key,field.value]))})),
    el('p',{},el('label',{},reminderEnabled,' 在首页显示学习提醒')),
    el('div',{class:'training-filters'},el('label',{},'提醒文字',reminderText)),
    button('保存学习提醒',()=>save({kind:'reminder',enabled:reminderEnabled.checked,text:reminderText.value})));
  const loadSummary=el('p',{class:'muted',role:'status'});
  const bank=choice('选择题库',Object.entries(modules));
  const search=el('input',{type:'search',placeholder:'搜索题号、章节或题目','aria-label':'查找计划题目'});
  const candidates=el('div');
  let generation=0;
  async function list(){
    const gen=++generation;
    const keys=(await ctx.catalog(bank.value)).filter(q=>q.submit && q.kind==='question' &&
      [q.id,q.title,q.chapter,q.original_id].filter(Boolean).join(' ').includes(search.value.trim()));
    if(gen!==generation)return;
    candidates.replaceChildren(el('p',{class:'muted'},keys.length+' 道匹配，显示前 '+Math.min(12,keys.length)+' 道。'),
      ...keys.slice(0,12).map(q=>button(q.title+' · 加入计划',()=>save({kind:'add',entry:{
        questionId:q.id,title:q.title,module:q.module,passageId:q.passageId,subject:subjects[q.module],purpose:'自选 · '+(q.chapter||modules[q.module])
      }}),'directory-row plan-add')));
  }
  bank.addEventListener('change',list);search.addEventListener('input',list);
  const pick=el('details',{},el('summary',{},'从题库安排练习'),el('div',{class:'training-filters'},bank,search),candidates);
  pick.addEventListener('toggle',()=>{if(pick.open)list();});
  const title=el('input',{maxlength:100,required:true,'aria-label':'任务名称'});
  const quantity=el('input',{type:'number',min:1,max:999,value:3,required:true,'aria-label':'数量'});
  const minutes=el('input',{type:'number',min:5,max:1440,value:60,required:true,'aria-label':'预计分钟'});
  const priority=choice('优先级',['高','中','低'].map(x=>[x,x]));priority.value='中';
  const subject=choice('任务科目',['高等数学','经济学','英语'].map(x=>[x,x]));
  const deadline=el('input',{type:'date','aria-label':'截止日期'});
  const fields=[['任务名称',title],['科目',subject],['数量',quantity],['预计分钟',minutes],['优先级',priority],['截止日期',deadline]];
  const custom=el('details',{},el('summary',{},'添加自定义任务'),el('div',{class:'training-filters'},
    fields.map(([label,input])=>el('label',{},label,input))),button('加入任务',async()=>{
      if(!title.reportValidity() || !quantity.reportValidity() || !minutes.reportValidity()||!title.value.trim())return;
      await save({kind:'add',entry:{title:title.value.trim(),quantity:quantity.valueAsNumber,estimatedMinutes:minutes.valueAsNumber,
        priority:priority.value,subject:subject.value,deadline:deadline.value||undefined,purpose:'自定义任务'}});
    }));
  function render(){
    const entries=state.plans[day]?.entries||[];
    const preset=state.settings.settings.weeklyLoads?.[weekdayOf(day)]??defaultWeeklyLoads[weekdayOf(day)];
    load.value=dayLoad(state,day);
    clearLoad.hidden=!Object.hasOwn(state.settings.settings.dateLoads??{},day);
    const minutes=entries.reduce((sum,entry)=>sum+entryMinutes(state,day,entry),0);
    loadSummary.textContent='剩余任务 '+minutes+' / '+loadMinutes[load.value]+' 分钟 · 每周默认 '+preset+
      (minutes>loadMinutes[load.value]?' · 超出当日负荷':'');
    const movable=entry=>entry && !entry.carried && entryCompleted(state,day,entry)===0;
    content.replaceChildren(...entries.map((entry,index)=>{
      const completed=entryCompleted(state,day,entry),remaining=entryRemaining(state,day,entry);
      const actions=el('div',{class:'actions'});
      if(entry.questionId){
        const path='/practice/'+entry.module+'/'+(entry.passageId?'passage':'question')+'/'+encodeURIComponent(entry.passageId||entry.questionId);
        actions.append(link('开始作答',path,{plan:day,focus:entry.questionId},'button'));
      }else if(remaining)actions.append(button('完成一项',()=>save({kind:'count',id:entry.id,count:completed+1})));
      if(remaining){
        const to=el('input',{type:'date','aria-label':'移至日期'});
        actions.append(el('details',{},el('summary',{},'调整日期'),to,button('移动任务',()=>{if(to.value)save({kind:'move',id:entry.id,to:to.value});})));
      }
      if(movable(entry)){
        if(movable(entries[index-1]))actions.append(button('上移',()=>save({kind:'reorder',id:entry.id,delta:-1})));
        if(movable(entries[index+1]))actions.append(button('下移',()=>save({kind:'reorder',id:entry.id,delta:1})));
        actions.append(button('移出',()=>save({kind:'remove',id:entry.id})));
      }
      return el('article',{class:'study-card'},el('h3',{},entryTitle(state,entry)),el('p',{},completed+' / '+entryQuantity(entry)+' 已完成',
        entry.carried?' · 已顺延 '+entry.carried:'',
        entry.deadlineRisk?' · 超过截止日期':'',entry.rescheduledFrom?' · 从 '+entry.rescheduledFrom+' 顺延':''),actions);
    }));
    if(!entries.length)content.append(el('p',{class:'muted'},'当天还没有安排任务。'));
  }
  if(reconcilePlans(state,today).length)await save({kind:'carry',day:today});
  render();
  return el('div',{},heading('安排学习'),el('div',{class:'training-filters'},el('label',{},'计划日期',date),el('label',{},'当日负荷',load)),
    loadSummary,clearLoad,section('当日任务',content),ctx.active && pick,custom,preferences,button('顺延未完成任务',()=>save({kind:'close'})),message);
}
