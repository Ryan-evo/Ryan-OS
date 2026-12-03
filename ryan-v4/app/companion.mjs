import {planningState} from './planning.mjs';
import {rewardStats} from './reward-rules.mjs';
import {dateOf} from './reward-dates.mjs';
import {recordEvent} from './storage.mjs';
import {button,el,heading,link,section} from './ui.mjs';

const dogs={retriever:'金毛',corgi:'柯基',samoyed:'萨摩耶',dachshund:'腊肠犬'};

function profile(events){
  const saved=events.filter(e=>e.type==='settings' && e.target==='companion')
    .sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id))[0];
  if(saved){
    try{
      const p=JSON.parse(saved.value);
      if(Object.hasOwn(dogs,p.style) && typeof p.name==='string' && p.name.trim())return p;
    }catch{}
  }
  return {name:'团团',style:'retriever'};
}

export function companionStats(events,today=dateOf()){
  const state=planningState(events);
  return rewardStats(state,today,true);
}

export function companionCard(events,stats=companionStats(events),compact=false){
  const dog=profile(events);
  const title=stats.week.at(-1).done?'今天已经向前走了一点。':'我陪你从第一道题开始。';
  const message=el('p',{'aria-live':'polite'},title);
  const portrait=el('img',{class:'pet-image',src:'./dogs/'+dog.style+'.webp',alt:'',width:180,height:180});
  const pat=el('button',{type:'button',class:'pet-button','aria-label':'摸摸 '+dog.name},portrait);
  pat.addEventListener('click',()=>{
    if(pat.classList.contains('is-patted'))return;
    pat.classList.add('is-patted');
    const heart=el('span',{class:'dog-heart','aria-hidden':true},'♥');
    pat.append(heart);message.textContent='汪！陪你休息一下。';
    setTimeout(()=>{pat.classList.remove('is-patted');heart.remove();message.textContent=title;},1100);
  });
  const percent=stats.next?Math.floor((stats.total-stats.current.min)/(stats.next.min-stats.current.min)*100):100;
  return el('section',{class:compact?'pet-card pet-compact':'pet-card','data-tier':stats.tier,'aria-label':'学习伙伴'},
    !compact && el('div',{class:'pet-halo','aria-hidden':true}),
    el('div',{class:'pet-info'},!compact && el('span',{class:'pet-eyebrow'},'陪读'+dogs[dog.style]),el('h2',{},dog.name),message),
    pat,!compact && stats.tier>=3 && el('span',{class:'pet-unlocked pet-unlocked-star','aria-hidden':true},'★'),
    !compact && stats.tier>=4 && el('span',{class:'pet-unlocked pet-unlocked-moon','aria-hidden':true},'☾'),
    !compact && stats.tier>=5 && el('span',{class:'pet-unlocked pet-unlocked-lamp','aria-hidden':true},'💡'),
    link([el('span',{},compact?'伙伴空间':'等级 '+(stats.tier+1)+' · '+stats.current.name),el('strong',{},stats.total+' 星光'),
      !compact && el('span',{class:'pet-meter','aria-hidden':true},el('i',{style:'width:'+percent+'%'}))],'/rewards',{},'pet-progress'));
}

export function rewardsPage(ctx){
  const stats=companionStats(ctx.events), dog=profile(ctx.events);
  const name=el('input',{'aria-label':'小狗的名字',maxlength:16,required:true,value:dog.name});
  const style=el('select',{'aria-label':'伙伴形象'},Object.entries(dogs).map(([key,title])=>el('option',{value:key},title)));
  style.value=dog.style;
  const pet=el('div',{},companionCard(ctx.events,stats));
  const feedback=el('p',{role:'status'});
  const save=button('保存伙伴设置',async()=>{
    if(!name.reportValidity() || !name.value.trim())return;
    save.disabled=true;
    try{
      const event=await recordEvent('settings','companion',JSON.stringify({name:name.value.trim(),style:style.value}),'#/rewards');
      ctx.events.push(event);pet.replaceChildren(companionCard(ctx.events,stats));feedback.textContent='伙伴设置已保存。';
    } catch(error){feedback.textContent=error.message;}
    finally{save.disabled=false;}
  });
  const rules=[['有效作答',stats.submissions,8],['完成今日训练',stats.completePlans,12],['完成订正',stats.corrections,10],['独立通过变式',stats.mastery,20]];
  return el('div',{},heading('星光奖励'),pet,
    section('星光记录',el('dl',{class:'exam-coverage'},rules.map(([label,count,points])=>el('div',{},
      el('dt',{},label),el('dd',{},count+' 次 · 每次 '+points+' 星光'))))),
    section('解锁收藏',el('div',{class:'reward-collections'},stats.tiers.map((tier,i)=>el('p',{},
      el('strong',{},tier.perk),' · '+tier.min+' 星光 · '+(i<=stats.tier?'已解锁':'待解锁'))))),
    section('近 7 天学习记录',el('div',{class:'reward-week'},stats.week.map(d=>el('div',{title:d.date},
      el('span',{class:d.done?'lit':''},d.done?'✓':'·'),el('small',{},d.date.slice(5)))))),
    section('学习伙伴',el('div',{class:'training-filters'},el('label',{},'小狗的名字',name),el('label',{},'伙伴形象',style)),save,feedback));
}
