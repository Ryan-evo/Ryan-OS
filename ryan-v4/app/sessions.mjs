import { distinctMathTasks, mathTier, mathTiers } from './math-tiers.mjs';
import {planningState} from './planning.mjs';
import {reviewStatus,nextSlot} from './review-state.mjs';
import {dateOf} from './reward-dates.mjs';
import {manualReview, queueOrder, reference, passageParagraphs} from './practice.mjs';
import {button,distinctQuestionTasks,el,heading,link,rows,rowLink,section,textMath,modules,images,questionLabel} from './ui.mjs';
import {readResource,recordEvent,saveSessionAction,attachPhoto,photoBlob} from './storage.mjs';

function select(label,options) {
  return el('select',{'aria-label':label},options.map(([key,title])=>el('option',{value:key},title)));
}
const newest = events => [...events].sort((a,b)=>b.at.localeCompare(a.at));
export async function historyPage(ctx, wrongOnly) {
  const recent = !wrongOnly && newest(ctx.events.filter(e =>
    ['view', 'submit', 'submit-assisted', 'formula', 'resume', 'draft', 'session', 'photo'].includes(e.type) &&
    typeof e.route === 'string' && /^#\/(practice|training|formula|book)\/[^?#]+/.test(e.route)))[0];
  const attempts = newest(ctx.events.filter(e=>e.type.startsWith('submit')));
  const byTarget = new Map();
  for (const e of attempts) {
    if (!byTarget.has(e.target)) byTarget.set(e.target,[]);
    byTarget.get(e.target).push(e);
  }
  const metadata = new Map();
  if (attempts.length) {
    for (const module of Object.keys(modules)) {
      for (const row of await ctx.catalog(module)) {
        if (byTarget.has(row.id)) metadata.set(row.id,row);
      }
    }
  }
  const entries = (wrongOnly ? [...byTarget.values()].map(group=>group[0]) : attempts).map(event=>{
    const group = byTarget.get(event.target);
    const row = metadata.get(event.target);
    const errors = group.filter(e=>e.type==='submit' && e.result==='incorrect').length;
    const lastPractice = group.length>1 ? group[0].at.slice(0,10) : '尚未复练';
    return {event,row,errors,lastPractice,first:group[group.length-1]};
  }).filter(x=>!wrongOnly || x.errors);
  const reviews=wrongOnly?planningState(ctx.events).reviews:{};
  const dueOnly=el('input',{type:'checkbox','aria-label':'只看到期错题'});
  const descriptors = [
    ['科目',x=>x.row?.module==='math'?'高等数学':x.row?.module.startsWith('economics')?'经济学':'英语'],
    ['章节',x=>x.row?.chapterName || x.row?.chapter],['知识点',x=>x.row?.topicName || x.row?.tags?.[0]],
    ['题源',x=>x.row?.source_bank || x.row?.source],['错误次数',x=>String(x.errors)],['最近复练',x=>x.lastPractice]
  ];
  const filters=descriptors.map(([label,extract])=>{
    const options=[...new Set(entries.map(extract).filter(Boolean))].sort();
    return [extract,select(label,[['','全部'+label],...options.map(x=>[x,x])])];
  });
  let count=20;
  const key = 'ryan-v4-history-filters:'+(wrongOnly?'mistakes':'history');
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
    for (const [i, [, control]] of filters.entries()) {
      if ([...control.options].some(option => option.value === saved.filters?.[i])) control.value = saved.filters[i];
    }
    dueOnly.checked = wrongOnly && saved.dueOnly === true;
    if (Number.isSafeInteger(saved.count) && saved.count >= 20) count = Math.min(saved.count, Math.max(20, entries.length));
  } catch {}
  const results=el('div');
  function draw() {
    const visible=entries.filter(x=>!dueOnly.checked || nextSlot(reviews[x.event.target])?.date<=dateOf()).filter(x=>filters.every(([extract,control])=>!control.value||control.value===extract(x)));
    try {
      sessionStorage.setItem(key, JSON.stringify({count,dueOnly:dueOnly.checked,filters:filters.map(([, control])=>control.value)}));
    } catch {}
    if (wrongOnly) queueOrder('#/mistakes', visible.map(({event}) => event.target));
    results.replaceChildren(rows(visible.slice(0,count).map(({event:e,row,errors,first})=>{
      const itemId = row?.passageId || e.target;
      const path=row ? '#/practice/'+row.module+'/'+(row.passageId?'passage':'question')+'/'+encodeURIComponent(itemId) : e.route;
      const url=wrongOnly&&row ? path+'?'+new URLSearchParams({retry:'1',focus:row.id,from:'#/mistakes'}) : '#/attempt/'+e.id;
      const entry = el('a',{class:'directory-row',href:url},el('span',{},row?.title || e.target,
        el('small',{},new Date(e.at).toLocaleString()+' · '+(e.id===first.id?'首次':'复练'))),
        el('span',{},wrongOnly?'错 '+errors+' 次 · 复练':e.result==='correct'?'正确':e.result==='incorrect'?'错误':'已作答'));
      if(wrongOnly && reviews[e.target] && row){
        return el('article',{class:'study-card'},entry,link('订正与间隔复习 · '+reviewStatus(reviews[e.target]),
          '/review/'+row.module+'/'+encodeURIComponent(row.id),{},'button'));
      }
      if (!wrongOnly && (row?.module === 'economics_definition' || ctx.events.some(r=>r.type==='review' && r.target===e.id))) {
        return el('div',{},entry,manualReview(ctx,e));
      }
      return entry;
    }),'还没有符合条件的学习记录。'));
    if(count<visible.length) results.append(button('更多记录',()=>{count+=20;draw();}));
  }
  filters.forEach(([,c])=>c.addEventListener('change',()=>{count=20;draw();}));
  dueOnly.onchange=()=>{count=20;draw();};
  draw();
  return el('div',{},heading(wrongOnly?'错题回炉':'学习记录'),
    recent && el('p', {}, el('a', {href: recent.route, class: 'text-action'}, '继续上次学习')),
    !wrongOnly && el('div',{class:'actions'},link('进度看板','/progress',{},'button'),link('安排学习','/plan',{},'button')),
    el('div',{class:'filters'},
    filters.map(([,c])=>c).filter(c=>c.options.length>1),wrongOnly && el('label',{},dueOnly,' 只看到期错题')),results);
}

// Preserve the previous source-label ranks outside the Math module.
const levels = new Map([
  ['1',1], ['基础',1], ['2',2], ['3',2], ['中',2], ['进阶',2], ['强化',2],
  ['4',3], ['综合',3], ['较难',3], ['拓展',3], ['挑战',3],
]);
function level(q) {
  if (q.module === 'math') return mathTiers.findIndex(band => band.id === mathTier(q).tier) + 1;
  return levels.get(String(q.difficulty)) || 0;
}
function topics(q) {
  return q.mathClassificationStatus ? q.syllabusTopicNames : q.topicName ? [q.topicName] : q.tags || [];
}

function chooseQuestions(pool, count, ordering, events) {
  const items = [...pool];
  for (let i=items.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [items[i],items[j]] = [items[j],items[i]];
  }
  if (ordering === 'ascending') {
    const ranked = items.filter(level).sort((a,b)=>level(a)-level(b));
    const size = Math.min(count,ranked.length);
    // Sample across the available range even when a book has hundreds of basic items.
    return Array.from({length:size},(_,i)=>ranked[size===1?0:Math.round(i*(ranked.length-1)/(size-1))]);
  }
  if (ordering === 'weak') {
    const misses = new Map();
    for (const e of events) {
      if (e.type==='submit' && e.result==='incorrect') misses.set(e.target,(misses.get(e.target)||0)+1);
    }
    const weakTopics = new Set(items.filter(q=>misses.has(q.id)).flatMap(topics));
    items.sort((a,b)=>(misses.get(b.id)||0)-(misses.get(a.id)||0) ||
      Number(topics(b).some(t=>weakTopics.has(t))) - Number(topics(a).some(t=>weakTopics.has(t))));
  }
  return items.slice(0,count);
}

export async function training(ctx,id) {
  if (id) return session(ctx,id);
  const subject=select('题库',Object.entries(modules));
  const mode=select('模式',[['metro','地铁模式'],['desk','桌面模式'],['exam','模拟考试']]);
  const amount=select('题量',[3,5,10,15,20].map(n=>[n,n+' 题']));
  const order=select('出题顺序',[['random','随机'],['ascending','难度递增'],['weak','历史薄弱点优先']]);
  const minutes=el('input',{type:'number',min:1,max:240,value:30,'aria-label':'考试分钟数'});
  const filters=el('div',{class:'training-filters'});
  const status=el('p',{class:'muted',role:'status'});
  let controls=[],catalog=[],generation=0;
  function labeled(label,control) { return el('label',{},label,control); }
  function matches() {
    const matching = catalog.filter(q=>controls.every(({values,control})=>!control.value || values(q).includes(control.value))
      && (order.value!=='ascending' || level(q)>0));
    return subject.value === 'math' ? distinctMathTasks(matching) : distinctQuestionTasks(matching);
  }
  function showCount() {
    const total=matches().length;
    status.textContent='符合条件 '+total+' 题，本次练习 '+Math.min(total,Number(amount.value))+' 题。';
    start.disabled=!total;
  }
  const start=button('开始训练',async()=>{
    start.disabled=true;
    try {
      if (mode.value==='exam' && !minutes.reportValidity()) return;
      const chosen=chooseQuestions(matches(),Number(amount.value),order.value,ctx.events);
      if (!chosen.length) return;
      const key=crypto.randomUUID(),route='#/training/'+key;
      await recordEvent('session',key,JSON.stringify({module:subject.value,mode:mode.value,ids:chosen.map(q=>q.id),
        ordering:order.value,
        ...(subject.value==='math' && {mathBand:controls.find(({label})=>label==='难度')?.control.value || null}),
        deadline:mode.value==='exam'?Date.now()+Number(minutes.value)*60000:null}),route);
      location.hash=route;
    } catch (error) { status.textContent=error.message; }
    finally { start.disabled=!matches().length; }
  },'button primary');
  async function update(){
    const ticket=++generation;
    start.disabled=true;
    const rows=await ctx.catalog(subject.value);
    if(ticket!==generation)return;
    const math = subject.value==='math';
    catalog=rows.filter(q=>q.kind==='question' && q.submit &&
      (math ? q.state==='candidate' && (q.mathClassificationStatus ? q.mathClassificationStatus==='in_scope' &&
        q.syllabusScopeIds?.length : true) : !q.mathClassificationStatus || q.mathClassificationStatus==='in_scope'));
    const present=v=>v == null || v==='' ? [] : [String(v)];
    const definitions=[
      ['章节',q=>present(q.chapterName || q.chapter)], ['知识点',topics],
      ['题源',q=>present(q.source_bank || q.source)], ['题型',q=>present(questionLabel(q.question_type))],
      ['难度',math ? q=>[mathTier(q).tier || 'unreviewed'] :
        q=>present(['未标注','基础','中等','高难'][level(q)]),
        math ? [...mathTiers.map(band=>[band.id,band.label]),
          ...(catalog.some(q=>!mathTier(q).tier) ? [['unreviewed','待核难度']] : [])] : null],
    ];
    controls=definitions.map(([label,values,fixed])=>{
      const choices=fixed || [...new Set(catalog.flatMap(values))].map(v=>[v,v]);
      const control=select(label,[['','全部'],...choices]);
      control.addEventListener('change',showCount);
      return {label,values,control};
    });
    order.querySelector('[value="ascending"]').disabled=!catalog.some(level);
    if (order.selectedOptions[0].disabled) order.value='random';
    filters.replaceChildren(...controls.filter(f=>f.control.options.length>1).map(f=>labeled(f.label,f.control)));
    showCount();
  }
  subject.addEventListener('change',update);
  order.addEventListener('change',showCount);
  amount.addEventListener('change',showCount);
  const duration=labeled('考试分钟数',minutes);
  duration.hidden=true;
  mode.addEventListener('change',()=>{duration.hidden=mode.value!=='exam';});
  await update();
  return el('div',{},heading('自定义专项训练'),el('div',{class:'study-card training-config'},
    el('div',{class:'training-filters'},labeled('题库',subject),labeled('模式',mode),labeled('题量',amount),
      labeled('出题顺序',order),duration),filters,status,start),
    section('最近训练',rows(newest(ctx.events.filter(e=>e.type==='session')).slice(0,15).map(e=>
      rowLink(modules[JSON.parse(e.value).module],'/training/'+e.target,new Date(e.at).toLocaleString())))));
}

async function session(ctx,id) {
  const created=ctx.events.find(e=>e.target===id&&e.type==='session');
  if(!created)return heading('未找到这次训练');
  const config=JSON.parse(created.value),route='#/training/'+id;
  const events=ctx.events.filter(e=>e.route===route);
  const drafts=new Map(newest(events.filter(e=>e.type==='draft')).reverse().map(e=>[e.target,e.value]));
  let submissions=new Map(newest(events.filter(e=>e.type==='submit')).map(e=>[e.target,e]));
  const catalog=new Map((await ctx.catalog(config.module)).map(q=>[q.id,q]));
  const screen=el('div'), body=el('div'), status=el('p',{role:'status'}),clock=el('span');
  let position=0,busy=false,finished=events.some(e=>e.type==='finish');
  if(config.mode==='metro'){const next=config.ids.findIndex(k=>!submissions.has(k));position=next<0?0:next;}
  else {
    const recent=newest(events).find(e=>['resume','draft','submit'].includes(e.type) && config.ids.includes(e.target));
    if (recent) position=config.ids.indexOf(recent.target);
  }
  async function turn(delta) {
    const next=position+delta;
    await recordEvent('resume',config.ids[next],'训练位置',route);
    position=next;
    await draw();
  }
  const answers = new Map();
  let writes = Promise.resolve();
  function persist(action, key, value) {
    const next = writes.then(async () => {
      const keys = action === 'finish' ? config.ids : action === 'submit' ? [key] : [];
      for (const q of keys) {
        if (!answers.has(q)) {
          const answer = await readResource(ctx.active,'answer',q);
          answers.set(q, catalog.get(q)?.submit ? answer : undefined);
        }
      }
      const state = await saveSessionAction(id,config,action,answers,key,value);
      submissions = state.submissions;
      finished = state.finished;
    });
    writes = next.catch(error => {status.textContent='保存失败。'+error.message;});
    return next;
  }
  async function finish(){
    if(busy||finished)return;
    busy=true;
    try { await persist('finish'); }
    finally {busy=false;}
    await draw();
  }
  async function draw(){
    const key=config.ids[position], q=catalog.get(key);
    if(!q){body.replaceChildren(heading('题目已归档'));return;}
    const p=await readResource(ctx.active,'prompt',key);
    const article=q.passageId&&await readResource(ctx.active,'passage',q.passageId);
    const choices=config.module==='word_bank'?article?.options:p.options;
    const saved=submissions.get(key), locked=finished||Boolean(saved)||!q.submit;
    const field=choices?.length ? select('你的答案',[['','请选择'],...choices.map(x=>[x.label,x.label+' · '+x.text])]) :
      el('textarea',{'aria-label':'你的答案',maxlength:5000});
    field.value=saved?.value??drafts.get(key)??'';field.disabled=locked;
    field.addEventListener('input',()=>{drafts.set(key,field.value);persist('draft',key,field.value).catch(e=>{status.textContent=e.message;});});
    const photos=el('details',{},el('summary',{},'解题照片'));
    if (config.mode==='desk') {
      const upload=el('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/heic,image/heif','aria-label':'添加解题照片'});
      const hashes=new Set(ctx.events.filter(e=>e.type==='photo'&&e.target===key&&e.route===route).map(e=>e.value));
      const gallery=el('div');
      function photoLink(hash) {
        gallery.append(button('查看解题照片',async event=>{
          try {
            const blob=await photoBlob(hash);
            const url=URL.createObjectURL(blob);
            const img=el('img',{src:url,alt:'我的解题照片',style:'max-width:100%;height:auto'});
            const release=()=>URL.revokeObjectURL(url);
            img.onload=release;img.onerror=release;
            event.target.replaceWith(img);
          }catch(error){status.textContent=error.message;}
        }));
      }
      hashes.forEach(photoLink);
      upload.addEventListener('change',async()=>{
        const file=upload.files[0];
        if(!file)return;
        upload.disabled=true;
        try{
          const hash=await attachPhoto(file,key,route);
          ctx.events.push({type:'photo',target:key,value:hash,route});
          if(!hashes.has(hash)){photoLink(hash);hashes.add(hash);}
          status.textContent='照片已保存到本机。';
        } catch(error){status.textContent=error.message;}
        finally{upload.value='';upload.disabled=false;}
      });
      photos.append(upload,gallery);
    }
    const actions=el('div',{class:'actions'});
    if(!locked&&config.mode!=='exam')actions.append(button('提交答案',async()=>{
      if(busy||!field.value)return;
      busy=true;
      try{await persist('submit',key,field.value);}finally{busy=false;}
      await draw();
    },'button primary'));
    if(position>0)actions.append(button('上一题',()=>turn(-1)));
    if(position+1<config.ids.length&&(config.mode!=='metro'||locked))actions.append(button('下一题',()=>turn(1)));
    if(!finished)actions.append(button('结束并交卷',finish));
    const ref=locked?await readResource(ctx.active,'answer',key):null;
    const graded=[...submissions.values()].filter(e=>e.result);
    const correct=graded.filter(e=>e.result==='correct').length;
    const pending=submissions.size-graded.length;
    const accuracy=graded.length ? (100*correct/graded.length).toLocaleString('zh-CN',{maximumFractionDigits:1})+'%' : '暂无可计分作答';
    const result=saved?.result==='correct'?'判分：正确':saved?.result==='incorrect'?'判分：错误':
      saved && ref?.gradeBasis==='reference' && ref.gradeKey ? (saved.value===ref.gradeKey?'与参考答案一致':'与参考答案不同'):
      saved?'已保存作答，待人工核对。':'未作答';
    const required=p.images?.filter(id=>id.includes(':crop:')) || [];
    const figures=p.figureRequired ? required.length ? required : p.images : [];
    const paragraphs=article && passageParagraphs(article,config.module==='word_bank' ?
      n=>el(n===Number(q.number)?'mark':'span',{},'〔'+n+'〕') : null);
    const band = config.module==='math' ? mathTiers.find(x=>x.id===mathTier(q).tier)?.label : null;
    body.replaceChildren(...[heading(modules[config.module],(position+1)+' / '+config.ids.length+' 题'),
      el('p',{class:'muted'},[q.source,q.original_id || q.number,band,
        config.module!=='math' && q.difficulty!=null && '来源难度 '+q.difficulty].filter(Boolean).join(' · ')),
      paragraphs && el('section',{class:'training-passage',lang:'en'},paragraphs),textMath(p.stem||q.title),
      images(ctx.active,figures),images(ctx.active,p.images?.filter(id=>!figures?.includes(id)),true),field,config.mode==='desk'?photos:'',actions,
      locked?section('答案与解析',el('p',{class:'grade-result'},result),
        saved && el('p',{},'你的答案 · '+saved.value),reference(ctx,ref,choices || []),
        saved && q.module==='economics_definition' && manualReview(ctx,saved)):null,
      finished?section('本次结果',el('p',{},'本场首次正确率 · '+accuracy),
        el('p',{class:'muted'},'已作答 '+submissions.size+' / '+config.ids.length+' 题，可计分 '+graded.length+
          ' 题，正确 '+correct+' 题，待人工核对 '+pending+' 题。')):null].filter(Boolean));
  }
  screen.append(clock,status,body);
  await draw();
  if(config.deadline&&!finished){
    function tick(){
      if(location.hash!==route||finished)return;
      const remaining=Math.ceil((config.deadline-Date.now())/1000);
      clock.textContent='剩余 '+Math.max(0,remaining)+' 秒';
      if(remaining<=0){finish().catch(e=>status.textContent=e.message);return;}
      setTimeout(tick,1000);
    }
    tick();
  }
  return screen;
}
