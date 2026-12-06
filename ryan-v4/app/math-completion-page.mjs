import {button,crumbs,el,heading,images,link,message,textMath} from './ui.mjs';
import {readResource} from './storage.mjs';
import {sourceText} from './legacy-exams.mjs';
import {mathCompletionItems} from './math-completion-data.mjs';
import {mathStageReferences} from './math-stage-references.mjs';

export async function completionPage(ctx,id) {
  const items=mathCompletionItems;
  const row=Object.hasOwn(items,id) && items[id];
  if (!row || !mathStageReferences(row.topicId,ctx.active?.hash,[]).some(ref=>ref.id===id && ref.type==='review117'))
    return message('这道复核补充不在当前题库版本。','warn');
  const back=link('返回知识点','/math/'+encodeURIComponent(row.topicId),{},'button');
  let problem,options,figure;
  if (row.adaptedStem){
    problem=textMath(row.adaptedStem);
    options=(row.options||[]).map(([key,value])=>el('p',{},key+' · ',textMath(value,'span')));
  } else if (row.sourceId.startsWith('exam-')){
    const [,year,track,n]=row.sourceId.split('-');
    const paper=await readResource(ctx.active,'legacy-exam',year+'-'+track).catch(()=>null);
    const q=paper?.find(item=>item.id===row.sourceId && String(item.number)===n);
    if(q) {
      problem=sourceText(q.stem,ctx.active);
      options=Object.entries(q.options||{}).map(([key,value])=>el('p',{},key+' · ',sourceText(value,ctx.active)));
    }
  } else {
    const q=await readResource(ctx.active,'prompt',row.sourceId).catch(()=>null);
    if(q) {
      problem=textMath(q.stem);
      figure=images(ctx.active,q.images,!q.figureRequired);
      options=(q.options||[]).map(o=>el('p',{},(o.label||o.id)+' · ',textMath(o.text,'span')));
    }
  }
  if(!problem)return el('div',{},back,message('原题资料暂不可用，请检查题库是否就绪。','warn'));
  const slot=el('div',{class:'answer-slot','aria-live':'polite'});
  return el('div',{},crumbs(['首页','/'],['高等数学','/math'],['复核补充']),
    back,heading(row.label),
    el('article',{class:'study-card'},
      message(row.adaptedStem?'考纲内改编 · 不是原题原文 · 只读':'原题题面保留 · 独立复核解析 · 只读'),
      row.sourceLabel && el('p',{},'来源：'+row.sourceLabel),
      problem,figure,options,
      button('查看复核解析',()=>slot.replaceChildren(textMath(row.solution))),slot));
}
