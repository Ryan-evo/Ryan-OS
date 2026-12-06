import {archiveRecords,archiveGroups} from './math-audit-archive-data.mjs';
import {button,crumbs,el,heading,link,message,rows} from './ui.mjs';

export function mathAuditArchive() {
  const size=40;
  let page=0;
  const counts=Object.fromEntries(Object.keys(archiveGroups).map(k=>[k,archiveRecords.filter(r=>r[1]===k).length]));
  const picker=el('select',{'aria-label':'归档分类'},
    el('option',{value:''},'所有档位 · '+archiveRecords.length),
    Object.entries(archiveGroups).map(([k,label])=>el('option',{value:k},label+' · '+counts[k])));
  const search=el('input',{type:'search','aria-label':'按题号或考点查找',placeholder:'题号、题源或考点'});
  const status=el('p',{role:'status'});
  const list=el('div');
  const prev=button('上一页',()=>{page--;draw();});
  const next=button('下一页',()=>{page++;draw();});
  const row=([id,group,decision,source,topic,path,peer,peerPath])=>{
    // Use existing vetted, read-only destinations. Archived originals without
    // approved destinations are represented by source IDs, not practice links.
    const jump=(dest,caption)=>{
      if(!dest)return null;
      const p=dest.split('?')[0];
      const params=Object.fromEntries(new URLSearchParams(dest.split('?')[1]));
      return link(caption,p,params,'button');
    };
    return el('article',{class:'study-card'},el('p',{},source,' · ',id),
      el('p',{class:'muted'},archiveGroups[group],' · ',decision,topic?' · '+topic:'',
        peer?' · 对应题 '+peer:''),
      jump(path,'打开分层题目'),jump(peerPath,'打开对应题'));
  };
  function draw(){
    const q=search.value.trim().toLocaleLowerCase();
    const group=archiveRecords.filter(r=>!picker.value||r[1]===picker.value);
    const exact=q && group.find(r=>r[0].toLocaleLowerCase()===q);
    const items=exact?[exact]:group.filter(r=>!q||[r[0],r[3],r[4],r[6]].some(x=>x.toLocaleLowerCase().includes(q)));
    const pages=Math.max(1,Math.ceil(items.length/size));
    page=Math.min(Math.max(page,0),pages-1);
    status.textContent=items.length+' 道 · 第 '+(page+1)+' / '+pages+' 页';
    list.replaceChildren(rows(items.slice(page*size,(page+1)*size).map(row),'没有匹配题目。'));
    prev.disabled=page===0;next.disabled=page+1>=pages;
  }
  const reset=()=>{page=0;draw();};
  picker.addEventListener('change',reset);
  search.addEventListener('input',reset);
  draw();
  return el('div',{},crumbs(['首页','/'],['高等数学','/math'],['复核总档']),
    heading('高数复核总档','1,733 道逐题有去向。只有通过复核的条目进入分层。'),
    message('归档题不计入训练和正确率；未通过的题以原始题号定位。'),
    el('div',{class:'filters'},picker,search),status,list,el('div',{class:'actions'},prev,next));
}
