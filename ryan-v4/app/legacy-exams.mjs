import {button,crumbs,el,heading,href,images,link,message,rowLink,rows,textMath} from './ui.mjs';
import {readResource,recordEvent} from './storage.mjs';
import {filterLegacyPapers,legacyAuditRows,legacyPracticePolicy,visibleLegacyPaperIndex,visibleLegacyQuestions} from './legacy-exam-audit.mjs';

const title = paper => paper.year+' 年 · '+paper.track;
const localPackage = document.documentElement.dataset.local === 'true';
const examIndex = active => readResource(active,'legacy-exam','index');
export async function legacyExamShelf(active){
  // A missing archive entry must not prevent the main math directory loading.
  const source=await examIndex(active).catch(()=>undefined);
  const index=visibleLegacyPaperIndex(source || (localPackage ? await load('index').catch(()=>[]) : []));
  if(!index.length)return null;
  const tracks=['数学一','数学二','数学三'];
  const entry=(label,papers,query)=>rowLink(label,'/legacy-exams','',`${papers.length} 套`,query);
  return el('details',{class:'book-shelf'},el('summary',{},'考研原卷'),
    rows([entry('全部原卷',index),...tracks.flatMap(track=>{
      const papers=filterLegacyPapers(index,'',track);
      return papers.length ? [entry(track,papers,{track})] : [];
    })]));
}

