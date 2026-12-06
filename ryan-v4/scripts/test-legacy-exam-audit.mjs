import assert from 'node:assert/strict';
import {filterLegacyPapers, legacyAuditRows, legacyPracticePolicy, visibleLegacyPaperIndex, visibleLegacyQuestions} from '../app/legacy-exam-audit.mjs';

const hash='verified-bank';
const q={id:'exam-2026-1-1',inside:true,options:{A:'first', B:'second'},key:'A',answer:'A'};
const row={id:q.id,scope:'in_scope',verdict:'accepted',quality:'verified',sourceVerified:true,
  independentReviews:2,topicId:'huali.math.c02.s03.t01.n02',tier:'core',key:'A'};
const manifest={version:1,bankHash:hash,rows:[row]};
const policy=(m, item=q)=>legacyPracticePolicy(item,legacyAuditRows(m,hash));
assert.deepEqual(policy(manifest),{practice:true,key:'A',label:'已验收 · 可判分'});
for (const m of [undefined,{...manifest,bankHash:'old'},{...manifest,version:2},
  {...manifest,rows:[row,row]},{...manifest,rows:[row,{id:row.id}]},
  ...[{scope:'mixed'},{quality:'pending'},{verdict:'disputed'},{sourceVerified:false},
    {independentReviews:1},{topicId:'unknown'},{tier:'unknown'}].map(p=>({...manifest,rows:[{...row,...p}]}))]){
  assert.equal(policy(m).practice,false);
  assert.equal(policy(m).key,null);
}
assert.equal(policy(manifest,{...q,answer:'B'}).key,null);
assert.equal(policy(manifest,{...q,key:'B'}).key,null);
assert.equal(policy(manifest,{...q,options:{B:'only'}}).key,null);
assert.equal(policy(manifest,{...q,answer:null}).practice,false);
const index=[{id:'2025-2',year:2025,track:'数学二'},{id:'2026-3',year:2026,track:'数学三'},{id:'2026-2',year:2026,track:'数学二'}];
assert.deepEqual(filterLegacyPapers(index,'','').map(p=>p.id),['2026-2','2026-3','2025-2']);
assert.deepEqual(filterLegacyPapers(index,'2026','数学三').map(p=>p.id),['2026-3']);
assert.equal(filterLegacyPapers(index,'2025','数学三').length,0);
const blocked={id:'exam-2026-2-4',number:4};
const retained={id:'exam-2026-2-5',number:5};
assert.deepEqual(visibleLegacyQuestions([blocked,retained]),[retained]);
assert.equal(visibleLegacyPaperIndex([{id:'2026-2',count:2,questions:[blocked,retained]}])[0].count,1);
assert.equal(visibleLegacyPaperIndex([{id:'2026-2',count:22}])[0].count,21);
console.log('legacy archive filter and closed-by-default scoring tests passed');
