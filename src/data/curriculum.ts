import { ChapterSection, SymbolEntry } from '../types/curriculum';

export const CHAPTER_SECTIONS: ChapterSection[] = [
  {
    id: '5.1',
    code: '§5.1',
    title: '约束与广义坐标',
    shortDesc: '从几何/微分约束分类出发，消除冗余笛卡尔坐标并引入独立广义坐标。',
    keywords: ['定常约束', '非定常约束', '双面约束', '单面约束', '完整约束', '不完整约束', '广义坐标', '自由度', '纯滚动'],
    subsections: [
      { id: '5.1.1', label: '(1)', title: '约束的概念和分类', anchorId: 'sub-5-1-1' },
      { id: '5.1.2', label: '(2)', title: '广义坐标', anchorId: 'sub-5-1-2' },
    ],
    principles: [
      {
        subsectionId: '5.1.1',
        heading: '(1) 约束的概念和分类',
        paragraphs: [
          '质点系在空间中运动时，往往受到其他物体的几何或运动学限制，这种对质点位置或速度施加的限制条件称为**约束**。按数学形式，约束可分为三对核心类别：',
          '① **定常约束与非定常约束**：约束方程不显含时间 $t$ 者为定常约束 $f(\\mathbf{r}_1,\\dots,\\mathbf{r}_N)=0$；显含时间 $t$ 者为非定常约束 $f(\\mathbf{r}_1,\\dots,\\mathbf{r}_N,t)=0$（例如移动斜面或旋转导轨）。',
          '② **双面约束与单面约束**：用等式表达的为双面约束（如穿在刚性细杆上的小珠）；用不等式表达的为单面约束（如光滑球面上的质点 $r \\ge R$，当支持力 $N \\to 0$ 时质点脱离曲面）。',
          '③ **完整约束与不完整约束**：仅含坐标与时间（或微分形式可积分为有限代数方程）的为完整约束；含有不可积速度关系的微分约束为不完整约束，典型例子是平面上无滑动纯滚动圆盘：$\\dot{x} - R\\dot{\\phi}\\cos\\theta = 0,\\; \\dot{y} - R\\dot{\\phi}\\sin\\theta = 0$。',
        ],
        keyFormula:
          'f_\\alpha(\\mathbf{r}_1,\\dots,\\mathbf{r}_N, t) = 0 \\quad (\\alpha = 1,2,\\dots,k)',
      },
      {
        subsectionId: '5.1.2',
        heading: '(2) 广义坐标',
        paragraphs: [
          '对于由 $N$ 个质点组成、受 $k$ 个独立完整约束的体系，确定其位形只需 $s = 3N - k$ 个相互独立的参变量 $q_1, q_2, \\dots, q_s$，称为**广义坐标**，$s$ 即体系的**自由度**。',
          '引入广义坐标后，各质点的位矢可自动满足全部完整约束方程，无需再在动力学方程中显式处理约束几何，实现由 $3N$ 维向 $s$ 维位形空间的降维。',
        ],
        keyFormula:
          '\\mathbf{r}_i = \\mathbf{r}_i(q_1, q_2, \\dots, q_s, t), \\qquad s = 3N - k',
        keyNote: {
          title: '核心直觉：为何不完整约束不能减少位形自由度？',
          body: '以纯滚动圆盘为例，瞬时速度被两个无滑条件锁死（局部速度自由度仅剩 2），但通过“前进—转向—后退”的组合，圆盘可以停靠在桌面任意 $(x,y)$ 且朝向任意 $(\\theta,\\phi)$，因此四个位形坐标全都是独立的。',
          tone: 'info',
        },
      },
    ],
    examples: [
      {
        id: 'ex-5-1-1',
        number: '例题 5.1',
        title: '光滑球面顶部滑落的单面约束脱离角',
        tags: ['单面约束', '不等式约束', '临界角'],
        statement:
          '质量为 $m$ 的质点自半径为 $R$ 的光滑固定半球面顶点附近由初速 $v_0$ 沿球面下滑（约束条件 $r \\ge R$）。试求质点脱离球面时的极角 $\\theta_c$；特别地，当 $v_0 \\to 0$ 时，验证 $\\theta_c = \\arccos(2/3) \\approx 48.2^\\circ$。',
        solutionSteps: [
          '质点沿球面下滑期间受单面约束 $r \\ge R$，沿径向由牛顿第二定律得 $mg\\cos\\theta - N = m\\frac{v^2}{R}$。',
          '由机械能守恒：$\\frac{1}{2}mv^2 - \\frac{1}{2}mv_0^2 = mgR(1 - \\cos\\theta)$，代回径向方程得支持力 $N(\\theta) = mg(3\\cos\\theta - 2) - \\frac{mv_0^2}{R}$。',
          '单面约束要求 $N(\\theta) \\ge 0$。当 $N(\\theta_c) = 0$ 时质点脱离球面，解得 $\\cos\\theta_c = \\frac{2}{3} + \\frac{v_0^2}{3gR}$。当 $v_0 = 0$ 时，$\\theta_c = \\arccos(2/3) \\approx 48.19^\\circ$，此后质点改做自由抛体运动。',
        ],
        preset: {
          modelId: 'model-5-1',
          tab: 'unilateral',
          params: { v0: 0.0, R: 1.8 },
          label: '一键载入本题参数 (v₀ = 0)',
        },
      },
      {
        id: 'ex-5-1-2',
        number: '例题 5.2',
        title: '水平面上纯滚动薄圆盘的不完整约束',
        tags: ['不完整约束', '位形空间', '不可积微分方程'],
        statement:
          '半径为 $R$ 的薄圆盘始终保持竖直并在水平面 $Oxy$ 上作无滑动纯滚动。选圆盘中心投影 $(x,y)$、盘面切向航向角 $\\theta$ 与自转角 $\\phi$ 为坐标，写出其速度约束方程并说明为何该约束不可积。',
        solutionSteps: [
          '圆盘与水平面接触点瞬时速度为零，故质心速度大小 $v = R\\dot{\\phi}$ 且方向沿航向角 $\\theta$：$\\dot{x} = R\\dot{\\phi}\\cos\\theta,\\; \\dot{y} = R\\dot{\\phi}\\sin\\theta$。',
          '改写为微分形式：$dx - R\\cos\\theta\\,d\\phi = 0$ 与 $dy - R\\sin\\theta\\,d\\phi = 0$。',
          '由于 $\\frac{\\partial}{\\partial\\theta}(-R\\cos\\theta) = R\\sin\\theta \\neq 0$，且不存在公共积分因子可将其化为全微分，故此二约束均为**不完整约束**，无法消去任何位形坐标。',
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
  {
    id: '5.2',
    code: '§5.2',
    title: '虚功原理',
    shortDesc: '厘清实位移与虚位移的根本差异，用虚功为零条件绕开理想约束反力求解静平衡与约束力。',
    keywords: ['实位移', '虚位移', '理想约束', '虚功原理', '拉格朗日未定乘数', '约束反力', '非定常'],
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
          '**实位移 $d\\mathbf{r}_i$** 是体系在真实时间间隔 $dt$ 内实际发生的位移，包含约束本身随时间的变化：',
          '**虚位移 $\\delta\\mathbf{r}_i$** 则是在**冻结时间（$\\delta t = 0$）**的条件下，约束所允许的任意无限小几何位移。对于定常约束，实位移是诸多可能虚位移之一；而对于**非定常约束**，$d\\mathbf{r}_i$ 通常不再是虚位移！',
        ],
        keyFormula:
          'd\\mathbf{r}_i = \\sum_{\\alpha=1}^s \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} dq_\\alpha + \\frac{\\partial\\mathbf{r}_i}{\\partial t} dt, \\qquad \\delta\\mathbf{r}_i = \\sum_{\\alpha=1}^s \\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha} \\delta q_\\alpha',
      },
      {
        subsectionId: '5.2.2',
        heading: '(2) 理想约束与 (3) 虚功原理',
        paragraphs: [
          '若所有约束反力 $\\mathbf{N}_i$ 在任何虚位移上所作虚功之和恒为零，即 $\\sum_i \\mathbf{N}_i \\cdot \\delta\\mathbf{r}_i = 0$，则称该约束为**理想约束**。注意：在非定常理想约束（如平动光滑斜面）中，约束反力**虚功为零**，但**实功 $\\mathbf{N}\\cdot d\\mathbf{r}$ 并不为零**！',
          '**虚功原理**：具有理想、双面完整约束的质点系处于静平衡的充要条件是：所有主动力在任意虚位移上所作虚功之和等于零，即广义力 $Q_\\alpha = 0$。',
        ],
        keyFormula:
          '\\delta W = \\sum_{i=1}^N \\mathbf{F}_i \\cdot \\delta\\mathbf{r}_i = \\sum_{\\alpha=1}^s Q_\\alpha \\delta q_\\alpha = 0',
        keyNote: {
          title: '高频概念误区警示',
          body: '“理想约束 = 约束反力不做功”是错误的！正确表述是“理想约束的约束反力在任何**虚位移**上不做功（$\\mathbf{N}\\cdot\\delta\\mathbf{r}\\equiv 0$）”。当约束随时间运动时，约束反力沿实位移完全可以对质点做正功或负功。',
          tone: 'warning',
        },
      },
      {
        subsectionId: '5.2.4',
        heading: '*(4) 拉格朗日未定乘数与约束力',
        paragraphs: [
          '若需反求某项约束反力，可人为“解除”该约束方程 $f(q_1,\\dots,q_n,t)=0$，将受约束的虚拟坐标视为独立变元并引入拉格朗日未定乘数 $\\lambda$，此时广义约束反力即为 $R_\\alpha = \\lambda \\frac{\\partial f}{\\partial q_\\alpha}$。',
        ],
        keyFormula:
          '\\sum_{\\alpha} \\left( Q_\\alpha + \\sum_\\beta \\lambda_\\beta \\frac{\\partial f_\\beta}{\\partial q_\\alpha} \\right) \\delta q_\\alpha = 0',
      },
    ],
    examples: [
      {
        id: 'ex-5-2-1',
        number: '例题 5.3',
        title: '匀速平动光滑斜面上的实功与虚功对比',
        tags: ['非定常约束', '实位移 vs 虚位移', '理想约束'],
        statement:
          '倾角为 $\\alpha = 35^\\circ$ 的光滑斜面以水平速度 $u = 1.6\\,\\text{m/s}$ 向右匀速平移，质量为 $m$ 的滑块沿斜面下滑。对比约束反力 $\\mathbf{N}$ 在实位移 $d\\mathbf{r}$ 与虚位移 $\\delta\\mathbf{r}$ 上所作的功。',
        solutionSteps: [
          '冻结瞬间 $\\delta t = 0$ 时，斜面静止，滑块虚位移 $\\delta\\mathbf{r}$ 严格沿斜面切向，与法向支持力 $\\mathbf{N}$ 垂直，故虚功 $\\delta W_N = \\mathbf{N}\\cdot\\delta\\mathbf{r} \\equiv 0$。',
          '在真实时间 $dt$ 内，滑块实位移 $d\\mathbf{r} = \\mathbf{u}\\,dt + ds\\,\\hat{\\mathbf{t}}$ 包含水平牵连位移 $\\mathbf{u}\\,dt$。',
          '因此支持力实功 $dW_N = \\mathbf{N}\\cdot d\\mathbf{r} = N u \\sin\\alpha\\,dt > 0$（对滑块做正功），证明非定常理想约束下 $\\mathbf{N}\\cdot d\\mathbf{r} \\neq 0$。',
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
        title: '铰接菱形剪式机构静平衡与未定乘数求球面支持力',
        tags: ['虚功原理', '静平衡', '未定乘数 λ'],
        statement:
          '四根长为 $l$、质量均为 $m$ 的均匀细杆铰接成菱形 $ABCD$，顶点 $A$ 固定，底点 $C$ 挂重物 $P$ 并在水平对角线 $BD$ 上施加相向拉力 $F$。用虚功原理求平衡时的水平拉力 $F(\\theta)$。',
        solutionSteps: [
          '选菱形杆与竖直轴夹角 $\\theta$ 为唯一广义坐标。四杆质心总纵坐标之和对应重力势能坐标 $y_G = l\\cos\\theta$，重物 $C$ 的深度为 $y_C = 2l\\cos\\theta$，水平距离 $BD = 2l\\sin\\theta$。',
          '给微小虚位移 $\\delta\\theta$，总虚功 $\\delta W = (4mg)\\delta(l\\cos\\theta) + P\\delta(2l\\cos\\theta) - F\\delta(2l\\sin\\theta) = 0$。',
          '化简得 $-(4mg + 2P)l\\sin\\theta\\,\\delta\\theta - 2Fl\\cos\\theta\\,\\delta\\theta = 0$，即平衡张力（向外推力或向内拉力符号随方向而定）大小为 $F = (2mg + P)\\tan\\theta$。',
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
  {
    id: '5.3',
    code: '§5.3',
    title: '拉格朗日方程',
    shortDesc: '建立完整保守与冲击体系的拉格朗日动力学方程，深入剖析循环积分、能量积分与 h ≠ E 的关键区别。',
    keywords: ['拉格朗日方程', '拉格朗日函数', '循环坐标', '广义动量守恒', '广义能量积分', 'h≠E', '旋转圆环', '球面摆', '双摆混沌', '冲击运动', '广义冲量'],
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
        heading: '(1)–(2) 拉格朗日方程与拉格朗日量',
        paragraphs: [
          '由达朗贝尔-拉格朗日原理出发，消去一切理想约束反力，可得到仅含动能 $T$ 与广义力 $Q_\\alpha$ 的第二类拉格朗日方程。对完整保守系（$Q_\\alpha = -\\partial V/\\partial q_\\alpha$），定义拉格朗日函数 $L = T - V$，动力学方程具有高度简洁且协变的标准形式：',
        ],
        keyFormula:
          '\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha} = 0 \\qquad (\\alpha = 1,2,\\dots,s)',
      },
      {
        subsectionId: '5.3.3',
        heading: '(3) 循环积分与 (4) 能量积分（核心难点：h 与 E 的区别）',
        paragraphs: [
          '**循环积分**：若 $L$ 中不显含某广义坐标 $q_\\beta$（即 $\\partial L/\\partial q_\\beta = 0$），则称 $q_\\beta$ 为**循环坐标**（可遗坐标），对应的广义动量守恒：$p_\\beta = \\frac{\\partial L}{\\partial \\dot{q}_\\beta} = \\text{const}$。',
          '**广义能量积分**：若 $L$ 不显含时间 $t$（$\\partial L/\\partial t = 0$），则**广义能量（雅可比积分）** $h = \\sum_\\alpha \\dot{q}_\\alpha \\frac{\\partial L}{\\partial \\dot{q}_\\alpha} - L$ 严格守恒。但仅当约束**定常**（$T$ 为广义速度的纯二次齐次函数）且势能不含速度时，才有 $h = T + V = E$！',
        ],
        keyFormula:
          'h = \\sum_{\\alpha=1}^s \\dot{q}_\\alpha \\frac{\\partial L}{\\partial \\dot{q}_\\alpha} - L = T_2 - T_0 + V = \\text{const}',
        keyNote: {
          title: '高频考试与理解难点：旋转圆环上为何 h 守恒而机械能 E 不守恒？',
          body: '匀速旋转圆环上的小珠满足 $\\partial L/\\partial t = 0$，故广义能量 $h = \\frac{1}{2}mR^2\\dot{\\theta}^2 - \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta - mgR\\cos\\theta$ 严格守恒；然而旋转圆环是非定常约束（外力矩维持恒定 $\\omega$），动能含零次项 $T_0 = \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$，导致真实机械能 $E = T + V = h + 2T_0$ 随小珠位置剧烈波动！',
          tone: 'warning',
        },
      },
      {
        subsectionId: '5.3.6',
        heading: '(6) 冲击运动的拉格朗日方程',
        paragraphs: [
          '当体系在极短时间 $\\Delta t \\to 0$ 内受到瞬时冲击力作用时，广义坐标来不及改变（$\\Delta q_\\alpha = 0$），有限力冲量可忽略，对基本拉格朗日方程在 $[t_-, t_+]$ 积分即可得到广义动量瞬时跃变方程：',
        ],
        keyFormula:
          '\\Delta p_\\alpha = \\left(\\frac{\\partial T}{\\partial \\dot{q}_\\alpha}\\right)_+ - \\left(\\frac{\\partial T}{\\partial \\dot{q}_\\alpha}\\right)_- = Q_\\alpha^* = \\sum_i \\mathbf{I}_i \\cdot \\frac{\\partial \\mathbf{r}_i}{\\partial q_\\alpha}',
      },
    ],
    examples: [
      {
        id: 'ex-5-3-1',
        number: '例题 5.5',
        title: '匀速转动竖直圆环上小珠的平衡分岔与广义能量守恒',
        tags: ['非定常约束', 'h ≠ E', '叉式分岔', '有效势能'],
        statement:
          '半径为 $R = 1.0\\,\\text{m}$ 的光滑竖直圆环绕竖直直径以恒定角速度 $\\omega$ 匀速转动，小珠质量 $m=1\\,\\text{kg}$。分析当 $\\omega$ 超过临界角速度 $\\omega_c = \\sqrt{g/R} \\approx 3.13\\,\\text{rad/s}$ 时底部平衡位置 $\\theta=0$ 的失稳分岔，并对比 $h(t)$ 与 $E(t)$。',
        solutionSteps: [
          '写出拉格朗日量：$L = \\frac{1}{2}mR^2(\\dot{\\theta}^2 + \\omega^2\\sin^2\\theta) + mgR\\cos\\theta$（以环心为零势能面），显见 $\\partial L/\\partial t = 0$。',
          '有效势能 $V_{\\text{eff}}(\\theta) = -mgR\\cos\\theta - \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$。当 $\\omega > \\omega_c = \\sqrt{g/R}$ 时，$\\theta=0$ 处 $V_{\\text{eff}}^{\'\'}(0) = mR(g - R\\omega^2) < 0$ 变为极大值，分岔出两个新的稳定平衡角 $\\theta_0 = \\pm\\arccos(g/(R\\omega^2))$。',
          '由广义能量 $h = T_2 - T_0 + V = \\frac{1}{2}mR^2\\dot{\\theta}^2 + V_{\\text{eff}}(\\theta) = \\text{const}$，而机械能 $E = T + V = h + mR^2\\omega^2\\sin^2\\theta$ 随 $\\sin^2\\theta$ 周期振荡。',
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
        title: '光滑水平面双铰接细杆受端冲击的瞬时速度场',
        tags: ['冲击运动', '广义冲量', '动能二次型'],
        statement:
          '光滑水平面上两根相同均匀细杆 $AB$ 与 $BC$（质量 $m$，长 $l$）在 $B$ 处光滑铰接，初始静止成夹角 $\\alpha = 90^\\circ$。在端点 $A$ 沿垂直于 $AB$ 方向施加瞬时冲量 $I$，求冲击后瞬间两杆质心速度与角速度。',
        solutionSteps: [
          '取 $B$ 点坐标 $(x_B, y_B)$ 与两杆转角 $(\\phi_1, \\phi_2)$ 为四个广义坐标，列出体系总动能 $T = \\frac{1}{2}\\sum M_{\\alpha\\beta}\\dot{q}_\\alpha\\dot{q}_\\beta$。',
          '由端点 $A$ 位置 $\\mathbf{r}_A = (x_B - l\\cos\\phi_1, y_B - l\\sin\\phi_1)$ 求虚位移 $\\delta\\mathbf{r}_A$，得广义冲量 $Q^*_{x_B} = I_x,\\; Q^*_{y_B} = I_y,\\; Q^*_{\\phi_1} = l(I_x\\sin\\phi_1 - I_y\\cos\\phi_1),\\; Q^*_{\\phi_2} = 0$。',
          '解线性方程组 $M \\Delta\\dot{\\mathbf{q}} = \\mathbf{Q}^*$，立即得出 $A, B, C$ 各点瞬时跃变速度，发现即使杆 $BC$ 未直接受力，铰链处瞬时冲力仍使其立即转动。',
        ],
        preset: {
          modelId: 'model-5-3-2',
          params: { alphaDeg: 90, impulseAngleDeg: 90, impulseMag: 3.0, trigger: true },
          label: '一键施加直角冲击脉冲',
        },
      },
    ],
  },
  {
    id: '5.4',
    code: '§5.4',
    title: '小振动',
    shortDesc: '通过势能二阶变分判定平衡稳定性，利用简正坐标将多自由度耦合小振动对角化为独立简谐振子。',
    keywords: ['小振动', '平衡稳定性', '海森矩阵', '正定', '耦合振子', '简正坐标', '本征频率', '拍频', '三原子分子', 'CO2'],
    subsections: [
      { id: '5.4.1', label: '(1)', title: '保守系在广义坐标系中的平衡方程与稳定条件', anchorId: 'sub-5-4-1' },
      { id: '5.4.2', label: '(2)', title: '多自由度力学体系的小振动', anchorId: 'sub-5-4-2' },
      { id: '5.4.3', label: '(3)', title: '简正坐标', anchorId: 'sub-5-4-3' },
    ],
    principles: [
      {
        subsectionId: '5.4.1',
        heading: '(1) 平衡方程与拉格朗日-狄利克雷稳定定理',
        paragraphs: [
          '定常保守系处于平衡位置的条件为势能梯度为零 $\\left.\\frac{\\partial V}{\\partial q_\\alpha}\\right|_0 = 0$。在平衡位置附近作泰勒展开，若势能海森矩阵 $V_{\\alpha\\beta} = \\left.\\frac{\\partial^2 V}{\\partial q_\\alpha \\partial q_\\beta}\\right|_0$ **严格正定**（对二维情形即 $V_{11} > 0$ 且 $\\det(V_{\\alpha\\beta}) = V_{11}V_{22} - V_{12}^2 > 0$），则势能取得严格极小值，平衡是**稳定**的。',
        ],
        keyFormula:
          'V(q) \\approx V_0 + \\frac{1}{2} \\sum_{\\alpha,\\beta=1}^s V_{\\alpha\\beta} \\eta_\\alpha \\eta_\\beta, \\qquad T \\approx \\frac{1}{2} \\sum_{\\alpha,\\beta=1}^s T_{\\alpha\\beta} \\dot{\\eta}_\\alpha \\dot{\\eta}_\\beta',
      },
      {
        subsectionId: '5.4.2',
        heading: '(2) 久期方程与 (3) 简正坐标',
        paragraphs: [
          '多自由度体系在稳定平衡点附近的微振动满足线性耦合方程 $\\sum_\\beta (T_{\\alpha\\beta}\\ddot{\\eta}_\\beta + V_{\\alpha\\beta}\\eta_\\beta) = 0$。令 $\\eta_\\beta = A_\\beta e^{i\\omega t}$，非零解存在的充要条件为**久期方程（特征方程）**为零：',
          '通过线性正交变换引入**简正坐标** $Q_k$，可同时将动能与势能二次型对角化，使原耦合体系彻底解耦为 $s$ 个互不干涉、各自以本征频率 $\\omega_k$ 作纯简谐振动的独立振子。',
        ],
        keyFormula:
          '\\det\\left( V_{\\alpha\\beta} - \\omega^2 T_{\\alpha\\beta} \\right) = 0, \\qquad L = \\frac{1}{2}\\sum_{k=1}^s \\left( \\dot{Q}_k^2 - \\omega_k^2 Q_k^2 \\right)',
      },
    ],
    examples: [
      {
        id: 'ex-5-4-1',
        number: '例题 5.7',
        title: '弱耦合双摆的拍频现象与简正坐标分解',
        tags: ['耦合振子', '简正坐标', '弱耦合拍频', '本征频谱'],
        statement:
          '两个完全相同的单摆（摆长 $l$、摆锤质量 $m$）用劲度系数很小的轻弹簧 $k\'$ 在摆锤处相连。初始令左摆偏离 $\\theta_1(0) = 1$、右摆静止 $\\theta_2(0) = 0$，分析两摆能量交替传递的拍频机制。',
        solutionSteps: [
          '由久期方程解得两个本征频率：同相摆动 $\\omega_1 = \\sqrt{g/l}$（弹簧不伸缩），反相摆动 $\\omega_2 = \\sqrt{g/l + 2k\'/m}$。',
          '引入简正坐标 $Q_1 = \\frac{\\theta_1 + \\theta_2}{\\sqrt{2}}$（对称模）与 $Q_2 = \\frac{\\theta_1 - \\theta_2}{\\sqrt{2}}$（反对称模），二者各自作纯简谐振动。',
          '初条件恰好等幅激发两个简正模式，合位移呈现 $\\theta_1(t) = \\cos\\!\\left(\\frac{\\omega_2-\\omega_1}{2}t\\right)\\cos\\!\\left(\\frac{\\omega_1+\\omega_2}{2}t\\right)$，振动能量以拍频 $\\Delta\\omega = \\omega_2 - \\omega_1$ 在两摆间完全周期转移。',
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
        number: '例题 5.8',
        title: '对称线性三原子分子（CO₂ 模型）的纵向简正振动',
        tags: ['三原子分子', '零频平移模', '本征频率谱'],
        statement:
          '对称线性三原子分子（如 $\\text{CO}_2$）两侧氧原子质量均为 $m$，中心碳原子质量 $M$，键弹性系数 $k$。沿分子轴方向存在 3 个自由度，求全部本征频率并解释 $\\omega_0 = 0$ 对应的物理模式。',
        solutionSteps: [
          '写出一维动能与势能二次型，解 3×3 久期方程得三个本征频率：$\\omega_0 = 0$（整体匀速平移零频模）、$\\omega_1 = \\sqrt{k/m}$（对称伸缩模，中心碳原子静止）、$\\omega_2 = \\sqrt{k(1 + 2m/M)/m}$（反对称伸缩模，碳与两氧反向运动）。',
          '消除质心平动后，分子内部仅有对称与反对称两种纯粹的红外/拉曼特征振动谱线。',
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
  {
    id: '5.5',
    code: '§5.5',
    title: '哈密顿正则方程',
    shortDesc: '通过勒让德变换由速度空间切换至动量相空间，利用辛积分揭示哈密顿相流的拓扑结构与分界线。',
    keywords: ['勒让德变换', '哈密顿函数', '正则方程', '相空间', '辛积分', '分界线', '不动点', '鞍点', '中心'],
    subsections: [
      { id: '5.5.1', label: '(1)', title: '勒让德变换', anchorId: 'sub-5-5-1' },
      { id: '5.5.2', label: '(2)', title: '正则方程', anchorId: 'sub-5-5-2' },
      { id: '5.5.3', label: '(3)', title: '能量积分与循环积分', anchorId: 'sub-5-5-3' },
    ],
    principles: [
      {
        subsectionId: '5.5.1',
        heading: '(1) 勒让德变换的几何对偶本质',
        paragraphs: [
          '拉格朗日体系以 $(q, \\dot{q})$ 为独立变量；为了获得对称的一阶动力学方程，我们通过**勒让德变换**将速度变量 $\\dot{q}_\\alpha$ 替换为广义动量 $p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}$，构造哈密顿函数 $H(q, p, t)$：',
          '在几何上，若 $L(\\dot{q})$ 为凸函数，斜率为 $p$ 的切线在纵轴上的**负截距**恰好等于 $H(p) = p\\dot{q} - L(\\dot{q})$，且对 $H(p)$ 再做一次勒让德变换即可精确还原 $L(\\dot{q})$。',
        ],
        keyFormula:
          'p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}, \\qquad H(q, p, t) = \\sum_{\\alpha=1}^s p_\\alpha \\dot{q}_\\alpha - L(q, \\dot{q}, t)',
      },
      {
        subsectionId: '5.5.2',
        heading: '(2) 哈密顿正则方程与 (3) 相空间守恒律',
        paragraphs: [
          '将 $s$ 个二阶拉格朗日方程等价改写为 $2s$ 个高度对称的一阶微分方程——**哈密顿正则方程**。若 $q_\\beta$ 为循环坐标（$\\partial H/\\partial q_\\beta = 0$），则 $\\dot{p}_\\beta = 0$；若 $\\partial H/\\partial t = 0$，则 $\\frac{dH}{dt} = \\frac{\\partial H}{\\partial t} = 0$，相点始终沿着等能面 $H(q,p)=E$ 流动。',
        ],
        keyFormula:
          '\\dot{q}_\\alpha = \\frac{\\partial H}{\\partial p_\\alpha}, \\qquad \\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}',
      },
    ],
    examples: [
      {
        id: 'ex-5-5-1',
        number: '例题 5.9',
        title: '相对论自由粒子的勒让德变换',
        tags: ['勒让德变换', '切线截距', '凸对偶'],
        statement:
          '一维相对论自由粒子的拉格朗日量为 $L(v) = -mc^2\\sqrt{1 - v^2/c^2}$（取 $m=c=1$ 即 $L(\\dot{q}) = -\\sqrt{1-\\dot{q}^2}$）。求其广义动量 $p$ 与哈密顿量 $H(p)$，并从切线截距验证对偶性。',
        solutionSteps: [
          '求导得广义动量：$p = \\frac{\\partial L}{\\partial \\dot{q}} = \\frac{\\dot{q}}{\\sqrt{1-\\dot{q}^2}}$，反解速度 $\\dot{q} = \\frac{p}{\\sqrt{1+p^2}}$。',
          '作勒让德变换：$H(p) = p\\dot{q} - L(\\dot{q}) = \\frac{p^2}{\\sqrt{1+p^2}} + \\frac{1}{\\sqrt{1+p^2}} = \\sqrt{1 + p^2}$。',
          '在 $\\dot{q}-L$ 图中，当 $|\\dot{q}| \\to 1$ 时切线变陡（$p \\to \\infty$），纵轴负截距 $H(p)$ 同步趋于 $\\sqrt{1+p^2}$。',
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
        number: '例题 5.10',
        title: '单摆相空间中的分界线（Separatrix）与运动拓扑',
        tags: ['正则方程', '相空间流场', '分界线', '辛积分'],
        statement:
          '单摆的无量纲哈密顿量为 $H(q, p) = \\frac{1}{2}p^2 + (1 - \\cos q)$。比较 $E < 2$、$E = 2$（分界线）与 $E > 2$ 三类相轨线的拓扑形态。',
        solutionSteps: [
          '不动点满足 $\\dot{q}=p=0,\\; \\dot{p}=-\\sin q=0$：$(0,0)$ 为稳定中心，$(\\pm\\pi, 0)$ 为不稳定鞍点，鞍点能量 $E_s = 2$。',
          '当 $E < 2$ 时相轨线为围绕原点的闭合曲线（往复摆动）；当 $E > 2$ 时为横贯相空间的开轨线（连续整周转动）。',
          '能量 $E = 2$ 构成连接相邻鞍点的异宿分界线 $p = \\pm 2\\cos(q/2)$，将振动区与转动区严格分隔。',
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
  {
    id: '5.6',
    code: '§5.6',
    title: '泊松括号与泊松定理',
    shortDesc: '从相空间等值面交角理解泊松括号的几何含义，并用三维中心力场角动量代数直观验证泊松定理。',
    keywords: ['泊松括号', '运动积分', '泊松定理', '角动量代数', '相流导数', '李代数'],
    subsections: [
      { id: '5.6.1', label: '(1)', title: '泊松括号', anchorId: 'sub-5-6-1' },
      { id: '5.6.2', label: '(2)', title: '泊松定理', anchorId: 'sub-5-6-2' },
    ],
    principles: [
      {
        subsectionId: '5.6.1',
        heading: '(1) 泊松括号及其相空间几何意义',
        paragraphs: [
          '任意两个相空间力学量 $f(q,p,t)$ 与 $g(q,p,t)$ 的**泊松括号**定义为：',
          '借助正则方程，任一力学量沿真实相流的全时间导数为 $\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\}$。对二维相空间，$\\{f, H\\} = (\\nabla f \\times \\nabla H)_z = \\nabla f \\cdot \\mathbf{v}_H$ 恰好等于两梯度矢量张成的**有向平行四边形面积**——当 $f$ 与 $H$ 的等值线处处相切时，$\\{f, H\\} \\equiv 0$，$f$ 即为运动积分！',
        ],
        keyFormula:
          '\\{f, g\\} = \\sum_{\\alpha=1}^s \\left( \\frac{\\partial f}{\\partial q_\\alpha}\\frac{\\partial g}{\\partial p_\\alpha} - \\frac{\\partial f}{\\partial p_\\alpha}\\frac{\\partial g}{\\partial q_\\alpha} \\right), \\qquad \\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\}',
      },
      {
        subsectionId: '5.6.2',
        heading: '(2) 泊松定理与雅可比恒等式',
        paragraphs: [
          '泊松括号满足反对称性、双线性与**雅可比恒等式** $\\{f,\\{g,h\\}\\}+\\{g,\\{h,f\\}\\}+\\{h,\\{f,g\\}\\}=0$。由此立即推得著名的**泊松定理**：若 $f$ 与 $g$ 都是力学体系的运动积分，则它们的泊松括号 $\\{f, g\\}$ 必然也是该体系的运动积分！',
        ],
        keyFormula:
          '\\{L_x, L_y\\} = L_z, \\qquad \\{L_y, L_z\\} = L_x, \\qquad \\{L_z, L_x\\} = L_y',
      },
    ],
    examples: [
      {
        id: 'ex-5-6-1',
        number: '例题 5.11',
        title: '由泊松定理从 Lₓ、Lᵧ 守恒推出 L_z 守恒',
        tags: ['泊松定理', '角动量代数', '三维中心力场'],
        statement:
          '已知三维中心力场中质点的角动量两个分量 $L_x = y p_z - z p_y$ 与 $L_y = z p_x - x p_z$ 均为运动积分，利用泊松括号计算 $\\{L_x, L_y\\}$ 并说明轨道平面的空间锁定。',
        solutionSteps: [
          '直接按定义展开：$\\{L_x, L_y\\} = \\frac{\\partial L_x}{\\partial z}\\frac{\\partial L_y}{\\partial p_z} - \\frac{\\partial L_x}{\\partial p_z}\\frac{\\partial L_y}{\\partial z} = (-p_y)(-x) - (y)(p_x) = x p_y - y p_x = L_z$。',
          '由泊松定理，既然 $L_x, L_y$ 均与 $H$ 对易（$\\{L_x, H\\} = \\{L_y, H\\} = 0$），其泊松括号 $L_z = \\{L_x, L_y\\}$ 必亦与 $H$ 对易，自动构成第三个守恒积分。',
          '三个分量同时守恒意味着矢量 $\\mathbf{L}$ 恒定，质点轨迹严格锁死在垂直于 $\\mathbf{L}$ 的固定平面内。',
        ],
        preset: {
          modelId: 'model-5-6',
          tab: 'theorem',
          params: { showLx: true, showLy: true, eccentricity: 0.45 },
          label: '载入三维中心力场角动量验证',
        },
      },
    ],
  },
  {
    id: '5.7',
    code: '§5.7',
    title: '哈密顿原理',
    shortDesc: '理解等时变分运算法则，直观验证真实物理路径使哈密顿作用量泛函取平稳极值 δS = 0。',
    keywords: ['哈密顿原理', '最小作用量', '等时变分', '泛函极值', '欧拉-拉格朗日方程', '变分法'],
    subsections: [
      { id: '5.7.1', label: '(1)', title: '变分运算的几个法则', anchorId: 'sub-5-7-1' },
      { id: '5.7.2', label: '(2)', title: '哈密顿原理', anchorId: 'sub-5-7-2' },
    ],
    principles: [
      {
        subsectionId: '5.7.1',
        heading: '(1) 等时变分运算的核心法则',
        paragraphs: [
          '在固定同一时刻 $t$ 的前提下，比较真实轨道 $q_0(t)$ 与相邻试探轨道 $q(t) = q_0(t) + \\delta q(t)$ 的差值，称为**等时变分**。由于变分过程不改变时间自变量（$\\delta t = 0$），变分算符 $\\delta$ 与时间求导 $\\frac{d}{dt}$、时间积分 $\\int dt$ 均可自由交换次序：',
        ],
        keyFormula:
          '\\delta\\left(\\frac{dq}{dt}\\right) = \\frac{d}{dt}(\\delta q), \\qquad \\delta\\int_{t_1}^{t_2} L\\,dt = \\int_{t_1}^{t_2} \\delta L\\,dt',
      },
      {
        subsectionId: '5.7.2',
        heading: '(2) 哈密顿原理（平稳作用量原理）',
        paragraphs: [
          '在所有连接给定时空起点 $(t_1, q_1)$ 与终点 $(t_2, q_2)$ 且满足端点固定条件 $\\delta q(t_1) = \\delta q(t_2) = 0$ 的可能路径中，完整保守体系真实发生的运动路径，使**哈密顿作用量** $S = \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt$ 取平稳值（一阶变分为零 $\\delta S = 0$）。',
          '对 $\\delta S = 0$ 施行一次分部积分，即可直接导出全部拉格朗日方程，将微分形式的牛顿/拉格朗日力学升华为整体的变分积分原理。',
        ],
        keyFormula:
          '\\delta S = \\delta \\int_{t_1}^{t_2} (T - V)\\,dt = 0 \\iff \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}} - \\frac{\\partial L}{\\partial q} = 0',
        keyNote: {
          title: '直觉解读：为何抛体路径要向上弯曲？',
          body: '作用量是 $(T - V)$ 的时间积分。若路径强行保持低空直线，势能 $V$ 虽较低但耗时相同；适当向上拱起可使质点在高处（大 $V$）以较小速度（小 $T$）逗留，从而显著拉低 $(T - V)$ 的累积值，但拱得太高又会迫使起落速度暴增导致 $T$ 剧增——真实抛物线恰好是动能与势能竞争的精确极小点！',
          tone: 'info',
        },
      },
    ],
    examples: [
      {
        id: 'ex-5-7-1',
        number: '例题 5.12',
        title: '重力场竖直上抛运动的试探路径作用量极小值验证',
        tags: ['哈密顿原理', '等时变分', '作用量极小'],
        statement:
          '质量 $m=1\\,\\text{kg}$ 的质点在重力场（$g = 9.8\\,\\text{m/s}^2$）中于 $t_1=0$ 从 $q=0$ 竖直上抛，在 $t_2 = 2\\,\\text{s}$ 回到 $q=0$。取含参试探路径 $q(t) = q_0(t) + \\varepsilon\\sin\\!\\left(\\frac{n\\pi t}{t_2}\\right)$，验证 $S(\\varepsilon) = S_0 + \\frac{m n^2 \\pi^2}{4 t_2}\\varepsilon^2$ 在 $\\varepsilon = 0$ 处严格取极小值。',
        solutionSteps: [
          '真实路径满足 $\\ddot{q}_0 = -g$ 且 $q_0(0)=q_0(t_2)=0$，故 $q_0(t) = \\frac{1}{2}g t(t_2 - t)$。',
          '将 $q(t) = q_0(t) + \\delta q(t)$ 代入作用量 $S = \\int_0^{t_2} (\\frac{1}{2}m\\dot{q}^2 - mgq)\\,dt$，交叉项经分部积分因 $\\ddot{q}_0 + g = 0$ 及端点 $\\delta q(0)=\\delta q(t_2)=0$ 精确消去！',
          '剩余二阶变分项 $\\Delta S = \\int_0^{t_2} \\frac{1}{2}m(\\delta\\dot{q})^2\\,dt = \\frac{m n^2 \\pi^2}{4 t_2}\\varepsilon^2 > 0$（对一切 $\\varepsilon \\neq 0$），严格证明真实抛物线使作用量取全局唯一极小值。',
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
  { symbol: '\\sum_i a_i\\,dq_i + a_0\\,dt = 0', name: '微分约束（不完整）', meaning: '不可积分为有限坐标方程的速度约束，如无滑动纯滚动圆盘', sectionId: '5.1', sectionCode: '§5.1', category: '坐标与约束' },
  { symbol: 'd\\mathbf{r}_i,\\; \\delta\\mathbf{r}_i', name: '实位移与虚位移', meaning: '实位移含真实时间演化 $dt$；虚位移冻结时间 ($\\delta t = 0$) 且沿瞬时约束允许方向', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: '\\delta W = \\sum \\mathbf{F}_i\\cdot\\delta\\mathbf{r}_i', name: '主动力虚功', meaning: '理想约束体系静平衡充要条件为任意虚位移下主动力虚功为零', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: 'Q_\\alpha = \\sum_i \\mathbf{F}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}', name: '广义力', meaning: '主动力在广义坐标 $q_\\alpha$ 方向上的投影，量纲随 $q_\\alpha$ 而变（力或力矩）', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: '\\lambda_\\beta', name: '拉格朗日未定乘数', meaning: '解除约束后用于确定广义约束反力 $R_\\alpha = \\sum \\lambda_\\beta \\frac{\\partial f_\\beta}{\\partial q_\\alpha}$ 的待定乘子', sectionId: '5.2', sectionCode: '§5.2', category: '变分与虚功' },
  { symbol: 'L(q, \\dot{q}, t) = T - V', name: '拉格朗日函数', meaning: '保守完整体系动能与势能之差，编码体系全部动力学信息', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}', name: '广义动量（正则动量）', meaning: '与 $q_\\alpha$ 共轭的动量；当 $q_\\alpha$ 为循环坐标时 $p_\\alpha$ 严格守恒', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'h = \\sum \\dot{q}_\\alpha p_\\alpha - L', name: '广义能量（雅可比积分）', meaning: '$\\partial L/\\partial t = 0$ 时守恒；非定常约束下 $h = T_2 - T_0 + V \\neq E = T + V$', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'Q_\\alpha^* = \\sum_i \\mathbf{I}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}', name: '广义冲量', meaning: '瞬时冲击下引起广义动量瞬时跃变 $\\Delta p_\\alpha = Q_\\alpha^*$', sectionId: '5.3', sectionCode: '§5.3', category: '拉格朗日体系' },
  { symbol: 'V_{\\alpha\\beta},\\; T_{\\alpha\\beta}', name: '势能与动能系数矩阵', meaning: '平衡点附近二次近似的对称海森/惯量矩阵；$V_{\\alpha\\beta}$ 正定保证平衡稳定', sectionId: '5.4', sectionCode: '§5.4', category: '小振动' },
  { symbol: 'Q_k,\\; \\omega_k', name: '简正坐标与本征频率', meaning: '同时对角化 $T$、$V$ 的独立谐振模式坐标及其特征角频率', sectionId: '5.4', sectionCode: '§5.4', category: '小振动' },
  { symbol: 'H(q, p, t) = \\sum p_\\alpha\\dot{q}_\\alpha - L', name: '哈密顿函数', meaning: '$L$ 对广义速度做勒让德变换得到的相空间生成函数', sectionId: '5.5', sectionCode: '§5.5', category: '哈密顿与泊松' },
  { symbol: '\\{f, g\\}', name: '泊松括号', meaning: '相空间力学量的反对称双线性运算；$\\{f, H\\}$ 决定 $f$ 沿相流的变化率', sectionId: '5.6', sectionCode: '§5.6', category: '哈密顿与泊松' },
  { symbol: 'S[q] = \\int_{t_1}^{t_2} L\\,dt', name: '哈密顿作用量泛函', meaning: '真实运动路径在固定端点等时变分下使作用量满足 $\\delta S = 0$', sectionId: '5.7', sectionCode: '§5.7', category: '变分与虚功' },
];
