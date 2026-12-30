import { ChapterSection, SymbolEntry } from '../types/curriculum';

export const CHAPTER_SECTIONS: ChapterSection[] = [
  /* =====================================================================
   * §5.1 约束与广义坐标
   * ===================================================================== */
  {
    id: '5.1',
    code: '§5.1',
    title: '约束与广义坐标',
    shortDesc: '掌握约束的四大分类标准，学会通过广义坐标自动消除完整约束并熟练运用两个速度基本引理。',
    keywords: ['定常约束', '非定常约束', '双面约束', '单面约束', '完整约束', '不完整约束', '几何约束', '运动约束', '广义坐标', '广义速度', '自由度', '纯滚动'],
    subsections: [
      { id: '5.1.1', label: '(1)', title: '约束的概念和分类', anchorId: 'sub-5-1-1' },
      { id: '5.1.2', label: '(2)', title: '广义坐标', anchorId: 'sub-5-1-2' },
    ],
    principles: [
      {
        subsectionId: '5.1.1',
        heading: '(1) 约束的概念和分类',
        paragraphs: [
          '质点系在运动中受到其他物体的几何或运动学限制称为**约束**，其数学表达式称为**约束方程**。从底层物理看，刚性轻杆或光滑导轨本质上是微观弹性刚度 $k \\to \\infty$ 的理想几何近似。分析力学按以下四对标准对约束分类（完整与双面性决定能否降维与方程形式，定常性直接影响机械能守恒性质）：',
        ],
        table: {
          headers: ['分类维度', '类别 A', '类别 B', '核心区别与典型实例'],
          rows: [
            ['是否含速度', '**几何约束** $f(\\mathbf{r}_i,t)=0$', '**运动约束** $g(\\mathbf{r}_i,\\dot{\\mathbf{r}}_i,t)=0$', '仅限制空间位置（如单摆轻杆）vs 限制速度（如纯滚动无打滑）'],
            ['能否积分消元', '**完整约束**（代数或可积微分）', '**不完整约束**（不可积微分/不等式）', '完整约束可消去坐标降维；不完整约束（桌面纯滚圆盘）不能减少位形坐标数'],
            ['是否显含时间', '**定常约束** $\\partial f/\\partial t = 0$', '**非定常约束** $\\partial f/\\partial t \\neq 0$', '静止斜面/固定球面 vs 平动斜面、匀速旋转圆环、摆长变化的摆'],
            ['等式或不等式', '**双面约束** $f = 0$', '**单面约束** $f \\ge 0$（或 $\\le 0$）', '穿环小珠只能沿环运动 vs 球面滑落质点 $r\\ge R$（$N=0$ 时脱离）'],
          ],
        },
        keyFormula:
          '\\text{完整约束：}f_\\beta(\\mathbf{r}_1,\\dots,\\mathbf{r}_N, t) = 0 \\qquad \\text{微分约束：}\\sum_{i=1}^{3N} a_{\\beta i}dx_i + a_{\\beta 0}dt = 0',
        derivation: {
          title: '如何判定一条微分约束是不是“完整约束”？（可积性判别）',
          steps: [
            '例 1（可积 → 完整）：圆柱沿直线纯滚动，$dx - R\\,d\\phi = 0$ 直接积分得 $x - R\\phi = C$，化为位置代数方程，因此是**完整约束**。',
            '例 2（不可积 → 不完整）：薄圆盘在水平面转向纯滚动，$\\omega_1 = dx - R\\cos\\theta\\,d\\phi = 0,\\; \\omega_2 = dy - R\\sin\\theta\\,d\\phi = 0$。',
            '这两条约束依赖路径历史：让圆盘先转一圈航向再回原朝向，接触点可在桌面产生任意净平移，无法写成有限位置等式 $f(x,y,\\theta,\\phi)=0$（严格微分几何判别为两形式弗罗贝尼乌斯条件被破坏：$d\\omega_1\\wedge\\omega_1\\wedge\\omega_2 \\neq 0$，不存在积分因子），故为**不完整约束**。',
          ],
        },
      },
      {
        subsectionId: '5.1.2',
        heading: '(2) 广义坐标与速度基本引理',
        paragraphs: [
          '$N$ 个质点受 $k$ 个独立完整约束时，只需 $s = 3N - k$ 个相互独立的参变量 $q_1,\\dots,q_s$ 即可唯一确定位形，称为**广义坐标**，$s$ 称为**完整系统的自由度**，$\\dot{q}_\\alpha = dq_\\alpha/dt$ 称为**广义速度**。若体系另受 $m$ 个独立线性微分型不完整约束，位形坐标数仍为 $s = 3N - k$，但瞬时独立广义速度数降为 $3N - k - m$。',
        ],
        bullets: [
          '**位形变换式**：$\\mathbf{r}_i = \\mathbf{r}_i(q_1,\\dots,q_s,t)$ 自动满足全部完整约束方程，直接从 $3N$ 维降维到 $s$ 维。',
          '**速度变换式**：对位矢求全导得 $\\mathbf{v}_i = \\sum_{\\alpha=1}^s \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\dot{q}_\\alpha + \\frac{\\partial\\mathbf{r}_i}{\\partial t}$（定常约束且选取不含时间的广义坐标变换时，最后一项 $\\frac{\\partial\\mathbf{r}_i}{\\partial t}=0$）。',
          '**两个必背速度引理（§5.3 推导拉格朗日方程的钥匙）**：几何上，$\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}$ 就是沿第 $\\alpha$ 个独立旋钮方向的切向基矢，故把旋钮转速拧快 1 单位，真实速度恰好按该切向基矢线性增加。',
        ],
        keyFormula:
          '\\text{引理 1：}\\frac{\\partial\\mathbf{v}_i}{\\partial\\dot{q}_\\alpha} = \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} \\qquad \\text{引理 2：}\\frac{d}{dt}\\!\\left(\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\right) = \\frac{\\partial\\mathbf{v}_i}{\\partial q_\\alpha}',
        derivation: {
          title: '2 步证明两个速度基本引理（零基础必看，后面推导全靠它！）',
          steps: [
            '引理 1（“消点公式”）：在 $\\mathbf{v}_i = \\sum_\\beta \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\beta}\\dot{q}_\\beta + \\frac{\\partial\\mathbf{r}_i}{\\partial t}$ 中，只有 $\\dot{q}_\\alpha$ 显式一次出现，对 $\\dot{q}_\\alpha$ 求偏导直接剩下其系数 $\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}$。',
            '引理 2（“求导交换”）：将 $\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}(q_1,\\dots,q_s,t)$ 对 $t$ 求全导得 $\\sum_\\beta\\frac{\\partial^2\\mathbf{r}_i}{\\partial q_\\beta\\partial q_\\alpha}\\dot{q}_\\beta + \\frac{\\partial^2\\mathbf{r}_i}{\\partial t\\partial q_\\alpha}$，交换二阶偏导次序即恰好等于 $\\frac{\\partial\\mathbf{v}_i}{\\partial q_\\alpha}$！',
          ],
        },
        embedModelId: 'model-5-1',
      },
    ],
    examples: [
      {
        id: 'ex-5-1-1',
        number: '例题 5.1',
        title: '光滑球面顶部滑落的单面约束脱离角',
        tags: ['单面约束', '不等式约束', '临界角'],
        statement:
          '质量为 $m$ 的质点自半径为 $R$ 的光滑固定半球面顶点以初速 $v_0$ 沿球面下滑（单面约束 $r \\ge R$）。求质点脱离球面时的临界极角 $\\theta_c$；验证当 $v_0 \\to 0$ 时 $\\theta_c = \\arccos(2/3) \\approx 48.2^\\circ$。',
        solutionSteps: [
          '贴面下滑阶段沿径向由牛顿第二定律：$mg\\cos\\theta - N = m\\frac{v^2}{R}$。',
          '由机械能守恒：$\\frac{1}{2}mv^2 - \\frac{1}{2}mv_0^2 = mgR(1 - \\cos\\theta)$，代回得 $N(\\theta) = mg(3\\cos\\theta - 2) - \\frac{mv_0^2}{R}$。',
          '单面约束要求 $N(\\theta) \\ge 0$。当 $0 \\le v_0 < \\sqrt{gR}$ 时，令 $N(\\theta_c) = 0$ 解得 $\\cos\\theta_c = \\frac{2}{3} + \\frac{v_0^2}{3gR}$（若 $v_0 \\ge \\sqrt{gR}$ 则在顶点 $\\theta=0$ 立即脱离飞出）；特别地，$v_0=0$ 时 $\\theta_c = \\arccos(2/3) \\approx 48.19^\\circ$，此后做自由抛体运动。',
        ],
        preset: {
          modelId: 'model-5-1',
          tab: 'unilateral',
          params: { v0: 0.0, R: 1.8, unilateralMode: true },
          label: '载入本题参数 (v₀ = 0)',
        },
      },
      {
        id: 'ex-5-1-2',
        number: '例题 5.2',
        title: '水平面上纯滚动薄圆盘的不完整约束',
        tags: ['不完整约束', '位形空间', '不可积微分方程'],
        statement:
          '半径为 $R$ 的薄圆盘保持竖直在水平面 $Oxy$ 上无滑动纯滚动。选质心投影 $(x,y)$、盘面航向角 $\\theta$ 与自转角 $\\phi$ 为坐标，写出速度约束方程并说明其自由度特点。',
        solutionSteps: [
          '接触点瞬时速度为零，故质心速度大小 $v = R\\dot{\\phi}$ 且沿航向 $\\theta$：$\\dot{x} - R\\dot{\\phi}\\cos\\theta = 0,\\; \\dot{y} - R\\dot{\\phi}\\sin\\theta = 0$。',
          '两式不可积为有限位置方程，属**不完整约束**：瞬时独立速度只有 2 个（$\\dot{\\phi}, \\dot{\\theta}$），但位形坐标数仍为 4 个 $(x,y,\\theta,\\phi)$。',
        ],
        preset: {
          modelId: 'model-5-1',
          tab: 'nonholonomic',
          params: { spinRate: 1.6, steerRate: 0.55 },
          label: '载入纯滚动转向工况',
        },
      },
    ],
  },

  /* =====================================================================
   * §5.2 虚功原理
   * ===================================================================== */
  {
    id: '5.2',
    code: '§5.2',
    title: '虚功原理',
    shortDesc: '严格区分实位移与虚位移，掌握常见理想约束特征，用虚功原理与未定乘数法高效求解静平衡与约束反力。',
    keywords: ['实位移', '虚位移', '理想约束', '虚功原理', '广义力', '拉格朗日未定乘数', '约束反力'],
    subsections: [
      { id: '5.2.1', label: '(1)', title: '实位移与虚位移', anchorId: 'sub-5-2-1' },
      { id: '5.2.2', label: '(2)', title: '理想约束', anchorId: 'sub-5-2-2' },
      { id: '5.2.3', label: '(3)', title: '虚功原理', anchorId: 'sub-5-2-3' },
      { id: '5.2.4', label: '(4)', title: '拉格朗日未定乘数与约束力', optional: true, anchorId: 'sub-5-2-4' },
    ],
    principles: [
      {
        subsectionId: '5.2.1',
        heading: '(1) 实位移与虚位移',
        paragraphs: [
          '**实位移 $d\\mathbf{r}_i$** 是体系在真实时间 $dt$ 内发生的实际位移（唯一、受主动力和初始条件决定）；**虚位移 $\\delta\\mathbf{r}_i$** 是在**冻结时刻（$\\delta t = 0$）**约束允许的任意无限小假想几何位移（无穷多种可能，仅由该瞬间的约束几何决定）。',
        ],
        keyFormula:
          'd\\mathbf{r}_i = \\sum_{\\alpha=1}^s \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} dq_\\alpha + \\frac{\\partial\\mathbf{r}_i}{\\partial t} dt, \\qquad \\delta\\mathbf{r}_i = \\sum_{\\alpha=1}^s \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} \\delta q_\\alpha',
        bullets: [
          '**定常约束（且选用不含时广义坐标变换 $\\partial\\mathbf{r}_i/\\partial t = 0$）**：实位移 $d\\mathbf{r}_i$ 恰好是诸多允许虚位移中的某一个。',
          '**非定常约束（$\\partial f_\\beta/\\partial t \\neq 0$，或含时坐标变换 $\\partial\\mathbf{r}_i/\\partial t \\neq 0$）**：实位移包含牵连项 $\\frac{\\partial\\mathbf{r}_i}{\\partial t}dt$，不再属于虚位移！',
          '对于约束方程 $f_\\beta(\\mathbf{r}_i, t)=0$，虚位移必须满足切空间条件：$\\sum_i \\nabla_i f_\\beta \\cdot \\delta\\mathbf{r}_i = 0$（注意无 $\\frac{\\partial f_\\beta}{\\partial t}\\delta t$ 项）。',
        ],
      },
      {
        subsectionId: '5.2.2',
        heading: '(2) 理想约束',
        paragraphs: [
          '若体系全部约束反力 $\\mathbf{N}_i$ 在任意虚位移上所作**虚功之和恒为零**，即 $\\sum_{i=1}^N \\mathbf{N}_i\\cdot\\delta\\mathbf{r}_i = 0$，则称该约束为**理想约束**。',
        ],
        table: {
          headers: ['常见理想约束类型', '为何虚功之和恒为零'],
          rows: [
            ['光滑固定或运动的曲面/导轨', '无切向摩擦，反力 $\\mathbf{N}$ 沿冻结曲面法向，严格 $\\mathbf{N}\\perp\\delta\\mathbf{r}$'],
            ['无滑动纯滚动接触面', '静止支撑面上接触点 $\\delta\\mathbf{r}_C=0$；两物体相互纯滚时接触点虚位移相等 $\\delta\\mathbf{r}_{C1}=\\delta\\mathbf{r}_{C2}$，一对等大反向静摩擦力虚功精确抵消'],
            ['不可伸长轻绳 / 刚性轻杆', '两端张力向内拉且等大反向，$\\mathbf{T}_1\\cdot\\delta\\mathbf{r}_1 + \\mathbf{T}_2\\cdot\\delta\\mathbf{r}_2 = -T\\,\\delta|\\mathbf{r}_1-\\mathbf{r}_2| = 0$'],
            ['刚体内部约束与光滑铰链', '作用力与反作用力成对出现且连接点虚位移相同，虚功两两抵消'],
          ],
        },
        keyNote: {
          title: '高频概念误区辨析',
          body: '有滑动摩擦的粗糙面**不是**理想约束；但**移动的光滑斜面、匀速旋转的光滑直杆**仍是理想约束！它们只是“约束力实功 $\\mathbf{N}\\cdot d\\mathbf{r}\\neq 0$”，而“虚功 $\\mathbf{N}\\cdot\\delta\\mathbf{r}\\equiv 0$”依然严格成立。',
          tone: 'warning',
        },
        embedModelId: 'model-5-2-1',
      },
      {
        subsectionId: '5.2.3',
        heading: '(3) 虚功原理与广义力',
        paragraphs: [
          '**虚功原理**：具有**定常、理想、双面约束**的质点系处于静平衡的充要条件是，所有主动力在任意允许虚位移上所作虚功之和等于零（$\\delta W = 0$）；当约束进一步为**完整约束**、可用独立广义坐标表示时，等价于全部广义力各自为零（$Q_\\alpha = 0$）。其物理本质是无摩擦机械不能凭空自发启动——若存在某允许方向使 $\\delta W > 0$，体系便会沿该方向释放能量而无法保持静止。',
        ],
        keyFormula:
          '\\delta W = \\sum_{i=1}^N \\mathbf{F}_i\\cdot\\delta\\mathbf{r}_i = \\sum_{\\alpha=1}^s Q_\\alpha\\,\\delta q_\\alpha = 0 \\iff Q_\\alpha = \\sum_{i=1}^N \\mathbf{F}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} = 0',
        derivation: {
          title: '4 步证完虚功原理（必要性 + 充分性）与广义力平衡条件',
          steps: [
            '**必要性**：静平衡时每个质点合力为零 $\\mathbf{F}_i + \\mathbf{N}_i = 0$。两边点乘任意允许虚位移 $\\delta\\mathbf{r}_i$ 并求和：$\\sum\\mathbf{F}_i\\cdot\\delta\\mathbf{r}_i + \\sum\\mathbf{N}_i\\cdot\\delta\\mathbf{r}_i = 0$。',
            '由理想约束定义 $\\sum\\mathbf{N}_i\\cdot\\delta\\mathbf{r}_i = 0$，立即消去全部未知约束反力，得 $\\delta W = \\sum\\mathbf{F}_i\\cdot\\delta\\mathbf{r}_i = 0$（对定常、理想、双面约束即成立，无需完整）。',
            '**广义坐标形式（完整约束）**：代入 $\\delta\\mathbf{r}_i = \\sum_\\alpha \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\delta q_\\alpha$ 得 $\\sum_\\alpha Q_\\alpha\\delta q_\\alpha = 0$；因广义坐标相互独立，故每个广义力必单独为零：$Q_\\alpha = 0$（保守力即 $Q_\\alpha = -\\frac{\\partial V}{\\partial q_\\alpha} = 0$）。',
            '**充分性（反证）**：若体系原本静止且处处满足 $\\delta W = 0$，假设它随后能自发产生微小真实位移 $d\\mathbf{r}_i$。因约束定常，此实位移正是某一允许虚位移，由动能定理 $dT = \\sum(\\mathbf{F}_i + \\mathbf{N}_i)\\cdot d\\mathbf{r}_i = \\delta W + 0 = 0$，与动能从零增加（$dT > 0$）矛盾，故体系必保持静平衡！',
          ],
        },
      },
      {
        subsectionId: '5.2.4',
        heading: '*(4) 拉格朗日未定乘数与约束力',
        paragraphs: [
          '当确实需要求解某项约束反力时，可人为保留多余坐标（解除该约束 $f_\\beta(q_1,\\dots,q_n,t)=0$），此时 $\\delta q_1,\\dots,\\delta q_n$ 不再独立，必须同时满足 $k$ 个变分约束 $\\sum_\\alpha \\frac{\\partial f_\\beta}{\\partial q_\\alpha}\\delta q_\\alpha = 0$。物理直觉非常巧妙：原本因约束焊死而“隐身”的反力，只要故意在数学上松开约束允许微小违背 $\\delta f_\\beta \\neq 0$，它就会立刻现身做虚功 $\\lambda_\\beta\\,\\delta f_\\beta$，从而被反解出来。',
        ],
        keyFormula:
          'Q_\\alpha + \\sum_{\\beta=1}^k \\lambda_\\beta \\frac{\\partial f_\\beta}{\\partial q_\\alpha} = 0 \\quad (\\alpha=1,\\dots,n), \\qquad R_\\alpha = \\sum_{\\beta=1}^k \\lambda_\\beta \\frac{\\partial f_\\beta}{\\partial q_\\alpha}',
        derivation: {
          title: '拉格朗日乘数法反求约束反力的 3 步机制',
          steps: [
            '将每个变分约束乘以待定系数 $\\lambda_\\beta$ 后加到虚功方程 $\\sum_\\alpha Q_\\alpha\\delta q_\\alpha = 0$ 中，得 $\\sum_{\\alpha=1}^n (Q_\\alpha + \\sum_\\beta \\lambda_\\beta \\frac{\\partial f_\\beta}{\\partial q_\\alpha})\\delta q_\\alpha = 0$。',
            '恰当选择 $k$ 个乘数 $\\lambda_\\beta$ 使前 $k$ 个非独立坐标的括号为零；剩下的 $n-k$ 个 $\\delta q$ 相互独立，其括号必也为零——于是**全部 $n$ 个方程形式完全统一**！',
            '与 $\\sum(Q_\\alpha + R_\\alpha)\\delta q_\\alpha = 0$ 对比可知，广义约束反力就是 $R_\\alpha = \\sum_\\beta \\lambda_\\beta\\frac{\\partial f_\\beta}{\\partial q_\\alpha}$（例如球面 $f=r-R=0$ 中 $\\partial f/\\partial r = 1$，径向支持力 $N = \\lambda$；静平衡时 $Q_r + \\lambda = 0$，若推广到下方实验 Tab 3 的**下滑运动体系**，再按达朗贝尔原理计入径向惯性项 $-mR\\dot{\\theta}^2$ 即得动力学反力 $\\lambda = mg(3\\cos\\theta - 2) - mv_0^2/R$）。',
          ],
        },
        embedModelId: 'model-5-2-2',
      },
    ],
    examples: [
      {
        id: 'ex-5-2-1',
        number: '例题 5.3',
        title: '匀速平动光滑斜面上的实功与虚功对比',
        tags: ['非定常约束', '实位移 vs 虚位移', '理想约束'],
        statement:
          '倾角 $\\alpha = 35^\\circ$、向右下方倾斜的光滑斜面以水平速度 $u = 1.6\\,\\text{m/s}$ 向右匀速平移，质量为 $m$ 的滑块沿斜面下滑。对比约束反力 $\\mathbf{N}$ 的实功与虚功。',
        solutionSteps: [
          '冻结瞬间 $\\delta t = 0$，虚位移 $\\delta\\mathbf{r}$ 严格沿斜面切向，与法向支持力 $\\mathbf{N}$ 正交，故虚功 $\\delta W_N = \\mathbf{N}\\cdot\\delta\\mathbf{r} \\equiv 0$。',
          '真实时间 $dt$ 内，实位移 $d\\mathbf{r} = \\mathbf{u}\\,dt + ds\\,\\hat{\\mathbf{t}}$ 含水平牵连项，故实功 $dW_N = \\mathbf{N}\\cdot d\\mathbf{r} = N u\\sin\\alpha\\,dt > 0$。',
        ],
        preset: {
          modelId: 'model-5-2-1',
          tab: 'wedge',
          params: { alphaDeg: 35, uVel: 1.6, frozen: true, deltaS: 0.7 },
          label: '一键冻结并载入本题参数',
        },
      },
      {
        id: 'ex-5-2-2',
        number: '例题 5.4',
        title: '铰接菱形剪式机构的静平衡条件',
        tags: ['虚功原理', '静平衡', '免求内力'],
        statement:
          '四根长为 $l$、质量均为 $m$ 的均匀细杆铰接成菱形 $ABCD$，顶点 $A$ 固定，底点 $C$ 挂重物 $P$，在 $B, D$ 两点分别向外施加大小为 $F$ 的水平拉力。用虚功原理求平衡条件。',
        solutionSteps: [
          '选杆与竖直线夹角 $\\theta$ 为广义坐标（向下为正）：四杆总质心 $y_G = l\\cos\\theta$，重物 $y_C = 2l\\cos\\theta$，水平跨度 $x_{BD} = 2l\\sin\\theta$。',
          '总虚功 $\\delta W = 4mg\\,\\delta(l\\cos\\theta) + P\\,\\delta(2l\\cos\\theta) + F\\,\\delta(2l\\sin\\theta) = 2l[F\\cos\\theta - (2mg+P)\\sin\\theta]\\delta\\theta = 0$。',
          '令括号为零即得平衡拉力 $F = (2mg + P)\\tan\\theta$，全程无需计算任何铰链内力。',
        ],
        preset: {
          modelId: 'model-5-2-2',
          tab: 'rhombus',
          params: { thetaDeg: 36, loadP: 18, deltaQ: 0.08 },
          label: '一键载入菱形平衡参数',
        },
      },
    ],
  },

  /* =====================================================================
   * §5.3 拉格朗日方程（覆盖原书全部 7 个子目！）
   * ===================================================================== */
  {
    id: '5.3',
    code: '§5.3',
    title: '拉格朗日方程',
    shortDesc: '完整推导基本与保守系拉格朗日方程，系统掌握循环积分、广义能量 h vs E、冲击拉氏方程与不完整约束乘数方程。',
    keywords: ['拉格朗日方程', '达朗贝尔原理', '广义势能', '规范不变性', '循环坐标', '能量积分', 'h≠E', '冲击运动', '不完整约束', '劳斯方程'],
    subsections: [
      { id: '5.3.1', label: '(1)', title: '基本形式的拉格朗日方程', anchorId: 'sub-5-3-1' },
      { id: '5.3.2', label: '(2)', title: '保守系的拉格朗日方程', anchorId: 'sub-5-3-2' },
      { id: '5.3.3', label: '(3)', title: '循环积分', anchorId: 'sub-5-3-3' },
      { id: '5.3.4', label: '(4)', title: '能量积分', anchorId: 'sub-5-3-4' },
      { id: '5.3.5', label: '(5)', title: '拉格朗日方程的应用', anchorId: 'sub-5-3-5' },
      { id: '5.3.6', label: '(6)', title: '冲击运动的拉格朗日方程', anchorId: 'sub-5-3-6' },
      { id: '5.3.7', label: '(7)', title: '不完整约束', optional: true, anchorId: 'sub-5-3-7' },
    ],
    principles: [
      {
        subsectionId: '5.3.1',
        heading: '(1) 基本形式的拉格朗日方程（达朗贝尔-拉格朗日推导）',
        paragraphs: [
          '将动力学方程 $m_i\\mathbf{a}_i = \\mathbf{F}_i + \\mathbf{N}_i$ 写成达朗贝尔形式 $(\\mathbf{F}_i - m_i\\mathbf{a}_i) + \\mathbf{N}_i = 0$，利用理想约束消去 $\\mathbf{N}_i$ 得**动力学普遍方程** $\\sum(\\mathbf{F}_i - m_i\\mathbf{a}_i)\\cdot\\delta\\mathbf{r}_i = 0$，投影到独立广义坐标即得基本形式的第二类拉格朗日方程。',
          '在直角坐标下 $\\frac{\\partial T}{\\partial x}=0$，它立刻退化为熟悉的 $m\\ddot{x}=F_x$；在极坐标、球坐标等弯曲坐标下，$-\\frac{\\partial T}{\\partial q_\\alpha}$ 会**自动生成**离心力与科里奥利惯性项，彻底免去繁琐的加速度矢量分解：',
        ],
        keyFormula:
          '\\frac{d}{dt}\\!\\left(\\frac{\\partial T}{\\partial \\dot{q}_\\alpha}\\right) - \\frac{\\partial T}{\\partial q_\\alpha} = Q_\\alpha \\qquad (\\alpha = 1, 2, \\dots, s)',
        derivation: {
          title: '4 步完整推导出拉格朗日方程（周衍柏核心推导）',
          steps: [
            '将 $\\delta\\mathbf{r}_i = \\sum_\\alpha \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\delta q_\\alpha$ 代入 $\\sum(\\mathbf{F}_i - m_i\\mathbf{a}_i)\\cdot\\delta\\mathbf{r}_i = 0$，由 $\\delta q_\\alpha$ 独立得 $\\sum_i m_i\\mathbf{a}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} = Q_\\alpha$。',
            '用乘积求导恒等式变形加速度项：$m_i\\frac{d\\mathbf{v}_i}{dt}\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} = \\frac{d}{dt}\\!\\left(m_i\\mathbf{v}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\right) - m_i\\mathbf{v}_i\\cdot\\frac{d}{dt}\\!\\left(\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\right)$。',
            '把 §5.1 的两个速度引理 $\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} = \\frac{\\partial\\mathbf{v}_i}{\\partial\\dot{q}_\\alpha}$ 与 $\\frac{d}{dt}(\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}) = \\frac{\\partial\\mathbf{v}_i}{\\partial q_\\alpha}$ 代入上式。',
            '认出 $m_i\\mathbf{v}_i\\cdot\\frac{\\partial\\mathbf{v}_i}{\\partial\\dot{q}_\\alpha} = \\frac{\\partial}{\\partial\\dot{q}_\\alpha}(\\frac{1}{2}m_i v_i^2)$，对所有质点求和合并为总动能 $T$，立刻得 $\\frac{d}{dt}(\\frac{\\partial T}{\\partial\\dot{q}_\\alpha}) - \\frac{\\partial T}{\\partial q_\\alpha} = Q_\\alpha$！',
          ],
        },
      },
      {
        subsectionId: '5.3.2',
        heading: '(2) 有势系（保守系）、广义势能与规范不变性',
        paragraphs: [
          '当全部主动力有势（$Q_\\alpha = -\\frac{\\partial V(q,t)}{\\partial q_\\alpha}$；特别地当 $V = V(q)$ 不显含时间时称**保守系**）时，定义**拉格朗日函数 $L = T - V$**，因 $\\frac{\\partial V}{\\partial\\dot{q}_\\alpha} = 0$，方程化为极简标准形式：',
        ],
        keyFormula:
          '\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial \\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha} = 0 \\qquad (L = T - V)',
        bullets: [
          '**含非保守主动力时**：将力拆为保守部分（收入 $L=T-V$）与非保守部分 $Q\'_\\alpha$（如阻尼、外推力），方程为 $\\frac{d}{dt}(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}) - \\frac{\\partial L}{\\partial q_\\alpha} = Q\'_\\alpha$；对线性阻尼 $-c_i\\mathbf{v}_i$ 可引入瑞利耗散函数 $\\mathcal{F}=\\frac{1}{2}\\sum c_i v_i^2$，此时 $Q\'_\\alpha = -\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha}$。',
          '**广义势能（电磁场推广）**：若广义力满足 $Q_\\alpha = -\\frac{\\partial U}{\\partial q_\\alpha} + \\frac{d}{dt}(\\frac{\\partial U}{\\partial\\dot{q}_\\alpha})$，令 $L = T - U$ 方程形式仍不变！典型例子为带电粒子在电磁场中的广义势（SI 制）$U = e\\varphi - e\\mathbf{v}\\cdot\\mathbf{A}$。',
          '**规范不变性**：给 $L$ 加上任意坐标时间函数的全导数 $L\' = L + \\frac{df(q,t)}{dt}$，运动方程完全不变！从 §5.7 哈密顿原理一眼看透：附加积分 $\\int_{t_1}^{t_2}\\frac{df}{dt}dt = f(q_2,t_2)-f(q_1,t_1)$ 只依赖钉死的起止端点，变分为零，自然不改变真实路径。',
        ],
      },
      {
        subsectionId: '5.3.3',
        heading: '(3) 循环积分（对称性与守恒律）',
        paragraphs: [
          '若拉格朗日量 $L$ 中不显含某广义坐标 $q_\\beta$（即 $\\frac{\\partial L}{\\partial q_\\beta} = 0$），则称 $q_\\beta$ 为**循环坐标**（可遗坐标），立即得到首次积分——**循环积分（广义动量守恒）**。其底层直觉就是诺特定理的雏形“**对称性生出守恒律**”：$L$ 中缺少 $q_\\beta$ 说明把系统沿该方向整体平移或转动时物理规律毫发无损，既然该方向上无偏心净推力，对应广义动量必然守恒：',
        ],
        keyFormula:
          '\\frac{\\partial L}{\\partial q_\\beta} = 0 \\implies p_\\beta = \\frac{\\partial L}{\\partial \\dot{q}_\\beta} = \\text{const}',
        table: {
          headers: ['物理对称性', '循环坐标示例', '对应的守恒广义动量'],
          rows: [
            ['沿某方向空间平移不变', '可动光滑斜面水平坐标 $X$', '系统水平总动量 $p_X = (M+m)\\dot{X} + m\\dot{s}\\cos\\alpha = \\text{const}$'],
            ['绕某轴空间转动不变', '球面摆/中心力场方位角 $\\phi$', '绕该轴角动量 $p_\\phi = ml^2\\sin^2\\theta\\,\\dot{\\phi} = \\text{const}$'],
          ],
        },
      },
      {
        subsectionId: '5.3.4',
        heading: '(4) 能量积分与 h ≠ E 的严格判据',
        paragraphs: [
          '当 $L$ 不显含时间 $t$（$\\frac{\\partial L}{\\partial t} = 0$）且无非保守力时，体系存在**广义能量积分（雅可比积分）** $h$。若势能不含速度（$V=V(q)$），则 $h$ 是否等于机械能 $E = T + V$ 取决于动能 $T$ 对广义速度的齐次次数：非定常约束下外驱动通过约束反力做实功导致 $E$ 波动，而扣除牵连动能后的 $h = T_2 - T_0 + V$ 仍严格守恒（另：静磁场中广义势 $U = e\\varphi - e\\mathbf{v}\\cdot\\mathbf{A}$ 关于速度一次齐次，速度项在 $h = \\sum\\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L$ 中恰好抵消，故定常静电磁场仍有 $h = T + e\\varphi$）：',
        ],
        keyFormula:
          'h = \\sum_{\\alpha=1}^s \\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L = T_2 - T_0 + V \\;\\;\\text{(势能不含速度时)}, \\qquad \\frac{dh}{dt} = -\\frac{\\partial L}{\\partial t}',
        derivation: {
          title: '3 步证明广义能量定理及 h = T₂ − T₀ + V',
          steps: [
            '对 $L(q, \\dot{q}, t)$ 求全导：$\\frac{dL}{dt} = \\sum_\\alpha\\frac{\\partial L}{\\partial q_\\alpha}\\dot{q}_\\alpha + \\sum_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\ddot{q}_\\alpha + \\frac{\\partial L}{\\partial t}$。',
            '用拉格朗日方程 $\\frac{\\partial L}{\\partial q_\\alpha} = \\frac{d}{dt}(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha})$ 替换第一项，合并前两项得 $\\frac{dL}{dt} = \\frac{d}{dt}(\\sum_\\alpha\\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}) + \\frac{\\partial L}{\\partial t}$，移项即得 $\\frac{dh}{dt} = -\\frac{\\partial L}{\\partial t}$！',
            '由 $\\mathbf{v}_i = \\sum\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\dot{q}_\\alpha + \\frac{\\partial\\mathbf{r}_i}{\\partial t}$ 展开动能得 $T = T_2 + T_1 + T_0$（分别关于 $\\dot{q}$ 为 2、1、0 次齐次函数）。当势能 $V=V(q)$ 不含速度时，由欧拉齐次函数定理 $\\sum\\dot{q}_\\alpha\\frac{\\partial T}{\\partial\\dot{q}_\\alpha} = 2T_2 + T_1$，减去 $L = T_2 + T_1 + T_0 - V$ 即证 $h = T_2 - T_0 + V$！',
          ],
        },
        table: {
          headers: ['守恒量', '严格守恒条件', '常见反例'],
          rows: [
            ['**广义能量 $h = T_2 - T_0 + V$**', '$\\frac{\\partial L}{\\partial t} = 0$（时间平移对称，无非保守力）', '外加随时间变化的驱动力或摆长 $l(t)$ 显含 $t$'],
            ['**机械能 $E = T + V$**', '$\\frac{\\partial L}{\\partial t} = 0$ **且** 约束定常并选用不含时广义坐标变换（$T_1=T_0=0$），且势能不含速度（静磁场亦满足 $h = T + e\\varphi$）', '**匀速旋转圆环**：$\\frac{\\partial L}{\\partial t}=0$ 故 $h$ 守恒，但 $T_0=\\frac{1}{2}mR^2\\omega^2\\sin^2\\theta \\neq 0$，故 $E = h + 2T_0$ 剧烈波动！'],
          ],
        },
      },
      {
        subsectionId: '5.3.5',
        heading: '(5) 拉格朗日方程的典型应用建模法',
        paragraphs: [
          '面对周衍柏第五章各类复杂动力学系统（可动支座、旋转约束、空间摆、刚体滑滚混合系），均可归结为四大建模技巧：',
        ],
        bullets: [
          '**速度合成求绝对动能**：斜面可动时先写滑块绝对坐标 $x = X + s\\cos\\alpha,\\; y = -s\\sin\\alpha$ 再求导，绝不漏掉交叉项 $2\\dot{X}\\dot{s}\\cos\\alpha$。',
          '**含刚体系统**：刚体平动加转动动能 $T = \\frac{1}{2}mv_c^2 + \\frac{1}{2}I_c\\omega^2$ 直接相加即可，纯滚动几何关系（如 $v_c = R\\omega$）先代入消元。',
          '**循环积分降维为等效势能**：如球面摆将 $p_\\phi = ml^2\\sin^2\\theta\\,\\dot{\\phi}$ 回代能量式，直接得到一维有效势阱 $V_{\\text{eff}}(\\theta) = \\frac{p_\\phi^2}{2ml^2\\sin^2\\theta} - mgl\\cos\\theta$。',
          '**旋转约束分析分岔**：将离心项 $-T_0$ 吸收进有效势能 $V_{\\text{eff}}(\\theta) = V - T_0$，求极值即可一目了然判定失稳分岔临界角速度。',
        ],
        embedModelId: 'model-5-3-1',
      },
      {
        subsectionId: '5.3.6',
        heading: '(6) 冲击运动的拉格朗日方程',
        paragraphs: [
          '系统在极短时间 $\\Delta t = t_+ - t_- \\to 0$ 内受到瞬时冲击力 $\\mathbf{F}_i^{\\text{imp}}$ 作用时，位置坐标来不及改变（$\\Delta q_\\alpha = 0$）；有限的重力、弹力及有限项 $\\frac{\\partial T}{\\partial q_\\alpha}$ 在微秒级撞击瞬间几乎来不及推动物体，其时间积分均趋于零（$\\int F\\,dt \\to 0$），只有无穷尖锐的冲击脉冲真正改写动量。对基本拉格朗日方程两边积分得：',
        ],
        keyFormula:
          '\\Delta p_\\alpha = \\left(\\frac{\\partial T}{\\partial \\dot{q}_\\alpha}\\right)_+ - \\left(\\frac{\\partial T}{\\partial \\dot{q}_\\alpha}\\right)_- = Q_\\alpha^* = \\sum_{i=1}^N \\mathbf{I}_i \\cdot \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}',
        bullets: [
          '左端为广义动量的**瞬时跃变**；因 $T = \\frac{1}{2}\\sum M_{\\alpha\\beta}(q)\\dot{q}_\\alpha\\dot{q}_\\beta$，故 $\\Delta p_\\alpha = \\sum_\\beta M_{\\alpha\\beta}\\Delta\\dot{q}_\\beta$ 构成一个**线性代数方程组**！',
          '右端 $Q_\\alpha^*$ 为**广义冲量**，理想约束反冲量满足 $\\sum\\mathbf{I}_i^{(c)}\\cdot\\delta\\mathbf{r}_i = 0$ 已自动消去；求法与广义力完全相同——用主动冲量 $\\mathbf{I}_i = \\int \\mathbf{F}_i^{\\text{imp}}dt$ 代替力 $\\mathbf{F}_i$，求虚功 $\\delta W^* = \\sum\\mathbf{I}_i\\cdot\\delta\\mathbf{r}_i = \\sum Q_\\alpha^*\\delta q_\\alpha$ 读出系数即可！',
        ],
        embedModelId: 'model-5-3-2',
      },
      {
        subsectionId: '5.3.7',
        heading: '*(7) 不完整约束的拉格朗日方程（带未定乘数）',
        paragraphs: [
          '当系统除完整约束外，还受到 $m$ 个线性微分形式的不完整约束 $\\sum_{\\alpha=1}^n a_{\\beta\\alpha}(q,t)\\dot{q}_\\alpha + a_{\\beta 0}(q,t) = 0$（$\\beta=1,\\dots,m$）时，由于无法消去坐标，必须保留 $n$ 个坐标并引入 $m$ 个拉格朗日未定乘数 $\\lambda_\\beta$：',
        ],
        keyFormula:
          '\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial \\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha} = \\sum_{\\beta=1}^m \\lambda_\\beta a_{\\beta\\alpha} \\qquad (\\alpha = 1,\\dots,n)',
        derivation: {
          title: '不完整约束方程（劳斯型）的推导与求解逻辑',
          steps: [
            '在冻结时间 $\\delta t = 0$ 下，微分约束对虚位移施加限制 $\\sum_{\\alpha=1}^n a_{\\beta\\alpha}\\delta q_\\alpha = 0$（$\\beta=1,\\dots,m$）。',
            '将动力学普遍方程写成 $\\sum_{\\alpha=1}^n \\left[\\frac{d}{dt}(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}) - \\frac{\\partial L}{\\partial q_\\alpha}\\right]\\delta q_\\alpha = 0$，减去 $\\sum_{\\beta=1}^m \\lambda_\\beta\\sum_\\alpha a_{\\beta\\alpha}\\delta q_\\alpha = 0$。',
            '恰当选取 $\\lambda_1,\\dots,\\lambda_m$ 使全部 $n$ 个括号同时为零，即得 $n$ 个动力学方程；再联立 $m$ 个微分约束方程，恰好共 $n+m$ 个方程解出 $n$ 个坐标 $q_\\alpha(t)$ 与 $m$ 个乘数 $\\lambda_\\beta(t)$（即广义约束反力 $R_\\alpha = \\sum_\\beta \\lambda_\\beta a_{\\beta\\alpha}$）！',
          ],
        },
        keyNote: {
          title: '切忌把不完整约束先代入 L 再求导！',
          body: '对完整约束可先代入 $L$ 降维；但对**不完整约束**，必须先按无约束坐标写出 $L$ 并求完拉格朗日方程，再用乘数方程与微分约束联立求解，否则会漏掉关键约束力项导致错误方程！',
          tone: 'warning',
        },
      },
    ],
    examples: [
      {
        id: 'ex-5-3-1',
        number: '例题 5.5',
        title: '匀速转动竖直圆环上小珠的分岔与广义能量守恒',
        tags: ['非定常约束', 'h ≠ E', '叉式分岔', '有效势能'],
        statement:
          '半径 $R = 1.0\\,\\text{m}$ 的光滑竖直圆环绕竖直直径以恒定角速度 $\\omega$ 旋转，小珠质量 $m=1\\,\\text{kg}$。求拉格朗日方程、稳定平衡分岔阈值 $\\omega_c$，并比较 $h$ 与 $E$。',
        solutionSteps: [
          '绝对速度平方 $v^2 = R^2\\dot{\\theta}^2 + R^2\\omega^2\\sin^2\\theta$，故 $L = \\frac{1}{2}mR^2(\\dot{\\theta}^2 + \\omega^2\\sin^2\\theta) + mgR\\cos\\theta$。',
          '代入拉氏方程得 $R\\ddot{\\theta} = (R\\omega^2\\cos\\theta - g)\\sin\\theta$。当 $\\omega > \\omega_c = \\sqrt{g/R} \\approx 3.13\\,\\text{rad/s}$ 时，$\\theta=0$ 失稳，分岔出稳定角 $\\theta_0 = \\pm\\arccos\\!\\left(\\frac{g}{R\\omega^2}\\right)$。',
          '因 $\\partial L/\\partial t = 0$，$h = T_2 - T_0 + V = \\text{const}$；但非定常项 $T_0 = \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$ 使机械能 $E = h + 2T_0$ 随小珠位置剧烈振荡。',
        ],
        preset: {
          modelId: 'model-5-3-1',
          tab: 'hoop',
          params: { omega: 4.4, theta0: 0.35, rightMode: 'energy' },
          label: '载入超临界 ω=4.4 与 h/E 对比',
        },
      },
      {
        id: 'ex-5-3-2',
        number: '例题 5.6',
        title: '双铰接细杆受端冲击的瞬时速度场',
        tags: ['冲击运动', '广义冲量', '动能二次型'],
        statement:
          '光滑水平面上两根相同均匀细杆 $AB$ 与 $BC$（质量 $m$，长 $l$）在 $B$ 铰接，初始静止成直角 $\\alpha = 90^\\circ$（对称张开 $\\phi_1 = \\frac{3\\pi}{4},\\; \\phi_2 = \\frac{\\pi}{4}$）。在端点 $A$ 施加水平向左瞬时冲量 $\\mathbf{I} = (-I, 0)$，求冲击后瞬间两杆速度跃变。',
        solutionSteps: [
          '选铰链坐标 $(x_B, y_B)$ 及两杆矢量 $\\overrightarrow{BA},\\;\\overrightarrow{BC}$ 与 $+x$ 轴夹角 $(\\phi_1, \\phi_2)$，总动能 $T = \\frac{1}{2}\\dot{\\mathbf{q}}^T M\\dot{\\mathbf{q}}$，其中对称质量矩阵为 $$M = m\\begin{pmatrix} 2 & 0 & -\\frac{l}{2}\\sin\\phi_1 & -\\frac{l}{2}\\sin\\phi_2 \\\\ 0 & 2 & \\frac{l}{2}\\cos\\phi_1 & \\frac{l}{2}\\cos\\phi_2 \\\\ -\\frac{l}{2}\\sin\\phi_1 & \\frac{l}{2}\\cos\\phi_1 & \\frac{l^2}{3} & 0 \\\\ -\\frac{l}{2}\\sin\\phi_2 & \\frac{l}{2}\\cos\\phi_2 & 0 & \\frac{l^2}{3} \\end{pmatrix}.$$',
          '由 $\\delta W^* = \\mathbf{I}\\cdot\\delta\\mathbf{r}_A$ 读出广义冲量 $Q^*_{x_B}=I_x,\\; Q^*_{y_B}=I_y,\\; Q^*_{\\phi_1}=l(-I_x\\sin\\phi_1 + I_y\\cos\\phi_1),\\; Q^*_{\\phi_2}=0$。对水平向左冲击 $I_x=-I,\\; I_y=0$ 及 $\\phi_1=\\frac{3\\pi}{4},\\; \\phi_2=\\frac{\\pi}{4}$，有 $\\mathbf{Q}^* = (-I,\\; 0,\\; \\frac{\\sqrt{2}}{2}Il,\\; 0)^T$。',
          '解线性方程组 $M\\dot{\\mathbf{q}}^+ = \\mathbf{Q}^*$ 得精确解析解：$\\dot{x}_B^+ = -\\frac{I}{5m},\\; \\dot{y}_B^+ = +\\frac{3I}{5m},\\; \\omega_1^+ = +\\frac{9\\sqrt{2}I}{5ml},\\; \\omega_2^+ = -\\frac{3\\sqrt{2}I}{5ml}$。代入预设 $m=1\\,\\text{kg},\\; l=1\\,\\text{m},\\; I=3.0\\,\\text{N}\\cdot\\text{s}$ 即得 $\\dot{x}_B^+=-0.60\\,\\text{m/s},\\; \\dot{y}_B^+=+1.80\\,\\text{m/s},\\; \\omega_1^+\\approx +7.64\\,\\text{rad/s},\\; \\omega_2^+\\approx -2.55\\,\\text{rad/s}$！',
        ],
        preset: {
          modelId: 'model-5-3-2',
          params: { alphaDeg: 90, impulseAngleDeg: 180, impulseMag: 3.0, trigger: true },
          label: '一键施加水平冲击脉冲',
        },
      },
      {
        id: 'ex-5-3-3',
        number: '例题 5.7',
        title: '用未定乘数方程求斜面纯滚动圆柱的静摩擦力',
        tags: ['*(7) 微分约束乘数法', '未定乘数 λ', '刚体纯滚动'],
        statement:
          '质量为 $m$、半径为 $R$ 的均匀圆柱体（$I_c = \\frac{1}{2}mR^2$）沿倾角为 $\\alpha$ 的斜面作无滑动纯滚动。注意一维纯滚动约束 $\\dot{x} - R\\dot{\\phi} = 0$ 本身可积（属完整约束），这里**故意不消元**而保留 $(x, \\phi)$，借用拉格朗日乘数方程同时求出加速度与静摩擦力 $f$。',
        solutionSteps: [
          '不先消元直接写拉氏量：$L = \\frac{1}{2}m\\dot{x}^2 + \\frac{1}{4}mR^2\\dot{\\phi}^2 + mgx\\sin\\alpha$。微分约束系数 $a_x = 1,\\; a_\\phi = -R$。',
          '列乘数拉氏方程：$m\\ddot{x} - mg\\sin\\alpha = \\lambda \\cdot 1$，$\\frac{1}{2}mR^2\\ddot{\\phi} = \\lambda(-R)$。',
          '联立约束求导 $\\ddot{x} = R\\ddot{\\phi}$：由第二式得 $\\lambda = -\\frac{1}{2}m\\ddot{x}$，代入第一式解得 $\\ddot{x} = \\frac{2}{3}g\\sin\\alpha$，且沿斜面向上静摩擦力大小为 $|\\lambda| = \\frac{1}{3}mg\\sin\\alpha$！',
        ],
      },
    ],
  },

  /* =====================================================================
   * §5.4 小振动
   * ===================================================================== */
  {
    id: '5.4',
    code: '§5.4',
    title: '小振动',
    shortDesc: '掌握拉格朗日-狄利克雷稳定性判据、多自由度久期方程与 T-正交性，熟练使用简正坐标解耦耦合振子与分子振动。',
    keywords: ['小振动', '平衡稳定性', '拉格朗日-狄利克雷定理', '海森矩阵', '西尔维斯特判据', '久期方程', 'T-正交性', '简正坐标', '零频模', 'CO2', '拍频'],
    subsections: [
      { id: '5.4.1', label: '(1)', title: '保守系在广义坐标系中的平衡方程与稳定条件', anchorId: 'sub-5-4-1' },
      { id: '5.4.2', label: '(2)', title: '多自由度力学体系的小振动', anchorId: 'sub-5-4-2' },
      { id: '5.4.3', label: '(3)', title: '简正坐标', anchorId: 'sub-5-4-3' },
    ],
    principles: [
      {
        subsectionId: '5.4.1',
        heading: '(1) 平衡方程与拉格朗日-狄利克雷稳定条件',
        paragraphs: [
          '定常保守系处于平衡位置的充要条件为势能一阶偏导全为零：$\\left.\\frac{\\partial V}{\\partial q_\\alpha}\\right|_0 = 0$。将势能在平衡点 $q_0$ 附近作多元泰勒展开（设 $\\eta_\\alpha = q_\\alpha - q_{0\\alpha}$ 为微小偏离，$V(q_0)=0$）：',
        ],
        keyFormula:
          'V(\\eta) \\approx \\frac{1}{2}\\sum_{\\alpha,\\beta=1}^s V_{\\alpha\\beta}\\eta_\\alpha\\eta_\\beta, \\qquad V_{\\alpha\\beta} = \\left.\\frac{\\partial^2 V}{\\partial q_\\alpha\\partial q_\\beta}\\right|_0',
        bullets: [
          '**拉格朗日-狄利克雷稳定定理**：若势能 $V$ 在平衡位置取得**严格极小值**，则该平衡必然是**稳定**的；最常用的**充分判据**是海森矩阵 $V_{\\alpha\\beta}$ 严格正定（地形直觉：正定 = 四面八方皆上坡的碗底，稳；负定 = 山顶、不定 = 马鞍面，均不稳）。',
          '**西尔维斯特（Sylvester）正定判据**：对称矩阵 $V_{\\alpha\\beta}$ 正定 $\\iff$ 各阶顺序主子式均大于零。二维时即 $V_{11} > 0$ 且 $\\det(V) = V_{11}V_{22} - V_{12}^2 > 0$。',
          '**能量直觉证明**：若 $V$ 在原点为孤立极小值，只要初始微扰能量 $E = T + V$ 足够小，系统就永远被封闭等势面 $V(\\eta) = E$ 锁死在原点邻域内。',
        ],
        embedModelId: 'model-5-4-1',
      },
      {
        subsectionId: '5.4.2',
        heading: '(2) 多自由度小振动、久期方程与正交性',
        paragraphs: [
          '对定常完整系，动能为广义速度的二次齐次函数 $T = \\frac{1}{2}\\sum_{\\alpha,\\beta=1}^s a_{\\alpha\\beta}(q)\\dot{q}_\\alpha\\dot{q}_\\beta$。在稳定平衡点 $q_0$ 附近，把动能系数冻结为常对称正定矩阵 $T_{\\alpha\\beta} = a_{\\alpha\\beta}(q_0)$，代入拉格朗日方程得到线性常系数耦合微分方程组：',
        ],
        keyFormula:
          '\\sum_{\\beta=1}^s \\left(T_{\\alpha\\beta}\\ddot{\\eta}_\\beta + V_{\\alpha\\beta}\\eta_\\beta\\right) = 0 \\implies \\det\\!\\left(V_{\\alpha\\beta} - \\omega^2 T_{\\alpha\\beta}\\right) = 0',
        derivation: {
          title: '试解导出久期方程及特征向量 T-正交性证明',
          steps: [
            '设所有自由度以同一频率作简谐试解 $\\eta_\\beta(t) = A_\\beta e^{i\\omega t}$，代入运动方程化为齐次线性方程组 $\\sum_\\beta(V_{\\alpha\\beta} - \\omega^2 T_{\\alpha\\beta})A_\\beta = 0$。',
            '非零解存在的充要条件为系数行列式为零——即**久期方程** $\\det(V - \\omega^2 T) = 0$，解出 $s$ 个实正特征频率平方 $\\omega_1^2,\\dots,\\omega_s^2$（因 $T, V$ 均对称正定）。',
            '**$T$-正交性**：对两个不同特征频率 $\\omega_k \\neq \\omega_l$，将 $(V\\mathbf{A}^{(k)}=\\omega_k^2 T\\mathbf{A}^{(k)})$ 左乘 $\\mathbf{A}^{(l)T}$ 与交换下标式相减得 $(\\omega_k^2 - \\omega_l^2)\\mathbf{A}^{(l)T} T \\mathbf{A}^{(k)} = 0$，故必正交！归一化后满足 $\\mathbf{A}^{(l)T} T \\mathbf{A}^{(k)} = \\delta_{kl}$——物理上意味着不同纯模式之间动能与势能彻底无交叉项、能量互不串扰。',
          ],
        },
      },
      {
        subsectionId: '5.4.3',
        heading: '(3) 简正坐标、零频模与拍频解析',
        paragraphs: [
          '以归一化的特征向量为列拼成变换矩阵 $A$，引入线性组合 $\\eta_\\alpha = \\sum_{k=1}^s A_{\\alpha k} Q_k$，新的广义坐标 $Q_1,\\dots,Q_s$ 称为**简正坐标**，它同时将动能和势能对角化：',
        ],
        keyFormula:
          'T = \\frac{1}{2}\\sum_{k=1}^s \\dot{Q}_k^2, \\quad V = \\frac{1}{2}\\sum_{k=1}^s \\omega_k^2 Q_k^2 \\implies \\ddot{Q}_k + \\omega_k^2 Q_k = 0',
        bullets: [
          '**简正模式的意义**：每次只激发一个 $Q_k$ 时，所有质点按固定振幅比 $A_{1k}:A_{2k}:\\dots$ 以同一频率 $\\omega_k$ 同步简谐振动；任何一般小振动都是这 $s$ 个互不串扰的简正模式的线性叠加。',
          '**零频模（$\\omega_0 = 0$）**：自由体系（如无外力束缚的 $\\text{CO}_2$ 线性三原子分子）因整体平移对称性不消耗任何弹簧势能，导致 $\\det(V)=0$ 必出现 $\\omega_0 = 0$，对应匀速整体平动 $Q_0 = c_1 t + c_2$，真正内部振动只剩 $s-1$ 个。',
          '**简并频率**：若两特征根相等 $\\omega_1 = \\omega_2$，可用施密特正交化在二维特征子空间里任选一对 $T$-正交简正坐标。',
        ],
        embedModelId: 'model-5-4-2',
      },
    ],
    examples: [
      {
        id: 'ex-5-4-1',
        number: '例题 5.8',
        title: '弱耦合双摆的拍频现象与简正坐标分解',
        tags: ['耦合振子', '简正坐标', '弱耦合拍频'],
        statement:
          '两个相同单摆（长 $l$、质量 $m$）在摆锤处用轻弹簧 $k\'$ 相连。求本征频率、简正坐标，并分析初条件 $\\theta_1(0)=\\theta_0 \\ll 1,\\; \\theta_2(0)=0,\\; \\dot{\\theta}_1(0)=\\dot{\\theta}_2(0)=0$ 时的拍频能量传递。',
        solutionSteps: [
          '小角近似 $T = \\frac{1}{2}ml^2(\\dot{\\theta}_1^2+\\dot{\\theta}_2^2)$，$V = \\frac{1}{2}mgl(\\theta_1^2+\\theta_2^2) + \\frac{1}{2}k\'l^2(\\theta_2-\\theta_1)^2$。',
          '解久期方程得同相模 $\\omega_1 = \\sqrt{g/l}$ 与反相模 $\\omega_2 = \\sqrt{g/l + 2k\'/m}$；按质量归一化（取 $ml^2=1$ 时简写为 $Q_{1,2} = \\frac{\\theta_1\\pm\\theta_2}{\\sqrt{2}}$，一般为 $Q_{1,2} = \\sqrt{\\frac{ml^2}{2}}(\\theta_1\\pm\\theta_2)$）。',
          '代入初条件得 $\\theta_1(t) = \\theta_0\\cos\\!\\left(\\frac{\\omega_2-\\omega_1}{2}t\\right)\\cos\\!\\left(\\frac{\\omega_1+\\omega_2}{2}t\\right)$，振动能量以拍频 $\\Delta\\omega = \\omega_2-\\omega_1$ 在两摆间完全交替转移。',
        ],
        preset: {
          modelId: 'model-5-4-2',
          tab: 'pendulums',
          params: { mode: 'beat', kPrime: 0.35 },
          label: '一键载入弱耦合拍频工况',
        },
      },
      {
        id: 'ex-5-4-2',
        number: '例题 5.9',
        title: '对称线性三原子分子（CO₂）的纵向本征频率',
        tags: ['三原子分子', '零频平移模', '本征频谱'],
        statement:
          '对称线性三原子分子两侧氧原子质量 $m$、中心碳原子质量 $M$、键刚度 $k$。求沿轴向全部 3 个本征频率及振动姿势。',
        solutionSteps: [
          '动能 $T = \\frac{1}{2}m(\\dot{x}_1^2+\\dot{x}_3^2) + \\frac{1}{2}M\\dot{x}_2^2$，势能 $V = \\frac{1}{2}k[(x_2-x_1)^2+(x_3-x_2)^2]$。',
          '展开 3×3 久期行列式解得：$\\omega_0 = 0$（三原子同速整体平移）、$\\omega_1 = \\sqrt{k/m}$（对称伸缩：碳不动，两氧反相）、$\\omega_2 = \\sqrt{\\frac{k}{m}(1+\\frac{2m}{M})}$（反对称伸缩：两氧同向，碳反向保持质心静止）。',
        ],
        preset: {
          modelId: 'model-5-4-2',
          tab: 'co2',
          params: { mode: 'antisym', kPrime: 1.4 },
          label: '一键载入 CO₂ 反对称伸缩模',
        },
      },
    ],
  },

  /* =====================================================================
   * §5.5 哈密顿正则方程
   * ===================================================================== */
  {
    id: '5.5',
    code: '§5.5',
    title: '哈密顿正则方程',
    shortDesc: '严格推导勒让德变换与哈密顿正则方程，系统对比拉格朗日与哈密顿体系，掌握相空间流场与守恒降维。',
    keywords: ['勒让德变换', '哈密顿函数', '正则方程', '正则动量', '相空间', '辛积分', '分界线', '能量积分', '循环积分'],
    subsections: [
      { id: '5.5.1', label: '(1)', title: '勒让德变换', anchorId: 'sub-5-5-1' },
      { id: '5.5.2', label: '(2)', title: '正则方程', anchorId: 'sub-5-5-2' },
      { id: '5.5.3', label: '(3)', title: '能量积分与循环积分', anchorId: 'sub-5-5-3' },
    ],
    principles: [
      {
        subsectionId: '5.5.1',
        heading: '(1) 勒让德变换（速度空间 → 动量相空间）',
        paragraphs: [
          '拉格朗日函数 $L(q, \\dot{q}, t)$ 以 $(q_\\alpha, \\dot{q}_\\alpha)$ 为独立变量。通过**勒让德变换**把 $\\dot{q}_\\alpha$ 替换为其共轭广义动量 $p_\\alpha = \\frac{\\partial L}{\\partial\\dot{q}_\\alpha}$，构造**哈密顿函数 $H(q, p, t)$**。几何上，勒让德变换正是把凸函数 $L(\\dot{q})$ 从“点的集合”无损改写成“切线斜率 $p$ 与纵轴截距 $-H$ 的包络描述”，且连做两次严丝合缝变回原样：',
        ],
        keyFormula:
          'p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}, \\qquad H(q, p, t) = \\sum_{\\alpha=1}^s p_\\alpha\\dot{q}_\\alpha - L(q, \\dot{q}, t)',
        derivation: {
          title: '全微分严格推导勒让德变换（关键在消去 d q̇ 项！）',
          steps: [
            '写出 $L(q,\\dot{q},t)$ 的全微分：$dL = \\sum_\\alpha\\frac{\\partial L}{\\partial q_\\alpha}dq_\\alpha + \\sum_\\alpha p_\\alpha\\,d\\dot{q}_\\alpha + \\frac{\\partial L}{\\partial t}dt$。',
            '用分部微分改写中间项：$p_\\alpha\\,d\\dot{q}_\\alpha = d(p_\\alpha\\dot{q}_\\alpha) - \\dot{q}_\\alpha\\,dp_\\alpha$。',
            '移项合并 $H = \\sum p_\\alpha\\dot{q}_\\alpha - L$，立刻得到**只含 $dq_\\alpha, dp_\\alpha, dt$ 的全微分**：$dH = \\sum_\\alpha\\dot{q}_\\alpha\\,dp_\\alpha - \\sum_\\alpha\\frac{\\partial L}{\\partial q_\\alpha}dq_\\alpha - \\frac{\\partial L}{\\partial t}dt$！',
          ],
        },
        embedModelId: 'model-5-5-1',
      },
      {
        subsectionId: '5.5.2',
        heading: '(2) 哈密顿正则方程与相空间几何',
        paragraphs: [
          '由拉格朗日方程知 $\\frac{\\partial L}{\\partial q_\\alpha} = \\dot{p}_\\alpha$，代入上一步的 $dH$ 并与 $dH = \\sum\\frac{\\partial H}{\\partial q_\\alpha}dq_\\alpha + \\sum\\frac{\\partial H}{\\partial p_\\alpha}dp_\\alpha + \\frac{\\partial H}{\\partial t}dt$ 逐项对比系数，直接得出**哈密顿正则方程**。',
          '方程中这一对“一正一负”的反号绝非巧合：它同时保证了相流矢量 $\\mathbf{X}_H = (\\frac{\\partial H}{\\partial p}, -\\frac{\\partial H}{\\partial q})$ **处处正交于梯度 $\\nabla H$**（自治系统粒子永沿等能面流动），且散度 $\\nabla\\cdot\\mathbf{X}_H \\equiv 0$（相空间水流像不可压缩液体一样严格保持相体积不变，即统计力学基石刘维尔定理）：',
        ],
        keyFormula:
          '\\dot{q}_\\alpha = \\frac{\\partial H}{\\partial p_\\alpha}, \\qquad \\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}, \\qquad \\frac{\\partial H}{\\partial t} = -\\frac{\\partial L}{\\partial t}',
        table: {
          headers: ['对比维度', '拉格朗日体系', '哈密顿体系'],
          rows: [
            ['核心空间', '$s$ 维**位形空间** $(q_1,\\dots,q_s)$', '$2s$ 维**相空间** $(q_1,\\dots,q_s; p_1,\\dots,p_s)$'],
            ['方程阶数与个数', '$s$ 个**二阶**常微分方程', '$2s$ 个高度对称的**一阶**常微分方程'],
            ['轨迹几何特征', '位形空间轨迹可以自交（速度方向不同）', '一阶自治系统决定**相空间轨线永不相交**（除奇点外）'],
            ['守恒几何结构', '变分作用量平稳', '保持相空间辛结构与相体积不变（刘维尔定理，适配辛积分器）'],
          ],
        },
        embedModelId: 'model-5-5-2',
      },
      {
        subsectionId: '5.5.3',
        heading: '(3) 哈密顿体系的能量积分与循环积分',
        paragraphs: [
          '利用正则方程求 $H(q, p, t)$ 的全导数，所有含 $\\dot{q}_\\alpha, \\dot{p}_\\alpha$ 的项成对正负抵消，守恒律形式比拉格朗日体系更加透明直接：',
        ],
        keyFormula:
          '\\frac{dH}{dt} = \\sum_\\alpha\\!\\left(\\frac{\\partial H}{\\partial q_\\alpha}\\dot{q}_\\alpha + \\frac{\\partial H}{\\partial p_\\alpha}\\dot{p}_\\alpha\\right) + \\frac{\\partial H}{\\partial t} = \\frac{\\partial H}{\\partial t}',
        bullets: [
          '**能量积分**：由定义 $H \\equiv h$ 恒成立，只要 $H$ 不显含时间（$\\frac{\\partial H}{\\partial t} = 0$）且无非保守力，$H$ 严格守恒！当势能不含速度时 $H = T_2 - T_0 + V$（定常约束且不含时坐标变换时 $H = E = T + V$；静磁场广义势 $U = e\\varphi - e\\mathbf{v}\\cdot\\mathbf{A}$ 亦给出 $H = T + e\\varphi$）。',
          '**循环积分与直接降维**：若 $q_\\beta$ 不出现在 $H$ 中（$\\frac{\\partial H}{\\partial q_\\beta} = 0$），则由 $\\dot{p}_\\beta = -\\frac{\\partial H}{\\partial q_\\beta} = 0$ 立得 $p_\\beta = c_\\beta$（常数）。**直接把常数 $c_\\beta$ 留在 $H$ 里，自由度立刻减 1**（比拉氏体系需构造劳斯函数方便得多！）。',
        ],
      },
    ],
    examples: [
      {
        id: 'ex-5-5-1',
        number: '例题 5.10',
        title: '相对论自由粒子的勒让德变换',
        tags: ['勒让德变换', '切线截距', '凸对偶'],
        statement:
          '一维相对论自由粒子拉格朗日量 $L(\\dot{q}) = -\\sqrt{1-\\dot{q}^2}$（取 $m=c=1$）。求其正则动量 $p$ 与哈密顿量 $H(p)$。',
        solutionSteps: [
          '求导得 $p = \\frac{\\partial L}{\\partial\\dot{q}} = \\frac{\\dot{q}}{\\sqrt{1-\\dot{q}^2}}$，反解速度 $\\dot{q} = \\frac{p}{\\sqrt{1+p^2}}$。',
          '作勒让德变换：$H(p) = p\\dot{q} - L = \\frac{p^2}{\\sqrt{1+p^2}} + \\frac{1}{\\sqrt{1+p^2}} = \\sqrt{1+p^2}$。',
        ],
        preset: {
          modelId: 'model-5-5-1',
          tab: 'relativistic',
          params: { qdot: 0.72 },
          label: '一键载入相对论勒让德变换',
        },
      },
      {
        id: 'ex-5-5-2',
        number: '例题 5.11',
        title: '单摆的哈密顿正则方程与相空间分界线',
        tags: ['正则方程', '不动点分析', '相空间分界线'],
        statement:
          '已知单摆无量纲哈密顿量 $H(q, p) = \\frac{1}{2}p^2 + (1 - \\cos q)$，写出正则方程、全部不动点与分隔振动和整周转动的分界线方程。',
        solutionSteps: [
          '正则方程：$\\dot{q} = p,\\; \\dot{p} = -\\sin q$。令右端为零得中心 $(0, 0)$（$E=0$）与鞍点 $(\\pm\\pi, 0)$（$E=2$）。',
          '令 $H(q, p) = 2$ 得异宿分界线方程 $p = \\pm 2\\cos(q/2)$：$E < 2$ 为闭轨往复摆动，$E > 2$ 为开轨整周转动。',
        ],
        preset: {
          modelId: 'model-5-5-2',
          tab: 'pendulum',
          params: { q0: 2.55, p0: 0.52 },
          label: '载入近分界线单摆相轨',
        },
      },
    ],
  },

  /* =====================================================================
   * §5.6 泊松括号与泊松定理
   * ===================================================================== */
  {
    id: '5.6',
    code: '§5.6',
    title: '泊松括号与泊松定理',
    shortDesc: '掌握泊松括号的定义、五大代数性质（含雅可比恒等式）与运动积分判据，严格证明泊松定理并验证角动量代数。',
    keywords: ['泊松括号', '基本泊松括号', '雅可比恒等式', '运动积分', '泊松定理', '角动量代数'],
    subsections: [
      { id: '5.6.1', label: '(1)', title: '泊松括号', anchorId: 'sub-5-6-1' },
      { id: '5.6.2', label: '(2)', title: '泊松定理', anchorId: 'sub-5-6-2' },
    ],
    principles: [
      {
        subsectionId: '5.6.1',
        heading: '(1) 泊松括号的定义、正则形式与五大性质',
        paragraphs: [
          '对相空间中任意两个光滑力学量 $f(q,p,t)$ 与 $g(q,p,t)$，定义**泊松括号 $\\{f, g\\}$**（部分教材与课后作业中也记作方括号 $[f, g]$，注意与量子对易子区分）。利用正则方程，任意力学量沿真实运动的全时间导数可极简表示为 $\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\}$。',
          '直观上，$\\{f, g\\}$ 度量 $f$ 沿着由 $g$ 生成的相流的变化率（二维相平面中恰为梯度 $\\nabla f$ 与 $\\nabla g$ 张成的有向平行四边形面积）；而在近代物理中，狄拉克正是将经典泊松括号 $\\{f, g\\}$ 直接映射为量子对易子 $\\frac{1}{i\\hbar}[\\hat{f}, \\hat{g}]$，一举架起了经典力学通往量子力学的桥梁：',
        ],
        keyFormula:
          '\\{f, g\\} = \\sum_{\\alpha=1}^s\\!\\left(\\frac{\\partial f}{\\partial q_\\alpha}\\frac{\\partial g}{\\partial p_\\alpha} - \\frac{\\partial f}{\\partial p_\\alpha}\\frac{\\partial g}{\\partial q_\\alpha}\\right), \\qquad \\dot{q}_\\alpha = \\{q_\\alpha, H\\}, \\;\\; \\dot{p}_\\alpha = \\{p_\\alpha, H\\}',
        table: {
          headers: ['泊松括号核心性质', '数学表达式', '做题用途'],
          rows: [
            ['**基本泊松括号**', '$\\{q_\\alpha, p_\\beta\\}=\\delta_{\\alpha\\beta},\\; \\{q_\\alpha, q_\\beta\\}=\\{p_\\alpha, p_\\beta\\}=0$', '代数展开计算的一切起点（正则变换的判定标准）'],
            ['**反对称性与双线性**', '$\\{f, g\\} = -\\{g, f\\},\\; \\{f, f\\} \\equiv 0$', '交换次序变负号；$\\{H, H\\}\\equiv 0$ 立即得保守系能量守恒'],
            ['**乘积莱布尼茨律**', '$\\{f_1 f_2, g\\} = f_1\\{f_2, g\\} + \\{f_1, g\\}f_2$', '把高次多项式拆成基本括号，免算大堆偏导'],
            ['**对时间求偏导律**', '$\\frac{\\partial}{\\partial t}\\{f, g\\} = \\{\\frac{\\partial f}{\\partial t}, g\\} + \\{f, \\frac{\\partial g}{\\partial t}\\}$', '处理显含时间的运动积分（如自由粒子 $x - pt/m$）'],
            ['**雅可比恒等式**', '$\\{f,\\{g,h\\}\\} + \\{g,\\{h,f\\}\\} + \\{h,\\{f,g\\}\\} \\equiv 0$', '证明泊松定理与李代数结构的基石'],
          ],
        },
        bullets: [
          '**运动积分的充要条件**：$f(q,p,t)$ 为守恒量 $\\iff \\frac{\\partial f}{\\partial t} + \\{f, H\\} = 0$。特别地，不含时间的力学量守恒 $\\iff \\{f, H\\} = 0$（几何上等价于哈密顿相流矢量 $\\mathbf{X}_H$ 处处相切于 $f=\\text{const}$ 等值面；特别在 $s=1$ 二维相平面中，等价于 $f$ 与 $H$ 等值线处处相切）。',
        ],
      },
      {
        subsectionId: '5.6.2',
        heading: '(2) 泊松定理（由已知积分生成新积分）',
        paragraphs: [
          '**泊松定理**：若 $f(q,p,t)$ 与 $g(q,p,t)$ 都是力学体系的运动积分，则它们的泊松括号 $\\{f, g\\}$ 必然也是该体系的运动积分！从几何上看，这是因为哈密顿时间演化保持相空间辛结构不变，因而泊松括号运算本身不随时间改变——两个沿流不变的量算出的括号，自然也沿流不变：',
        ],
        keyFormula:
          '\\frac{df}{dt}=0,\\; \\frac{dg}{dt}=0 \\implies \\frac{d}{dt}\\{f, g\\} = 0, \\qquad \\{L_x, L_y\\} = L_z',
        derivation: {
          title: '3 步用雅可比恒等式严格证明泊松定理（期末必考证明！）',
          steps: [
            '对 $\\{f, g\\}$ 求全时间导数：$\\frac{d}{dt}\\{f, g\\} = \\frac{\\partial}{\\partial t}\\{f, g\\} + \\{\\{f, g\\}, H\\} = \\{\\frac{\\partial f}{\\partial t}, g\\} + \\{f, \\frac{\\partial g}{\\partial t}\\} + \\{\\{f, g\\}, H\\}$。',
            '利用雅可比恒等式改写最后一项：$\\{\\{f, g\\}, H\\} = -\\{\\{g, H\\}, f\\} - \\{\\{H, f\\}, g\\} = \\{\\{f, H\\}, g\\} + \\{f, \\{g, H\\}\\}$。',
            '合并同类项得 $\\frac{d}{dt}\\{f, g\\} = \\{\\frac{\\partial f}{\\partial t} + \\{f, H\\}, g\\} + \\{f, \\frac{\\partial g}{\\partial t} + \\{g, H\\}\\} = \\{\\frac{df}{dt}, g\\} + \\{f, \\frac{dg}{dt}\\} = 0$，证毕！',
          ],
        },
        bullets: [
          '**生成结果的三种情况**：$\\{f, g\\}$ 可能是 ① 平凡常数（如 0 或 1）、② 已知积分的函数组合、③ **全新的独立运动积分**（如中心力场中由 $L_x, L_y$ 生成 $L_z$）。',
        ],
        embedModelId: 'model-5-6',
      },
    ],
    examples: [
      {
        id: 'ex-5-6-1',
        number: '例题 5.12',
        title: '用乘积展开法计算角动量泊松括号 $\\{L_x, L_y\\} = L_z$',
        tags: ['泊松定理', '角动量代数', '莱布尼茨律'],
        statement:
          '已知三维中心力场中角动量分量 $L_x = y p_z - z p_y$ 与 $L_y = z p_x - x p_z$ 守恒。计算 $\\{L_x, L_y\\}$ 并说明泊松定理如何锁死三维轨道平面。',
        solutionSteps: [
          '展开 $\\{y p_z - z p_y,\\; z p_x - x p_z\\}$：只有同时含共轭对 $(z, p_z)$ 的两项非零，即 $\\{y p_z, z p_x\\} + \\{-z p_y, -x p_z\\}$。',
          '由基本括号 $\\{p_z, z\\} = -1$、$\\{z, p_z\\} = +1$ 得 $y p_x(-1) + x p_y(+1) = x p_y - y p_x = L_z$！',
          '由泊松定理，$L_z$ 自动守恒，矢量 $\\mathbf{L}$ 方向与大小全不变，质点永远在垂直于 $\\mathbf{L}$ 的固定平面内运动。',
        ],
        preset: {
          modelId: 'model-5-6',
          tab: 'theorem',
          params: { showLx: true, showLy: true, eccentricity: 0.45, tiltDeg: 35 },
          label: '载入三维中心力场角动量验证',
        },
      },
      {
        id: 'ex-5-6-2',
        number: '例题 5.13',
        title: '检验显含时间的运动积分（自由粒子）',
        tags: ['全时间导数', '显含时间积分', '泊松括号'],
        statement:
          '一维自由粒子 $H = \\frac{p^2}{2m}$，检验显含时间的力学量 $f(q, p, t) = q - \\frac{p}{m}t$ 是否为运动积分。',
        solutionSteps: [
          '计算显含时间偏导：$\\frac{\\partial f}{\\partial t} = -\\frac{p}{m}$。',
          '计算泊松括号：$\\{f, H\\} = \\{q, \\frac{p^2}{2m}\\} - \\frac{t}{m}\\{p, \\frac{p^2}{2m}\\} = \\frac{2p}{2m}\\{q, p\\} - 0 = +\\frac{p}{m}$。',
          '代入全导数公式：$\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\} = -\\frac{p}{m} + \\frac{p}{m} = 0$，故 $f$ 严格守恒（物理上即初始位置 $q_0$）！',
        ],
      },
    ],
  },

  /* =====================================================================
   * §5.7 哈密顿原理
   * ===================================================================== */
  {
    id: '5.7',
    code: '§5.7',
    title: '哈密顿原理',
    shortDesc: '掌握等时变分四大运算法则，由平稳作用量原理严格导出拉格朗日方程与哈密顿正则方程，完成经典分析力学逻辑闭环。',
    keywords: ['哈密顿原理', '最小作用量', '平稳作用量', '等时变分', '变分法则', '泛函极值', '修正哈密顿原理', '欧拉-拉格朗日方程'],
    subsections: [
      { id: '5.7.1', label: '(1)', title: '变分运算的几个法则', anchorId: 'sub-5-7-1' },
      { id: '5.7.2', label: '(2)', title: '哈密顿原理', anchorId: 'sub-5-7-2' },
    ],
    principles: [
      {
        subsectionId: '5.7.1',
        heading: '(1) 泛函概念与等时变分四大法则',
        paragraphs: [
          '普通函数把**数**映射为数，而**泛函** $S[q(t)] = \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt$ 把**整条曲线 $q(t)$** 映射为一个数。比较同一时刻 $t$ 真实路径 $q_0(t)$ 与试探路径 $q(t)$ 之差 $\\delta q(t) = q(t) - q_0(t)$（$\\delta t = 0$）称为**等时变分**，遵守四条核心法则：',
        ],
        table: {
          headers: ['变分法则', '公式', '含义说明'],
          rows: [
            ['**1. 链式/线性法则**', '$\\delta F(q,\\dot{q},t) = \\frac{\\partial F}{\\partial q}\\delta q + \\frac{\\partial F}{\\partial\\dot{q}}\\delta\\dot{q}$', '与普通全微分形式完全相同，但 $\\delta t = 0$ 无时间项'],
            ['**2. 变分与求导可交换**', '$\\delta\\!\\left(\\frac{dq}{dt}\\right) = \\frac{d}{dt}(\\delta q)$', '速度的变分等于变分的时间导数（因为时间网格未变）'],
            ['**3. 变分与积分可交换**', '$\\delta\\int_{t_1}^{t_2} L\\,dt = \\int_{t_1}^{t_2} \\delta L\\,dt$', '积分限 $t_1, t_2$ 固定不变，变分号可直接移进积分号内'],
            ['**4. 变分基本引理（费曼局部小凸起）**', '$\\int_{t_1}^{t_2} M(t)\\delta q(t)\\,dt = 0 \\;(\\forall\\,\\delta q) \\implies M(t) \\equiv 0$', '把 $\\delta q(t)$ 取成只在任意时刻 $t_0$ 短暂鼓起的小凸起（blip），积分只挑出 $M(t_0)$，故每一点必有 $M(t_0)=0$'],
          ],
        },
      },
      {
        subsectionId: '5.7.2',
        heading: '(2) 哈密顿原理与相空间修正变分原理',
        paragraphs: [
          '**哈密顿原理（平稳作用量原理）**：在连接给定时空起点 $(t_1, q_1)$ 与终点 $(t_2, q_2)$ 且满足端点固定 $\\delta q_\\alpha(t_1) = \\delta q_\\alpha(t_2) = 0$ 的一切可能路径中，完整有势体系（含保守系及广义势 $U(q,\\dot{q},t)$）的真实运动使**哈密顿作用量** $S = \\int_{t_1}^{t_2} L\\,dt$ 取平稳值：',
        ],
        keyFormula:
          '\\delta S = \\delta \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt = 0 \\iff \\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha} = 0',
        derivation: {
          title: '一步步双向打通：由 δS = 0 导出拉格朗日方程与哈密顿正则方程',
          steps: [
            '**导出拉格朗日方程（变分与分部积分）**：展开 $\\delta S = \\int_{t_1}^{t_2} \\sum_\\alpha\\left(\\frac{\\partial L}{\\partial q_\\alpha}\\delta q_\\alpha + \\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\frac{d(\\delta q_\\alpha)}{dt}\\right)dt = 0$；对第二项分部积分把导数从 $\\delta q_\\alpha$ 头上甩走，并用端点钉死条件 $\\delta q_\\alpha(t_1)=\\delta q_\\alpha(t_2)=0$ 消去边界项。',
            '**导出拉格朗日方程（变分基本引理）**：整理得 $\\int_{t_1}^{t_2}\\sum_\\alpha\\left(\\frac{\\partial L}{\\partial q_\\alpha} - \\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right)\\delta q_\\alpha\\,dt = 0$。用费曼“局部小凸起”扫过每个时刻，括号内欧拉-拉格朗日残差 $M_\\alpha(t)$ 必处处为零，拉格朗日方程证毕！',
            '**导出哈密顿正则方程（修正哈密顿原理）**：将 $L = \\sum p_\\alpha\\dot{q}_\\alpha - H(q,p,t)$ 代入，视 $q_\\alpha$ 与 $p_\\alpha$ 为**各自独立变分**的相空间路径，计算 $\\delta\\int_{t_1}^{t_2}(\\sum p_\\alpha\\dot{q}_\\alpha - H)\\,dt = 0$。',
            '对 $p_\\alpha\\delta\\dot{q}_\\alpha$ 分部积分并令端点 $\\delta q_\\alpha(t_1)=\\delta q_\\alpha(t_2)=0$，整理得 $\\int\\sum_\\alpha\\left[(\\dot{q}_\\alpha - \\frac{\\partial H}{\\partial p_\\alpha})\\delta p_\\alpha - (\\dot{p}_\\alpha + \\frac{\\partial H}{\\partial q_\\alpha})\\delta q_\\alpha\\right]dt = 0$。因 $\\delta p_\\alpha, \\delta q_\\alpha$ 独立任意，同时导出两组正则方程！',
          ],
        },
        bullets: [
          '**非保守力推广**：一般完整系表示为 $\\int_{t_1}^{t_2}(\\delta T + \\delta W)\\,dt = 0$（其中 $\\delta W = \\sum Q_\\alpha\\delta q_\\alpha$ 为主动力虚功）。',
          '**为何严格称“平稳”而非绝对“最小”**：当时间区间足够短（未跨过焦散/共轭点）时 $S$ 取严格极小值；若时间过长（如简谐振子跨过半周期 $\\omega T > \\pi$），真实路径会变成泛函鞍点，但一阶变分 $\\delta S = 0$ 永远成立！',
        ],
        embedModelId: 'model-5-7',
      },
    ],
    examples: [
      {
        id: 'ex-5-7-1',
        number: '例题 5.14',
        title: '重力场竖直上抛的试探路径作用量极小值验证',
        tags: ['哈密顿原理', '等时变分', '作用量极小'],
        statement:
          '质量 $m=1\\,\\text{kg}$ 的质点于 $t_1=0$ 从 $q=0$ 竖直上抛并在 $t_2=2\\,\\text{s}$ 落回 $q=0$。取试探路径 $q(t) = q_0(t) + \\varepsilon\\sin(\\frac{n\\pi t}{t_2})$，证明真实路径使作用量取全局唯一极小值。',
        solutionSteps: [
          '真实路径满足 $\\ddot{q}_0 = -g$ 且 $q_0(0)=q_0(t_2)=0$，解得 $q_0(t) = \\frac{1}{2}gt(t_2-t)$。',
          '将 $q = q_0 + \\delta q$ 代入 $S = \\int_0^{t_2}(\\frac{1}{2}m\\dot{q}^2 - mgq)\\,dt$，交叉项经分部积分因 $\\ddot{q}_0 + g = 0$ 与端点 $\\delta q=0$ 严格消去。',
          '剩余二阶项 $\\Delta S = \\int_0^{t_2}\\frac{1}{2}m(\\delta\\dot{q})^2\\,dt = \\frac{mn^2\\pi^2}{4t_2}\\varepsilon^2 > 0$（对一切 $\\varepsilon\\neq 0$），证毕！',
        ],
        preset: {
          modelId: 'model-5-7',
          tab: 'gravity',
          params: { epsilon: 1.6, harmonicN: 1, showTVArea: true },
          label: '一键载入抛体作用量对比',
        },
      },
    ],
  },
];

