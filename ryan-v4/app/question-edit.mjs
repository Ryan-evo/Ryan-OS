import {readResource,recordEvents,recordEvent} from './storage.mjs';
import {button,el,heading,link,message,modules,rowLink,rows,section,textMath} from './ui.mjs';

const fields=[['title','我的题名',120],['stem','我的题干',4500],['answer','我的参考答案',4500],['analysis','我的解析',4500]];
const editRoute='/question-edit/';
const ownPattern=/^personal-[a-f0-9-]{36}$/;
const newest=(a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id);
const localOnly=()=>document.documentElement.dataset.local==='true';
function personalFields(events,module,id){
  const route='#'+editRoute+module+'/'+encodeURIComponent(id);
  const saved={};
  const matches=events.filter(e=>e.type==='settings' && e.route===route && fields.some(([key])=>e.target==='question-edit:'+key));
  for(const event of matches.sort(newest)){
    const key=event.target.slice('question-edit:'.length);
    if(!Object.hasOwn(saved,key))saved[key]=event.value;
  }
  return saved;
}
function personalLink(label,module,id,query={},css='button'){
  return link(label,editRoute+module+'/'+encodeURIComponent(id),query,css);
}
export function editQuestionLink(row){
  if(localOnly() && Object.hasOwn(modules,row.module) && row.submit){
    return personalLink('个人修订',row.module,row.id);
  }
}
async function editedRecords(ctx){
  const records=new Map();
  for(const e of ctx.events.filter(e=>e.type==='settings' && e.target.startsWith('question-edit:')).sort(newest)){
    const route=/^#\/question-edit\/([^/]+)\/([^/?]+)$/.exec(e.route);
    if(!route||!Object.hasOwn(modules,route[1])||records.has(e.route))continue;
    try{records.set(e.route,{module:route[1],id:decodeURIComponent(route[2])});}catch{}
  }
  const results=[];
  for(const {module,id} of records.values()){
    const mine=personalFields(ctx.events,module,id);
    if(!Object.values(mine).some(Boolean))continue;
    const title=mine.title || (await ctx.catalog(module)).find(q=>q.id===id)?.title || id;
    results.push({module,id,title});
  }
  return results;
}
export async function questionEditPage(ctx,module,id,mode){
  if(!localOnly())return heading('请在本机安装版使用个人题库');
  if(!Object.hasOwn(modules,module) || !id){
    const bank=el('select',{'aria-label':'新增题目的题库'},
      Object.entries(modules).map(([value,label])=>el('option',{value},label)));
    const create=button('新增个人题目',()=>{location.hash='#'+editRoute+bank.value+'/'+('personal-'+crypto.randomUUID());},'button primary');
    return el('div',{},heading('个人题库'),
      section('新增题目',el('div',{class:'training-filters'},el('label',{},'题库',bank)),create),
      section('已保存的个人版本',rows((await editedRecords(ctx)).map(q=>rowLink(q.title,editRoute+q.module+'/'+q.id,modules[q.module])))),
      message('已有题目可从作答页进入个人修订。'));
  }
  const own=ownPattern.test(id);
  const original=own?null:(await ctx.catalog(module)).find(row=>row.id===id && row.submit);
  if(!own && !original)return el('div',{},heading('未找到可修订的题目'),link('个人题库','/question-edit'));
  const route='#'+editRoute+module+'/'+encodeURIComponent(id);
  const mine=personalFields(ctx.events,module,id);
  const source=original && [original.source,original.original_id||original.id].filter(Boolean).join(' · ');
  const name=mine.title||original?.title||'新增个人题目';
  const originalPath=original && '/practice/'+module+'/'+(original.passageId?'passage':'question')+'/'+encodeURIComponent(original.passageId||id);
  const back=link('个人题库','/question-edit');
  const openOriginal=original && link('查看原题',originalPath,{focus:original.passageId?id:undefined},'button');
  const prompt=original && await readResource(ctx.active,'prompt',id);
  const label=own?'我的自编题':source;
  if(mode==='practice' && (mine.stem||prompt?.stem)){
    const attemptRoute=route+'?mode=practice';
    const target='personal:'+id;
    const latest=ctx.events.filter(e=>e.target===target && ['draft','submit'].includes(e.type)).sort(newest)[0];
    const field=el('textarea',{rows:4,maxlength:4500,'aria-label':'我的作答'},latest?.type==='draft'?latest.value:'');
    const status=el('p',{role:'status'});
    const result=el('div',{'aria-live':'polite'});
    let writes=Promise.resolve();
    field.onchange=()=>{
      const value=field.value;
      writes=writes.then(async()=>{await recordEvent('draft',target,value,attemptRoute);})
        .catch(error=>{status.textContent=error.message;});
    };
    const submit=button('保存作答并对照',async()=>{
      if(!field.value.trim()){status.textContent='请先填写你的答案。';return;}
      submit.disabled=true;
      try{
        await writes;
        await recordEvent('submit',target,field.value,attemptRoute,'personal-revision');
        const answer=original && await readResource(ctx.active,'answer',id);
        const show=mine.answer || answer?.text || answer?.label;
        const explanation=mine.analysis || answer?.analysis?.join('\n');
        status.textContent='作答已保存，请自行核对。';
        result.replaceChildren(section(mine.answer?'我的参考答案':'原题参考答案',textMath(show||'暂无参考答案。')),
          explanation && section(mine.analysis?'我的解析':'来源解析',textMath(explanation)));
      }catch(error){status.textContent=error.message;}
      finally{submit.disabled=false;}
    },'button primary');
    return el('div',{},heading(name,label),el('div',{class:'actions'},personalLink('编辑个人版本',module,id),openOriginal),
      el('article',{class:'study-card'},textMath(mine.stem||prompt.stem),field,submit,status,result));
  }
  const inputs=fields.map(([key,label,length])=>[key,label,
    key==='title'?el('input',{'aria-label':label,maxlength:length,value:mine[key]||''}):
      el('textarea',{'aria-label':label,maxlength:length,rows:4},mine[key]||'')]);
  const status=el('p',{role:'status'}),actions=el('div',{class:'actions'});
  function draw(hasPractice){
    actions.replaceChildren(...[save,hasPractice && personalLink('使用我的版本练习',module,id,{mode:'practice'}),openOriginal].filter(Boolean));
  }
  const save=button('保存个人版本',async()=>{
    const records=Object.fromEntries(inputs.map(([key,,field])=>[key,field.value.trim()]));
    if(own && (!records.title||!records.stem)){status.textContent='请填写自编题的题名和题干。';return;}
    save.disabled=true;
    try{
      const written=await recordEvents(Object.entries(records).map(([key,value])=>({type:'settings',target:'question-edit:'+key,value,route})));
      ctx.events.push(...written);
      draw(Boolean(records.stem||prompt?.stem));
      status.textContent='个人版本已保存。';
    }catch(error){status.textContent=error.message;}
    finally{save.disabled=false;}
  },'button primary');
  draw(Boolean(mine.stem||prompt?.stem));
  return el('div',{},back,heading(own?'编辑个人题目':'个人修订',label),
    message('留空的字段沿用原题。个人练习提交后自行对照参考答案。'),
    el('div',{class:'training-filters'},inputs.map(([,title,field])=>el('label',{},title,field))),
    actions,status);
}
