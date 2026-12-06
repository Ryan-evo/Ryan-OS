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
    },
    {
      "id": "ZY:ZY2027-M1-A-15-003",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 L[y]=y′+py；非齐次项不恒为零，由 L[λy₁+μy₂]=q、L[λy₁−μy₂]=0 得 λ+μ=1、λ−μ=0，选 A。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-023",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 u=eʸ>0，得 u′−u/x=1；(u/x)′=1/x，所以 y=ln[x(ln|x|+C)]，定义在 x≠0 且对数真数为正的连通区间。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-c-03",
      "topicId": "huali.math.c08.s01.t01",
      "tier": "core",
      "type": "bank",
      "reason": "令 u=ln y，对 u=Cx+x² 求导并消去 C，得 xu′−u=x²，对应 A。通解在 y>0、x≠0 的正则区间上理解。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-f-01",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "在非零解的正规区间把 x 当成 y 的函数：(x/y)′=(y+1)²/y²，故 x=y²+2y ln|y|−1+Cy；仅取 y≠0、原式分母非零的局部反解。"
    },
    {
      "id": "PE:sh-transfer-4884138efff949f5f2ec3801-q02",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "core",
      "type": "bank",
      "reason": "由阻力与速度成正比，v′=−kv，判定半分钟为半衰期。2 分钟等于四个半衰期，速度为 50 米/分钟。"
    },
    {
      "id": "PE:sh-transfer-ea5c9a7f460570d62c5e28f2-q03",
      "topicId": "huali.math.c06.s04.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "把定积分记为常数 A，则 f(x)=x−A。因 ∫₀^π cos t dt=0，分部积分得 A=∫₀^π t cos t dt=−2，故 f=x+2。"
    },
    {
      "id": "PE:sh-transfer-0df0ea02f2cc62543ec092a3-q03",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "被积函数 x ln(1+x²) 是连续奇函数，对称区间积分为 0。"
    },
    {
      "id": "PE:sh-transfer-924e5d2aec7dd6b9a37b28ee-q04",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "两项分别对 √f 与 √(xf)、√f 与 √((1−x)f) 用积分柯西不等式。用 ∫f=1 化为 ∫xf+∫(1−x)f=1。"
    },
    {
      "id": "PE:sh-transfer-e8b7832bd28fce00ec187505-q02",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "设 u=y²/x，代入得 u′=tan(u)/x，所以 (sin u)′=sin(u)/x，得 sin(y²/x)=Cx。不除 sin u，保留常值分支；只取原方程定义域内的解。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-005",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "所有实解有周期要求特征根为非零纯虚共轭。重零根有线性解，实根或非零实部也存在不周期解，故 a=0、b>0，选 D。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-007",
      "topicId": "huali.math.c08.s09.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "x 与 xe⁻²ˣ 各要求特征根 0、−2 至少为二重根，最低特征多项式 r²(r+2)²，展开与 D 一致。"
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
