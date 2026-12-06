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
  });
}