export const SYMBOL_ENTRIES: SymbolEntry[] = [
  { symbol: 'q_\\alpha,\\; \\dot{q}_\\alpha', name: '广义坐标与广义速度', meaning: '消除完整约束后描述体系位形的 $s = 3N - k$ 个独立参量及其时间导数', sectionId: '5.1', sectionCode: '§5.1', category: '坐标与约束' },
  { symbol: 'f_\\beta(\\mathbf{r}_i, t) = 0', name: '完整约束方程', meaning: '对质点空间坐标与时间的有限等式限制；显含 $t$ 为非定常约束', sectionId: '5.1', sectionCode: '§5.1', category: '坐标与约束' },
  { symbol: '\\sum_\\alpha a_{\\beta\\alpha}\\,dq_\\alpha + a_{\\beta 0}\\,dt = 0', name: '不可积微分约束（不完整）', meaning: '无法积分为有限坐标等式的速度约束（如桌面转向纯滚动圆盘）；若可积则属完整约束', sectionId: '5.1', sectionCode: '§5.1', category: '坐标与约束' },
  { symbol: 'd\\mathbf{r}_i,\\; \\delta\\mathbf{r}_i', name: '实位移与虚位移', meaning: '实位移含真实时间演化 $dt$；虚位移冻结时间 ($\\delta t = 0$) 且沿瞬时约束允许方向', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: '\\delta W = \\sum \\mathbf{F}_i\\cdot\\delta\\mathbf{r}_i', name: '主动力虚功', meaning: '定常、双面理想约束体系静平衡的充要条件为任意允许虚位移下主动力虚功为零', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: 'Q_\\alpha = \\sum_i \\mathbf{F}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}', name: '广义力', meaning: '主动力在广义坐标 $q_\\alpha$ 方向上的投影，量纲随 $q_\\alpha$ 而变（力或力矩）', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: '\\lambda_\\beta', name: '拉格朗日未定乘数', meaning: '解除约束后用于确定广义约束反力 $R_\\alpha = \\sum \\lambda_\\beta \\frac{\\partial f_\\beta}{\\partial q_\\alpha}$ 或 $\\sum\\lambda_\\beta a_{\\beta\\alpha}$ 的待定乘子', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: 'L(q, \\dot{q}, t) = T - V', name: '拉格朗日函数', meaning: '有势完整体系动能与势能之差（电磁场为 $T-U$），编码体系全部动力学信息', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}', name: '广义动量（正则动量）', meaning: '与 $q_\\alpha$ 共轭的动量；当 $q_\\alpha$ 为循环坐标时 $p_\\alpha$ 严格守恒', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'h = \\sum \\dot{q}_\\alpha p_\\alpha - L', name: '广义能量（雅可比积分）', meaning: '$\\partial L/\\partial t = 0$ 且无非保守力时守恒；势能不含速度且约束非定常时 $h = T_2 - T_0 + V \\neq E = T + V$', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'Q_\\alpha^* = \\sum_i \\mathbf{I}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}', name: '广义冲量', meaning: '瞬时冲击下引起广义动量瞬时跃变 $\\Delta p_\\alpha = Q_\\alpha^*$', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'V_{\\alpha\\beta},\\; T_{\\alpha\\beta}', name: '势能与动能系数矩阵', meaning: '平衡点附近二次近似的对称海森/惯量矩阵；$V_{\\alpha\\beta}$ 正定保证平衡稳定', sectionId: '5.4', sectionCode: '§5.4', category: '小振动' },
  { symbol: 'Q_k,\\; \\omega_k', name: '简正坐标与本征频率', meaning: '同时对角化 $T$、$V$ 的独立谐振模式坐标及其特征角频率', sectionId: '5.4', sectionCode: '§5.4', category: '小振动' },
  { symbol: 'H(q, p, t) = \\sum p_\\alpha\\dot{q}_\\alpha - L', name: '哈密顿函数', meaning: '$L$ 对广义速度做勒让德变换得到的相空间生成函数', sectionId: '5.5', sectionCode: '§5.5', category: '哈密顿与泊松' },
  { symbol: '\\{f, g\\}', name: '泊松括号', meaning: '相空间力学量的反对称双线性运算；$\\{f, H\\}$ 决定 $f$ 沿相流的变化率，满足雅可比恒等式', sectionId: '5.6', sectionCode: '§5.6', category: '哈密顿与泊松' },
  { symbol: 'S[q] = \\int_{t_1}^{t_2} L\\,dt', name: '哈密顿作用量泛函', meaning: '真实运动路径在固定端点等时变分下使作用量满足 $\\delta S = 0$', sectionId: '5.7', sectionCode: '§5.7', category: '变分与虚功' },
];
