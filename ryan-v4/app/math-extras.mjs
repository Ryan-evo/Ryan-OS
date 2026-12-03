import {readResource,recordEvent} from './storage.mjs';
import {paperSource,queueOrder} from './practice.mjs';
import {el,heading,images,link,message,rowLink,rows,section,textMath} from './ui.mjs';

export async function roundPage(ctx){
  const [directory,catalog]=await Promise.all([
    readResource(ctx.active,'directory','math'),ctx.catalog('math')
  ]);
  const chapterCounts=new Map();
  for(const q of catalog){
    if(q.source_bank==='PE' && q.state==='candidate' && q.submit) {
      chapterCounts.set(q.chapterId,(chapterCounts.get(q.chapterId)||0)+1);
    }
  }
  const checked=new Map();
  const submitted=new Set(ctx.events.filter(e=>e.type==='submit'||e.type==='submit-assisted').map(e=>e.target));
  const attempted=new Map();
  for(const q of catalog){
    if(submitted.has(q.id))attempted.set(q.chapterId,(attempted.get(q.chapterId)||0)+1);
  }
  for(const e of [...ctx.events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
    if(e.type==='settings' && e.route==='#/round' && ['checked','unchecked'].includes(e.value)){
      checked.set(e.target,e.value==='checked');
    }
  }
  const chapters=directory.flatMap(stage=>stage.chapters);
  const progress=el('progress',{max:chapters.length,'aria-label':'二轮通过进度'});
  const summary=el('p',{'aria-live':'polite'});
  function renderProgress(){
    const passed=chapters.filter(chapter=>checked.get(chapter.id)).length;
    progress.value=passed;
    summary.textContent='已勾选 '+passed+' / '+chapters.length+' 章';
  }
  renderProgress();
  return el('div',{},link('高等数学','/math'),heading('高数二轮清单','每学完一章即可勾选。'),
    el('div',{class:'study-card'},summary,progress),
    directory.map(stage=>section(stage.title,rows(stage.chapters.map(chapter=>{
      const status=el('small',{role:'status'});
      const check=el('input',{type:'checkbox',checked:checked.get(chapter.id),'aria-label':'完成二轮 '+chapter.title});
      check.onchange=async()=>{
        const value=check.checked;
        check.disabled=true;
        try{
          await recordEvent('settings',chapter.id,value?'checked':'unchecked','#/round');
          checked.set(chapter.id,value);
          renderProgress();
          status.textContent='';
        }catch(error){
          check.checked=!value;
          status.textContent='未保存。'+error.message;
        }finally{check.disabled=false;}
      };
      const count=chapterCounts.get(chapter.id)||0;
      return el('article',{class:'study-card round-chapter'},el('label',{},check,' ',chapter.title),status,
        el('p',{class:'muted'},'已作答 '+(attempted.get(chapter.id)||0)+' 道'),
        el('div',{class:'actions'},link('章节与知识点','/math/'+encodeURIComponent(chapter.id),{},'button'),
          count ? link('本章真题 · '+count+' 道','/questions/math',{scope:'past:'+chapter.id,title:chapter.title+' · 上海插班生真题'},'button') :
            el('span',{class:'muted'},'暂无已归类的本章真题')));
    })))));
}

export async function pastPapersPage(ctx,id,focus){
  const source=(await ctx.catalog('math')).filter(q=>q.source_bank==='PE' && q.paper_group_id && q.submit);
  const groups=new Map();
  for(const question of source){
    const groupId=question.paper_group_id;
    if(!groups.has(groupId))groups.set(groupId,{id:groupId,school:question.school,year:question.year,questions:[]});
    groups.get(groupId).questions.push(question);
  }
  if(id){
    const group=groups.get(id);
    if(!group)return el('div',{},heading('未找到这组真题'),link('历年真题','/past-papers'));
    const items=await Promise.all(group.questions.map(async q=>{
      const prompt=await readResource(ctx.active,'prompt',q.id);
      return {q,origin:paperSource(q,prompt)};
    }));
    const pages=new Map();
    for(const item of items){
      const image=item.origin?.image||'unmapped';
      if(!pages.has(image))pages.set(image,[]);
      pages.get(image).push(item);
    }
    const paperTitle=group.school+' · '+group.year+' 年';
    const ordered=[];
    const sourceSections=[...pages.values()]
      .sort((a,b)=>(a[0].origin?.page??Infinity)-(b[0].origin?.page??Infinity))
      .map(entries=>{
        const origin=entries[0].origin;
        entries.sort((a,b)=>(a.origin?.ordinal??Infinity)-(b.origin?.ordinal??Infinity)||a.q.id.localeCompare(b.q.id));
        const selected=entries.some(({q})=>q.id===focus);
        const media=origin && images(ctx.active,[origin.image],true);
        if(selected && media)media.open=true;
        const practiceRows=entries.map(({q,origin})=>{
          ordered.push(q.id);
          const item=rowLink(textMath(q.title,'span'),'/practice/math/question/'+encodeURIComponent(q.id),
            origin?'资料图内第 '+origin.ordinal+' 项':'来源位置待核对',undefined,{from:location.hash,scope:'paper:'+id});
          item.dataset.questionId=q.id;
          if(q.id===focus)item.setAttribute('aria-current','location');
          return item;
        });
        return section(origin?'原资料图 '+origin.page:'未标注资料图',media,rows(practiceRows));
      });
    queueOrder(location.hash,ordered);
    const result=el('div',{},link('历年真题','/past-papers'),heading(paperTitle),
      message('按已收录的原资料图及图内小题位置整理。原资料未提供卷面题号或印刷页码。'),
      sourceSections);
    if(focus)requestAnimationFrame(()=>result.querySelector('[aria-current="location"]')?.scrollIntoView({block:'center'}));
    return result;
  }
  const papers=[...groups.values()].sort((a,b)=>b.year-a.year||a.school.localeCompare(b.school,'zh-CN')||a.id.localeCompare(b.id));
  const filters=[['院校',papers.map(p=>p.school)],['年份',papers.map(p=>p.year)]].map(([name,values])=>
    el('select',{'aria-label':name},el('option',{value:''},'全部'+name),
      [...new Set(values)].map(value=>el('option',{value},value))));
  const content=el('div'),summary=el('p',{'aria-live':'polite',class:'muted'});
  function draw(){
    const [school,year]=filters.map(c=>c.value);
    const visible=papers.filter(p=>(!school || p.school===school) && (!year || String(p.year)===year));
    summary.textContent=visible.length+' 组已收录真题';
    content.replaceChildren(rows(visible.map(p=>rowLink(p.school+' · '+p.year+' 年','/past-papers/'+encodeURIComponent(p.id),
      '试卷资料及关联题目',p.questions.length+' 道')),'没有匹配的试卷分组。'));
  }
  for(const filter of filters)filter.onchange=draw;
  draw();
  return el('div',{},link('高等数学','/math'),heading('上海插班生历年真题','按原资料的试卷分组，展示目前已收录的题目。'),
    el('div',{class:'training-filters'},filters),summary,content);
}
