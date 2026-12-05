import {button,el,heading,images,link,message,rowLink,rows,textMath} from './ui.mjs';
import {readResource,recordEvent} from './storage.mjs';

const title = paper => paper.year+' 年 · '+paper.track;
const localPackage = document.documentElement.dataset.local === 'true';
const examIndex = active => readResource(active,'legacy-exam','index');
export async function hasLegacyExams(active){
  return localPackage || Boolean((await examIndex(active))?.length);
}

async function load(name){
  const result=await fetch('./legacy-exams/'+name+'.json');
  if(!result.ok)throw new Error('本机原卷资料暂不可用。请在设置中检查离线就绪。');
  return result.json();
}
function sourceText(content, active){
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
export async function legacyExamPage(ctx,paperId,number){
  const packedIndex=await examIndex(ctx.active);
  if(!packedIndex && !localPackage)return message('当前设备尚未同步考研原卷。');
  const index=packedIndex || await load('index');
  const source=content=>sourceText(content,packedIndex && ctx.active);
  const paper=index.find(p=>p.id===paperId);
  if(!paper){
    const years=[...new Set(index.map(p=>p.year))].sort((a,b)=>b-a);
    const filter=el('select',{'aria-label':'原卷年份'},el('option',{value:''},'全部年份'),
      years.map(year=>el('option',{value:year},year+' 年')));
    const results=el('div');
    const draw=()=>results.replaceChildren(rows(index.filter(p=>!filter.value||String(p.year)===filter.value)
      .sort((a,b)=>b.year-a.year||a.track.localeCompare(b.track,'zh-CN'))
      .map(p=>rowLink(title(p),'/legacy-exams/'+p.id,'按原卷题号浏览',p.count+' 题'))));
    filter.onchange=draw;draw();
    return el('div',{},heading('考研原卷','2007–2026 年 · 数学一、二、三'),filter,results);
  }
  const questions=packedIndex ? await readResource(ctx.active,'legacy-exam',paper.id) : await load(paper.id);
  if(!questions)return message('本卷资料暂不可用。请在设置中检查离线就绪。','warn');
  const root='/legacy-exams/'+paper.id;
  const q=questions.find(x=>String(x.number)===number);
  if(!q)return el('div',{},link('考研原卷','/legacy-exams'),heading(title(paper)),
    rows(questions.map(x=>rowLink('第 '+x.number+' 题',root+'/'+x.number,
      [x.chapter,x.point].filter(Boolean).join(' · '),x.inside?'可作答':'考纲外参考'))));
  const slot=el('div',{class:'answer-slot','aria-live':'polite'});
  const field=Object.keys(q.options).length?
    el('fieldset',{class:'option-list'},el('legend',{class:'sr-only'},'选择答案'),
      Object.entries(q.options).map(([key,value])=>el('label',{class:'option'},
        el('input',{type:'radio',name:'answer',value:key}),el('span',{},key,' · ',source(value))))):
    el('textarea',{'aria-label':'你的答案',maxlength:5000,rows:4});
  const note=el('p',{role:'status'});
  const reference=()=>el('div',{class:'reference'},el('h3',{},'原卷参考答案'),
    q.answer?source(q.answer):message('来源未收录参考答案。'),
    q.analysis && el('h3',{},'原卷解析'),source(q.analysis));
  let revealed=false;
  const submit=button('提交答案',async()=>{
    const answer=field.value?.trim()||field.querySelector('input:checked')?.value;
    if(!answer){note.textContent='请先输入或选择答案。';return;}
    submit.disabled=true;
    try{
      const result=q.key?(q.key===answer?'correct':'incorrect'):undefined;
      ctx.events.push(await recordEvent(revealed?'submit-assisted':'submit',q.id,answer,location.hash,'legacy-original',result));
      note.textContent=result==='correct'?'判分：正确':result==='incorrect'?'判分：错误':'已保存，请对照原卷解析。';
      slot.replaceChildren(reference());
      revealed=true;
    }catch(error){note.textContent=error.message;}
    finally{submit.disabled=false;}
  },'button primary');
  const show=button('查看原卷解析',async()=>{
    try{
      if(q.inside && !revealed)await recordEvent('view',q.id,'',location.hash);
      revealed=true;slot.replaceChildren(reference());
    }catch(error){note.textContent=error.message;}
  });
  const pos=questions.indexOf(q);
  return el('div',{},link('返回本卷目录',root),heading(title(paper)+' · 第 '+q.number+' 题',q.point),
    el('article',{class:'study-card'},!q.inside && message('考纲外参考', 'warn'),source(q.stem),
      field.tagName==='FIELDSET' && !q.inside?Object.entries(q.options).map(([k,v])=>el('p',{},k,' · ',source(v))):
        q.inside && field,
      note,el('div',{class:'actions'},q.inside && submit,show),slot),
    el('nav',{class:'actions','aria-label':'原卷题目'},
      pos>0 && link('上一题',root+'/'+questions[pos-1].number,{},'button'),
      questions[pos+1] && link('下一题',root+'/'+questions[pos+1].number,{},'button')));
}
