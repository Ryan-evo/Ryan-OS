import { completionRefs } from './math-completion-index.mjs';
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
    },
    {
      "id": "PE:sh-transfer-e8b7832bd28fce00ec187505-q03",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 u=f+g、v=f−g，得到 u′=u、v′=−v，初值分别 −1、1，因此 fg=(u²−v²)/4=(e²ˣ−e⁻²ˣ)/4。"
    },
    {
      "id": "PE:sh-transfer-03103392922dce7ae3ca6280-q03",
      "topicId": "huali.math.c08.s09.t01",
      "tier": "core",
      "type": "bank",
      "reason": "通解的实特征根为 1，纯虚根为 ±2i，取 (r−1)(r²+4)，展开为 y‴−y″+4y′−4y=0。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-027",
      "topicId": "huali.math.c08.s09.t01",
      "tier": "core",
      "type": "bank",
      "reason": "实系数下 cos x 需要 ±i 成对，另有根 2。三阶特征式只能是 (r²+1)(r−2)，对应 B。"
    },
    {
      "id": "ZY:ZY2027-M1-A-00-013",
      "topicId": "huali.math.c01.s02.t01",
      "tier": "core",
      "type": "bank",
      "reason": "由 x₁,x₂∈(2,4) 得和、差的区间；函数差分解为 (x₁−x₂)(x₁+x₂−1)，第二因子在 (3,7)。"
    },
    {
      "id": "LL:ll880-2027-m1-ch05-b-c-05",
      "topicId": "huali.math.c02.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "在原点按导数定义除以 t。tan t/t→1，|ln(1+t)|/√(tan²t+ln²(1+t))→1/√2，故导数 √2。"
    },
    {
      "id": "PE:sh-transfer-0cffd02b73d280a9e687901c-q03",
      "topicId": "huali.math.c02.s01.t01",
      "tier": "core",
      "type": "bank",
      "reason": "解 x=0、y=1 得 t=0，此时 (x′,y′)=(1,1)，法线垂直于切向量，得 y−1=−x。"
    },
    {
      "id": "PE:sh-transfer-37b1ab878be9d4873046f1d6-q02",
      "topicId": "huali.math.c02.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "设切点横坐标 t，由过原点条件 f(t)=tf′(t) 得 t²+18t+45=0。两根 −3、−15，对应斜率 −1、−1/25。"
    },
    {
      "id": "PE:sh-transfer-d612c06562cc57be88a7ef83-q01",
      "topicId": "huali.math.c02.s01.t01",
      "tier": "core",
      "type": "bank",
      "reason": "t=0 对应 (1,0)，切向量是 (1,1)，故法线为 y=1−x。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-13",
      "topicId": "huali.math.c02.s03.t01.n01",
      "tier": "core",
      "type": "bank",
      "reason": "0≤xⁿ/(1+x)≤xⁿ，积分压在 0 与 1/(n+1) 之间。"
    },
    {
      "id": "PE:sh-transfer-2a4559f646c06825fe9c95a4-q02",
      "topicId": "huali.math.c02.s03.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "每 π 长度累积 2，整数段 nπ≤x≤(n+1)π 给 2n≤F≤2(n+1)。x>0 时用两组界夹 F/x，得 2/π。"
    },
    {
      "id": "ZY:ZY2027-M1-A-02-004",
      "topicId": "huali.math.c02.s03.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "均值不等式给 x₁≥√a，之后 xₙ₊₁−xₙ=(a−xₙ²)/(2xₙ)≤0。取单调有界的正极限得 L=√a。"
    },
    {
      "id": "ZY:ZY2027-M1-B-02-005",
      "topicId": "huali.math.c02.s03.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "T(x)=c(1+x)/(c+x) 递增且固定 √c，故 [0,√c] 不变；T(x)−x≥0。极限由 L²=c 得 √c。"
    },
    {
      "id": "LL:ll880-2027-m1-ch01-b-c-09",
      "topicId": "huali.math.c02.s04.t01.n02",
      "tier": "core",
      "type": "bank",
      "reason": "令 u=ln x 得 ln²x/x=u²/eᵘ→0；另 x/e^(x/2)→0，最终严格顺序 f<g<h。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-22",
      "topicId": "huali.math.c02.s07.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "假设至多一个内零点，∫f=0 排除定号，只可能在 c 唯一变号；(x−c)f 将定号且不恒零，和其积分 ∫xf−c∫f=0 矛盾。"
    },
    {
      "id": "LL:ll880-2027-m1-ch02-b-s-04",
      "topicId": "huali.math.c02.s09.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "用 x=r cosθ、y=r sinθ 求导。在 π/2，点为 (0,1)，方向为 (−1,1)，切线 x+y=1。"
    },
    {
      "id": "ZY:ZY2027-M1-A-04-015",
      "topicId": "huali.math.c02.s09.t01",
      "tier": "core",
      "type": "bank",
      "reason": "t=0 时点为 (0,1)，切向量 (2,1)，代入点斜式得 x−2y+2=0。"
    },
    {
      "id": "ZY:ZY2027-M1-B-04-014",
      "topicId": "huali.math.c02.s09.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "f=1+2x/(1−x+x²)。由乘回系数，倒数 x³ 项为 −1，故 f 的 x⁴ 系数 −2，四阶导 −48。"
    },
    {
      "id": "PE:sh-transfer-e18e5ab0fe1de70291a569d6-q01",
      "topicId": "huali.math.c03.s02.t02",
      "tier": "core",
      "type": "bank",
      "reason": "x=0 给 y=1；对 F(x,y)=0，Fₓ=−1、Fᵧ=3，所以 dy=dx/3。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-07",
      "topicId": "huali.math.c03.s09.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "对 0≤u≤2 一致展开根式到 x²，分子为 −x³/3+O(x⁵)，分母有理化后等价 x³，得 −1/3。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-t-s-04",
      "topicId": "huali.math.c03.s09.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "中点展开的一次项积分为 0，余项界为 1/24。周期时减去常值弦 f(0)，用二阶导界得误差 ≤x(1−x)/2，逐周期累加。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-s-11",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "对 f/x 求导并代初值。根条件 a=x²/(x−ln x)，右侧从 0 严格增至 ∞（导数与 x+1−2ln x 同号且正），故 a>0。"
    },
    {
      "id": "PE:sh-transfer-37253457b9a7d24b8f75b10b-q06",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 t=x/y>1，H(t)=ln t−2(t−1)/(t+1)，H(1)=0、H′=(t−1)²/[t(t+1)²]>0，移项得结论。"
    },
    {
      "id": "PE:sh-transfer-c307a93a45b697974854aa0f-q03",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "两边差 G 在 0 为 0，G′=ln(x+√(1+x²))>0，故正半轴 G>0。"
    },
    {
      "id": "PE:sh-transfer-c307a93a45b697974854aa0f-q05",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "对 H(x)=ln x−(x−1)/x，H(1)=0、H′=(x−1)/x²>0；再用 (x−1)/x>(x−1)/(x+1) 得严格不等式。"
    },
    {
      "id": "ZY:ZY2027-M1-B-06-018",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "除以负数 (eᵃ−1)(eᵇ−1)，A 等价于 h(a)<h(b)，h(t)=t/(1−e⁻ᵗ) 连续延拓且严格递增；C、D 可随 a、b 改变而翻转。"
    },
    {
      "id": "PE:sh-transfer-bf8ee380605cc0d61fb96b39-q05",
      "topicId": "huali.math.c04.s01.t02",
      "tier": "stretch",
      "type": "bank",
      "reason": "令 u=−y>0，配方得 6=u[(x−u/2)²+3u²/4]，故 u≤2，等号仅 x=1。隐微分检验唯一临界点；极小值 −2。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-c-05",
      "topicId": "huali.math.c04.s01.t03",
      "tier": "applied",
      "type": "bank",
      "reason": "非齐次线性性给 λ+μ=1。指数严格递增，底层 λ³+μ³=3(λ−1/2)²+1/4 在 λ=1/2 取最小。"
    },
    {
      "id": "ZY:ZY2027-M1-A-05-022",
      "topicId": "huali.math.c04.s07.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "在 x→±∞，e^(−1/x)=1−1/x+O(x⁻²)，乘 (4+5x) 得 5x−1+O(1/x)，故斜渐近线 y=5x−1。"
    },
    {
      "id": "ZY:ZY2027-M1-A-07-003",
      "topicId": "huali.math.c04.s08.t01",
      "tier": "core",
      "type": "bank",
      "reason": "对 V=(π/2)y² 求时间导数，代 V̇=1、y=1，得 ẏ=1/π 米/分钟。"
    },
    {
      "id": "ZY:ZY2027-M1-A-07-004",
      "topicId": "huali.math.c04.s08.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "闭圆柱 S=2πr²+2πrh。对 V、S 求导分别得 4rh−3r²=−100、2r+4h=40；只取正解 r=10、h=5。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-24",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "f(T−x)=f(x) 使一周期的一阶矩等于 T/2 倍周期积分；每段平移后累加 n²T/2，绝对余弦一周期积分 2 得 n²π。"
    },
    {
      "id": "PE:sh-transfer-3fdd88c19f32d84faa137692-q03",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "奇项 x³√(9−x²) 积分为零；偶项积分是半径 3 的半圆面积 9π/2。"
    },
    {
      "id": "PE:sh-transfer-6ea8a3b068336d8645f50af9-q01",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "设定积分为 A。积分 f=3x²−A−2 得 A=8−2A−4，故 A=4/3、f=3x²−10/3。"
    },
    {
      "id": "PE:sh-transfer-8bb94ab3d40fd3520d200320-q03",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "奇项 xcos x 抵消；偶项有理化成 2(1−√(1−x²))，利用单位半圆面积得 4−π。"
    },
    {
      "id": "PE:sh-transfer-a5bcb51365d5fcf2468ef55a-q03",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "对 I(t)=∫从 t 到 t+4 的 f 求导，周期性给 I′=0，I(t)=I(0)。"
    },
    {
      "id": "PE:sh-transfer-b14222f4435716b4cff3e253-q05",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "记 A=∫₀¹f，积分原等式得 A=1/2+2A，代回 f=x−1。"
    },
    {
      "id": "PE:sh-transfer-b2327f364ae6986a5f0b111f-q07",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "tan⁵x·x² 奇且区间内连续，积分为零；剩余 |x|³ 的积分为 1/2。"
    },
    {
      "id": "PE:sh-transfer-d34a27e35dee79117f415d38-q05",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "以 A=∫₁²f、B=∫₀¹f，分别积分 f=3x²+Ax+2B 得联立方程，解 A=10、B=−6。"
    },
    {
      "id": "PE:sh-transfer-d612c06562cc57be88a7ef83-q05",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "只考虑偶的 sin²x，将 x 与 −x 的权配对，权和为 1，故只积 0 到 π/2，值 π/4。"
    },
    {
      "id": "PE:sh-transfer-e0c28868cb6a3b255a6f8e04-q01",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "奇的 sin x 部分抵消，x²/(1+x²)=1−1/(1+x²)，在对称区间积分为 2−π/2。"
    },
    {
      "id": "ZY:ZY2027-M1-A-08-010",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "用 x=−1/2 得 f(1)=0，从而周期 1，A 的被积函数为奇，变上限积分为偶。用非零小振幅 sin(2πx) 判断其他选项不必然偶。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-f-16",
      "topicId": "huali.math.c05.s05.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "取含 −2 的分支 x<−1。验证 arcsin(1/x) 的导数为 1/(x√(x²−1))，再代初值求常数 π/6。"
    },
    {
      "id": "LL:ll880-2027-m1-ch02-s-c-22",
      "topicId": "huali.math.c05.s06.t01",
      "tier": "core",
      "type": "bank",
      "reason": "f(3)−f(1)=S₂、f(4)−f(3)=−S₃，所以 f(3)>f(4)>f(1)，选 C；题面文字已给足有向面积。"
    },
    {
      "id": "PE:sh-transfer-b2327f364ae6986a5f0b111f-q02",
      "topicId": "huali.math.c05.s06.t01",
      "tier": "core",
      "type": "bank",
      "reason": "在 1 处分段：前段积 x，后段积 x²，和 1/2+7/3=17/6。"
    },
    {
      "id": "PE:sh-transfer-0fc0dffa865adf3d919c0f74-q02",
      "topicId": "huali.math.c06.s03.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "把 x 换成 −x 后联立，得 f′=(x²+x)/(1+x²)。拆成 1+(x−1)/(1+x²) 积分，按 f(0)=0 定常数。"
    },
    {
      "id": "PE:sh-transfer-d34a27e35dee79117f415d38-q03",
      "topicId": "huali.math.c06.s03.t01.n02",
      "tier": "applied",
      "type": "bank",
      "reason": "设 D=3sin x+4cos x，25sin x=3D−4D′，在 D≠0 的连通区间积得 3x/25−4ln|D|/25+C。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-f-09",
      "topicId": "huali.math.c06.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "作 x=sinθ 得面积积分 ∫从 π/6 到 π/3 的 sin²θ=π/12，再除原区间长度。"
    },
    {
      "id": "PE:sh-transfer-3fdd88c19f32d84faa137692-q01",
      "topicId": "huali.math.c06.s04.t02",
      "tier": "core",
      "type": "bank",
      "reason": "负半轴被积式为零，正半轴是 2xeˣ，分部积分为 2(x−1)eˣ，带入 0、2。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-f-06",
      "topicId": "huali.math.c07.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "非零分支 r²=cos⁴θ+sin⁴θ；半倍积分 r² 一周得 3π/4。孤立原点不贡献面积。"
    },
    {
      "id": "ZY:ZY2027-M1-A-10-012",
      "topicId": "huali.math.c07.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "切点参数 t 满足 eᵗ−teᵗ=0 得 t=1，切线为 ex，封闭区域对 x 积 ∫₀¹(eˣ−ex)dx，正是 B。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-s-17",
      "topicId": "huali.math.c07.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "截面底边等于 1−x²，等边三角形面积 √3(1−x²)²/4。在 x∈[−1,1] 积分得 4√3/15。"
    },
    {
      "id": "PE:sh-transfer-e197e7fe3e1d33a5fb88f439-q03",
      "topicId": "huali.math.c07.s06.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "B 在内点 0 两侧与 1/x 同阶，反常积分发散，不能用柯西主值抵消；A、C、D 可分别用比较、换元、反正弦看出收敛。"
    },
    {
      "id": "PE:sh-transfer-b7db5dca19cc9fcf6e15b909-q02",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 F(x)=∫₀ˣf，换元把原等式化为 F′F=e²ˣ−1。积得 F²=e²ˣ−2x−1，取非负根。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-009",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "先求导得 −f(x)+∫₀ˣf=1，再求导得 f′=f；x=0 给 f(0)=−1，代回可核。"
    },
    {
      "id": "PE:sh-transfer-00935bcede51f5ea8169bcff-q02",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "原式为 (xy)′=sin x。由 y(π)=1 定 xy=−cos x+π−1，含 π 的区间为正半轴。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-001",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "core",
      "type": "bank",
      "reason": "左边正好为 d(xy)，积分后 xy=−cos x+C，代入 x=π 得 C=−1。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-006",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "在 cos y≠0 的正规区间令 u=sin y，得到 u′+u=x+1，解 u=x+Ce⁻ˣ；选满足 |u|<1 的连续分支。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-003",
      "topicId": "huali.math.c10.s05.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "沿对角线取 F(x)=f(x,x)，链式法则给 F′=fᵤ+fᵥ=x²。F(0)=1，再乘 e⁻²ˣ。主考复合函数微分，不必解线性方程。",
      "originalTopicId": "huali.math.c08.s03.t01"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-018",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "一周期的解乘子为 exp(−π(a+1/2))，所有解均以 π 为周期要求乘子为 1，得 a=−1/2。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-13",
      "topicId": "huali.math.c08.s04.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "写出 x 截距 x−y/y′，它小于 x，因而只能为 −√(x²+y²)。由此得 r′=1、r(0)=1，推出 y=√(2x+1)。"
    },
    {
      "id": "PE:sh-transfer-e8b7832bd28fce00ec187505-q01",
      "topicId": "huali.math.c08.s04.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "令 v=y/x 得 x(v−1)v′=v(1−2v)。对 (v−1/2)/v² 求导得到比例式；原式单独检验零解，C=0 已含 v=1/2。"
    },
    {
      "id": "PE:sh-transfer-e8b7832bd28fce00ec187505-q04",
      "topicId": "huali.math.c08.s04.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "令 v=y/x，非零解满足 x(v−1)v′=v，积分得 v−ln|v|=ln|x|+常数；恢复 e^(y/x)=Cy，另验 y≡0。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-038",
      "topicId": "huali.math.c08.s06.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "乘 y′ 得 (y′)²=y³+C，初值给 C=0 且取正分支，分离积分得到 y=4/x²（x<0）。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-f-09",
      "topicId": "huali.math.c08.s06.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 y=xv，方程简化为 x²v″+xv′=0，可按降阶处理。初值 v(1)=1、v′(1)=0，故 v≡1；主考可降阶，不必引入欧拉通式。",
      "originalTopicId": "huali.math.c08.s08.t01"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-s-03",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "对 Volterra 积分等式两次求导，得 f″+f=−cos x，初值 1、0。由共振特解得到 cos x−xsin x/2，代回可用零残差及零初值验证。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-f-10",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "f′=f(1−x) 再微分给 f″+f=0，f(0)=1、f′(0)=f(1)，解正弦系数 cos1/(1−sin1)，再核反射恒等式。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-02",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "按题给 x=sin t，复合函数的二阶导正好是 (1−x²)y″−xy′，于是 Y″+Y=0，恢复时取 0<x<1 的正余弦分支。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-03",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "按题给 t=e⁻ˣ，y″+y′=t²Y″，化为 Y″+Y=t。由 t→0 及 t=1 两条件分别确定常系数 1 和 −cot1。"
    },
    {
      "id": "PE:sh-transfer-00935bcede51f5ea8169bcff-q05",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "连续性许可两次求导；一次后积分项合为 −∫φ，二次得 φ″+φ=eˣ。由原式及一阶式给初值 1、1，再解出三项各半。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-031",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "用 t=e⁻ˣ 化 Y″+Y=t，通解 t+Acos t+Bsin t；指定点 t=π/2 给 B=0，剩 A 任意。"
    },
    {
      "id": "PE:sh-transfer-a3976467deab2c0f63673204-q03",
      "topicId": "huali.math.c09.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "过 x 轴的法向写成 (0,b,c)。与 y−x=0 的法向夹角余弦为 |b|/√[2(b²+c²)]，等于 1/2 得 b²=c²，两平面 y±z=0。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-009",
      "topicId": "huali.math.c10.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "固定 y，分 x>0、x<0 求导；x=0 且 y≠0 的差商发散，y=0 时函数沿 x 恒零。分支结论和参考一致。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-001",
      "topicId": "huali.math.c10.s02.t02",
      "tier": "core",
      "type": "bank",
      "reason": "在 (0,π) 内函数值为 −1，微分为 πdx，外层反正切导数为 1/2，得 πdx/2。"
    },
    {
      "id": "ZY:ZY2027-M1-A-17-009",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "core",
      "type": "bank",
      "reason": "梯度 (0,2) 与单位方向作点积，最大值即模长 2。"
    },
    {
      "id": "ZY:ZY2027-M1-A-17-010",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "对 x²e^(yz²) 分别偏导，在 (−1,0,1) 得梯度 (−2,1,0)，最小方向导数为 −√5。"
    },
    {
      "id": "ZY:ZY2027-M1-A-17-011",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "梯度 (2a,4b) 与给定单位方向同向且模长 10，即 10(1,2)/√5，比较分量求 a=b=√5。"
    },
    {
      "id": "ZY:ZY2027-M1-B-17-010",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "两单位方向是 (1,1)/√2、(0,−1)，由导数值给 f_x+f_y=4、f_y=3，所以模为 √10。"
    },
    {
      "id": "ZY:ZY2027-M1-B-17-011",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "core",
      "type": "bank",
      "reason": "梯度为 (y,x,−4z)，在指定点为 (1,1,8)，最大方向导数等于其模 √66。"
    },
    {
      "id": "ZY:ZY2027-M1-B-17-009",
      "topicId": "huali.math.c10.s04.t02",
      "tier": "core",
      "type": "bank",
      "reason": "逐项求偏导得 (2x∫₁ʸeᵗdt,x²eʸ,2)，代入 (1,1,2) 得 (0,e,2)。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-002",
      "topicId": "huali.math.c10.s05.t01",
      "tier": "core",
      "type": "bank",
      "reason": "链式法则给 f′ 项的系数分别为 sin x 和 −sin y，在 sin x sin y≠0 处组合后抵消，只余 y/sin x+x/sin y。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-003",
      "topicId": "huali.math.c10.s05.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "在实函数的自然开域 x>0，令 w=e^(y²ln x)，得 2xwₓ+ywᵧ=2y²w(1+ln x)；再对外部因子 y 用乘积法。"
    },
    {
      "id": "ZY:ZY2027-M1-B-17-004",
      "topicId": "huali.math.c10.s07.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "交线切向量垂直于两法向量 (2,4,6) 与 (1,1,1)，故平行于 (1,−2,1)，经过 (1,1,1)。"
    },
    {
      "id": "ZY:ZY2027-M1-B-13-024",
      "topicId": "huali.math.c10.s10.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "沿 y=x，|x| 足够小时指数比 |x| 小得多，两因子同号，原点为极小；沿 y=2e^(−1/x²) 乘积为负，平面上不是极小。"
    },
    {
      "id": "ZY:ZY2027-M1-B-14-014",
      "topicId": "huali.math.c11.s02.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "区域换序为 x∈[−1,1]、y∈[x,1]，先积 y 得 (1−|x|³)/3，再积分为 1/2。"
    },
    {
      "id": "ZY:ZY2027-M1-A-14-018",
      "topicId": "huali.math.c11.s02.t02",
      "tier": "stretch",
      "type": "bank",
      "reason": "极角 0 至 π/4，径向 0 至 2sinθ。雅可比约去 1/r，内积为 arcsin(sinθ)=θ，外积 π²/32；原点可截断取极限。"
    },
    {
      "id": "ZY:ZY2027-M1-B-14-020",
      "topicId": "huali.math.c11.s02.t02",
      "tier": "stretch",
      "type": "bank",
      "reason": "左片极角 π/2 至 3π/4、半径 0 至 2；右片极角 0 至 π/2、半径 2cosθ 至 2。乘 r 的雅可比后积分 r²，得 2π−16/9。"
    },
    {
      "id": "ZY:ZY2027-M1-B-12-004",
      "topicId": "huali.math.c11.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "设密度 kr。质量 kπa³/3，横坐标因对称为 0；x 轴矩 ka⁴/2，纵坐标 3a/(2π)。"
    },
    {
      "id": "ZY:ZY2027-M1-B-12-005",
      "topicId": "huali.math.c11.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "面积 e−e⁻¹。横矩为 ∫xeˣdx=2/e，纵矩为 ∫e²ˣdx/2=(e²−e⁻²)/4，各除面积。"
    },
    {
      "id": "PE:sh-transfer-ef2acd517f1913fe31de722c-q01",
      "topicId": "huali.math.c02.s03.t01.n01",
      "tier": "applied",
      "type": "bank",
      "reason": "先证 f′>0、f≥1，故 f′≤1/(1+x²)；积分所得上界有界，单调收敛且极限至多 1+π/4。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-005",
      "topicId": "huali.math.c02.s03.t01.n02",
      "tier": "stretch",
      "type": "bank",
      "reason": "初值及方程给 y(0)=y′(0)=0，故 y=o(x)、y′∼x²。积分得 y∼x³/3，右侧为正，遂 xln y→0。"
    },
    {
      "id": "PE:sh-transfer-aafd32670a0fa8000b9bf7c0-q03",
      "topicId": "huali.math.c02.s04.t01.n03",
      "tier": "core",
      "type": "bank",
      "reason": "将立方差有理化，与 x² 的比值趋于 −a/3。令比值为 1 得 a=−3。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-c-13",
      "topicId": "huali.math.c02.s04.t01.n04",
      "tier": "applied",
      "type": "bank",
      "reason": "参数趋零时 x∼2t，y=1−cos t∼t²/2，故 y/x²→1/8。同阶非等价。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-c-11",
      "topicId": "huali.math.c02.s04.t01.n04",
      "tier": "applied",
      "type": "bank",
      "reason": "由 f(t)=6t+o(t) 得 ∫₀ᵘf∼3u²，代入两个上限后比值为 1/9。"
    },
    {
      "id": "ZY:ZY2027-M1-A-06-002",
      "topicId": "huali.math.c04.s01.t03",
      "tier": "core",
      "type": "bank",
      "reason": "g(x)=x−e ln x 在 (0,1] 严格递减，最小在 1 取值 1。主考区间最值而非闭区间存在定理。",
      "originalTopicId": "huali.math.c02.s07.t01"
    },
    {
      "id": "PE:sh-transfer-29d98e030bcba0d020db9755-q03",
      "topicId": "huali.math.c02.s09.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "设 u=x+3≠0，数列极限先化成 e^(1/u)。两次求导得 e^(1/u)(2/u³+1/u⁴)。"
    },
    {
      "id": "PE:sh-transfer-571f9bda368fa8074286d0ca-q03",
      "topicId": "huali.math.c02.s09.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "y>0。隐式一次导给 y′=2x³H(y)，H(y)=y/(1+y²)；再用乘积和链式法，H′=(1−y²)/(1+y²)²。"
    },
    {
      "id": "ZY:ZY2027-M1-A-03-009",
      "topicId": "huali.math.c03.s01.t01",
      "tier": "core",
      "type": "bank",
      "reason": "可导性给 Δf(1)−df(1)=o(Δx)，除以 Δx 后趋零。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-23",
      "topicId": "huali.math.c03.s05.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "G(x)=x∫ₓ¹f 在端点均为 0，罗尔定理给 G′=0。H=xf−∫ₓ¹f 的导数为 2f+xf′>0，故唯一。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-c-12",
      "topicId": "huali.math.c03.s09.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "有限非零极限迫使 题设分子在 x=0 为 0，非负被积函数仅在 0 为零故 b=0。分子 ∼x³/3，需 a=1，得 c=−2。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-11",
      "topicId": "huali.math.c03.s09.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "基点隐式微分得 f(0)=0、f′(0)=1/2；令 h=√(x−1)，积分为 h/4+o(h)，因子等价于 1/h。"
    },
    {
      "id": "PE:sh-transfer-1f2000c6a6790ef2588b325a-q02",
      "topicId": "huali.math.c03.s09.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "分子有理化得到 x⁴/8 的主项；分母两因子分别等价于 −3x²/2 与 −x²，得 1/12。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-c-09",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "F=∫₀ˣf 满足 F′>F。e⁻ˣF 从 0 递增，F>0 后 F′>0，积分顺序随上限递增。"
    },
    {
      "id": "PE:sh-transfer-ea5c9a7f460570d62c5e28f2-q01",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "设 R=eˣ/x²，负半轴单调增且值域为正实，正半轴在 x=2 取最小 e²/4，两端均趋正无穷。"
    },
    {
      "id": "ZY:ZY2027-M1-B-05-009",
      "topicId": "huali.math.c04.s01.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "f″(0)>0 且 f′(0)=0 迫 f′(x)/x>0 在近邻成立，左侧 f′<0。其余用 x²、x³、x+x²sin(1/x²) 等反例排除。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-08",
      "topicId": "huali.math.c04.s01.t02",
      "tier": "stretch",
      "type": "bank",
      "reason": "换 u=t²−x² 后求导得 f(u)=(1+u)/(1−u)²；导数 (u+3)/(1−u)³。内点最小 −1/8，端点 0 为全局最大 1。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-38",
      "topicId": "huali.math.c04.s01.t03",
      "tier": "applied",
      "type": "bank",
      "reason": "u=ln x 换元得 S=(ln2)^(−a)/a，写作 e^(ca)/a，c=−lnln2>0。导数在 a=1/c 变号，最小 ec。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-s-09",
      "topicId": "huali.math.c04.s01.t03",
      "tier": "stretch",
      "type": "bank",
      "reason": "截距关系给 y+√(x²+y²)=1/2，曲线 y=1/4−x²。横坐标 s 的切线截出三角面积 (1/4+s²)²/(4s)，减去固定的曲线下面积 1/12 后在 s=1/(2√3) 最小。"
    },
    {
      "id": "PE:sh-transfer-e197e7fe3e1d33a5fb88f439-q04",
      "topicId": "huali.math.c04.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "严格凸函数图像低于弦且中点低于端点平均，右端函数值因递降也低于平均，因此端点梯形最大。"
    },
    {
      "id": "ZY:ZY2027-M1-B-06-020",
      "topicId": "huali.math.c04.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "在含 0 的连通二阶可导区间，极限与连续性给 f(0)=0、f′(0)=1；严格凹图形不高于该点切线。"
    },
    {
      "id": "ZY:ZY2027-M1-A-05-023",
      "topicId": "huali.math.c04.s07.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "根式展开为 |x|(1−2/x+O(x⁻²))，两侧斜线分别 x−3、−x+3；x→0⁻ 发散另有竖线 x=0，共三条。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-c-08",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "递减给端点右值低于积分平均；严格凸给曲线低于弦，积分小于梯形。得 N<M<P。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-s-07",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "四问都先拆区间。I 用常值 2 减中央缺口；II 在 0 拆绝对值；III 在 y 拆得到 2eʸ−ye−(y+2)/e；IV 化为 |sin(x/2)−cos(x/2)| 再积分。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-034",
      "topicId": "huali.math.c05.s04.t01.n01",
      "tier": "stretch",
      "type": "bank",
      "reason": "对 s 在 1 求导得 tf(t)=∫₁ᵗf+t+1−ln t，再对 t 求导得 f′=1/t−1/t²；代 f(1)=2 并回代原恒等式。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-10",
      "topicId": "huali.math.c06.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "令 t=xu，对 x<0 也保留有向积分换元符号。化为 ∫₀²|1−u|sin(xu)/x du，一致极限后分段积为 1。"
    },
    {
      "id": "ZY:ZY2027-M1-A-09-034",
      "topicId": "huali.math.c06.s04.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "由 y′ 得 y 在 0 附近至多对数增长，故 xy→0；分部积分后为负的四分之一单位圆面积 −π/4。"
    },
    {
      "id": "ZY:ZY2027-M1-B-09-005",
      "topicId": "huali.math.c07.s05.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "相邻区间部分和恰拼为一个反常积分。令 u=√x 后分部积分 ∫₁∞2u e^(−u ln2)du，得 1/ln2+1/(ln2)²。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-f-04",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "对积分上限微分后 (f²)′=2x(x²+1)，由初值积分得到 f²=(x²+1)²/2；无零点，取初值决定的正支并回代。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-f-02",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "对给定指数极限取对数，化为 sin x·f′/f=sin x/x−cos x；积分及右端初值给 x/sin x。"
    },
    {
      "id": "PE:sh-transfer-0749f92cce0f1df13c60b2a6-q01",
      "topicId": "huali.math.c08.s02.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "先分部积分把 f′ 项化成 ∫₀ˣ2tf(t)dt，再求导得 f′=2x(f+1)，f(0)=0 给 e^(x²)−1。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-s-10",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "面积等于 ∫₀ˣy(t)dt−xy/2。求导得 y−xy′=4x，边值定出 x(1−4ln x)，x→0 连续补 0。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-007",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "用因子 e^(−1/x)，初值得 y=e^(1/x)(2x−1)。在 x→+∞ 展开后斜渐近线 y=2x+1。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-011",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "正规式的积分因子为 x⁻²；通解 Cx²−ln x/2，初值 C=1/4。积分后除长度 e−1 得 (e³−7)/[12(e−1)]。"
    },
    {
      "id": "ZY:ZY2027-M1-A-15-012",
      "topicId": "huali.math.c08.s03.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "纵截距 y−xy′=x，故 (y/x)′=−1/x，解 y=−xln x。在 (0,1) 曲线非负，积分面积 1/4。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-16",
      "topicId": "huali.math.c08.s06.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "弧长等于斜率，求导给 y″=√(1+y′²)，初值定 y=cosh x；弧长差是 sinh(ln3)−sinh(ln2)=7/12。"
    },
    {
      "id": "ZY:ZY2027-M1-B-13-006",
      "topicId": "huali.math.c08.s06.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "在 u=y/x>0 令 u 为组合变量，二阶偏导和化为 x⁻²[(1+u²)f″+2uf′]，积分得 f=C₁ arctan u+C₂。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-035",
      "topicId": "huali.math.c08.s06.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "近原点取 θ=π/4 的连续倾角分支。θ′=y′=tanθ，于是 (sinθ)′=sinθ，恢复 y=arcsin(eˣ/√2)−π/4，含原点的正规区间 x<ln√2。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-036",
      "topicId": "huali.math.c08.s06.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "前半求解弧长方程得 cosh x；后问形心用 ∫x cosh x 与 (1/2)∫cosh²x 分别做矩，除面积 3/4。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-06",
      "topicId": "huali.math.c08.s08.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "求导后 f″+f=1 且 f(0)=f′(0)=1，得 f=1+sin x。被积式为 (e⁻ˣf)′，端点差 2e^(−π/2)−1。"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-028",
      "topicId": "huali.math.c08.s09.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "特征根 0 二重、±1 各一次。展开通解并令零、一、二次项消失，三次系数为1，得 −6x+3eˣ−3e⁻ˣ。"
    },
    {
      "id": "PE:sh-transfer-6fa5c49fd306dc556528df03-q05",
      "topicId": "huali.math.c09.s03.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "取同时含原直线方向与投影面法向的辅助平面，叉积法向 (14,5,−3)，过 (2,−1,5)；与投影面联立即正投影。"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-05",
      "topicId": "huali.math.c10.s02.t02",
      "tier": "stretch",
      "type": "bank",
      "reason": "全微分的一致性给 x²f″−2xf′+2f=0，用 f=xv 降阶，含 x=1 的支给 f=x²；C² 跨零后同式，代回得 u=−2x³y+C。"
    },
    {
      "id": "ZY:ZY2027-M1-B-17-008",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "反定位由 eʸ+y=1 得唯一 y=0、x=1；链式方程给梯度 (1,1)，最大方向导数 √2。"
    },
    {
      "id": "ZY:ZY2027-M1-B-17-012",
      "topicId": "huali.math.c10.s04.t02",
      "tier": "core",
      "type": "bank",
      "reason": "最小单位方向导数 a=−|∇f|。固定长度向量与梯度同向时点积最大，值 −a√(b²+c²)。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-011",
      "topicId": "huali.math.c10.s06.t01",
      "tier": "core",
      "type": "bank",
      "reason": "正规条件 1−φ′≠0，隐式得 uₓ=P(x)/(1−φ′)、uᵧ=−P(y)/(1−φ′)，乘 f′ 后交叉抵消。"
    },
    {
      "id": "ZY:ZY2027-M1-B-13-014",
      "topicId": "huali.math.c10.s06.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "在 (0,0) 给 z=1，线性化为 dx−dy+e⁻¹dz=0，得 dz=−e dx+e dy。"
    },
    {
      "id": "ZY:ZY2027-M1-B-13-021",
      "topicId": "huali.math.c10.s06.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "在 x=0 给 y=0；eᶻ−z ln z 严格增，确定 z=1。两式分别求导得 y′=−1、z′=e/(e−1)，链式得 u′=e²/(e−1)。"
    },
    {
      "id": "PE:sh-transfer-4884138efff949f5f2ec3801-q03",
      "topicId": "huali.math.c10.s08.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "用过给定直线的平面族 λ(x+2z−7)+μ(x+4y+6z−21)=0。椭球上法向线性型的最大绝对值平方与常数平方相等化为 λμ=0，得两切平面。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-005",
      "topicId": "huali.math.c10.s09.t01",
      "tier": "core",
      "type": "bank",
      "reason": "令 s=x−y，积分等于 eˢ−s−1；对 x 和 y 各求二阶导，两个结果均是 eˢ。"
    },
    {
      "id": "ZY:ZY2027-M1-B-13-032",
      "topicId": "huali.math.c10.s11.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "以 A=a²、B=b²，圆在 y=3/2 处迫 (3/4)/A+(9/4)/B≤1，从而 AB≥27/4；检查 A=3/2、B=9/2 在所有截面包含圆并取等。"
    },
    {
      "id": "ZY:ZY2027-M1-A-17-012",
      "topicId": "huali.math.c10.s11.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "先得 g=|(x+2,y+1)|；在半径 √5 的圆上用三角不等式得 2√5，同向点 (2,1) 取到。主考条件极值，无须限定乘子法。",
      "originalTopicId": "huali.math.c10.s11.t02"
    },
    {
      "id": "ZY:ZY2027-M1-B-14-004",
      "topicId": "huali.math.c11.s02.t01.n01",
      "tier": "stretch",
      "type": "bank",
      "reason": "积分原式，三角区换序并令 u=y−x，得到 ∫₀¹f(y)∫₀ʸf(u)du dy=1/8，加上反向积分符号，解得 a=−4。"
    },
    {
      "id": "PE:sh-transfer-aafd32670a0fa8000b9bf7c0-q01",
      "topicId": "huali.math.c02.s09.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "设 h=g−e⁻ˣ 则 h(0)=h′(0)=0。用 f=∫₀¹h′(tx)dt 表示，f′=∫₀¹t h″(tx)dt 连续且在0为 h″(0)/2。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-s-10",
      "topicId": "huali.math.c04.s01.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "在 (0,π/2) 分段后 f′=1−2cos x，外侧斜率分别 −1、1，故 π/3 唯一极小；代入内段表达式得 1+π/3−√3。"
    },
    {
      "id": "PE:sh-transfer-b9587a7f79d37aa6de9c5d83-q01",
      "topicId": "huali.math.c07.s04.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "用极坐标求面积得 16+6π；绕极轴旋转的体积按壳元 2πy dA 得 (128π/3)∫₀^(π/2)sinθ(1+cosθ)³dθ=160π。"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-b-c-07",
      "topicId": "huali.math.c07.s05.t01",
      "tier": "applied",
      "type": "bank",
      "reason": "将有限求和拼为从 1 至 n+1 的广义积分。u=√(x−1) 时变成 2∫₀^√n du/(1+u²)，极限 π。"
    },
    {
      "id": "ZY:ZY2027-M1-A-17-001",
      "topicId": "huali.math.c10.s02.t02",
      "tier": "applied",
      "type": "bank",
      "reason": "可微性给 f=x−y+o(r)，法向点积抵消两项，分子是 o(r)，分母 ∼r，极限 0。"
    },
    {
      "id": "ZY:ZY2027-M1-A-13-014",
      "topicId": "huali.math.c10.s05.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "令沿同尺度微分，y/x 不变且 xy 二次齐次，得 f(t)=tln t/2；随后在 (0,1) 作面积积分和圆片体积积分。"
    },
    {
      "id": "ZY:ZY2027-M1-A-17-013",
      "topicId": "huali.math.c10.s10.t01",
      "tier": "stretch",
      "type": "bank",
      "reason": "由 zᵧ=f 恢复 z=yf+C(x)，代另一偏导得 C 为常数及 f′+f=e⁻ˣ，得 z=y(x+1)e⁻ˣ+C。唯一驻点两侧乘积正负均有。"
    },
    {
      "id": "exam-2025-1-11",
      "topicId": "huali.math.c02.s04.t01.n03",
      "tier": "applied",
      "type": "legacy",
      "reason": "x^x−1=e^(x ln x)−1∼x ln x，分母 ln x·ln(1−x)∼−x ln x，故 −1。"
    },
    {
      "id": "exam-2025-1-13",
      "topicId": "huali.math.c10.s04.t01",
      "tier": "core",
      "type": "legacy",
      "reason": "在 (1,1,1) 梯度为 (1,2,3)，方向向量长度为 3，点积为 3，方向导数为 1。"
    },
    {
      "id": "exam-2026-2-1",
      "topicId": "huali.math.c02.s04.t01.n03",
      "tier": "applied",
      "type": "legacy",
      "reason": "arcsin x=x+O(x³)，立方根差∼x²/3。一次项消去，二次系数为 1/3，故 b=−1、a=1/3，选 A。"
    },
    {
      "id": "exam-2026-3-11",
      "topicId": "huali.math.c05.s03.t01",
      "tier": "core",
      "type": "legacy",
      "reason": "令 t=x−1/2，积分区间对称，被积函数变为奇函数 t(t²−1/4)，所以积分为 0。"
    },
    {
      "id": "exam-2026-3-12",
      "topicId": "huali.math.c03.s09.t01",
      "tier": "applied",
      "type": "legacy",
      "reason": "合并为 [√(1+x²)−cos x]/(x sin x)，分子 x²+O(x⁴)、分母∼x²，极限 1。"
    },
    {
      "id": "exam-2025-1-4",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "0≤y≤4 时，不等式 x²≥4−y 将横截面拆成左右对称的两个区间；f 无对称假设，不能乘2代替两段，选 A。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-2-7",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "全域积分等于对角线下三角形积分的 2 倍。2n 网格小格面积 1/(4n²)，乘2为 1/(2n²)，故 D；反对角线 x+y=1 并不因 f(x,y)=f(y,x) 得到同样关系。",
      "tier": "stretch"
    },
    {
      "id": "exam-2026-2-11",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "x→0⁺ 时与 x^(1−p) 等价，要求 p<2；x→∞ 时与 (π/2)x^(−p−1) 等价，要求 p>0。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-2-12",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "写成 [sin x−ln(1+x)]/(x sin x)，分子 x²/2+O(x³)，分母∼x²，取 1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-3-1",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "x→0⁺ 时 xe^(1/x)→∞，所以 x=0 是铅直渐近线；正负无穷远 y=x+1+O(1/x)，没有水平渐近线，选 C。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-1-3",
      "topicId": "huali.math.c04.s04.t01",
      "type": "legacy",
      "reason": "按本卷凹为下凸的约定，三弦斜率不等式给固定右端点的割线斜率不减。A 可单改 f(0) 反驳，其逆也不成立。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-1-13",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "用 (d/dt)(y′ₜ/x′ₜ)/x′ₜ。t=π/4 时 x′ₜ=2、x″ₜ=0、y″ₜ=−√2/2，故二阶导 −√2/8。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-1-14",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "对 ln(1+x)/x² 分部积分，边界贡献 ln2；余项为 ∫₁∞dx/[x(1+x)]=ln2。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-1-17",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点 (0,0) 与 (−2,0)。前者沿两坐标轴异号；后者 Hessian 对角元 −4e⁻²、−2e⁻²，为极大 8e⁻²。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-1-18",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "u=xy，混偏相等给 (f/u)′=(f″/u)′，初值定 f″−f=−u，常系数方程通解代初值得 u+e^(1−u)−e^(u−1)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2026-1-20",
      "topicId": "huali.math.c03.s05.t01",
      "type": "legacy",
      "reason": "严格递增令 f(t)>f(−t)，故 a>0。F 在 −1、0、1 处均为 0，两次对相邻区间用罗尔，再对 F′ 用一次。",
      "tier": "stretch"
    },
    {
      "id": "exam-2026-2-2",
      "topicId": "huali.math.c08.s07.t01",
      "type": "legacy",
      "reason": "非齐次线性算子给 2λ+μ=1、λ−2μ=0，得 λ=2/5、μ=1/5。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-2-6",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "f(1)=0，且链式求 f′(1)=3e/2，反函数导数为其倒数 2/(3e)，选 B。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-2-13",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "隐微分给 y′(0)=−√3、y″(0)=2，曲率半径 (1+y′²)^(3/2)/|y″|=4。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-2-14",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "x=1 时内点为 (0,0)，内层导数向量 (1,−π)，与 (π,3) 点积得 −2π。",
      "tier": "core"
    },
    {
      "id": "exam-2026-2-15",
      "topicId": "huali.math.c05.s06.t01",
      "type": "legacy",
      "reason": "反导数为 (2+x)ln(2+x)−(2+x)，端点差除区间长度 2，得 3ln2−1。",
      "tier": "core"
    },
    {
      "id": "exam-2026-2-17",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "角度 π/4 至 3π/4、半径 0 至 √2；角积分 √2，径向 ∫r²sin r 分部积分，得到 4sin√2−2√2。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-2-18",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "x≠0 时换 u=xt 得 f=(1/x)∫₀^(x³)g，求导得两项，均为 O(|x|)；f(0)=0、f(x)=O(x²)，所以 f′(0)=0 且导数连续。",
      "tier": "stretch"
    },
    {
      "id": "exam-2026-2-20",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "二阶导变号得 M=(1/√3,3/4)。线段和曲线两段分别作圆片积分，尾段为广义积分，得 π²/6−√3π/16。",
      "tier": "stretch"
    },
    {
      "id": "exam-2026-2-21",
      "topicId": "huali.math.c08.s06.t01",
      "type": "legacy",
      "reason": "令 v=y′/x²，方程化为 v′=v²，v(3)=−1，故 y′=−x²/(x−2)。积分并代 y(3)=1/2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2026-3-4",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "在题设的连续购入、以可微持仓描述的口径下，总成本为 ∫p(t)q′(t)dt，除净购入份额 q(T)−q(0)，是积分加权平均。",
      "tier": "applied"
    },
    {
      "id": "exam-2026-3-14",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "通解为 C₁+C₂e²ˣ−eˣ，代 y(0)=1、y′(0)=1 得两常数均为 1。",
      "tier": "core"
    },
    {
      "id": "exam-2026-3-20",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "矩形区域先积 y，变成 ∫₀¹[1/√(1+x²)−1/√(2+x²)]dx，取对数反导得参考值。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-1-1",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "f′=e^(x²)sin x 由负转正；g 是解析函数且 g=x³+O(x⁵)，故 g″=6x+O(x³) 变号，选 B。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-1-3",
      "topicId": "huali.math.c02.s03.t01.n01",
      "type": "legacy",
      "reason": "若 f→L，将 ∫(f−L)/x 拆固定首段和 ε 控制的尾段，得平均值也趋 L。逆无效，sin x 给反例。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-1-17",
      "topicId": "huali.math.c06.s03.t01.n01",
      "type": "legacy",
      "reason": "被积式分为 [1/(x+1)+(−x+3)/(x²−2x+2)]/5。配凑后二次式对数项和反正切项给 3ln2/10+π/10。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-1-18",
      "topicId": "huali.math.c08.s06.t01",
      "type": "legacy",
      "reason": "代入题给 g=f(x/y) 后得 u²f″+uf′=1，即 (uf′)′=1/u。积分并用 f(1)=1、f′(1)=2 定常数。",
      "tier": "stretch"
    },
    {
      "id": "exam-2025-2-1",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "关于 z 的系数 1+1/z 非零，分别对变上、下限求导再相加，得到 z/(1+z)·(e⁻ˣ²−e⁻ʸ²)。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-3",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "所有基解广义积分收敛当且仅当两特征根实部均负，相当于根和 2a<0、根积 a+2>0，得 −2<a<0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2025-2-7",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "前三式由分子趋零限定 f(0) 符号或值。带 |f| 的差商在 f(0)=0 时左右符号相反，极限只能为 0；非零时邻域符号恒定，四条均成立。",
      "tier": "stretch"
    },
    {
      "id": "exam-2025-2-11",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "要求区间内无极点，a>−2。拆成 1/x−2/(2x+a)，积分为 ln(1+a/2)，等于 ln2 得 a=2。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-12",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "在正负无穷远均可写成 x(1−3/x+1/x³)^(1/3)=x−1+O(1/x)，有限点无发散。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-13",
      "topicId": "huali.math.c05.s01.t01",
      "type": "legacy",
      "reason": "化为 t ln t 的等分黎曼和，t=0 连续补 0；∫₀¹tln t dt=−1/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-14",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "t=0 给 y=1、x′ₜ=2；微分积分上限等式得 e⁻¹y′ₜ=2，故 dy/dx=e。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-15",
      "topicId": "huali.math.c08.s04.t01",
      "type": "legacy",
      "reason": "原式是一次齐次系数，也可直接识别为 d(2xy−3x²/2−5y²/2)。代初值定常数，1 附近 2x−5y≠0 可确定正规支。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-18",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "分母 ln(1−x²)=−x²+o(x²)，指数为 1+2x+2x²+o(x²)，推出 f(x)=2+5x+o(x)，用连续性定 f(0)=2 后得导数 5。",
      "tier": "stretch"
    },
    {
      "id": "exam-2025-2-19",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "先从 fₓ 积分，再由 fᵧ 定 y 项，得 (y+2−x²)e⁻ʸ。驻点只有 (0,−1)，两方向二阶偏导均负，极大值 e。",
      "tier": "applied"
    },
    {
      "id": "exam-2025-2-20",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "两圆交域据 θ=π/4 对称折半，r≤4sinθ 的半片上积 r³(1−sin2θ)，两倍结果 12π−112/3。",
      "tier": "stretch"
    },
    {
      "id": "exam-2025-3-1",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "将四项各与 x 作比，分别趋于 −1、1/2、1、1/2，选 C。",
      "tier": "core"
    },
    {
      "id": "exam-2025-3-4",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "三角域 0≤x≤y≤1，换序后先对 y 从 x 积到1，得 ∫₀¹(1−x)f(x)dx，选 D。",
      "tier": "core"
    },
    {
      "id": "exam-2025-3-11",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "反解得 g(t)=3(e^(2t)−1)/(e^(2t)+1)，两端极限分别为 ±3。",
      "tier": "core"
    },
    {
      "id": "exam-2025-3-13",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "在 x>0 有 (y/x)′=−eˣ，初值使积分常数为0，故 y=−xeˣ。",
      "tier": "core"
    },
    {
      "id": "exam-2025-3-14",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "令 J=∫ᵧˣe⁻ᵗ²dt，点上 z=1、(xJ)ₓ=e⁻¹、(xJ)ₓₓ=0；两次隐微分得 zₓ=e⁻¹/2，zₓₓ=zₓ²/2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2025-3-19",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "固定 x∈[0,1]，y∈[x²,√x]。区域关于 y=x 对称，展开后的 2(x−y) 积分为0，其余按幂积分得 71/210。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-1-1",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "两处被积函数皆为偶函数，从0起积得到奇函数；后一积分的上限 sin x 也为奇函数。",
      "tier": "core"
    },
    {
      "id": "exam-2024-1-4",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "可导保证 f(0)=lim f=0，故 f(x)/x 恰是差商，选 B；A、C 均可单改 f(0) 推翻。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-1-11",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "指数的对数为 sin x·ln(1+ax²)=ax³+o(x³)，还原指数后系数仍 a，故 a=6。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-1-12",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "内向量一阶导在0为0，高阶链式法则只剩梯度与内二阶导 (−1,2) 点积，得 5。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-1-14",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "令 u=x+y，u′=1+1/u²，故 dx/du=u²/(1+u²)。积分与初值给 y=arctan(x+y)−π/4，取含 (1,0) 的正规支。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-1-17",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "先积 x 得 √(1+y²)−1，再对 y 在 [−1,1] 积分，得 ln(1+√2)+√2−2。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-1-18",
      "topicId": "huali.math.c10.s10.t02",
      "type": "legacy",
      "reason": "切平面 x+y+z=3。设 s=x+y∈[0,3]，xy∈[0,s²/4]，夹 f 于 s³/4−s²+3 与 s³−s²+3，分别求可取到的极值。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-1",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "对数极限在 x=1 为1，两侧原函数均趋 e，是唯一第一类间断；x=0、2 至少一侧发散。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-2",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "原极限等于 2f′(2)，对应 t=1，参数求导 f′(2)=2e/3。",
      "tier": "core"
    },
    {
      "id": "exam-2024-2-3",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "sin(t³) 为奇函数，从0积分为偶函数，代入奇函数 sin x 仍为偶；再从0积分，g 为奇。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-2-4",
      "topicId": "huali.math.c02.s03.t01.n01",
      "type": "legacy",
      "reason": "eᵘ−e⁻ᵘ 是有连续反函数的双射；若其像数列收敛，则原数列也收敛。其余复合可取不同点同值作反例。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-2-5",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "绝对值 ≤x²+y² 给零微分；沿 x=y=(2πn)^(−1/2) 余弦为1，偏导的高阶项发散，故偏导不连续。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-6",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "改按 y 先定，y∈[1/2,1]，x 从 π/6 到 arcsin y，选 A。",
      "tier": "core"
    },
    {
      "id": "exam-2024-2-7",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "只有(2)由尾部比较 x⁻ᵖ成立；(1)反例 1/(1+x)；(3)用 1/[(x+e)ln²(x+e)] 反驳。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-11",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "取参数 (t²,t)，在原点曲率2，法向沿 x 正方向，圆心 (1/2,0)、半径 1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-2-12",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点是 (1,1)、(2,1)。前者 Hessian 负定，后者两主方向异号。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-2-14",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "x²项五次导为零；莱布尼茨公式给 (x²+10x+20)eˣ，在1为31e。",
      "tier": "core"
    },
    {
      "id": "exam-2024-2-15",
      "topicId": "huali.math.c05.s06.t01",
      "type": "legacy",
      "reason": "平均速度为 [9/2+2k/π]/3，令其等于5/2得 k=3π/2。",
      "tier": "core"
    },
    {
      "id": "exam-2024-2-17",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "区域关于交换 x,y 对称，x−y 部分抵消；取 u=xy、v=y/x，区域为 [1/3,3]²，雅可比为 1/(2v)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-18",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "题已给 x=eᵗ，化为 Y″−9Y=0，初值得 y=2x³；再以 u=4−x² 换元求尾问。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-19",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "圆片法得 V=π∫ₜ²ᵗx e⁻²ˣdx。对两端求导得到符号由 4e⁻²ᵗ−1 决定，在 ln2 取最大。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-2-20",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "把二阶链式展开后，纯偏导项抵消，只余 25fᵤᵥ；两次积分并用两条轴上的条件固定任意函数。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-3-1",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "绝对值小于1时函数等于1+x，绝对值大于等于1时为0；在1跳跃，在−1连续。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-3-2",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "|sin x| 以 π 为周期且每周期积分2；整数 k 含负数时按有向积分得到 2k。",
      "tier": "core"
    },
    {
      "id": "exam-2024-3-11",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "被积函数 ∼t²/2，定向积分后 ∼x³/6，故 k=3。",
      "tier": "core"
    },
    {
      "id": "exam-2024-3-12",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "拆成 1/(x²−1)−1/(x²+4)，分别用对数和反正切，得 ln3/2−π/8。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-3-14",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "利润分段是 20Q−Q²/2−150 与 30Q−Q²−150，前段顶点 Q=20，后段递减，最大50。",
      "tier": "applied"
    },
    {
      "id": "exam-2024-3-18",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "基点 z=−1，一阶隐导为 zₓ=−1、zᵧ=ln2；二阶隐导分别 −1 和 −2ln2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2024-3-19",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "S′=2·2te⁻⁴ᵗ−te⁻²ᵗ，因子给 t=ln2 取峰值，积分代入得参考。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-1-2",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "所有解在整实轴有界，排除实部非零的根和产生 x 项的重根；只剩非零纯虚共轭根，a=0 且 b>0。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-1-3",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "正侧 t=x/3、负侧 t=x，f′ 两侧均趋零，但 f′(x)/x 分别趋 2/9 和 −2，二阶导不存在。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-1-11",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "展开 f 的一次系数 a+1 须为0，二次系数 b−1/2 须等于 g 的 3/2，故 a=−1、b=2，积 −2。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-1-12",
      "topicId": "huali.math.c10.s08.t01",
      "type": "legacy",
      "reason": "在原点处 z=0、偏导为 1 和2，切平面 z=x+2y。",
      "tier": "core"
    },
    {
      "id": "exam-2023-1-14",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "比较区间 [1,3] 与 [0,2] 的积分，差为 ∫₀¹[f(x+2)−f(x)]dx=1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-1-17",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "截距关系 y−xy′=x，初值给 y=x(2−ln x)。积分的导数随 x 过 e² 由正转负，峰值 e⁴/4−5/4。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-1-18",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "对 y 配方为 [y−(x²+x³)/2]²−(x²−x³)²/4；后一项在 x=2/3 有局部极小。x=0 与1 的驻点附近正负值均有。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-2-2",
      "topicId": "huali.math.c05.s05.t01.n01",
      "type": "legacy",
      "reason": "两段分别取 log(x+√(1+x²)) 和 (x+1)sin x+cos x；为在0拼接，左段加1，且两侧导数均为1。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-2-3",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "两列正且趋零，令 rₙ=yₙ/xₙ，则 rₙ₊₁/rₙ=yₙ·xₙ/sin xₙ→0，故 rₙ→0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-2-7",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "f′ 的二次因子无变号需要 a≥1；f″ 的最小二次因子为 a−2，有变号要求 a<2。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-2-12",
      "topicId": "huali.math.c07.s03.t01",
      "type": "legacy",
      "reason": "y′=√(3−x²)，弧长在 [−√3,√3] 积 √(4−x²)，三角换元得 4π/3+√3。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-2-13",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "在 (1,1) 有 z=0。一次隐导 zₓ=1；二次导式为 2zₓₓ+zₓ²+2zₓ=0，故 −3/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-2-14",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "x=1 定 y=1，隐导的切线斜率 9/11，负倒数即法线斜率。",
      "tier": "core"
    },
    {
      "id": "exam-2023-2-17",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "解 y=x(2−ln x)，切线两截距为 x 与 x/(ln x−1)。三角面积 x²/[2(ln x−1)] 在 ln x=3/2 最小。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-2-18",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "配方为 (x+e^(cos y))²/2−e^(2cos y)/2，偶数倍 π 处取最小；奇数倍 π 的驻点为鞍点。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-2-19",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "面积令 u=1/x 得 ln(1+√2)，体积用圆片积分 π∫₁∞(1/x²−1/(1+x²))dx。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-2-20",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "极角 0 至 π/3，两条径向边界半径比 √2。先积 dr/r 得 ln2/2，再令 u=tanθ 积余下角度。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-3-1",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "在 y=1 沿 x 的差商因 |x| 左右符号不同；x=0 附近切面是 ln y，y 偏导为1。",
      "tier": "core"
    },
    {
      "id": "exam-2023-3-11",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "令 u=1/x，sin u/u=1−u²/6+o(u²)，cos u=1−u²/2+o(u²)，合得 2/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-3-14",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "乘 t 将平均式改写成 ∫₀ᵗf=f(t)−t²，故 f′−f=2t。配初值 f(0)=0。",
      "tier": "applied"
    },
    {
      "id": "exam-2023-3-17",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "初值给 a+b=0、a−1=0；对应隐函数的 y 二阶导为 −2，且一阶导为0，故局部极大。",
      "tier": "stretch"
    },
    {
      "id": "exam-2023-3-19",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "极坐标 r≤2cosθ、|θ|≤π/2；以 |θ|=π/3 区分径向上界是否超过1，对 |r−1|r 分段积分。",
      "tier": "stretch"
    },
    {
      "id": "exam-2022-1-1",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "f(x)/ln x→1 且 ln x→0，只能推出 f(x)→0；不能推断题未给定的 f(1)。",
      "tier": "core"
    },
    {
      "id": "exam-2022-1-3",
      "topicId": "huali.math.c02.s03.t01.n01",
      "type": "legacy",
      "reason": "cos xₙ∈[0,1]，在这段 sin 有连续反函数，像收敛可推出 cos xₙ 收敛。正负交替说明 xₙ 不必收敛。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-1-4",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "由 x/2<ln(1+x)<x 与 1+sin x<2(1+cos x)，对正区间逐点比较得 I₁<I₂<I₃。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-1-11",
      "topicId": "huali.math.c10.s04.t01",
      "type": "legacy",
      "reason": "在 (0,1) 梯度为 (0,4)，最大单位方向导数即梯度模4。",
      "tier": "core"
    },
    {
      "id": "exam-2022-1-12",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "令 u=√x 化为 4∫₁ᵉln u du，分部积分后为4。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-1-13",
      "topicId": "huali.math.c10.s10.t02",
      "type": "legacy",
      "reason": "s=x+y≥0 给 x²+y²≤s²；s²e⁻ˢ 在 s=2 取最大4e⁻²，坐标轴取等。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-1-17",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "积分因子 e^√x，特解 2x，初值定 y=2x+e^(1−√x)；无穷远斜线 y=2x。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-1-18",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "按 x=0 分左右，右片半径2，左片边界为 r(sinθ−cosθ)=2。乘雅可比分别积分得 π−2 和 π。",
      "tier": "stretch"
    },
    {
      "id": "exam-2022-2-1",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "比值趋1可平方和构造差；反向的平方条件可取 β=−α 反驳，正确为(1)(3)(4)。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-2",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "换成 x∈[0,2]、y∈[0,x]，先积 y，再代 u=1+x³，得 2/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-3",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "二阶导存在保证 f′ 在该点连续，f′(x₀)>0 可推邻域 f′正。仅一点二阶导正不能保证邻域凹凸。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-4",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "写 F=H(x−y)，H′=∫₀ˢf，H″=f(s)，一阶偏导异号、纯二阶偏导同值。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-5",
      "topicId": "huali.math.c07.s06.t01",
      "type": "legacy",
      "reason": "在0端为 x⁻ᵖln x，收敛要 p<1；在1端等阶 −(1−x)^p，收敛要 p>−1。",
      "tier": "stretch"
    },
    {
      "id": "exam-2022-2-11",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "取对数，ln((1+eˣ)/2)∼x/2、cot x∼1/x，积趋 1/2，最后指数还原。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-12",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "在 (1,1) 一次隐微分给 y′=−3/4。二次求导给 4y″+2+2y′+6(y′)²=0。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-13",
      "topicId": "huali.math.c06.s03.t01.n01",
      "type": "legacy",
      "reason": "分子配 2x−1 后，对数端点相消，剩 4/[(x−1/2)²+3/4] 的反正切积分。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-14",
      "topicId": "huali.math.c08.s09.t01",
      "type": "legacy",
      "reason": "特征式为 r[(r−1)²+4]，根 0 与 1±2i，写出三项实通解。",
      "tier": "core"
    },
    {
      "id": "exam-2022-2-15",
      "topicId": "huali.math.c07.s02.t01",
      "type": "legacy",
      "reason": "极坐标面积为 1/2∫₀^(π/3)sin²(3θ)dθ=π/12。",
      "tier": "core"
    },
    {
      "id": "exam-2022-2-17",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "有限极限先迫 f(1)=0。两内增量均 ∼x²，分子除 x² 趋 −2f′(1)，故 f′(1)=−1。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-2-18",
      "topicId": "huali.math.c07.s03.t01",
      "type": "legacy",
      "reason": "解 y=x²/4−ln x/2。弧长根式 √(1+y′²) 恰化为 (x+1/x)/2，积得 (e²+1)/4。",
      "tier": "stretch"
    },
    {
      "id": "exam-2022-2-20",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "链式得 gₓ=(4x−2y)e⁻ʸ，积分恢复 f=(u²+v²)e^(−u−v)。原点极小，(1,1) 为鞍点，详细解析有恢复步骤。",
      "tier": "stretch"
    },
    {
      "id": "exam-2022-3-2",
      "topicId": "huali.math.c02.s02.t01",
      "type": "legacy",
      "reason": "序列趋1，且 a₁=2>1、a₂=√2−1/2<1。充分远的尾段落在这两值之间，最大与最小都可从有限前项取得。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-3-12",
      "topicId": "huali.math.c06.s03.t01.n01",
      "type": "legacy",
      "reason": "分子写成 (2x+2)−6，先积对数，后二次式配方。两端反正切差 π/6，结果 ln3−π/√3。",
      "tier": "applied"
    },
    {
      "id": "exam-2022-3-13",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "以 2π 为中心，sin 的值反号使两指数项交换，f 关于中心为偶，奇数阶导在中心为0。",
      "tier": "core"
    },
    {
      "id": "exam-2022-3-14",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "对固定 x 换 u=y−x 后内积恒为 e−1，外积仍 e−1，二重积分为 (e−1)²。",
      "tier": "core"
    },
    {
      "id": "exam-2022-3-18",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "固定 Q 时约束 x³y=(Q/12)^6，最小投入成本由 y=x/4 取到；成本边际为 √(Q/6)。利润严格凹，方程 1160−3Q−√(Q/6)=0 给 Q=384。",
      "tier": "stretch"
    },
    {
      "id": "exam-2021-1-1",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "展开 eˣ 得 f(x)=1+x/2+o(x)，与 f(0)=1 配合，导数1/2非零。",
      "tier": "core"
    },
    {
      "id": "exam-2021-1-2",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "沿两条曲线在基点求导得 fₓ+fᵧ=1、fₓ+2fᵧ=2。解得全微分 dy。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-1-3",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "乘 (x−x³/6+O(x⁵))(1−x²+O(x⁴))，得 x−7x³/6+O(x⁵)。",
      "tier": "core"
    },
    {
      "id": "exam-2021-1-4",
      "topicId": "huali.math.c05.s01.t01",
      "type": "legacy",
      "reason": "取长度1/n的小区间，节点 (2k−1)/(2n) 为中点，正确权重是1/n。",
      "tier": "core"
    },
    {
      "id": "exam-2021-1-11",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "分母配方成 (x+1)²+1，反正切端点差为 π/2−π/4。",
      "tier": "core"
    },
    {
      "id": "exam-2021-1-12",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "t=0 处 x′=3，y′=0，y″=6，所以参数二阶导数为 6/3²=2/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-1-13",
      "topicId": "huali.math.c08.s06.t01",
      "type": "legacy",
      "reason": "在含1的正半轴设 y=x²v，方程化 x²v″+5xv′=0，初值 v(1)=1、v′(1)=0，故 y=x²。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-1-17",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "分子 1+x+O(x³)，第一分式为 1/x+1/2+O(x)，1/sin x=1/x+O(x)，得 1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-1-19",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "消去 z 得 (x+2)²+2(y+1/2)²=81/2，z 的范围是 [12,66]，由椭圆上线性式的柯西等号条件取端点。",
      "tier": "stretch"
    },
    {
      "id": "exam-2021-2-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "被积式与 t³ 等价，积分与 x⁸/4 等价，除 x⁷ 后趋零。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-2-3",
      "topicId": "huali.math.c04.s08.t01",
      "type": "legacy",
      "reason": "对 V=πr²h 与 S=2πr²+2πrh 求时间导数，代 r=10、h=5、r′=2、h′=−3 得 −100π 和 40π。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-2-4",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "令 t=b/a。t≤0 时至多一根；t>0 两端趋无穷，唯一极小值 t(1−ln t)<0 才有两根，故 t>e。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-2-5",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "利用 cos x=1−x²/2+o(x²) 取倒数，得到 1+x²/2+o(x²)。",
      "tier": "core"
    },
    {
      "id": "exam-2021-2-11",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "被积函数为偶；正半轴令 u=x²，合为 ∫₀∞3⁻ᵘdu=1/ln3。",
      "tier": "core"
    },
    {
      "id": "exam-2021-2-14",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "换序为 y∈[1,t]、x∈[1,y²]。在 π/2 处对上限求导，再积 sin(x/t)，得 (π/2)cos(2/π)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2021-2-15",
      "topicId": "huali.math.c08.s09.t01",
      "type": "legacy",
      "reason": "特征 r³−1 分解为 (r−1)(r²+r+1)，写成一个实指数与一对阻尼正余弦。",
      "tier": "core"
    },
    {
      "id": "exam-2021-2-18",
      "topicId": "huali.math.c04.s04.t01",
      "type": "legacy",
      "reason": "x 的正负两侧分别作除法得 x−1+1/(1+x) 与 −x+1−1/(1+x)，再按二阶导、极点与无穷端判断。",
      "tier": "stretch"
    },
    {
      "id": "exam-2021-2-21",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "区域 0≤θ≤π/4、0≤r≤√(cos2θ)。先积 r³，角度项再用 u=cos2θ，得 1/48。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-3-11",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "链式法则两负号抵消，在1代得 sin(e⁻¹)/(2e)。",
      "tier": "core"
    },
    {
      "id": "exam-2021-3-12",
      "topicId": "huali.math.c07.s06.t01",
      "type": "legacy",
      "reason": "在3处分开反常积分。两段以 |x²−9| 换元，分别得2和4，和6。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-3-13",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "圆片法为 π∫₀¹x sin²(πx)dx；反射对称把 x 替为平均1/2，结果 π/4。",
      "tier": "core"
    },
    {
      "id": "exam-2021-3-17",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "右侧极限 aπ/2+e，左侧 −aπ/2+e⁻¹，令相等求 a。",
      "tier": "applied"
    },
    {
      "id": "exam-2021-3-18",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "先在 y=0 取横截面最小，再对 x 求导 (2x−1)(x+1)/x³；两连通分支分别在 1/2 与 −1 有极小。",
      "tier": "stretch"
    },
    {
      "id": "exam-2021-3-19",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "令 u=x+y、v=x−y，雅可比1/2，域为 0≤v≤u 且 u²+v²≤2；在 u=1 分片再积，得 (e−1)²/8。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-1-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "四项主阶分别为 x³、x^(5/2)、x³、x⁵，最高阶为 D。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-1-2",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "可导与 f(x)→0 给 f(0)=0、f=O(x)，故除 √|x| 趋0；反向不可忽略点值。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-1-3",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "二元可微给 f=fₓx+fᵧy+o(r)，法向点积的线性项抵消，商的极限为0。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-1-9",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "两个倒数展开分别为 1/x−1/2+O(x)、1/x+1/2+O(x)，相减为 −1。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-1-10",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "参数求导先化 dy/dx=1/t，再对 t 求导并除 dx/dt，代 t=1 得 −√2。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-1-11",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "特征根实部均负，因此 f、f′在无穷远趋0。积分原方程得 ∫₀∞f=n+am。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-1-12",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "先对 y 求偏导得 x e^(x³y²)，再对 x 求导并代 (1,1)，得 4e。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-1-15",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点 (0,0) 和 (1/6,1/12)。原点主项−xy 两侧异号；后一点 Hessian 正定，极小值−1/216。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-3",
      "topicId": "huali.math.c06.s04.t01",
      "type": "legacy",
      "reason": "两端用内区间取极限，令 t=arcsin√x 后化为从0到π/2的 ∫2t dt，值 π²/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-4",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "莱布尼茨公式在零点只留 x² 二阶项，乘 ln(1−x) 的 n−2 阶导，得 −n!/(n−2)；无需无穷级数。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-5",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "两条轴分别检验，(1)(3)(4)成立；f_y(x,0)在 x≠0 处不存在，不能再对 x 求混合偏导。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-2-6",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "e^(−x)f(x)严格递增，比较 −1 与0得 f(0)/f(−1)>e，B 独正确。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-10",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "换序为 0≤x≤1、0≤y≤x²，再令 u=1+x³，得 2(2√2−1)/9。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-11",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "内层在基点为0，arctan外导为1，内层两偏导分别 π−1、−1。",
      "tier": "core"
    },
    {
      "id": "exam-2020-2-12",
      "topicId": "huali.math.c07.s01.t01",
      "type": "legacy",
      "reason": "水深 y 处宽 2(a−y)，按微元法积 2ρgy(a−y)，得 a³ρg/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-13",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "重根−1及初值给 y=xe^(−x)，分部积分后反常积分为1。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-15",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "x ln(1+1/x)=1−1/(2x)+O(x⁻²)，于是 y=x/e+1/(2e)+O(x⁻¹)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-2-16",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "换成 (1/x)∫₀ˣ f；对非零 x 用积导公式，在零点由 f(t)=t+o(t) 得 g′(0)=1/2，且导数同极限。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-2-18",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "联立 x 与 1/x 的函数方程得 f=x/√(1+x²)，用水平圆柱壳和 y=sin t 得 π²/6。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-2-19",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "直角坐标固定 x∈[1,2]、y∈[0,x] 后令 t=y/x，因子 ∫x dx=3/2，得标准根式积分结果。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-2-20",
      "topicId": "huali.math.c03.s07.t01",
      "type": "legacy",
      "reason": "第一问对 (2−x)f(x) 用罗尔，第二问对 f 与 ln x 用柯西中值定理；原卷有完整证明。",
      "tier": "stretch"
    },
    {
      "id": "exam-2020-3-1",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "有界差商推出 f(x)→a，利用正弦的差商连续延拓得 b cos a，不假定 f(a)=a。",
      "tier": "core"
    },
    {
      "id": "exam-2020-3-3",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "奇函数 f 的导数及 cos f 皆偶，二者积分从0到 x 为奇函数，A。",
      "tier": "core"
    },
    {
      "id": "exam-2020-3-10",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "隐式求导在(0,−1)处得 −1+y′=0，切线 y=x−1。",
      "tier": "core"
    },
    {
      "id": "exam-2020-3-11",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "利润为 800Q/(Q+2)−16Q−100，导数唯一由正转负在 Q=8。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-3-12",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "绕 y 轴壳法，积 2πx[(1+x²)⁻¹−x/2] 得 π(ln2−1/3)。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-3-15",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "n ln(1+1/n)=1−1/(2n)+O(n⁻²)，再指数还原，取 a=1、b=−e/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2020-3-18",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "设 A=∫∫f；x 项在半圆上积分为0，A=3π/16；目标留下 A∫∫x²=Aπ/8。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-1-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "tan x−x∼x³/3，故同阶正整指数为3，C。",
      "tier": "core"
    },
    {
      "id": "exam-2019-1-2",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "零点两侧函数值均小于0，左差商趋0，右差商 ln x→−∞，是不可导的极大值点。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-1-9",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "在 cos x、cos y 非零处链式求导，两项 f′ 正负恰抵消，余 y/cos x+x/cos y。",
      "tier": "core"
    },
    {
      "id": "exam-2019-1-10",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "分离 2y dy/(y²+2)=dx，初值取正支 √(3eˣ−2)，所在区间 x>ln(2/3)。",
      "tier": "core"
    },
    {
      "id": "exam-2019-1-15",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "积分因子得 y=xe^(−x²/2)；y″=x(x²−3)e^(−x²/2)，三处变号点 −√3、0、√3。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-1-16",
      "topicId": "huali.math.c11.s03.t01",
      "type": "legacy",
      "reason": "最大方向给梯度 (−6,−8)，故 a=b=−1；极坐标积分 2π∫₀^√2 r√(1+4r²) dr=13π/3。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-1-17",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "按半周期先求有限和再取 n→∞，单瓣面积 (1+e^(−π))e^(−kπ)/2，极限为 1/2+1/(e^π−1)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-1-18",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "分部积分得 (n+2)a_n=(n−1)a_(n−2)，再由 0<a_n≤a_(n−1)≤a_(n−2) 夹逼得1。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-2-2",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "y″=−x sin x，在0两侧均为负，π两侧变号，唯拐点(π,−2)。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-3",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "前三项分别可分部积分或换元，D 的原函数 ln(1+x²)/2 在无穷处发散。",
      "tier": "core"
    },
    {
      "id": "exam-2019-2-4",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "齐次基底给重根−1，故 a=2、b=1，代入特解 eˣ 得 c=4。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-5",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "区域满足 0≤r≤π/2，内部 1−cos r<sin r<r，由保序性得 I₃<I₂<I₁。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-6",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "极限为0迫使函数值、一二阶导数相同；同曲率只要求二阶导绝对值相同，反例为 ±x²，选A。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-2-9",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "取对数，ln(x+2ˣ)∼(1+ln2)x，指数还原为 4e²。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-10",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "t=3π/2 时参数点 (3π/2+1,1)，切线斜率 −1，纵截距 3π/2+2。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-11",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "链式法则给 f′ 项系数 −2y³/x+2y³/x，余 y f(y²/x)，x≠0。",
      "tier": "core"
    },
    {
      "id": "exam-2019-2-12",
      "topicId": "huali.math.c07.s03.t01",
      "type": "legacy",
      "reason": "弧长被积函数为 sec x，端点代入 ln|sec x+tan x| 得 ln3/2。",
      "tier": "core"
    },
    {
      "id": "exam-2019-2-13",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "取 xdx=d(x²/2) 分部积分；原内积分在0有界，边界项为0，得 (cos1−1)/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-15",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "0左差商为1右为负无穷；按变号得0局部极大，−1及1/e局部极小。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-2-16",
      "topicId": "huali.math.c06.s03.t01.n01",
      "type": "legacy",
      "reason": "部分分式 −2/(x−1)+3/(x−1)²+(2x+1)/(x²+x+1)，逐项积分吻合。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-17",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "先乘 e^(−x²/2) 求得 √x e^(x²/2)，再用圆盘法积 πx e^(x²)，两问一致。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-2-18",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "θ从π/4到3π/4、r≤sin²θ，cos项对称抵消，剩一半 ∫sin⁵θ，得 43√2/120。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-2-20",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "只用二阶偏导乘积法则，无需求解PDE；使 vₓ、vᵧ系数 4a+3、−4b+3 同为0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-2-21",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "由积分与端点推出内点最大值 M>1，对该点到0作二阶泰勒展开，得 f″(η)=−2M/ξ²<−2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2019-3-2",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "F′=5(x⁴−1)；极大 F(−1)=k+4、极小 F(1)=k−4，两者一正一负且不得等于0才恰有三个异根。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-3-9",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "拆为1/k−1/(k+1)得1−1/(n+1)；n次幂趋 e⁻¹。",
      "tier": "core"
    },
    {
      "id": "exam-2019-3-11",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "取原函数 x³/3 分部积分，边界为0，余 −∫₀¹ x³√(1+x⁴)dx/3，换元得(1−2√2)/18。",
      "tier": "applied"
    },
    {
      "id": "exam-2019-3-12",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "固定 p_B，自身价格偏导 −2p_A−p_B=−40，Q_A=1000；弹性 −p_A Q_{A,p_A}/Q_A=0.4。",
      "tier": "core"
    },
    {
      "id": "exam-2019-3-16",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "令 u=x+y,v=x−y，二阶算子系数为3∂ᵤᵤ+∂ᵥᵥ，混合项抵消，xy 贡献1。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-1-1",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "前三项零点差商均趋0；D 的差商左右分别趋1/2与−1/2，故D。",
      "tier": "core"
    },
    {
      "id": "exam-2018-1-2",
      "topicId": "huali.math.c10.s08.t01",
      "type": "legacy",
      "reason": "切点(a,b)的切平面为 z=2ax+2by−a²−b²；代给定两点得 a=b∈{0,1}。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-1-4",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "M 去奇部为π，K>π；N 配对为2(cosh x−x sinh x)，该式在正半轴从2严格递减。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-1-9",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "取对数后分子∼−2x，分母∼kx；k不能为0，极限对数1给 k=−2。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-1-10",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "相切给 f(1)=2、f′(1)=2ln2；分部积分得 f′(1)−f(1)+f(0)。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-1-15",
      "topicId": "huali.math.c06.s02.t02",
      "type": "legacy",
      "reason": "以 e^(2x)/2 为积分因子分部，再令 t=√(eˣ−1)，余 −∫(t²+1)dt/2，与原答案吻合。",
      "tier": "stretch"
    },
    {
      "id": "exam-2018-1-16",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "边长用三段周长表示，面积为 x²/(4π)+y²/16+z²/(12√3)；柯西下界可取到，为1/(π+4+3√3)。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-1-18",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "通解积分因子 eˣ；周期条件令 y(T)=y(0)，唯一确定 C，再用初值唯一性推出全域周期。",
      "tier": "stretch"
    },
    {
      "id": "exam-2018-1-19",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "对 x>0 有 x<eˣ−1<xeˣ，得 0<x_(n+1)<x_n；极限方程只有非负根0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2018-2-1",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "取对数要求底数与1相差 o(x²)，eˣ展开后一次、二次系数都为0，b=−1、a=−1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-2-4",
      "topicId": "huali.math.c04.s04.t01",
      "type": "legacy",
      "reason": "严格凸时中点切线在曲线下，仅中点接触；切线积分为 f(1/2)，所以 f(1/2)<0，选D。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-2-9",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "arctan 的区间差为 1/(1+ξ²)，x<ξ<x+1，乘 x² 后夹逼得1。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-2-10",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "y″=2−2/x² 在1处变号，y(1)=1,y′(1)=4，切线 y=4x−3。",
      "tier": "core"
    },
    {
      "id": "exam-2018-2-11",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "拆成 (1/(x−3)−1/(x−1))/2，端点极限给 (ln2)/2。",
      "tier": "core"
    },
    {
      "id": "exam-2018-2-12",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "基点参数速度范数3/2，叉积大小9/4，曲率 (9/4)/(27/8)=2/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-2-13",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "在 xy=1 唯一正根 z=1；隐式对 x 微分得 zₓ=y/(1/z+e^(z−1))=1/4。",
      "tier": "core"
    },
    {
      "id": "exam-2018-2-16",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "换元后卷积为∫₀ˣ(x−u)f(u)du；两次求导得 f′+f=2a，初值 f(0)=0，平均值给 a=e/2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2018-2-17",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "摆线作上界，横截高度代入 dx=(1−cos t)dt，x项按 x=π 对称给3π²，2y项积分给5π。",
      "tier": "stretch"
    },
    {
      "id": "exam-2018-2-18",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "令 u=ln x，辅助函数 eᵘ−1−u²+2ku 的导数最小值为2(k−ln2+1)≥0；据零点定号。",
      "tier": "stretch"
    },
    {
      "id": "exam-2018-2-20",
      "topicId": "huali.math.c04.s08.t01",
      "type": "legacy",
      "reason": "横坐标 p 处积分得 S=p/2+2p³/27；p=3 时 S′(p)=5/2，乘 dp/dt=4 得10。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-3-4",
      "topicId": "huali.math.c03.s04.t01",
      "type": "legacy",
      "reason": "对 Q>0 的平均成本 C(Q)/Q 求导；Q₀为内点极小则分子 Q₀C′(Q₀)−C(Q₀)=0。",
      "tier": "core"
    },
    {
      "id": "exam-2018-3-10",
      "topicId": "huali.math.c06.s02.t02",
      "type": "legacy",
      "reason": "令 u=eˣ，在0<u<1 将 arcsin√(1−u²)化为 arccos u 分部，与原答案求导吻合。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-3-12",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "增量除 Δx 得 f′=2xf，f(0)=2 给 f=2e^(x²)，故 f(1)=2e。",
      "tier": "core"
    },
    {
      "id": "exam-2018-3-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "e^(1/x)=1+1/x+O(x⁻²)，先消去 x 项得 a=1，再令 a+b=2。",
      "tier": "applied"
    },
    {
      "id": "exam-2018-3-16",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "令 x=r cosθ,y=√3r sinθ，r∈[0,1]、θ∈[π/4,π/2]；面积元 √3r，得√3(π−2)/32。",
      "tier": "stretch"
    },
    {
      "id": "exam-2017-1-1",
      "topicId": "huali.math.c02.s05.t01",
      "type": "legacy",
      "reason": "x→0⁺时 1−cos√x∼x/2，连续要求 b=1/(2a)，选A。",
      "tier": "core"
    },
    {
      "id": "exam-2017-1-2",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "(f²)′=2ff′>0，平方严格递增，故 |f(1)|>|f(−1)|。",
      "tier": "core"
    },
    {
      "id": "exam-2017-1-3",
      "topicId": "huali.math.c10.s04.t01",
      "type": "legacy",
      "reason": "梯度(4,1,0)，方向单位向量(1,2,2)/3，点乘得2。",
      "tier": "core"
    },
    {
      "id": "exam-2017-1-9",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "f为光滑偶函数，三阶导为奇函数，故 f‴(0)=0；有限阶展开也足够。",
      "tier": "core"
    },
    {
      "id": "exam-2017-1-10",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "特征根−1±√2i，故指数因子 e^(−x) 乘正弦余弦组合。",
      "tier": "core"
    },
    {
      "id": "exam-2017-1-15",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "在0有 u′=u″=1、v′=0、v″=−1，故一阶 f₁、二阶 f₁₁+f₁−f₂，均取(1,1)。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-1-16",
      "topicId": "huali.math.c05.s01.t01",
      "type": "legacy",
      "reason": "右端点黎曼和转为 ∫₀¹x ln(1+x)dx，经分部积分得1/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-1-17",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "y′=(1−x²)/(1+y²)，在−1由负转正、在1由正转负；回代得局部极小0、极大1。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-1-18",
      "topicId": "huali.math.c03.s05.t01",
      "type": "legacy",
      "reason": "有限负极限给 f(0)=0 且近0为负，由介值定理得根 ξ；罗尔给 η 后，ff′ 在0、η、ξ均为0，分两区间再用罗尔。",
      "tier": "stretch"
    },
    {
      "id": "exam-2017-2-2",
      "topicId": "huali.math.c04.s04.t01",
      "type": "legacy",
      "reason": "严格凸曲线在两半区间各自弦线下；两段弦线的积分均为0，故总积分严格小于0。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-3",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "设数列极限 L，用连续性换成关于 L 的方程；L+sin L 严格递增、唯一零点0，其余选项有非零根。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-4",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "特征根2±2i，e^(2x)本身不共振，三角强迫项共振一次乘 x，选C。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-5",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "随 x 增、随 y 减；f(0,1)<f(1,1)<f(1,0)，只有D必然成立。",
      "tier": "core"
    },
    {
      "id": "exam-2017-2-9",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "x→±∞ 时 x arcsin(2/x)趋2，故两端同一斜渐近线 y=x+2。",
      "tier": "core"
    },
    {
      "id": "exam-2017-2-10",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "t=0 的 x′=2,x″=1,y′=1,y″=0；二阶参数导数 (y″x′−y′x″)/(x′)³=−1/8。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-11",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "令 u=1+x 后分部积分，−ln u/u 在两端为0，余∫₁∞du/u²=1。",
      "tier": "core"
    },
    {
      "id": "exam-2017-2-12",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "右侧是 d(xyeʸ)，在连通平面内只差常数，再由 f(0,0)=0 定常数。",
      "tier": "core"
    },
    {
      "id": "exam-2017-2-13",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "换序成0≤x≤1、0≤y≤x，消去分母 x 后积 tan x 得 −ln cos1。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-15",
      "topicId": "huali.math.c06.s04.t01",
      "type": "legacy",
      "reason": "令 t=xs，除 x^(3/2) 得∫₀¹√(1−s)e^(xs)ds，由1≤e^(xs)≤eˣ夹逼得2/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-20",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "平移圆心到原点后半径1，2x对称为0，∫∫x²=π/4，再加圆面积π。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-2-21",
      "topicId": "huali.math.c08.s04.t01",
      "type": "legacy",
      "reason": "截距相等得(x+y)y′=y−x，齐次代换后 Arctan(y/x)+ln(x²+y²)/2 恒定，由(1,0)得0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2017-3-2",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点为(0,0),(3,0),(0,3),(1,1)；前三 Hessian 行列式分别 −9，最后行列式3且二阶对角−2。",
      "tier": "applied"
    },
    {
      "id": "exam-2017-3-9",
      "topicId": "huali.math.c05.s01.t01",
      "type": "legacy",
      "reason": "奇函数项对称积分为0，根式为半径π上半圆，面积 π³/2。",
      "tier": "core"
    },
    {
      "id": "exam-2017-3-11",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "总成本 Q(1+e^(−Q)) 求导，边际成本 1+(1−Q)e^(−Q)。",
      "tier": "core"
    },
    {
      "id": "exam-2017-3-16",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "图示 D 为 x≥0、0≤y≤√x；先积 y，得1/4∫₀∞[1/(1+x²)−1/(1+2x²)]dx，值 π(2−√2)/16。",
      "tier": "stretch"
    },
    {
      "id": "exam-2017-3-18",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "令 u=ln(1+x)>0，x/√(1+x)=2sinh(u/2)>u，故原差函数严格递减；端点极限给开区间 (1/ln2−1,1/2)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-1-1",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "0端等价 x^(−a)，∞端等价 x^(−a−b)，两端分别要求 a<1 与 a+b>1。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-1-2",
      "topicId": "huali.math.c05.s05.t01.n01",
      "type": "legacy",
      "reason": "两段各自积分后须在1处衔接，右段 x ln x−x+1 在1值及导数均为0，选D。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-1-3",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "两个解相减得齐次解 2√(1+x²)，p=−x/(1+x²)；均值也是特解，代(1+x²)²得 q=3x(1+x²)。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-1-4",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "右差商在第n段介于1与1+1/n，左差商恒1，由夹逼得 f′(0)=1。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-1-9",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "被积式∼t³，积分∼x⁴/4；分母∼x⁴/2，极限1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-1-11",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "基点 z=1；右端 x² f 的全微分为0，左端给 dz+dx−2dy=0。",
      "tier": "core"
    },
    {
      "id": "exam-2016-1-12",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "三阶展开得 (a−1/3)x³+o(x³)，所以6a−2=1、a=1/2。",
      "tier": "core"
    },
    {
      "id": "exam-2016-1-15",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "径向积分后为 8/3∫(3cos²θ+3cos³θ+cos⁴θ)dθ，区间对称，得5π+32/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-1-16",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "特征根 −1±√(1−k)均负，指数衰减；对原方程积分得 k∫y=2y(0)+y′(0)=3。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-2-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "三个主项依次 −x²/2、x^(5/6)、x/3，按阶数排序 α₂、α₃、α₁。",
      "tier": "core"
    },
    {
      "id": "exam-2016-2-3",
      "topicId": "huali.math.c07.s06.t01",
      "type": "legacy",
      "reason": "令 u=1/x 后第一项为 ∫₋∞⁰ eᵘdu 收敛，第二项为 ∫₀∞ eᵘdu 发散；区别在0两侧。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-2-5",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "切线相同使曲率分母相同，且二阶导均负，所以 f₁″<f₂″<0；二阶泰勒推出 f₁≤f₂≤g。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-2-6",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "fₓ=f−eˣ/(x−y)²、fᵧ=eˣ/(x−y)²，和为f，选D。",
      "tier": "core"
    },
    {
      "id": "exam-2016-2-9",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "x³/(1+x²)=x−x/(1+x²)，另一项在两端趋π/2，斜渐近线 y=x+π/2。",
      "tier": "core"
    },
    {
      "id": "exam-2016-2-10",
      "topicId": "huali.math.c05.s01.t01",
      "type": "legacy",
      "reason": "右端点黎曼和转 ∫₀¹ x sin x dx，分部得 sin1−cos1。",
      "tier": "core"
    },
    {
      "id": "exam-2016-2-11",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "两特解之差为 eˣ，齐次系数 p=−1；再代 x² 得 q=2x−x²。",
      "tier": "core"
    },
    {
      "id": "exam-2016-2-12",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "变上限求导 f′=2(x+1)+2f，得 f(0)=1、f′(0)=4、f″(0)=10，其后倍乘2。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-2-13",
      "topicId": "huali.math.c04.s08.t01",
      "type": "legacy",
      "reason": "l²=x²+x⁶，取时导数后代 x=1、l=√2，得2√2 v₀。",
      "tier": "core"
    },
    {
      "id": "exam-2016-2-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "cos2x 中 x²项−2x²与 2x sin x 中 +2x² 抵消，四阶留 x⁴/3，取对数得 e^(1/3)。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-2-16",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "x<1 按 t=x 拆绝对值，f′=2x(2x−1)；x≥1 导数2x，唯一最小值 f(1/2)=1/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-2-17",
      "topicId": "huali.math.c10.s10.t02",
      "type": "legacy",
      "reason": "原方程左侧随 z>0 严格递增，代 z=1 得(x+1)²+(y+1)²≥0，故 z≤1 且仅(−1,−1)取等。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-2-18",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "xy 奇项对称消掉；极角π/4至3π/4、径向0至cscθ，余 1/2∫(csc²θ−2)dθ=1−π/2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-2-19",
      "topicId": "huali.math.c08.s06.t01",
      "type": "legacy",
      "reason": "代 y=u eˣ 后降成 (2x−1)u″+(2x−3)u′=0；初值在 x<1/2 的正规区间定 u=−(2x+1)e^(−x)，两原解代回均成立。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-2-20",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "垫片法外半球减星形线旋转体，体积2π/3−16π/105=18π/35；曲面面积分别为2π与6π/5，合16π/5。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-2-21",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "设 L=3π/2，对 f 分部积分用 x−L 消去分母，得 ∫f=1/2；f先减后增且平均值为正，故右端为正，内点零点唯一。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-3-3",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "交换 x、y 后 J₁=0、J₃=−J₂；D₂在方形的补集 x<y² 内被积式为负，故 J₂>0，选B。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-3-9",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "有理化前先把根号整体趋1，由差值乘共轭还原，f→2·3·2/2=6。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-3-12",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "换为0≤y≤1、−y≤x≤y，内积2y³/3，代u=y²得(1−2/e)/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2016-3-16",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "需求弹性给Q′/Q=−1/(120−P)，Q(0)=1200给Q=1200−10P，MR=120−Q/5=80。",
      "tier": "stretch"
    },
    {
      "id": "exam-2016-3-18",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "左边换元为∫f；两次微分得f″=f，f(0)=−1、f′(0)=0，解−cosh x。",
      "tier": "stretch"
    },
    {
      "id": "exam-2015-1-2",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "令 e^(2x) 与 xeˣ 系数为零得根2、1；剩余项为P′(1)eˣ=−eˣ。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-1-4",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "θ∈[π/4,π/3]，r²∈[1/(2sin2θ),1/sin2θ)]，面积元r，选B。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-1-9",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "ln cos x∼cos x−1∼−x²/2。",
      "tier": "core"
    },
    {
      "id": "exam-2015-1-10",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "分式是奇函数，剩2∫₀^(π/2)x dx=π²/4。",
      "tier": "core"
    },
    {
      "id": "exam-2015-1-11",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "基点z=0，微分方程为 dz+dx=0。",
      "tier": "core"
    },
    {
      "id": "exam-2015-1-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "一二次系数1+a和−a/2+b为0，三次系数a/3=−1/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-1-16",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "三角面积f²/(2f′)=4，分离变量并代f(0)=2得8/(4−x)。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-1-17",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "方向导数最大为梯度范数；令s=x+y，约束下范数平方=9−(s−1)²，取(2,−1)达3。",
      "tier": "stretch"
    },
    {
      "id": "exam-2015-1-18",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "差商拆两项并用可导推出连续；n因子用归纳每次恰一项求导。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-1",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "前三项原函数在无穷处均发散，仅 x e^(−x) 可积。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-2",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "x≠0 取对数极限x，f=eˣ；零点无定义且极限1，可去。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-2-3",
      "topicId": "huali.math.c02.s08.t01",
      "type": "legacy",
      "reason": "f′中主振荡项系数x^(α−β−1)，沿正弦等于1取列验证必须α−β>1。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-2-5",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "用u=x+y,v=y/x还原, f=u²(1−v)/(1+v)，在(1,1)偏导0、−1/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-2-9",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "dy/dx=3(1+t²)²，再除以dx/dt，t=1得48。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-2-10",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "Leibniz在零点只保留x²二阶项，给n(n−1)(ln2)^(n−2)。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-11",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "φ′(1)=∫₀¹f+2f(1)=1+2f(1)=5，得2。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-12",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "特征根1、−2，初始值3、导数0，系数分别2、1。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-13",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "零点z=0，方程微分剩 dx+2dy+3dz=0。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-16",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "圆盘得A²π²/4，柱壳得2πA∫xsin x=2πA，解A=8/π。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-2-17",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "恢复f=eˣ(x+y²+2y)，驻点(0,−1)，Hessian正定，值−1。",
      "tier": "stretch"
    },
    {
      "id": "exam-2015-2-18",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "奇项xy消失，2倍右侧积x²(√(2−x²)−x²)，x至1，得π/4−2/5。",
      "tier": "stretch"
    },
    {
      "id": "exam-2015-2-19",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "f′=√(1+x²)(2x−1)，仅x=1/2转向；f(−1)>0、f(0)<0、f(1)=0，故两根。",
      "tier": "stretch"
    },
    {
      "id": "exam-2015-2-20",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "温差100→10用30分钟，指数衰减下10→1同需30分钟。",
      "tier": "core"
    },
    {
      "id": "exam-2015-2-21",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "x₀=b−f(b)/f′(b)，中值定理和f′严格增给0<f(b)/f′(b)<b−a。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-3-1",
      "topicId": "huali.math.c02.s02.t01",
      "type": "legacy",
      "reason": "模3的两支漏余2，令该支1其余0，反驳D。",
      "tier": "core"
    },
    {
      "id": "exam-2015-3-3",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "两圆交集r上限min(2sinθ,2cosθ)，在π/4交换，选B。",
      "tier": "applied"
    },
    {
      "id": "exam-2015-3-17",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "MR=P(1−1/η)，内点利润最大需MR=MC；代Q=40−P及MC=2Q得P=30，利润二次项严格凹。",
      "tier": "stretch"
    },
    {
      "id": "exam-2014-1-2",
      "topicId": "huali.math.c04.s04.t01",
      "type": "legacy",
      "reason": "f″≥0时，曲线在端点弦线下方，f≤g，选D。",
      "tier": "core"
    },
    {
      "id": "exam-2014-1-3",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "第一象限以r=1/(cosθ+sinθ)为界，第二象限r≤1，选D。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-1-4",
      "topicId": "huali.math.c10.s10.t02",
      "type": "legacy",
      "reason": "展开平方，参数二次项π(a²+b²)，交叉为0，线性项−4πb，得a=0、b=2。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-1-9",
      "topicId": "huali.math.c10.s08.t01",
      "type": "legacy",
      "reason": "基点偏导2、−1，切平面z−1=2(x−1)−y。",
      "tier": "core"
    },
    {
      "id": "exam-2014-1-10",
      "topicId": "huali.math.c05.s06.t01",
      "type": "legacy",
      "reason": "f(7)=f(−1)=−f(1)，在[0,1]积分f′得f(1)=−1。",
      "tier": "core"
    },
    {
      "id": "exam-2014-1-11",
      "topicId": "huali.math.c08.s04.t01",
      "type": "legacy",
      "reason": "令u=y/x，有xu′=u(ln u−1)，初值ln u=3，得ln u=1+2x。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-1-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "被积式用指数二阶展开趋1/2，积分除x同趋1/2；xln(1+1/x)趋1。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-1-16",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "Fᵧ>0且y<0，y′符号随y+2x；唯一驻点(1,−2)，二阶导正，极小。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-1-17",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "u为调和函数且梯度范数²=e^(2x)，链式法则得f″−4f=u；零初值给(e^(2u)−e^(−2u))/16−u/4。",
      "tier": "stretch"
    },
    {
      "id": "exam-2014-2-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "两项分别为x的α阶与2/α阶，须1<α<2。",
      "tier": "core"
    },
    {
      "id": "exam-2014-2-4",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "一阶速度(2,6)、二阶(2,2)，曲率半径40^(3/2)/8=10√10。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-5",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "arctan x/x=1−x²/3+o(x²)=1/(1+ξ²)，得ξ²/x²→1/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-6",
      "topicId": "huali.math.c10.s10.t02",
      "type": "legacy",
      "reason": "二阶矩阵迹零且混合项不为0，行列式负，内点不能取极值，最值在边界。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-9",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "分母配为(x+1)²+4，反正切端值π/4与−π/2，另乘1/2。",
      "tier": "core"
    },
    {
      "id": "exam-2014-2-11",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "基点解z=0，全微分dx+dy+2dz=0。",
      "tier": "core"
    },
    {
      "id": "exam-2014-2-12",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "用x=θcosθ,y=θsinθ，基点斜率−2/π，经(0,π/2)。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-13",
      "topicId": "huali.math.c07.s01.t01",
      "type": "legacy",
      "reason": "质心为矩∫xρ=11/12除质量∫ρ=5/3，得11/20。",
      "tier": "core"
    },
    {
      "id": "exam-2014-2-16",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "y′=(1−x²)/(1+y²)判变号，积分y+y³/3=x−x³/3+2/3，得y(±1)分别1和0。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-17",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "θ与π/2−θ的角因子和为1，角积分π/4；径向∫₁²r sin(πr)=−3/π。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-19",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "设c=a+∫g，分别从两积分减f(c)乘相等长度权重；左段(f−f(c))(g−1)与右段(f−f(c))g均非负。",
      "tier": "stretch"
    },
    {
      "id": "exam-2014-2-20",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "归纳f_n=x/(1+nx)，nS_n=1−ln(1+n)/n→1。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-2-21",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "f=(y+1)²−(2−x)ln x；旋转轴是截面中线，圆盘法π∫₁²(2−x)ln x。",
      "tier": "stretch"
    },
    {
      "id": "exam-2014-3-1",
      "topicId": "huali.math.c02.s03.t01.n01",
      "type": "legacy",
      "reason": "最终|a_n−a|<|a|/2，a_n与非零a同号。",
      "tier": "core"
    },
    {
      "id": "exam-2014-3-3",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "tan x=x+x³/3+o(x³)，故系数0、1、0、1/3。",
      "tier": "core"
    },
    {
      "id": "exam-2014-3-9",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "p=20−Q/2，收入20Q−Q²/2，边际收益20−Q。",
      "tier": "core"
    },
    {
      "id": "exam-2014-3-10",
      "topicId": "huali.math.c07.s02.t01",
      "type": "legacy",
      "reason": "用y从1至2，左右界−y、−1/y，面积∫(y−1/y)=3/2−ln2。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-3-11",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "原函数 e^(2x)(2x−1)/4，代入等式仅a=1/2。",
      "tier": "core"
    },
    {
      "id": "exam-2014-3-12",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "首项换序消去1/x，第二项原次序内积分得到(1−y)e^(y²)，相减余∫xe^(x²)。",
      "tier": "applied"
    },
    {
      "id": "exam-2014-3-17",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "链式法则左端合成eˣf′，故f′−4f=u，零初值给(e^(4u)−4u−1)/16。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-1-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "x−arctan x∼x³/3，非零有限极限要求k=3。",
      "tier": "core"
    },
    {
      "id": "exam-2013-1-2",
      "topicId": "huali.math.c10.s08.t01",
      "type": "legacy",
      "reason": "隐式曲面在基点梯度(1,−1,1)，切平面x−y+z+2=0。",
      "tier": "core"
    },
    {
      "id": "exam-2013-1-9",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "f(0)=1，隐式求得f′(0)=1，给定数列是差商。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-1-10",
      "topicId": "huali.math.c08.s07.t01",
      "type": "legacy",
      "reason": "三解作差得独立齐次解eˣ、e^(3x)，再加特解−xe^(2x)。",
      "tier": "core"
    },
    {
      "id": "exam-2013-1-11",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "dy/dx=t，再除dx/dt=cos t，基点得√2。",
      "tier": "core"
    },
    {
      "id": "exam-2013-1-12",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "分部积分边界为0，余∫₁∞1/[x(1+x)]dx=ln2。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-1-15",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "取v=2√x分部，再令x=t²化为−4∫₀¹ln(1+t²)dt，等于−4ln2+8−2π。",
      "tier": "stretch"
    },
    {
      "id": "exam-2013-1-17",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点(±1,对应y)；Hessian去正因子为[[2x+1,1],[1,1]]，在x=1正定，在−1不定。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-1-18",
      "topicId": "huali.math.c03.s05.t01",
      "type": "legacy",
      "reason": "先用拉格朗日得f′(ξ)=1，奇函数导数为偶；对eˣ(f′−1)在[−ξ,ξ]用罗尔。",
      "tier": "stretch"
    },
    {
      "id": "exam-2013-2-2",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "f(0)=1，隐式导数f′(0)=1，步长2/n故极限2。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-2-3",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "在π左右F的导数为0、2，F连续但不可导。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-4",
      "topicId": "huali.math.c07.s06.t01",
      "type": "legacy",
      "reason": "左端要求α−1<1，右端令u=ln x要求α+1>1，得0<α<2。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-2-5",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "两个含f本身项抵消，f′系数均为y，得2y f′(xy)。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-2-6",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "一三象限交换对称为0，二象限y−x>0，四象限<0。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-9",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "底数1+x/2+o(x)，取对数极限1/2。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-10",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "f(−1)=0，反函数导数为1/f′(−1)，由变上限得答案。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-11",
      "topicId": "huali.math.c07.s02.t01",
      "type": "legacy",
      "reason": "极坐标扇形面积积分1/2∫cos²3θ=π/12。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-12",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "dy/dx=t，切线斜率1故法线斜率−1，经(π/4,ln√2)。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-13",
      "topicId": "huali.math.c08.s07.t01",
      "type": "legacy",
      "reason": "作差得齐次两基底，y(0)=0、y′(0)=1确定e^(3x)系数1、eˣ系数−1。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-2-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "三因子二次损失为(1+4+9)x²/2，首项7x²。",
      "tier": "core"
    },
    {
      "id": "exam-2013-2-16",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "圆盘和柱壳分别给3πa^(5/3)/5及6πa^(7/3)/7，比值10即a^(2/3)=7。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-2-17",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "三角形顶点(0,0),(6,2),(2,6)，斜率边界按x分段积分得416/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-2-19",
      "topicId": "huali.math.c10.s11.t02",
      "type": "legacy",
      "reason": "内点拉格朗日相消得(x−y)(3xy+x+y)=0，取(1,1)；与两个轴端点比较距离√2和1。",
      "tier": "stretch"
    },
    {
      "id": "exam-2013-2-20",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "f′=(x−1)/x²得最小1；递推迫使x_n严格递增且小于e，取极限f(L)≤1，故L=1。",
      "tier": "stretch"
    },
    {
      "id": "exam-2013-2-21",
      "topicId": "huali.math.c07.s01.t01",
      "type": "legacy",
      "reason": "弧元(x+1/x)/2，弧长(e²+1)/4；薄片矩∫xy dx除∫y dx得所给横坐标。",
      "tier": "stretch"
    },
    {
      "id": "exam-2013-3-1",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "取o(x)=|x|^(3/2)反证加o(x²)后不一定为o(x²)。",
      "tier": "core"
    },
    {
      "id": "exam-2013-3-2",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "设u=xln|x|，(eᵘ−1)/u→1，剩1/(x+1)，0和1可去，−1不可去。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-3-9",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "f(1)=0且f′(1)=1，代h=−2/(n+2)，n f(1+h)→−2。",
      "tier": "core"
    },
    {
      "id": "exam-2013-3-10",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "对 x 取对数微分，ln(z+y)+xzₓ/(z+y)=1/x，基点z+y=2得2−2ln2。",
      "tier": "applied"
    },
    {
      "id": "exam-2013-3-12",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "根1/2二重，齐次解(C₁+C₂x)e^(x/2)。",
      "tier": "core"
    },
    {
      "id": "exam-2013-3-19",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "先由趋2取有限点f>1，用介值得a；在[0,a]用拉格朗日得1/a。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-1-1",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "约去x+1后x=−1可去，垂直x=1与水平y=1，共2条。",
      "tier": "core"
    },
    {
      "id": "exam-2012-1-2",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "乘积法只保留首因子求导项，其余因子在0的乘积(−1)^(n−1)(n−1)!。",
      "tier": "core"
    },
    {
      "id": "exam-2012-1-3",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "B使 f=O(r²)，由连续性f(0)=0，故零线性主部、余项o(r)，可微。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-1-4",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "第二瓣为负故I₂<I₁；第三瓣平移π与第二瓣配对，正权更大，故I₃>I₁。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-1-9",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "第一式通解Aeˣ+Be^(−2x)，第二式迫使A=1,B=0。",
      "tier": "core"
    },
    {
      "id": "exam-2012-1-10",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "令u=x−1，奇项消掉，余单位半圆面积π/2。",
      "tier": "core"
    },
    {
      "id": "exam-2012-1-11",
      "topicId": "huali.math.c10.s04.t02",
      "type": "legacy",
      "reason": "梯度(y,x−z/y²,1/y)，代基点(1,1,1)。",
      "tier": "core"
    },
    {
      "id": "exam-2012-1-15",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "对x≥0有ln((1+x)/(1−x))≥2x且cos x≥1−x²/2，积代即证；利用偶对称。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-1-16",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点±(1,0)；径向指数正，x符号及xe^(−x²/2)的一元极值给±e^(−1/2)。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-1-18",
      "topicId": "huali.math.c07.s02.t01",
      "type": "legacy",
      "reason": "几何切线距离令f′=sin²t/cos t，原函数sec的积分减sin t；面积∫cos t f′dt=π/4。",
      "tier": "stretch"
    },
    {
      "id": "exam-2012-2-3",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "正项使部分和单调，若有界则收敛且差趋0；a_n=1反驳必要性。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-5",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "x增使f增且y减也使f增，故x₁<x₂且y₁>y₂。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-9",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "(1+eʸ)y′=2x，代零点y=0,y′=0，再微分得y″=1。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-10",
      "topicId": "huali.math.c05.s01.t01",
      "type": "legacy",
      "reason": "写成右端点和 (1/n)Σ[1+(k/n)²]⁻¹，积分π/4。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-11",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "两项同为外函数导数乘1及−1，和为0。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-12",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "视x为y函数，dx/dy+x/y=3y，乘y后得(xy)′=3y²；初值常数为0，y=√x。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-13",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "2/[1+(2x+1)²]^(3/2)=√2/2，解x=−1或0，排除0。",
      "tier": "core"
    },
    {
      "id": "exam-2012-2-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "csc x=1/x+x/6+O(x³)，所以a=1、差首项x/6，k=1。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-2-17",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "切点横坐标e²，AB斜率2/(e²−1)，分段原函数得面积2；垫片体积差为2π(e²−1)/3。",
      "tier": "stretch"
    },
    {
      "id": "exam-2012-2-18",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "径向积分后为(1/4)∫sinθ cosθ(1+cosθ)^4 dθ，代u=cosθ得16/15。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-2-19",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "联立ODE得f=eˣ；y′=2xy+1，y″=(2+4x²)y+2x与x同号，唯一拐点原点。",
      "tier": "stretch"
    },
    {
      "id": "exam-2012-2-21",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "幂和严格增给唯一根，随n下降；几何求和得2x_n−1=x_n^(n+1)→0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2012-3-3",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "第一象限两圆间，固定x∈[0,2]，从√(2x−x²)到√(4−x²)，极坐标r已吸收。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-3-9",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "对数比在π/4处比较导数2与−√2，故极限指数−√2。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-3-10",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "内层ln√e=1/2，外层用斜率2的分支，乘内导1/(2e)。",
      "tier": "core"
    },
    {
      "id": "exam-2012-3-11",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "连续性先得f(0,1)=1，再由可微定义读线性主部2x−(y−1)。",
      "tier": "core"
    },
    {
      "id": "exam-2012-3-12",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "极角arctan1至arctan4，r²≤4/(sinθcosθ)，积分2ln4。",
      "tier": "applied"
    },
    {
      "id": "exam-2012-3-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "先比较指数差 x²−(2−2cos x)∼x⁴/12，指数差商趋1。",
      "tier": "core"
    },
    {
      "id": "exam-2012-3-16",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "竖切x∈(0,1]、y从√x到1/√x，先积y得eˣ(1−x²)/2，再积分1/2。",
      "tier": "stretch"
    },
    {
      "id": "exam-2012-3-17",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "积分两边际成本得C，约束y=50−x后最小在24、26，代得11118且边际均32。",
      "tier": "stretch"
    },
    {
      "id": "exam-2011-1-1",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "x=3为三重根，y″在该点有一次变号因子；其余所列根无二阶变号。",
      "tier": "core"
    },
    {
      "id": "exam-2011-1-3",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "驻点Hessian对角为f″(0)ln f(0)、f″(0)，混合项零；两正给选A。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-1-4",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "区间内 ln sin<ln cos<0，而ln cot>0，故I<K<J。",
      "tier": "core"
    },
    {
      "id": "exam-2011-1-9",
      "topicId": "huali.math.c07.s03.t01",
      "type": "legacy",
      "reason": "y′=tan x，弧长积分sec x，代0与π/4得ln(1+√2)。",
      "tier": "core"
    },
    {
      "id": "exam-2011-1-10",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "乘eˣ，(eˣy)′=cos x；零初值给e^(−x)sin x。",
      "tier": "core"
    },
    {
      "id": "exam-2011-1-11",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "Fₓₓ=y²g′(xy)，g(t)=sin t/(1+t²)且g′(0)=1，基点4。",
      "tier": "core"
    },
    {
      "id": "exam-2011-1-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "分子对数=−x/2+o(x)、分母eˣ−1∼x，指数−1/2。",
      "tier": "core"
    },
    {
      "id": "exam-2011-1-16",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "g′(1)=0，二阶链式代入u=v=1，仅余f₁+f₁₁+f₁₂。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-1-17",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "奇函数h=k arctan x−x；k≤1仅零根，k>1正半轴先增后减至负无穷，一对非零对称根。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-1-18",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "积分1/t比较相邻倒数得不等式；a_n单调减且用调和和比较积分知有下界。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-1-19",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "分别对x,y分部，x=1、y=1处边界由已知恒零，x=0、y=0因因子零，余∫∫f=a。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-2-1",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "3sin x−sin3x=4sin³x∼4x³，c=4,k=3。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-2",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "拆为f(x)/x−2f(x³)/x³，趋−f′(0)。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-3",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "令u=x−2，导数为(3u²−1)/(u³−u)，两零点且均不落缺点。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-4",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "强迫项双指数分别对应两个单特征根；特解取 x(Ae^(λx)+Be^(−λx))。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-5",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "Hessian对角为f″g、fg″，混合零；f″<0,g″>0使其正定。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-9",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "取对数ln[(1+2ˣ)/2]∼xln2/2，回代√2。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-12",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "正半轴代u=λx，原式=(1/λ)∫ue^(−u)du=1/λ。",
      "tier": "core"
    },
    {
      "id": "exam-2011-2-13",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "θ∈[π/4,π/2]、r≤2sinθ，径向积分后4∫cosθ sin⁵θ=7/12。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-2-15",
      "topicId": "huali.math.c02.s04.t01.n04",
      "type": "legacy",
      "reason": "近0分子∼x³/3；∞用分部得主项2xln x，合1<α<3。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-2-16",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "dy/dx=(t²−1)/(t²+1)，二阶导4t/(1+t²)^3；极值在±1，拐点t=0。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-2-18",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "倾角局部α=y+π/4，y′=tanα，积分ln sinα=x+ln(√2/2)，取过原点支。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-2-20",
      "topicId": "huali.math.c07.s01.t01",
      "type": "legacy",
      "reason": "体积分两段，从−1至2得9π/4；截面积关于y=1/2对称，平均提升3/2，功为27×10³πg/8。",
      "tier": "stretch"
    },
    {
      "id": "exam-2011-3-9",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "先算t极限得 xe^(3x)，再求导为(1+3x)e^(3x)。",
      "tier": "core"
    },
    {
      "id": "exam-2011-3-10",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "令u=x/y，d ln z=(ln(1+u)+u/(1+u))du，基点z=2,u=1。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-3-11",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "在原点隐式求导2(1+y′)=y′，切线斜率−2。",
      "tier": "core"
    },
    {
      "id": "exam-2011-3-12",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "x从1至2用圆盘体积π∫(x²−1)dx=4π/3。",
      "tier": "core"
    },
    {
      "id": "exam-2011-3-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "根号展开为1+x−x²/2+o(x²)，分母∼x²。",
      "tier": "core"
    },
    {
      "id": "exam-2011-3-16",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "内层f在极值处一阶均为0，二阶链式只余外f₁₁(2,2)+f₂(2,2)内f₁₂(1,1)。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-3-17",
      "topicId": "huali.math.c06.s02.t02",
      "type": "legacy",
      "reason": "代u=√x后分两项分部，结果可微分还原，含+2√(1−x)与−4√x。",
      "tier": "applied"
    },
    {
      "id": "exam-2011-3-18",
      "topicId": "huali.math.c04.s01.t01",
      "type": "legacy",
      "reason": "导数=(3−x²)/(1+x²)；局部极小x=−√3恰为零，右边过极大后只再穿零一次。",
      "tier": "stretch"
    },
    {
      "id": "exam-2011-3-19",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "沿s=x+y换参数得∫₀ᵗs f′(s)ds=t²f(t)/2，微分得f′/f=2/(2−t)，初值给4/(2−t)²。",
      "tier": "stretch"
    },
    {
      "id": "exam-2010-1-1",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "取对数−x[ln(1−a/x)+ln(1+b/x)]→a−b。",
      "tier": "core"
    },
    {
      "id": "exam-2010-1-2",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "对隐式条件用算子x∂ₓ+y∂ᵧ，作用后y/x项为0，z/x项给(xzₓ+yzᵧ−z)/x，故目标为z。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-1-3",
      "topicId": "huali.math.c07.s06.t01",
      "type": "legacy",
      "reason": "0端等价x^(2/m−1/n)指数大于−1，1端对数幂可积，皆收敛。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-1-4",
      "topicId": "huali.math.c11.s01.t01",
      "type": "legacy",
      "reason": "将和写成双重黎曼和，连续函数[1/(1+x)][1/(1+y²)]在单位方形积分πln2/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-1-9",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "t=0时y′_t=0,y″_t=0而x′_t=−1，参数二阶导为0。",
      "tier": "core"
    },
    {
      "id": "exam-2010-1-10",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "代t=√x，原式2∫₀^πt²cos t dt，两次分部给−4π。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-1-15",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "令特解=eˣu，方程化u″−u′=2x，取u=−x²−2x，另加eˣ、e^(2x)齐次项。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-1-16",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "f′=2x∫₁^(x²)e^(−t²)dt，变号点−1、0、1；代积分得0及(1−1/e)/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-1-17",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "ln(1+t)<t故前者较小，后者分部得1/(n+1)²，夹逼到0。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-2-1",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "化为 sgn(x)√(1+x²)/(x+1)，0跳跃、1可去，−1唯一无穷间断。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-2-2",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "在线性算子下系数为λ+μ和λ−μ，非齐次要求1、齐次要求0，均1/2。",
      "tier": "core"
    },
    {
      "id": "exam-2010-2-3",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "相切时2x=a/x且x²=a ln x，得ln x=1/2，a=2e。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-2-9",
      "topicId": "huali.math.c08.s09.t01",
      "type": "legacy",
      "reason": "特征多项式(r−2)(r²+1)，基底e^(2x)、cos x、sin x。",
      "tier": "core"
    },
    {
      "id": "exam-2010-2-10",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "除法得2x−2x/(x²+1)，余项两端均消失。",
      "tier": "core"
    },
    {
      "id": "exam-2010-2-11",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "递推求导为−2ⁿ(n−1)!(1−2x)^(−n)，代0。",
      "tier": "core"
    },
    {
      "id": "exam-2010-2-12",
      "topicId": "huali.math.c07.s03.t01",
      "type": "legacy",
      "reason": "极坐标弧元√(r²+r′²)=√2e^θ，积分√2(e^π−1)。",
      "tier": "core"
    },
    {
      "id": "exam-2010-2-13",
      "topicId": "huali.math.c04.s08.t01",
      "type": "legacy",
      "reason": "对d²=l²+w²隐式时导，(12×2+5×3)/13=3 cm/s。",
      "tier": "core"
    },
    {
      "id": "exam-2010-2-17",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "二阶参数求导后得ψ″−ψ′/(1+t)=3(1+t)，两初值给ψ′=3t(1+t)，再积分。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-2-18",
      "topicId": "huali.math.c07.s01.t01",
      "type": "legacy",
      "reason": "椭圆截面取y从−b至b/2，以条宽2a√(1−y²/b²)积分，乘lρ给(2π/3+√3/4)ablρ。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-2-19",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "链式代换令两个纯二阶系数分别为4+12a+5a²及4+12b+5b²；两异根−2与−2/5使变换可逆。",
      "tier": "stretch"
    },
    {
      "id": "exam-2010-2-20",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "原式含面积元r，换成直角为∫₀¹∫₀ˣ y√(1−x²+y²)，内积分后得1/3−π/16。",
      "tier": "stretch"
    },
    {
      "id": "exam-2010-2-21",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "对h=f−x³/3分别在两个半区间用中值定理，相加为2(h(1)−h(0))=0。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-3-1",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "拆(aeˣ−(eˣ−1)/x)→a−1=1，a=2。",
      "tier": "core"
    },
    {
      "id": "exam-2010-3-3",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "h=f∘g，h′(x₀)=0且h″=f′(a)g″(x₀)，f′(a)>0时为极大。",
      "tier": "core"
    },
    {
      "id": "exam-2010-3-4",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "对数十次幂除x趋0，x除以e^(x/10)趋0，故f<g<h。",
      "tier": "core"
    },
    {
      "id": "exam-2010-3-9",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "代x=0得y(0)=0，求导右边在0为0，左边为1+y′(0)。",
      "tier": "core"
    },
    {
      "id": "exam-2010-3-10",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "圆盘积分π∫ₑ∞dx/[x(1+ln²x)]，以u=ln x得π²/4。",
      "tier": "core"
    },
    {
      "id": "exam-2010-3-11",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "弹性pR′/R=1+p³，分离积分lnR=ln p+(p³−1)/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-3-12",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "在x=−1二阶导为0得a=3，再代y=0得b=3。",
      "tier": "core"
    },
    {
      "id": "exam-2010-3-15",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "x^(1/x)−1∼ln x/x，取对数再除ln x得−1。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-3-16",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "以y为外变量−1至1，x从√2|y|到√(1+y²)；奇y项消去，余内积分1/4+2y²−9y⁴/4，合14/15。",
      "tier": "stretch"
    },
    {
      "id": "exam-2010-3-17",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "|y(x+2z)|≤√5|y|√(x²+z²)≤5√5，两步均可等号且可取双符号。",
      "tier": "applied"
    },
    {
      "id": "exam-2010-3-19",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "积分中值给η；由f(η)=f(0)得此前一点f′=0。若f″始终同号，则η以后f(2)、f(3)都严格在f(0)同侧，违背两者和；二阶导达布性处理变号。",
      "tier": "stretch"
    },
    {
      "id": "exam-2009-1-1",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "f中一次项须消失得a=1，三次系数1/6=−b。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-1-2",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "原图D₁为上三角，积分正，左右按y对称为0，下三角负，选A。",
      "tier": "core"
    },
    {
      "id": "exam-2009-1-3",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "原图F过原点且连续；−1到0斜率1，0到1降，1到2升，2后水平，只有D。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-1-9",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "zᵧ=xf₂，再对x求导得f₂+xf₁₂+xyf₂₂。",
      "tier": "core"
    },
    {
      "id": "exam-2009-1-10",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "重根1给算子(D−1)²，线性特解x+2，初值令齐次部分为−xeˣ。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-1-15",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "x²(2+y²)≥0，y ln y在y=1/e极小，唯一最小−1/e。",
      "tier": "core"
    },
    {
      "id": "exam-2009-1-17",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "切点横坐标1，锥半径(4−x)/2，扣除x=1至2椭球帽，体积9π/4−5π/4=π。",
      "tier": "stretch"
    },
    {
      "id": "exam-2009-1-18",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "减端点割线构造罗尔；右差商用中值点ξ∈(0,x)推出导数极限A。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-2-1",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "分母在整数为0，分子仅−1、0、1同为简单零点可去。",
      "tier": "core"
    },
    {
      "id": "exam-2009-2-3",
      "topicId": "huali.math.c10.s10.t01",
      "type": "legacy",
      "reason": "全微分积为(x²+y²)/2+C，原点严格极小。",
      "tier": "core"
    },
    {
      "id": "exam-2009-2-4",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "第一块换序x从1到y，和第二块相邻，得x从1到4−y，y∈[1,2]。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-2-5",
      "topicId": "huali.math.c04.s06.t01",
      "type": "legacy",
      "reason": "曲率中心在左下方，切斜率−1且f″(1)<0；二阶不变号使其递减并严格低于切线，f(2)<0。",
      "tier": "stretch"
    },
    {
      "id": "exam-2009-2-9",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "t=1时x′=−1、y′=−2，切线过原点斜率2。",
      "tier": "core"
    },
    {
      "id": "exam-2009-2-10",
      "topicId": "huali.math.c07.s05.t01",
      "type": "legacy",
      "reason": "对称性给积分−2/k且须k<0，从等式得−2。",
      "tier": "core"
    },
    {
      "id": "exam-2009-2-11",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "分部把sin nx的原函数−cos nx/n提出，边界及余积分均为O(1/n)。",
      "tier": "core"
    },
    {
      "id": "exam-2009-2-12",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "零点y=0且y′=1；再微分得2y′+eʸ(y′)²+(x+eʸ)y″=0，代得−3。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-2-13",
      "topicId": "huali.math.c04.s01.t03",
      "type": "legacy",
      "reason": "取对数2xln x，导数在1/e从负转正，最小值e^(−2/e)。",
      "tier": "core"
    },
    {
      "id": "exam-2009-2-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "1−cos x∼x²/2，ln(1+tan x)=x−x²/2+o(x²)，乘除得1/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-2-16",
      "topicId": "huali.math.c06.s02.t02",
      "type": "legacy",
      "reason": "令g=ln(1+√((1+x)/x))分部；所给原函数逐项微分并以x>0化简恰为g。",
      "tier": "stretch"
    },
    {
      "id": "exam-2009-2-17",
      "topicId": "huali.math.c10.s09.t01",
      "type": "legacy",
      "reason": "先用链式得zᵧ=f₁−f₂+xf₃，再对x求导，混合f₁₂抵消，余所列五项及f₃。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-2-18",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "令p=y′，方程给p=2+Cx；面积条件定y=2x+3x²，柱壳积2π∫₀¹xy=17π/6。",
      "tier": "stretch"
    },
    {
      "id": "exam-2009-2-19",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "平移后令t=(y−x)/√2≥0，半圆半径√2，以条宽积分−√2∫₀^√2 2t√(2−t²)dt=−8/3。",
      "tier": "applied"
    },
    {
      "id": "exam-2009-3-3",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "相减成∫₁ˣ(sin t−1)/t dt，正半轴被积函数非正，倒序时严格为正，仅0<x<1。",
      "tier": "core"
    },
    {
      "id": "exam-2009-3-9",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "分子∼e x²/2，根式减1∼x²/3，商3e/2。",
      "tier": "core"
    },
    {
      "id": "exam-2009-3-10",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "对x的对数导数为ln(x+eʸ)+x/(x+eʸ)，基点乘z=2。",
      "tier": "core"
    },
    {
      "id": "exam-2009-3-19",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "积分等式微分得(2y−x)y′=2y，正函数且x→1⁺给y(1)=1；反求x(y)用积分因子√y，得(2y+1/√y)/3。",
      "tier": "stretch"
    },
    {
      "id": "exam-2008-1-1",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "变上限导数为2x ln(2+x²)，对数恒正，仅x=0使导数为0，选B。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-2",
      "topicId": "huali.math.c10.s04.t02",
      "type": "legacy",
      "reason": "偏导分别为y/(x²+y²)、−x/(x²+y²)，基点梯度(1,0)，选A。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-3",
      "topicId": "huali.math.c08.s09.t01",
      "type": "legacy",
      "reason": "特征根1、±2i，多项式(r−1)(r²+4)，选D。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-4",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "x_n单调则复合仍单调且有界，故收敛；f不必连续。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-9",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "(xy)′=0，初值给xy=1，取含1的正半轴。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-10",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "在(0,1)全求导得1+(y′−1)=1，切线斜率1。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "令u=sin x，u−sin u∼u³/6，再乘sin x∼x。",
      "tier": "core"
    },
    {
      "id": "exam-2008-1-17",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "平面给x+y=5−3z，故(5−3z)²≤4z²，得1≤z≤5；两端x=y取等。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-1-18",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "差商是短区间上的平均值，趋f(x)；G(x+2)−G(x)=0由周期积分消去。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-1",
      "topicId": "huali.math.c04.s01.t02",
      "type": "legacy",
      "reason": "展开导数x(4x²−9x+4)，后者有两个不同非零实根，共3。",
      "tier": "core"
    },
    {
      "id": "exam-2008-2-2",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "对照原图，分部积分得af(a)−∫f，正是曲线与顶部横边间的曲边三角形ACD。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-4",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "0点因x ln|x|趋零可去；1点两侧分别趋±sin1，跳跃。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-6",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "图示1≤r≤u且0≤θ≤v，面积元r与分母相消，F=v∫₁ᵘf(r²)dr。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-9",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "有界连续保证xf(x)趋0，原商与f(x)/2同极限，故f(0)=2。",
      "tier": "core"
    },
    {
      "id": "exam-2008-2-10",
      "topicId": "huali.math.c08.s03.t01",
      "type": "legacy",
      "reason": "改写(y/x)′=e^(−x)，积分得Cx−xe^(−x)，按不跨0区间。",
      "tier": "core"
    },
    {
      "id": "exam-2008-2-12",
      "topicId": "huali.math.c04.s05.t01",
      "type": "legacy",
      "reason": "x非零时y″=(10/9)x^(−4/3)(x+1)，仅−1变号，0处同号。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-13",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "对数求偏导ln(y/x)/y−1/y，基点乘z=√2。",
      "tier": "core"
    },
    {
      "id": "exam-2008-2-16",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "初值方程给eˣ=1+t²，换上限成eˣ−1后dy/dx=xeˣ，再导得(x+1)eˣ。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-17",
      "topicId": "huali.math.c06.s04.t02",
      "type": "legacy",
      "reason": "x=sin u，原式∫₀^(π/2)u sin²u du，分部后π²/16+1/4。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-18",
      "topicId": "huali.math.c11.s02.t01.n02",
      "type": "legacy",
      "reason": "x≤1/2全段取1；其余在y=1/x分拆，内积分2x+1/(2x)，合19/4+ln2。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-19",
      "topicId": "huali.math.c08.s02.t01",
      "type": "legacy",
      "reason": "对累计面积和体积微分得sqrt(1+f′²)=f；严格递增在x>0给f>1，积分arcosh f=x，得cosh x。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-20",
      "topicId": "huali.math.c03.s06.t01",
      "type": "legacy",
      "reason": "连续积分均值夹在最值之间；若φ″≥0，φ′单调且由[1,2]割线正得φ在[2,3]严格增，矛盾。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-2-21",
      "topicId": "huali.math.c10.s11.t01",
      "type": "legacy",
      "reason": "x+y=4−z且(x+y)²≤2z，故z∈[2,8]，端点x=y可取，目标z+z²。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-3-1",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "短区间平均趋f(0)，而原点未定义，故可去间断。",
      "tier": "core"
    },
    {
      "id": "exam-2008-3-3",
      "topicId": "huali.math.c10.s02.t01",
      "type": "legacy",
      "reason": "x轴差商用e^|x|左右异号；y轴差商e^(y²)−1除y趋0。",
      "tier": "core"
    },
    {
      "id": "exam-2008-3-9",
      "topicId": "huali.math.c02.s05.t01",
      "type": "legacy",
      "reason": "拼接要求c²+1=2/c，有效正根唯一为1。",
      "tier": "core"
    },
    {
      "id": "exam-2008-3-10",
      "topicId": "huali.math.c06.s04.t01",
      "type": "legacy",
      "reason": "令s=x+1/x，由s²−2=(x⁴+1)/x²，将右式写成s/(s²−2)，积分得ln3/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-3-11",
      "topicId": "huali.math.c11.s01.t02",
      "type": "legacy",
      "reason": "y项因圆域对称消去，极坐标对x²积分为(1/4)∫cos²θ=π/4。",
      "tier": "core"
    },
    {
      "id": "exam-2008-3-15",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "sin x/x=1−x²/6+o(x²)，对数首项−x²/6。",
      "tier": "core"
    },
    {
      "id": "exam-2008-3-16",
      "topicId": "huali.math.c10.s06.t01",
      "type": "legacy",
      "reason": "令S=x+y+z，隐式偏导得zₓ=(2x−φ′)/(1+φ′)、zᵧ类似；u=2/(1+φ′)，uₓ=−2φ″(1+2x)/(1+φ′)^3。",
      "tier": "applied"
    },
    {
      "id": "exam-2008-3-18",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "对周期积分的起点求导得零；G的被积函数2周期且整周期积分0，所以G以2为周期。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-1-1",
      "topicId": "huali.math.c02.s04.t01.n03",
      "type": "legacy",
      "reason": "ln(1+x)−ln(1−√x)主项√x，选B。",
      "tier": "core"
    },
    {
      "id": "exam-2007-1-2",
      "topicId": "huali.math.c04.s07.t01",
      "type": "legacy",
      "reason": "x=0竖直，负无穷y→0，正无穷y−x→0，共三条。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-1-3",
      "topicId": "huali.math.c05.s03.t01",
      "type": "legacy",
      "reason": "f为奇使F偶，F(2)=π/2而F(3)=π/2−π/8，故C。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-1-4",
      "topicId": "huali.math.c02.s01.t01",
      "type": "legacy",
      "reason": "D取f(x)=|x|反例，对称差商为0而零点不可导。",
      "tier": "core"
    },
    {
      "id": "exam-2007-1-5",
      "topicId": "huali.math.c04.s04.t01",
      "type": "legacy",
      "reason": "严格凸使相邻割线斜率递增；前两项若增加，后续每步至少同一正增量，必发散。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-1-11",
      "topicId": "huali.math.c06.s04.t01",
      "type": "legacy",
      "reason": "u=1/x，原式∫_(1/2)^1u eᵘ du，值√e/2。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-1-12",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "固定y分别求xʸ、yˣ的偏导，代链式。",
      "tier": "core"
    },
    {
      "id": "exam-2007-1-13",
      "topicId": "huali.math.c08.s08.t01",
      "type": "legacy",
      "reason": "齐次根1、3，而特解Ae^(2x)给−A=2。",
      "tier": "core"
    },
    {
      "id": "exam-2007-1-17",
      "topicId": "huali.math.c10.s10.t02",
      "type": "legacy",
      "reason": "令X=x²、Y=y²，X+Y≤4，目标X(1−Y)+2Y；按Y≤1与≥1取端点，可验0≤f≤8且可达。",
      "tier": "stretch"
    },
    {
      "id": "exam-2007-2-2",
      "topicId": "huali.math.c02.s06.t01",
      "type": "legacy",
      "reason": "0两侧为−1和1，跳跃；±π/2及1处因非零系数的极点而非第一类。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-2-7",
      "topicId": "huali.math.c10.s02.t02",
      "type": "legacy",
      "reason": "C正是取零线性部分时的可微定义；两轴偏导不足。",
      "tier": "core"
    },
    {
      "id": "exam-2007-2-8",
      "topicId": "huali.math.c11.s02.t01.n01",
      "type": "legacy",
      "reason": "正弦在[π/2,π]递减，固定y∈[0,1]后x∈[π−arcsin y,π]。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-2-11",
      "topicId": "huali.math.c03.s09.t01",
      "type": "legacy",
      "reason": "arctan与sin三次项差−x³/6。",
      "tier": "core"
    },
    {
      "id": "exam-2007-2-12",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "法线斜率−x′/y′=tan t(1+2cos t)，t=π/4给1+√2。",
      "tier": "core"
    },
    {
      "id": "exam-2007-2-13",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "反复求导(-1)^n2ⁿn!(2x+3)^(−n−1)，代0。",
      "tier": "core"
    },
    {
      "id": "exam-2007-2-15",
      "topicId": "huali.math.c10.s05.t01",
      "type": "legacy",
      "reason": "算子x∂ₓ−y∂ᵧ作用于y/x、x/y分别给−2y/x、2x/y。",
      "tier": "core"
    },
    {
      "id": "exam-2007-2-17",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "legacy",
      "reason": "单调反函数的零积分条件确定f(0)=0；求导得xf′(x)=x(cos x−sin x)/(sin x+cos x)，积分为ln(sin x+cos x)。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-2-18",
      "topicId": "huali.math.c07.s04.t01",
      "type": "legacy",
      "reason": "圆盘法得π∫₀∞ x e^[−(ln a)x/a]dx=π(a/ln a)²，a/ln a在e最小。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-2-19",
      "topicId": "huali.math.c08.s06.t01",
      "type": "legacy",
      "reason": "令p=y′，反解dx/dp−x/p=p；初值给x=p²，取p>0再积分。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-2-20",
      "topicId": "huali.math.c02.s09.t02",
      "type": "legacy",
      "reason": "隐式初值y=1,y′=1,y″=2，故u=ln y−sin x有u′(0)=0,u″(0)=1。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-2-22",
      "topicId": "huali.math.c11.s02.t02",
      "type": "legacy",
      "reason": "内菱形积x²为1/3；外菱形环四倍第一象限，径向长度1/(sinθ+cosθ)，得4√2ln(1+√2)。",
      "tier": "stretch"
    },
    {
      "id": "exam-2007-3-5",
      "topicId": "huali.math.c02.s09.t01",
      "type": "legacy",
      "reason": "弹性绝对值2P/(160−2P)=1，P=40。",
      "tier": "core"
    },
    {
      "id": "exam-2007-3-11",
      "topicId": "huali.math.c02.s03.t01.n02",
      "type": "legacy",
      "reason": "分子多项式除指数2ˣ趋0，乘有界三角和仍0。",
      "tier": "core"
    },
    {
      "id": "exam-2007-3-14",
      "topicId": "huali.math.c08.s04.t01",
      "type": "legacy",
      "reason": "令u=y/x，xu′=−u³/2，积分u⁻²=1+ln x，取初值正支。",
      "tier": "applied"
    },
    {
      "id": "exam-2007-3-17",
      "topicId": "huali.math.c04.s03.t01.n01",
      "type": "legacy",
      "reason": "x=y(1+ln y)，反求导得y″=−1/[y(2+ln y)^3]，在(1,1)邻域为负。",
      "tier": "applied"
    },
    {
      "id": "ZY:ZY2027-M1-A-00-010",
      "topicId": "huali.math.c01.s03.t01",
      "type": "bank",
      "reason": "原图两非零根异号，乘积−2/a<0且和−b/a<0，得a>0、b>0。",
      "tier": "applied"
    },
    {
      "id": "ZY:ZY2027-M1-A-12-004",
      "topicId": "huali.math.c07.s04.t01",
      "type": "bank",
      "reason": "高h处半径平方ah，V=πa³/2，时间V/Q；向上搬运距离a−h，功ρg∫πah(a−h)dh。",
      "tier": "applied"
    },
    {
      "id": "ZY:ZY2027-M1-B-10-024",
      "topicId": "huali.math.c11.s04.t01",
      "type": "bank",
      "reason": "质心差的分子F(a)=∫₀ᵃxf−2a∫f/3，F(0)=F′(0)=0且F″=(af′−f)/3>0。",
      "tier": "stretch"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-030",
      "topicId": "huali.math.c08.s08.t01",
      "type": "bank",
      "reason": "逆函数关系y″/(y′)³=−x″，得x″−x=eʸ+sin y，特解 yeʸ/2−sin y/2。",
      "tier": "stretch"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-037",
      "topicId": "huali.math.c08.s02.t01",
      "type": "bank",
      "reason": "近初始点求导得r²=√(r²+r′²)，分离u=1/r得arccos u=π/3±θ，两支为所列直线局部极式。",
      "tier": "stretch"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-f-01",
      "topicId": "huali.math.c05.s04.t01.n01",
      "type": "bank",
      "reason": "在移位有定义的一侧，分子化为两端的短积分之差，比值趋f(x)−f(x₀)。",
      "tier": "applied"
    },
    {
      "id": "LL:ll880-2027-m1-ch04-f-02",
      "topicId": "huali.math.c09.s01.t01",
      "type": "bank",
      "reason": "a×b=(−7,−5,−1)，令r为其t倍，标量投影于c为−7t=14，得(14,10,2)。",
      "tier": "applied"
    },
    {
      "id": "LL:ll880-2027-m1-ch03-s-s-09",
      "topicId": "huali.math.c04.s01.t02",
      "type": "bank",
      "reason": "差商即f′(x²)，令u=x²积分得2u−u ln u，唯一内点极大在e，端点约定另说明。",
      "tier": "applied"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-f-04",
      "topicId": "huali.math.c08.s04.t01",
      "type": "bank",
      "reason": "直接识别左边为d(x+ye^(x/y))，通积分x+ye^(x/y)=C。",
      "tier": "applied"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-b-s-07",
      "topicId": "huali.math.c08.s06.t01",
      "type": "bank",
      "reason": "径向代换得(rf′)′=r³，积分得r⁴/16+C₁ln r+C₂；若含原点光滑则C₁=0。",
      "tier": "stretch"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-11",
      "topicId": "huali.math.c08.s08.t01",
      "type": "bank",
      "reason": "三角域沿s=x+y换序，奇项互换抵消，得∫₀ᵗs(f″−f)=0；初值1、1给eˣ。",
      "tier": "stretch"
    },
    {
      "id": "LL:ll880-2027-m1-ch07-s-s-17",
      "topicId": "huali.math.c08.s02.t01",
      "type": "bank",
      "reason": "题设理想线性阻尼模型给速率随路程线性下降；答案明确600 m是模型的极限距离，不当作真实运行建议。",
      "tier": "applied"
    },
    {
      "id": "PE:sh-transfer-043c5280c5f0da5b717b6ca4-q04",
      "topicId": "huali.math.c03.s02.t02",
      "type": "bank",
      "reason": "幂指数导数与反正弦链式相加，根式项为1/√((2x−1)(2−2x))。",
      "tier": "core"
    },
    {
      "id": "PE:sh-transfer-6fa5c49fd306dc556528df03-q01",
      "topicId": "huali.math.c08.s02.t01",
      "type": "bank",
      "reason": "置y=0得f(0)=0，差商推出f′=1+f²、初值0，局部解tan x。",
      "tier": "applied"
    },
    {
      "id": "ZY:ZY2027-M1-A-06-011",
      "topicId": "huali.math.c02.s01.t01",
      "type": "bank",
      "reason": "分子、分母各除x−1，得2；已核对第10题还假定导数连续，本题只需点上可导。",
      "tier": "core"
    },
    {
      "id": "ZY:ZY2027-M1-A-08-019",
      "topicId": "huali.math.c05.s03.t01",
      "type": "bank",
      "reason": "奇f的绝对值为偶，原点起的变上限积分为奇；其余分别偶或奇偶混合。",
      "tier": "applied"
    },
    {
      "id": "ZY:ZY2027-M1-B-01-013",
      "topicId": "huali.math.c02.s06.t01",
      "type": "bank",
      "reason": "括号主项−e/(2n)，乘nˣ后左侧全为0，右侧无有限函数值，选A。",
      "tier": "applied",
      "originalTopicId": "huali.math.c02.s02.t02"
    },
    {
      "id": "ZY:ZY2027-M1-B-05-013",
      "topicId": "huali.math.c04.s01.t02",
      "type": "bank",
      "reason": "积分左边严格随y增，右边在x=4最低为0；导数两侧异号，按内点极值选B。",
      "tier": "applied"
    },
    {
      "id": "ZY:ZY2027-M1-B-15-029",
      "topicId": "huali.math.c08.s07.t01",
      "type": "bank",
      "reason": "在非零解不为零的区间做降阶，u′=y₁⁻²exp(−∫P)，给Wronskian非零；例题第二基底xln|x|。",
      "tier": "stretch"
    },
    {
      "id": "PE:sh-transfer-e0c28868cb6a3b255a6f8e04-q04",
      "topicId": "huali.math.c05.s05.t01.n01",
      "type": "bank",
      "reason": "两边求导后x≠0得1/f=−2e^(−x²)；原解析已标明在0需额外连续性。",
      "tier": "core"
    },
    {
      "id": "PE:sh-transfer-d0e0db1b1d0075e5d3ce6e0f-q03",
      "topicId": "huali.math.c08.s03.t01",
      "type": "bank",
      "reason": "识别(xy)′=xeˣ，积得xy=(x−1)eˣ+C，通常在不跨0的区间。",
      "tier": "core"
    },
    {
      "id": "PE:sh-transfer-6fa5c49fd306dc556528df03-q04",
      "topicId": "huali.math.c08.s02.t01",
      "type": "bank",
      "reason": "面积f²/(2f′)=8，分离且f(0)=1给16/(16−x)；解析将含0的适用区间说明清楚。",
      "tier": "applied"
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
      record.topicId === (row.originalTopicId || topic) &&
      record.syllabusTopicIds.includes(record.topicId) &&
      (row.originalTopicId || record.syllabusTopicIds.includes(topic));
  }).map(row => {
    if (row.type === 'legacy') {
      const [,year,track,number] = row.id.split('-');
      return {...row,path:'/legacy-exams/'+year+'-'+track+'/'+number,
        label:year+' 年 · '+['','数学一','数学二','数学三'][Number(track)]+' · 第 '+number+' 题'};
    }
    const original=entries.get(row.id);
    return {...row,path:'/practice/math/question/'+encodeURIComponent(row.id),
      label:({'ZY':'张宇1000题','LL':'李林880题','PE':'上海插班生真题','HUALI':'华理补充真题'})[original.source_bank]+' · '+(original.original_chapter || '')+' · 第 '+original.number+' 题'};
  }).concat(completionRefs.filter(row=>row.topicId===topic).map(row=>({
    ...row,type:'review117',path:'/math-reviewed/'+encodeURIComponent(row.id),
  })));
}
