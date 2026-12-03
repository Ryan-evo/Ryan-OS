import {button,el,heading,link,modules,rows,section,textMath} from './ui.mjs';
import {readResource,recordEvent} from './storage.mjs';
import {planningState} from './planning.mjs';
import {dateOf,addDays} from './reward-dates.mjs';
import {nextSlot} from './review-state.mjs';
import {manualReview,reference} from './practice.mjs';

const subjects=['高等数学','经济学','英语'];
const verdict=e=>e.type==='submit-assisted'?'查看参考后作答':e.result==='correct'?'正确':e.result==='incorrect'?'错误':'已作答 · 待核对';
const newest=(a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id);
function latestFields(events,type,target){
  return events.filter(e=>e.type===type && e.target===target).sort(newest);
}
async function titles(ctx,ids){
  const result=new Map();
  if(ids.size)for(const module of Object.keys(modules)){
    for(const row of await ctx.catalog(module))if(ids.has(row.id))result.set(row.id,row);
  }
  return result;
}
export async function attemptPage(ctx,id){
  const e=ctx.events.find(x=>x.id===id && x.type.startsWith('submit'));
  if(!e)return el('div',{},heading('未找到这次作答'),link('学习记录','/history'));
  const row=(await titles(ctx,new Set([e.target]))).get(e.target);
  const card=el('div',{},link('学习记录','/history'),heading(row?.title||e.target,new Date(e.at).toLocaleString()),
    section('本次作答',el('p',{},verdict(e)),textMath(e.value)));
  if(!row)return card;
  const answer=await readResource(ctx.active,'answer',row.id);
  const path='/practice/'+row.module+'/'+(row.passageId?'passage':'question')+'/'+encodeURIComponent(row.passageId||row.id);
  card.append(link('重新独立作答',path,{retry:'1',focus:row.id},'button'));
  const ref=el('details',{},el('summary',{},'核对答案与解析'));
  if(e.revision && String(answer?.revision)!==e.revision){
    ref.append(el('p',{},'参考资料版本已变更，以下为当前版本。'));
  }
  ref.append(reference(ctx,answer));card.append(ref);
  if(!e.result || ctx.events.some(r=>r.target===id && r.type==='review'))card.append(manualReview(ctx,e));
  if(e.result==='incorrect'){
    const reason=el('input',{'aria-label':'失分点',maxlength:120,value:latestFields(ctx.events,'settings',id).find(r=>r.route.startsWith('#/attempt/'))?.value||''});
    const status=el('p',{role:'status'});
    card.append(el('details',{},el('summary',{},'标记失分点（可选）'),reason,button('保存标记',async()=>{
      try{ctx.events.push(await recordEvent('settings',id,reason.value.trim(),location.hash));status.textContent='标记已保存。';}
      catch(error){status.textContent=error.message;}
    }),status));
  }
  return card;
}

export async function progressPage(ctx){
  const today=dateOf(),all=ctx.events.filter(e=>e.type.startsWith('submit')).sort(newest);
  const state=planningState(ctx.events),meta=await titles(ctx,new Set(all.map(e=>e.target)));
  const first=new Map(all.map(e=>[e.target,e.id]));
  const grades=new Map(),reasons=new Map();
  for(const e of [...ctx.events].sort(newest)){
    if(e.type==='review' && !grades.has(e.target)){
      try{
        const g=JSON.parse(e.value);
        if(['external','self'].includes(g?.source) && Number.isFinite(g.score) && g.score>=0 && g.score<=10)grades.set(e.target,g);
      }catch{}
    }
    if(e.type==='settings' && e.route.startsWith('#/attempt/') && !reasons.has(e.target))reasons.set(e.target,e.value);
  }
  const start=el('input',{type:'date',value:addDays(today,-6),'aria-label':'开始日期'});
  const end=el('input',{type:'date',value:today,'aria-label':'结束日期'});
  const select=el('select',{'aria-label':'科目'},el('option',{value:''},'全部科目'),subjects.map(s=>el('option',{value:s},s)));
  const stages=await readResource(ctx.active,'directory','math');
  const stage=el('select',{'aria-label':'当前高数阶段'},el('option',{value:''},'选择当前阶段'),stages.map(s=>el('option',{value:s.id},s.title)));
  stage.value=latestFields(ctx.events,'settings','math-stage')[0]?.value||'';
  const feedback=el('span',{role:'status'});
  stage.onchange=async()=>{
    try{ctx.events.push(await recordEvent('settings','math-stage',stage.value,'#/progress'));feedback.textContent='阶段已保存。';}
    catch(error){feedback.textContent=error.message;}
  };
  const content=el('div');let limit=20;
  function draw(){
    if(start.value && end.value && start.value>end.value){content.replaceChildren(el('p',{role:'status'},'结束日期需要晚于或等于开始日期。'));return;}
    const subject=e=>state.attempts[e.id]?.question.subject;
    const filtered=all.filter(e=>(!select.value||subject(e)===select.value) &&
      (!start.value||dateOf(e.at)>=start.value) && (!end.value||dateOf(e.at)<=end.value));
    const active=Object.values(state.reviews).filter(r=>!select.value||r.subject===select.value);
    const mastered=new Set(active.filter(r=>r.evidenceId).map(r=>r.subject+'|'+r.evidencePoints[r.evidenceId]));
    const due=active.filter(r=>nextSlot(r)?.date<=today);
    const scores=(select.value?[select.value]:subjects).map(s=>{
      const attempts=filtered.filter(e=>subject(e)===s);
      const assessed=attempts.filter(e=>first.get(e.target)===e.id && e.type==='submit' && e.result);
      const marked=attempts.map(e=>grades.get(e.id)).filter(g=>g?.source==='external');
      return el('article',{class:'study-card'},el('h3',{},s),el('p',{},assessed.length?
        '首次独立答对 '+assessed.filter(e=>e.result==='correct').length+' / '+assessed.length+' 道':'暂无可判分的首次独立作答'),
        el('p',{},marked.length?'已录入批改得分 '+Number(marked.reduce((v,g)=>v+g.score,0).toFixed(2))+' / '+marked.length*10:'暂无录入的批改分数'));
    });
    const counts=new Map();
    for(const e of filtered){const label=reasons.get(e.id);if(label)counts.set(label,(counts.get(label)||0)+1);}
    content.replaceChildren(el('p',{class:'muted'},'期间作答 '+filtered.length+' 次 · 当前到期 '+due.length+' 题 · 已掌握 '+mastered.size+' 个考点'),
      section('期间各科得分',scores),section('常见失分点',counts.size?[...counts].sort((a,b)=>b[1]-a[1]).map(([label,n])=>el('p',{},label+' · '+n+' 次')):el('p',{},'期间没有已标记的失分点。')),
      section('每日练习记录',rows(filtered.slice(0,limit).map(e=>link([el('span',{},meta.get(e.target)?.title||e.target,el('small',{},dateOf(e.at))),el('span',{},verdict(e))],
        '/attempt/'+e.id,{},'directory-row')),'所选范围内暂无练习。'),
        limit<filtered.length && button('更多记录',()=>{limit+=20;draw();})));
  }
  for(const c of [start,end,select])c.onchange=()=>{limit=20;draw();};
  draw();
  return el('div',{},heading('进度看板'),el('div',{class:'training-filters'},
    [['开始日期',start],['结束日期',end],['科目',select],['当前高数阶段',stage]].map(([label,c])=>el('label',{},label,c))),feedback,content);
}
