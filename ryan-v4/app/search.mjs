import {readResource,searchPrompts} from './storage.mjs';
import {button,distinctQuestionTasks,el,heading,link,modules,rowLink,rows,textMath} from './ui.mjs';

const subjects = {
  math:'高等数学',
  economics_choice:'经济学',economics_definition:'经济学',
  word_bank:'英语',careful_reading:'英语',
};
const filterKey='ryan-v4-lookup';
const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase();
const chapter=q=>q.chapterName || q.chapter || (q.year ? q.year+' 年' : '');
function questionPath(q) {
  return '/practice/'+q.module+'/'+(q.passageId?'passage':'question')+'/'+encodeURIComponent(q.passageId||q.id);
}

export async function searchPage(ctx,query){
  const catalog=(await Promise.all(Object.keys(modules).map(key=>ctx.catalog(key)))).flat();
  const questions=catalog.filter(q=>q.kind==='question' && q.submit).map(q=>({
    row:q,
    phrases:normalize([
      q.id,q.title,q.number,q.original_id,q.source,q.source_bank,q.unit,q.original_chapter,
      chapter(q),q.topicName,q.stageId,q.topicId,q.year,q.month,q.set,...(q.tags||[]),...(q.syllabusTopicNames||[]),
    ].join(' ')),
  }));
  let saved={};
  try{saved=JSON.parse(sessionStorage.getItem(filterKey)||'{}')||{};}catch{}
  const input=el('input',{type:'search','aria-label':'搜题关键词',maxlength:160,placeholder:'题干、题号、章节或考点',value:query.get('q')??saved.term??''});
  const subject=el('select',{'aria-label':'搜题科目'},
    el('option',{value:''},'全部科目'),[...new Set(Object.values(subjects))].map(s=>el('option',{value:s},s)));
  const bank=el('select',{'aria-label':'搜题题库'});
  const scope=el('select',{'aria-label':'搜题章节'});
  const status=el('p',{role:'status',class:'muted'});
  const results=el('div');
  const form=el('form',{},el('div',{class:'training-filters'},
    [['关键词',input],['科目',subject],['题库',bank],['章节或年份',scope]].map(([label,field])=>el('label',{},label,field))),
    el('button',{type:'submit',class:'button primary'},'搜索题目'));
  let generation=0;
  function options(field,all,entries,preferred){
    field.replaceChildren(el('option',{value:''},all),...entries.map(([key,label])=>el('option',{value:key},label)));
    if([...field.options].some(o=>o.value===preferred))field.value=preferred;
  }
  subject.value=saved.subject||'';
  function setBanks(preferred){
    options(bank,'全部题库',Object.entries(modules).filter(([key])=>!subject.value||subjects[key]===subject.value),preferred);
  }
  function eligible(q){
    return (!subject.value || subjects[q.module]===subject.value) && (!bank.value || q.module===bank.value);
  }
  function setChapters(preferred){
    const available=[...new Set(questions.filter(({row})=>eligible(row)).map(({row})=>chapter(row)).filter(Boolean))];
    options(scope,'全部章节或年份',available.sort((a,b)=>a.localeCompare(b,'zh-CN')).map(x=>[x,x]),preferred);
  }
  setBanks(saved.bank);
  setChapters(saved.scope);
  subject.onchange=()=>{setBanks();setChapters();run();};
  bank.onchange=()=>{setChapters();run();};
  scope.onchange=()=>run();
  function draw(found){
    const matches=distinctQuestionTasks(found);
    results.replaceChildren();
    status.textContent=matches.length.toLocaleString('zh-CN')+' 道匹配';
    let shown=0;
    function more(){
      const items=matches.slice(shown,shown+20);
      shown+=items.length;
      if(items.length)results.append(rows(items.map(q=>rowLink(textMath(q.title,'span'),questionPath(q),
        [q.source,chapter(q),q.number!=null?'第 '+q.number+' 题':null].filter(Boolean).join(' · '),undefined,
        {focus:q.passageId?q.id:undefined,from:'#/search'}))));
      if(shown<matches.length){
        const next=button('更多匹配题目',()=>{next.remove();more();});
        results.append(next);
      }
    }
    if(matches.length)more();
    else results.append(el('p',{},'没有符合条件的题目。'));
  }
  async function run(){
    const serial=++generation;
    const term=input.value.trim();
    const words=normalize(term).split(/\s+/).filter(Boolean);
    try{sessionStorage.setItem(filterKey,JSON.stringify({term,subject:subject.value,bank:bank.value,scope:scope.value}));}catch{}
    const pool=questions.filter(({row})=>eligible(row) && (!scope.value || chapter(row)===scope.value));
    const exact=pool.find(({row})=>normalize(row.id)===normalize(term));
    if(exact){draw([exact.row]);return;}
    const mathAllowed=(!subject.value || subject.value===subjects.math) && (!bank.value || bank.value==='math') && !scope.value;
    // Stable IDs are also used in archive links, including read-only rows.
    // Resolve those directly, without scanning all subject question bodies.
    if(term && mathAllowed && /^(?:review117:)?(?:exam-|zy:|ll:|pe:|huali:)/i.test(term)) {
      const norm=normalize(term);
      const aliases=new Set([norm,'review117:'+norm]);
      try {
        const [{mathStageReferences}, dir]=await Promise.all([
          import('./math-stage-references.mjs'),readResource(ctx.active,'directory','math'),
        ]);
        if(serial!==generation || !form.isConnected)return;
        const book=catalog.filter(q=>q.module==='math');
        const topics=(dir||[]).flatMap(s=>s.chapters.flatMap(c=>c.topics));
        const sameId=topics.flatMap(t=>mathStageReferences(t.id,ctx.active?.hash,book))
          .find(r=>aliases.has(normalize(r.id)));
        if(sameId) {
          status.textContent='1 道匹配';
          results.replaceChildren(rows([rowLink(sameId.label,sameId.path,'高等数学 · 只读补充','只读',
            sameId.type==='bank'?{stageReference:sameId.topicId}:undefined)]));
          return;
        }
      } catch {
        if(serial!==generation || !form.isConnected)return;
        // Keep ordinary search available when optional archive data cannot load.
      }
    }
    const matches=pool.filter(({phrases})=>words.every(word=>phrases.includes(word))).map(({row})=>row);
    draw(matches);
    if(!words.length || matches.length===pool.length)return;
    const metadata=new Map(pool.map(({row,phrases})=>[row.id,{row,phrases}]));
    const remaining=new Set(matches.map(row=>row.id));
    const fullText=pool.map(({row})=>row.id).filter(id=>!remaining.has(id));
    status.textContent='正在检索题干…';
    try{
      const extra=[];
      for await (const block of searchPrompts(ctx.active,fullText)){
        if(serial!==generation || !form.isConnected) return;
        for(const [,id,prompt] of block){
          const {row,phrases}=metadata.get(id);
          const text=phrases+' '+normalize([prompt.stem,prompt.searchText].filter(Boolean).join(' '));
          if(words.every(word=>text.includes(word)))extra.push(row);
        }
      }
      if(serial===generation && form.isConnected)draw([...matches,...extra]);
    }catch(error){
      if(serial===generation) {
        status.textContent='显示目录匹配 '+matches.length+' 道。题干检索未完成。'+error.message;
        status.append(' ', button('重试题干检索',run));
      }
    }
  }
  form.onsubmit=event=>{event.preventDefault();run();};
  const root=el('div',{},link('首页','/'),heading('搜题与章节定位'),form,status,results);
  if(input.value)requestAnimationFrame(()=>run());
  else status.textContent='输入关键词，或选择科目和章节浏览。';
  return root;
}
