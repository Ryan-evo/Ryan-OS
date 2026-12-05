import {button,el,heading,link,message,rows,rowLink,section,textMath} from './ui.mjs';
import {recordEvent} from './storage.mjs';
import {companionCard} from './companion.mjs';

import {topics} from './public-questions.mjs';
import {stages} from './public-math-directory.mjs';

export function publicHome(ctx){
  const icons={math:'∫',econ:'¥',english:'Aa'};
  const colors={math:'math',econ:'econ',english:'english'};
  const mockCount=ctx.active?.publicMathSimulation && ctx.active.counts.modules.math;
  return el('div',{class:'home desk-home'},
    el('header',{class:'desk-header'},el('div',{},el('h1',{},'Ryan-OS'),el('p',{class:'desk-intro'},'华理插班生备考工作区'))),
    section('三科学习中心',el('div',{class:'subject-grid'},Object.entries(topics).map(([id,t])=>
      link([el('span',{class:'subject-symbol','aria-hidden':'true'},icons[id]),
        el('div',{class:'subject-copy'},el('h3',{},t.title),
          el('p',{},id==='math' && mockCount ? '华理插班生模拟题库 · '+mockCount+' 道' : t.name))],'/'+id,{},'subject-card '+colors[id])))),
    el('div',{class:'day-grid'},el('section',{class:'day-panel'},el('h2',{},'我的学习'),rows([
      rowLink('安排学习','/plan'),rowLink('学习记录','/history'),rowLink('学习备份','/settings'),
    ])),companionCard(ctx.events,undefined,true)),
    section('公开离线资料',el('p',{class:'muted'},mockCount
      ? '首次联网完成校验后，可离线使用模拟题库、题图及解析。'
      : '高数知识点目录和三科原创练习随本站加载。首次联网缓存后可离线浏览和作答。'),
      link('高数知识点目录','/math-directory',{},'button'),
      mockCount && link('高数原创练习','/demo/math',{},'button'),
      mockCount && link('公开练习记录','/demo-history',{},'button'),
      link('查看离线状态','/settings',{},'button')));

}

export function publicMathDirectory(){
  return el('div',{class:'subject-hub math-hub'},link('返回首页','/'),
    heading('高数知识点目录','6 个阶段 · 11 章 · 108 个叶级考点',link('公开练习','/demo/math',{},'button')),
    section('学习阶段',stages.map(stage=>el('details',{class:'book-shelf'},el('summary',{},stage.title),
      stage.chapters.map(chapter=>el('details',{class:'book-shelf'},el('summary',{},chapter.title),
        el('ul',{},chapter.topics.map(topic=>el('li',{},topic.title,
          topic.children && el('ul',{},topic.children.map(child=>el('li',{},child))))))))))));
}

export function publicHistory(ctx){
  const byId=new Map(Object.entries(topics).map(([path,t])=>[t.id,{path,...t}]));
  const entries=ctx.events.filter(e=>e.type==='submit' && byId.has(e.target))
    .sort((a,b)=>b.at.localeCompare(a.at));
  return el('div',{},heading('公开练习记录'),rows(entries.map(e=>{
    const topic=byId.get(e.target);
    return rowLink(topic.title+' · '+topic.name,'/demo/'+topic.path,
      new Date(e.at).toLocaleString()+' · 作答 '+e.value,e.result==='correct'?'正确':'错误');
  }),'还没有公开练习记录。'));
}

export function publicPractice(ctx,sectionId){
  const t=topics[sectionId];
  const route='#/public-practice/'+t.module+'/'+t.id;
  const out=el('div',{class:'answer-slot','aria-live':'polite'});
  const note=el('p',{role:'status'});
  const fields=el('fieldset',{class:'option-list'},el('legend',{class:'sr-only'},'选择一个答案'),
    t.options.map((answer,index)=>el('label',{class:'option'},
      el('input',{type:'radio',name:'public-response',value:index}),answer)));
  const submit=button('提交答案',async()=>{
    const selected=fields.querySelector('input:checked');
    if(!selected){note.textContent='请先选择答案。';return;}
    submit.disabled=true;
    try{
      const value=Number(selected.value);
      const correct=value===t.key;
      const event=await recordEvent('submit',t.id,t.options[value],route,'public-original-v1',correct?'correct':'incorrect');
      ctx.events.push(event);
      out.replaceChildren(el('p',{},correct?'正确':'正确选项 · '+t.options[t.key]),textMath(t.explanation));
      note.textContent='作答已保存在当前浏览器。';
    }catch(error){note.textContent=error.message;}
    finally{submit.disabled=false;}
  },'button primary');
  return el('div',{},link('返回首页','/'),heading(t.title,t.name+' · 原创练习',
    sectionId==='math' && link('高数知识点目录','/math-directory',{},'button')),
    el('article',{class:'study-card'},t.passage && el('p',{lang:'en'},t.passage),textMath(t.question),fields,submit,note,out));
}
