import {planningState} from './planning.mjs';
import {nextSlot,reviewStatus} from './review-state.mjs';
import {dateOf} from './reward-dates.mjs';
import {recordEvent,readResource} from './storage.mjs';
import {reference} from './practice.mjs';
import {button,distinctQuestionTasks,el,heading,link,modules,section} from './ui.mjs';

const points=q=>q.mathClassificationStatus ? q.syllabusTopicIds :
  [q.topicId,...(q.tags||[])].filter(p=>typeof p==='string' && p.trim());
const sameSubject=(a,b)=>a===b || a.startsWith('economics') && b.startsWith('economics') ||
  ['careful_reading','word_bank'].includes(a) && ['careful_reading','word_bank'].includes(b);
function practiceLink(label,q,r,slot){
  return link(label,'/practice/'+q.module+'/'+(q.passageId?'passage':'question')+'/'+encodeURIComponent(q.passageId||q.id),
    {retry:'1',focus:q.id,review:r.id,cycle:r.latestWrongId,slot:slot?.id},'button');
}

export async function reviewPage(ctx,module,id){
  const original=(await ctx.catalog(module)).find(q=>q.id===id && q.submit);
  let state=planningState(ctx.events);
  if(!original || !state.reviews[id])return el('div',{},heading('没有找到对应错题'),link('错题回炉','/mistakes'));
  const pool=[];
  for(const bank of Object.keys(modules).filter(k=>sameSubject(k,module))){
    pool.push(...(await ctx.catalog(bank)).filter(q=>q.submit && q.kind==='question' && q.id!==id));
  }
  const root=el('div'),message=el('p',{role:'status'});
  let busy=false;
  async function save(action){
    if(busy)return;
    busy=true;
    try{
      const event=await recordEvent('settings',id,JSON.stringify({...action,wrongId:state.reviews[id].latestWrongId}),location.hash);
      ctx.events.push(event);state=planningState(ctx.events);render();message.textContent='已保存。';
    }catch(error){message.textContent=error.message;}finally{busy=false;}
  }
  function render(){
    const r=state.reviews[id],slot=nextSlot(r),variant=pool.find(q=>q.id===r.variantId);
    const latest=ctx.events.find(e=>e.id===r.latestWrongId);
    const answer=el('details',{},el('summary',{},'查看这次错答与解析'));
    answer.addEventListener('toggle',async()=>{
      if(!answer.open || answer.children.length>1)return;
      try{
        answer.append(el('p',{},'你的答案 · '+latest.value),reference(ctx,await readResource(ctx.active,'answer',latest.target)));
      }catch(error){message.textContent=error.message;}
    });
    const tools=el('div',{class:'actions'},practiceLink('重新独立作答',original,r),
      !r.correctedAt && button('完成订正',()=>save({kind:'correct'}),'button primary'));
    const originalPoints=points(original);
    const shared=q=>points(q).find(p=>originalPoints.includes(p));
    const allowPersonal=el('input',{type:'checkbox','aria-label':'自行标注同一考点'});
    const term=el('input',{'aria-label':'共同考点',maxlength:120,placeholder:'填写你确认的共同考点'});
    const search=el('input',{type:'search','aria-label':'搜索变式题',placeholder:'搜索题号或题目'});
    const choices=el('select',{'aria-label':'选择变式题'});
    const info=el('p',{class:'muted'});
    const matchArea=el('details',{},el('summary',{},variant?'更换关联变式':'关联同考点变式'),search,
      el('label',{},allowPersonal,' 自行标注同一考点'),term,choices,info,button('保存变式关联',()=>{
        const q=pool.find(q=>q.id===choices.value);
        const key=q && (shared(q) || (allowPersonal.checked && term.value.trim()));
        if(!key){message.textContent='请选择同考点题目，或填写你确认的共同考点。';return;}
        save({kind:'variant',variant:q.id,point:key});
      }));
    function fill(){
      term.hidden=!allowPersonal.checked;
      const text=search.value.trim().toLowerCase();
      const available=distinctQuestionTasks(pool.filter(q=>
        (!original.mathTaskId || q.mathTaskId!==original.mathTaskId) &&
        (!q.mathClassificationStatus || q.mathClassificationStatus==='in_scope') &&
        (shared(q)||allowPersonal.checked) &&
        [q.id,q.title,q.chapter,q.original_id].filter(Boolean).join(' ').toLowerCase().includes(text)));
      choices.replaceChildren(...available.slice(0,40).map(q=>el('option',{value:q.id},q.title+' · '+q.id)));
      info.textContent=available.length?'匹配 '+available.length+' 道，显示前 '+Math.min(40,available.length)+' 道。':'暂无匹配的已标注变式。';
    }
    allowPersonal.onchange=fill;search.oninput=fill;fill();
    const due=slot && slot.date<=dateOf();
    const timeline=r.slots.map((s,i)=>{
      const input=el('input',{type:'date',value:s.date,'aria-label':'第 '+(i+1)+' 次复习日期',
        onchange:()=>{if(input.value)save({kind:'date',slot:s.id,day:input.value});}});
      return el('div',{class:'directory-row'},el('span',{},'第 '+(i+1)+' 次复习',
        el('small',{},s.attemptId?'已完成':s.date<dateOf()?'已逾期':s.date===dateOf()?'今日到期':'等待到期')),s.attemptId?s.date:input);
    });
    const evidence=r.evidenceIds.map(key=>{
      const e=ctx.events.find(x=>x.id===key);
      return e && el('p',{},new Date(e.at).toLocaleString()+' · '+r.evidencePoints[key]+' · '+(pool.find(q=>q.id===e.target)?.title||e.target));
    });
    root.replaceChildren(link('返回错题回炉','/mistakes'),heading(original.title,reviewStatus(r)),
      section('订正',answer,tools),section('同考点复练',matchArea,variant && el('p',{},variant.title),
        variant && r.correctedAt && practiceLink('开始变式复练',variant,r,due?slot:null)),
      section('间隔复习',r.correctedAt?timeline:el('p',{},'完成订正后，在第 1、3、7、14 天复习。'),
        due && practiceLink('开始到期复练',variant||original,r,slot)),evidence.length>0 && section('独立通过记录',...evidence),message);
  }
  render();return root;
}
