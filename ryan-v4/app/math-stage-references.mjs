// Independently re-solved placement batch. Never changes grading or normal exercise queues.
const reviewed = {
  "bankHash": "83c42fc92a947cc9d8abccc62f828da4f3c279b57307c0d2ab5b6f88d88dce97",
  "rows": [
    {
      "id": "ZY:ZY2027-M1-A-00-006",
      "topicId": "huali.math.c01.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "函数代入：f(x)+f(1/x)=1，三对加上 f(1)=1/2，得 7/2。"
    },
    {
      "id": "ZY:ZY2027-M1-A-00-011",
      "topicId": "huali.math.c01.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "对 x 和 1/x 各写一次方程后消元：(a²−1)f(x)=a²x−a/x。"
    },
    {
      "id": "ZY:ZY2027-M1-B-03-009",
      "topicId": "huali.math.c02.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "绝对值差商的一侧极限分别是 ±|f′(a)|；相等只可能 f′(a)=0。"
    },
    {
      "id": "ZY:ZY2027-M1-B-04-001",
      "topicId": "huali.math.c02.s09.t01",
      "tier": "core",
      "type": "bank",
      "reason": "三层链式法则，在 x=1 得 −cos(1/e)/(2e)。"
    },
    {
      "id": "ZY:ZY2027-M1-B-04-012",
      "topicId": "huali.math.c02.s09.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "令 t=ln x 得 f′(t)=teᵗ，再求 n−1 阶导数得 eˣ(x+n−1)。"
    },
    {
      "id": "ZY:ZY2027-M1-B-06-008",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "e^(−2x)f(x) 严格递增，比较 x=0 与 −1 得 B。"
    },
    {
      "id": "ZY:ZY2027-M1-B-07-001",
      "topicId": "huali.math.c04.s08.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "距离为 √(x²+x)，对时间求导，在 x=9 得 19√10/12 cm/s。"
    },
    {
      "id": "ZY:ZY2027-M1-B-07-002",
      "topicId": "huali.math.c04.s08.t01",
      "tier": "core",
      "type": "bank",
      "reason": "分别对 4πr² 和 4πr³/3 求时间导数，得 2000π cm²/s、50000π cm³/s。"
    },
    {
      "id": "ZY:ZY2027-M1-B-13-001",
      "topicId": "huali.math.c10.s02.t01",
      "tier": "core",
      "type": "bank",
      "reason": "原点沿 x 轴左右差商为 ±1，沿 y 轴差商趋 0，选 C。"
    },
    {
      "id": "ZY:ZY2027-M1-B-14-015",
      "topicId": "huali.math.c11.s01.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "先积 y，奇部抵消，偶部积分为 2−1/3−1/5=22/15。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-010",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "两特解作差，代回齐次方程确定系数 −2，再用 x² 得右端 2x−2x²。"
    },
    {
      "id": "PE:sh-transfer-37253457b9a7d24b8f75b10b-q01",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "方括号是奇函数，乘偶函数 x² 仍为奇函数，对称区间积分为零。"
    },
    {
      "id": "exam-2013-2-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "tier": "applied",
      "type": "legacy",
      "reason": "sin α ∼ −x/2，题设范围内 α→0 且 α∼sin α，故 α/x→−1/2，选 C。"
    },
    {
      "id": "exam-2014-1-1",
      "topicId": "huali.math.c04.s07.t01",
      "tier": "applied",
      "type": "legacy",
      "reason": "只有 C 的 y−x=sin(1/x) 在无穷远趋零；四项在有限点附近都不发散。"
    },
    {
      "id": "exam-2026-1-1",
      "topicId": "huali.math.c10.s06.t01",
      "tier": "applied",
      "type": "legacy",
      "reason": "隐式方程对 x、y 分别求导，令 w=e^(y+az)，得到 zₓ=1/[a(1+w)]、zᵧ=−w/[a(1+w)]，相减得 1/a。"
    }
  ]
};
export function mathStageReferences(topic, bankHash, books) {
  if (bankHash !== reviewed.bankHash) return [];
  const entries = new Map(books.map(row => [row.id, row]));
  return reviewed.rows.filter(row => {
    if (row.topicId !== topic) return false;
    if (row.type === 'legacy') return /^exam-\d{4}-[123]-\d+$/.test(row.id);
    const record = entries.get(row.id);
    return record?.state === 'pending' && record.mathClassificationStatus === 'in_scope' &&
      record.topicId === topic && record.syllabusTopicIds.includes(topic);
  }).map(row => {
    if (row.type === 'legacy') {
      const [,year,track,number] = row.id.split('-');
      return {...row,path:'/legacy-exams/'+year+'-'+track+'/'+number,
        label:year+' 年 · '+['','数学一','数学二','数学三'][Number(track)]+' · 第 '+number+' 题'};
    }
    const original=entries.get(row.id);
    return {...row,path:'/practice/math/question/'+encodeURIComponent(row.id),
      label:({'ZY':'张宇1000题','LL':'李林880题','PE':'上海插班生真题','HUALI':'华理补充真题'})[original.source_bank]+' · '+(original.original_chapter || '')+' · 第 '+original.number+' 题'};
  });
}
