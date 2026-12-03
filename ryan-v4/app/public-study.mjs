import {button,el,heading,link,message,rows,rowLink,section,textMath} from './ui.mjs';
import {recordEvent} from './storage.mjs';
import {companionCard} from './companion.mjs';

// Original examples written for public use. They do not come from the private packs.
const topics={
  math:{title:'高等数学',id:'public-math-power',module:'math',name:'幂函数求导',
    question:'设 $f(x)=3x^2-5x+1$。$f\'(2)$ 等于多少？',options:['2','7','9','12'],key:1,
    explanation:'逐项求导得 $f\'(x)=6x-5$，代入 $x=2$ 得 $12-5=7$。'},
  econ:{title:'经济学',id:'public-econ-cost',module:'economics_choice',name:'机会成本',
    question:'你用一小时参加免费讲座。在所有可行替代活动中，价值最高的是一小时可赚 60 元的兼职。参加讲座的机会成本是什么？',
    options:['零，因为没有门票','放弃的 60 元兼职收入','所有替代活动收益的总和','讲座的价值'],key:1,
    explanation:'机会成本是被放弃的最佳可行替代选项的价值。这里是那一小时的 60 元兼职收入。'},
  english:{title:'英语',id:'public-english-inference',module:'careful_reading',name:'阅读推断',
    passage:'Mina planned to read fifty pages on the train. When she saw the crowded carriage, she put the book back in her bag and opened her audio notes instead.',
    question:'What can be inferred about Mina?',
    options:['She forgot to bring her book.','She canceled the trip.','She changed her study method to suit the situation.','She finished reading fifty pages.'],key:2,
    explanation:'她带了书，也没有放弃学习。看到车厢拥挤后，她改用音频笔记。文章没有说她完成了五十页。'},
};

export function publicHome(ctx){
  const icons={math:'∫',econ:'¥',english:'Aa'};
  const colors={math:'math',econ:'econ',english:'english'};
  return el('div',{class:'home desk-home'},
    el('header',{class:'desk-header'},el('div',{},el('h1',{},'Ryan-OS'),el('p',{class:'desk-intro'},'华理插班生备考工作区'))),
    section('三科学习中心',el('div',{class:'subject-grid'},Object.entries(topics).map(([id,t])=>
      link([el('span',{class:'subject-symbol','aria-hidden':'true'},icons[id]),
        el('div',{class:'subject-copy'},el('h3',{},t.title),el('p',{},id==='math'?'考纲章节与真题':id==='econ'?'微宏教材与题库':'阅读与选词训练'))],'/'+id,{},'subject-card '+colors[id])))),
    el('div',{class:'day-grid'},el('section',{class:'day-panel'},el('h2',{},'我的学习'),rows([
      rowLink('安排学习','/plan'),rowLink('学习记录','/history'),rowLink('学习备份','/settings'),
    ])),companionCard(ctx.events,undefined,true)),
    section('完整学习资源',el('p',{class:'muted'},'一次安装后自动识别，可在当前设备离线练习。'),link('安装完整学习资源','/settings',{},'button primary')));

}

export function resourcePreview(id){
  const subjects={math:['考纲章节、张宇与李林题库、上海插班生历年真题','公式卡、专项训练与二轮复习'],
    econ:['微观与宏观教材目录','选择题、名词解释与专项训练'],english:['六级仔细阅读与选词填空','按文章作答并查看解析']};
  return el('div',{},heading(topics[id].title,'完整资源尚未安装'),
    el('ul',{},subjects[id].map(item=>el('li',{},item))),
    el('div',{class:'actions'},link('安装完整学习资源','/settings',{},'button primary'),
      link('试做原创示例','/demo/'+id,{},'button')));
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
  return el('div',{},link('返回首页','/'),heading(t.title,t.name+' · 原创练习'),
    el('article',{class:'study-card'},t.passage && el('p',{lang:'en'},t.passage),textMath(t.question),fields,submit,note,out));
}
