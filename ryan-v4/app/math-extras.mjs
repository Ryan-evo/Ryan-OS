import {readResource,recordEvent} from './storage.mjs';
import {paperSource,queueOrder} from './practice.mjs';
import {el,heading,images,link,message,rowLink,rows,section,textMath} from './ui.mjs';

export async function roundPage(ctx){
  const directory=await readResource(ctx.active,'directory','math');
  const checked=new Map();
  const groups=directory.flatMap(stage=>stage.chapters);
  const parents=new Set(groups.flatMap(chapter=>chapter.topics.map(topic=>topic.parent_id)));
  const leavesByChapter=new Map(groups.map(chapter=>[chapter.id,chapter.topics.filter(topic=>!parents.has(topic.id))]));
  const topicIds=[...new Set([...leavesByChapter.values()].flat().map(topic=>topic.id))];
  for(const event of [...ctx.events].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id))){
    if(event.type!=='settings' || event.route!=='#/round' || !['checked','unchecked'].includes(event.value))continue;
    const value=event.value==='checked';
    if(leavesByChapter.has(event.target)){
      for(const topic of leavesByChapter.get(event.target))checked.set(topic.id,value);
    }else checked.set(event.target,value);
  }
  const checkedCount=ids=>ids.filter(id=>checked.get(id)).length;
  const total=topicIds.length;
  const progress=el('progress',{max:total||1,value:0,'aria-label':'知识点勾选进度'});
  const summary=el('span',{class:'muted round-count'});
  const percent=el('strong',{class:'round-percent'});
  const stageCounts=[];
  const chapterControls=[];
  function refresh(){
    const done=checkedCount(topicIds);
    progress.value=done;
    summary.textContent=`已勾选 ${done} / ${total} 个知识点`;
    percent.textContent=(total ? Math.floor(done*1000/total)/10 : 0)+'%';
    for(const [badge,ids] of stageCounts)badge.textContent=`${checkedCount(ids)} / ${ids.length}`;
    for(const [master,topics] of chapterControls){
      let marked=0;
      for(const [id,box] of topics){
        box.checked=checked.get(id)===true;
        if(box.checked)marked++;
      }
      master.checked=marked===topics.length;
      master.indeterminate=marked>0 && marked<topics.length;
    }
  }
  const panels=directory.map(stage=>{
    const ids=stage.chapters.flatMap(chapter=>leavesByChapter.get(chapter.id).map(topic=>topic.id));
    const badge=el('span',{class:'round-stage-count','aria-label':'本阶段已勾选数'});
    stageCounts.push([badge,ids]);
    return el('details',{class:'round-stage'},
      el('summary',{},el('span',{class:'round-stage-title'},stage.title),badge,
        el('span',{class:'round-chevron','aria-hidden':'true'})),
      el('div',{class:'round-stage-body'},stage.chapters.map(chapter=>{
        const leaves=leavesByChapter.get(chapter.id);
        if(!leaves.length)return null;
        const master=el('input',{type:'checkbox','aria-label':'勾选整章：'+chapter.title});
        const status=el('small',{role:'status',class:'round-save-status'});
        const topicControls=leaves.map(topic=>[
          topic.id,el('input',{type:'checkbox','aria-label':'完成知识点：'+topic.title})
        ]);
        chapterControls.push([master,topicControls]);
        const controls=[master,...topicControls.map(([,box])=>box)];
        function wire(box,target,affected){
          box.onchange=async()=>{
            const value=box.checked;
            for(const control of controls)control.disabled=true;
            status.textContent='';
            try{
              await recordEvent('settings',target,value?'checked':'unchecked','#/round');
              for(const id of affected)checked.set(id,value);
            }catch(error){
              status.textContent='未保存。'+error.message;
            }finally{
              refresh();
              for(const control of controls)control.disabled=false;
            }
          };
        }
        wire(master,chapter.id,leaves.map(topic=>topic.id));
        const items=leaves.map((topic,i)=>{
          const box=topicControls[i][1];
          wire(box,topic.id,[topic.id]);
          return el('li',{},el('label',{class:'round-topic'},box,el('span',{},topic.title)));
        });
        return el('fieldset',{class:'round-chapter','data-round-chapter':chapter.id},el('legend',{},chapter.title),
          el('label',{class:'round-chapter-toggle'},master,el('span',{},'勾选整章')),
          status,el('ul',{class:'round-topic-list'},items));
      })));
  });
  refresh();
  return el('section',{class:'round-checklist'},
    el('header',{class:'round-head'},
      el('div',{},el('h2',{},'数学二轮清单'),el('p',{class:'muted'},'每学完一章即可勾选，也可以逐个勾选知识点。')),
      el('div',{class:'round-progress','aria-live':'polite'},summary,el('div',{class:'round-meter'},progress,percent))),
    el('div',{class:'round-stages'},panels));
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
  return el('div',{},heading('上海插班生历年真题','按原资料的试卷分组，展示目前已收录的题目。',null,'h2'),
    el('div',{class:'training-filters'},filters),summary,content);
}