async function load(name){
  const result=await fetch('./legacy-exams/'+name+'.json');
  if(!result.ok)throw new Error('本机原卷资料暂不可用。请在设置中检查离线就绪。');
  return result.json();
}
export function sourceText(content, active){
  return (content||'').split(/(!\[[^\]]*\]\(assets\/figures\/[\w.-]+\))/g).map(part=>{
    const figure=/^!\[([^\]]*)\]\(assets\/figures\/([\w.-]+)\)$/.exec(part);
    if(!figure)return part && textMath(part);
    if(active)return images(active,['legacy-exam:'+figure[2]+'.webp']);
    const url='./legacy-exams/figures/'+encodeURIComponent(figure[2])+'.webp';
    const alt=figure[1]||'原卷附图';
    const img=el('img',{class:'figure-preview',src:url,alt,loading:'lazy'});
    return el('a',{href:url,target:'_blank',rel:'noopener',title:'查看原图'},img);
  });
}
export async function legacyExamPage(ctx,paperId,number,query=new URLSearchParams()){
  const packedIndex=await examIndex(ctx.active);
  if(!packedIndex && !localPackage)return message('当前设备尚未同步考研原卷。');
  const index=visibleLegacyPaperIndex(packedIndex || await load('index'));
  const source=content=>sourceText(content,packedIndex && ctx.active);
  const paper=index.find(p=>p.id===paperId);
  const years=[...new Set(index.map(p=>p.year))].sort((a,b)=>b-a).map(String);
  const tracks=[...new Set(filterLegacyPapers(index,'','').map(p=>p.track))];
  const scope={
    year:years.includes(query.get('year')) ? query.get('year') : '',
    track:tracks.includes(query.get('track')) ? query.get('track') : '',
  };
  const indexTrail=[['首页','/'],['高等数学','/math']];
  if(!paper){
    const pick=(label,placeholder,options,value,titles=x=>x)=>
      el('select',{'aria-label':label},el('option',{value:''},placeholder),
        options.map(x=>el('option',{value:x,selected:x===value},titles(x))));
    const year=pick('原卷年份','全部年份',years,scope.year,x=>x+' 年');
    const track=pick('原卷科目','数学一、二、三',tracks,scope.track);
    const results=el('div');
    const count=el('p',{role:'status'});
    const draw=(remember=false)=>{
      const selected={year:year.value,track:track.value};
      const papers=filterLegacyPapers(index,selected.year,selected.track);
      count.textContent=`${papers.length} 套 · ${papers.reduce((sum,p)=>sum+p.count,0)} 题`;
      results.replaceChildren(rows(papers.map(p=>rowLink(title(p),'/legacy-exams/'+p.id,
        '按原卷题号浏览',p.count+' 题',selected)),'这一年份和科目组合没有原卷。'));
      if(remember) history.replaceState(history.state,'',href('/legacy-exams',selected));
    };
    year.addEventListener('change',()=>draw(true));
    track.addEventListener('change',()=>draw(true));
    draw();
    return el('div',{},crumbs(...indexTrail,['考研原卷']),
      heading('考研原卷','保持年份、科目和原题号。归档题可查看，不混入华理常规练习。'),
      el('div',{class:'filters'},year,track),count,results);
  }
  const [originalQuestions,audit]=await Promise.all([
    packedIndex ? readResource(ctx.active,'legacy-exam',paper.id) : load(paper.id),
    packedIndex ? readResource(ctx.active,'legacy-exam','approved').catch(()=>undefined) : undefined,
  ]);
  if(!originalQuestions)return message('本卷资料暂不可用。请在设置中检查离线就绪。','warn');
  const questions=visibleLegacyQuestions(originalQuestions);
  const audited=legacyAuditRows(audit,ctx.active?.hash);
  const root='/legacy-exams/'+paper.id;
  const paperTrail=[...indexTrail,['考研原卷','/legacy-exams',scope]];
  const q=questions.find(x=>String(x.number)===number);
  if(!q)return el('div',{},crumbs(...paperTrail,[title(paper)]),heading(title(paper)),
    number && message('这道题不在当前版本，以下按原题号显示本卷其余题目。'),
    rows(questions.map(x=>rowLink('第 '+x.number+' 题',root+'/'+x.number,
      [x.chapter,x.point].filter(Boolean).join(' · '),legacyPracticePolicy(x,audited).label,scope))));
  const policy=legacyPracticePolicy(q,audited);
  const slot=el('div',{class:'answer-slot','aria-live':'polite'});
  const options=Object.entries(q.options || {});
  const optionText=([key,value])=>el('span',{},key,' · ',source(value));
  const field=policy.practice && (options.length?
    el('fieldset',{class:'option-list'},el('legend',{class:'sr-only'},'选择答案'),
      options.map(([key,value])=>el('label',{class:'option'},
        el('input',{type:'radio',name:'answer',value:key}),optionText([key,value])))):
    el('textarea',{'aria-label':'你的答案',maxlength:5000,rows:4}));
  const note=el('p',{role:'status'});
  const reference=()=>el('div',{class:'reference'},el('h3',{},'原卷参考答案'),
    !policy.practice && message('以下为原始资料，不作为本站判分依据。'),
    q.answer?source(q.answer):message('来源未收录参考答案。'),
    q.analysis && el('h3',{},'原卷解析'),source(q.analysis));
  let revealed=false;
  const submit=policy.practice && button('提交答案',async()=>{
    const answer=field.value?.trim()||field.querySelector('input:checked')?.value;
    if(!answer){note.textContent='请先输入或选择答案。';return;}
    submit.disabled=true;
    try{
      const result=policy.key?(policy.key===answer?'correct':'incorrect'):undefined;
      ctx.events.push(await recordEvent(revealed?'submit-assisted':'submit',q.id,answer,location.hash,'legacy-original',result));
      note.textContent=result==='correct'?'判分：正确':result==='incorrect'?'判分：错误':'已保存，请对照原卷解析。';
      slot.replaceChildren(reference());
      revealed=true;
    }catch(error){note.textContent=error.message;}
    finally{submit.disabled=false;}
  },'button primary');
  const show=button('查看原卷解析',async()=>{
    try{
      if(policy.practice && !revealed)await recordEvent('view',q.id,'',location.hash);
      revealed=true;slot.replaceChildren(reference());
    }catch(error){note.textContent=error.message;}
  });
  const pos=questions.indexOf(q);
  const name='第 '+q.number+' 题';
  return el('div',{},crumbs(...paperTrail,[title(paper),root,scope],[name]),
    link('返回本卷目录',root,scope,'button'),heading(title(paper)+' · '+name,q.point),
    el('article',{class:'study-card'},
      !policy.practice && message(policy.label+'。不记录作答或正确率。','warn'), source(q.stem),
      policy.practice ? field : options.map(option=>el('p',{},optionText(option))),
      note,el('div',{class:'actions'},submit,show),slot),
    el('nav',{class:'actions','aria-label':'原卷题目'},
      pos>0 && link('上一题',root+'/'+questions[pos-1].number,scope,'button'),
      questions[pos+1] && link('下一题',root+'/'+questions[pos+1].number,scope,'button')));
}
