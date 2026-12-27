import { SectionId, SectionPedagogy } from '../types/curriculum';

/**
 * 零基础学习路线总览（大白话因果链）
 */
export interface ChapterRoadmapItem {
  sectionId: SectionId;
  code: string;
  title: string;
  nickname: string;
  painPoint: string;
  weapon: string;
  outcome: string;
  estMinutes: number;
}

export const CHAPTER_ROADMAP: ChapterRoadmapItem[] = [
  {
    sectionId: '5.1',
    code: '§5.1',
    title: '约束与广义坐标',
    nickname: '第一步：学会“偷懒降维”',
    painPoint: '用直角坐标 (x,y,z) 描述双摆或滑块，坐标太多且彼此牵制，算起来极烦。',
    weapon: '广义坐标 q',
    outcome: '自动消去几何约束，用最少几个独立角度/长度就把系统位置说清楚。',
    estMinutes: 10,
  },
  {
    sectionId: '5.2',
    code: '§5.2',
    title: '虚功原理',
    nickname: '第二步：让未知支持力“自动消失”',
    painPoint: '静力学里各种铰链力、绳张力、桌面支持力根本不想求，却不得不画一堆受力图。',
    weapon: '虚位移 δr 与虚功 δW = 0',
    outcome: '“按下时间暂停键”微微挪动系统，理想约束反力全乘 0 消掉，一步算出平衡条件！',
    estMinutes: 12,
  },
  {
    sectionId: '5.3',
    code: '§5.3',
    title: '拉格朗日方程',
    nickname: '第三步：分析力学终极主角登场',
    painPoint: '动力学里物体动起来后，牛顿力学 F=ma 需要分解加速度和未知约束力，极易出错。',
    weapon: '拉格朗日量 L = T - V',
    outcome: '再也不画受力图！只需写出动能 T 和势能 V 两个标量，套公式求导直接吐出运动方程，还能一眼看出守恒量！',
    estMinutes: 18,
  },
  {
    sectionId: '5.4',
    code: '§5.4',
    title: '小振动',
    nickname: '第四步：拆解一切耦合摇晃',
    painPoint: '弹簧连着两个摆或分子原子，彼此拉扯晃得眼花缭乱，完全看不出规律。',
    weapon: '简正坐标 Q 与本征频率 ω',
    outcome: '找到“天然共振姿势”，把复杂耦合运动彻底拆解成几个互不干扰的简单正弦波！',
    estMinutes: 15,
  },
  {
    sectionId: '5.5',
    code: '§5.5',
    title: '哈密顿正则方程',
    nickname: '第五步：升级到上帝视角“相空间”',
    painPoint: '拉格朗日方程是二阶微分方程，难以从整体几何上看出“振荡、翻转、混沌”的全貌。',
    weapon: '勒让德变换与哈密顿量 H(q,p)',
    outcome: '把速度换成动量 p，把所有可能运动画成一张“相空间水流地图”，一眼看穿全部拓扑命运。',
    estMinutes: 15,
  },
  {
    sectionId: '5.6',
    code: '§5.6',
    title: '泊松括号与泊松定理',
    nickname: '第六步：不解方程也能“生产”守恒量',
    painPoint: '每次验证一个物理量守不守恒都要把运动方程解出来再求导，太慢了。',
    weapon: '泊松括号 {f, H}',
    outcome: '只需套定义算一下 {f, H} 是不是 0，就能判定守恒；还能由两个已知守恒量直接生成第三个！',
    estMinutes: 12,
  },
  {
    sectionId: '5.7',
    code: '§5.7',
    title: '哈密顿原理',
    nickname: '第七步：物理学的终极美学统一',
    painPoint: '前面学了这么多微分方程，背后到底有没有一条统一整个自然界的总法则？',
    weapon: '最小作用量原理 δS = 0',
    outcome: '看懂大自然其实是个“极简主义者”：真实运动轨迹永远让作用量 S = ∫(T-V)dt 取平稳极值！',
    estMinutes: 12,
  },
];

/**
 * 零基础 3 分钟数学急救包
 */
export interface MathRefresherItem {
  symbolLatex: string;
  title: string;
  plainRule: string;
  miniExample: string;
  commonTrap: string;
}

export const MATH_REFRESHER: MathRefresherItem[] = [
  {
    symbolLatex: '\\dot{q},\\; \\ddot{q}',
    title: '头顶的小点：对时间求导',
    plainRule: '物理学家懒得写 $\\frac{dq}{dt}$，就在字母头上点一个点表示“速度”，点两个点表示“加速度”。',
    miniExample: '如果位置 $q(t) = 5t^2$，那么速度 $\\dot{q} = 10t$，加速度 $\\ddot{q} = 10$。',
    commonTrap: '头顶的点永远只代表对**时间 $t$** 求导，不代表对空间 $x$ 求导！',
  },
  {
    symbolLatex: '\\frac{\\partial L}{\\partial \\dot{q}} \\text{ vs } \\frac{d}{dt}',
    title: '偏导数 ∂ 与全导数 d（最重要！）',
    plainRule: '算偏导 $\\frac{\\partial L}{\\partial \\dot{q}}$ 时，把 $\\dot{q}$ 当成一个普通独立字母 $v$，把 $q$ 和 $t$ 都当成常数！算完之后，外面套 $\\frac{d}{dt}$ 时，再把所有随时间变化的量统统求时间导数。',
    miniExample: '设 $L = \\frac{1}{2}m\\dot{x}^2 - mgx$：先算 $\\frac{\\partial L}{\\partial \\dot{x}} = m\\dot{x}$（此时 $x$ 当常数）；再对它取 $\\frac{d}{dt}(m\\dot{x}) = m\\ddot{x}$！',
    commonTrap: '千万不要在算 $\\frac{\\partial L}{\\partial x}$ 时顺手把 $\\dot{x}$ 也求导——偏导时 $x$ 和 $\\dot{x}$ 互不相干！',
  },
  {
    symbolLatex: '\\delta r \\text{ vs } dr',
    title: '虚变分 δ 与实微分 d',
    plainRule: '$dr$ 是物体在真实世界里经过时间 $dt$ **真正走出的位移**；$\\delta r$ 是你先按下**时间暂停键（$\\delta t = 0$）**，然后用手在脑海里假想把它沿着轨道轻轻挪动一小步。',
    miniExample: '电梯正在上升时，电梯里小球的真实位移 $dr$ 斜向上，但按下暂停键后的虚位移 $\\delta r$ 只能沿静止的电梯地板水平滑动。',
    commonTrap: '只有当轨道本身静止不动（定常约束）时，$dr$ 才和某一个 $\\delta r$ 方向重合！',
  },
  {
    symbolLatex: 'T,\\; V,\\; L = T - V',
    title: '为什么拉格朗日量是 T − V 而不是 T + V？',
    plainRule: '机械能 $E = T + V$ 是用来算“总量守恒”的（加号）；而 $L = T - V$ 是用来推运动方程的（减号）！因为减号让 $\\frac{\\partial L}{\\partial q} = -\\frac{\\partial V}{\\partial q} = F$ 正好带出重力/弹力的负号！',
    miniExample: '自由落体 $L = \\frac{1}{2}m\\dot{y}^2 - mgy$，代入拉格朗日方程得 $\\frac{d}{dt}(m\\dot{y}) - (-mg) = 0 \\implies m\\ddot{y} = -mg$，完美还原牛顿第二定律！',
    commonTrap: '记死口诀：**能量是加（$T+V$），拉氏量是减（$T-V$）**。',
  },
];

/**
 * §5.1 – §5.7 逐节零基础教学脚手架数据
 */
export const SECTION_PEDAGOGY: Record<SectionId, SectionPedagogy> = {
  '5.1': {
    sectionId: '5.1',
    plainOneLiner: '先别急着算力！这一节只教你一件事：给系统选“最少、最顺手”的几个独立数字（广义坐标），把死板的几何限制自动消化掉。',
    everydayAnalogy: '想象你在摩天轮的座舱里：虽然你在三维空间移动，理论上需要 $(x, y, z)$ 三个坐标，但因为你被焊死在圆环上，其实只报一个**旋转角度 $\\theta$**，所有人就精确知道你在哪儿了——这就是从 3 维降维到 1 个广义坐标！',
    whyLearnThis: '高中和大学物理里，牛顿第二定律 $F=ma$ 在直角坐标系下非常笨重：比如一个双摆，有两个小球共 4 个坐标 $(x_1,y_1,x_2,y_2)$，彼此被两根杆死死拉住。如果你先选出真正自由变化的 2 个角度 $(\\theta_1, \\theta_2)$，后面的所有方程量直接砍半！',
    learningGoals: [
      '用大白话分辨 3 对约束：轨道动不动（定常/非定常）、能不能飞出去（双面/单面）、能不能写成位置方程（完整/不完整）',
      '会用公式 $s = 3N - k$ 一秒数出一个力学系统到底有几个自由度',
      '看懂为什么“不打滑的硬币”速度受限，却依然能停在桌面任意位置',
    ],
    formulaAnatomy: {
      title: '自由度与广义坐标变换公式拆解',
      fullLatex: '\\textcolor{#4F6D9A}{s} = \\textcolor{#0F172A}{3N} - \\textcolor{#E11D48}{k}, \\qquad \\textcolor{#4F6D9A}{\\mathbf{r}_i} = \\mathbf{r}_i(\\textcolor{#0D9488}{q_1, q_2, \\dots, q_s}, \\textcolor{#D99B26}{t})',
      oneLineSummary: '真正独立的自由度 = 原本无约束的总坐标数 − 完整几何限制的条数。',
      parts: [
        {
          latex: '3N',
          color: '#0F172A',
          label: '原始坐标总数',
          plainMeaning: '空间里每个自由质点都需要 $(x,y,z)$ 3 个坐标，$N$ 个质点原本共需 $3N$ 个数（如果全在平面内运动则是 $2N$）。',
        },
        {
          latex: 'k',
          color: '#E11D48',
          label: '独立完整约束数',
          plainMeaning: '每一条“写死位置关系”的等式（如杆长不变 $x^2+y^2=l^2$）就砍掉 1 个自由度。',
        },
        {
          latex: 'q_1, \\dots, q_s',
          color: '#0D9488',
          label: '广义坐标',
          plainMeaning: '不一定非得是长度！角度 $\\theta$、弧长 $s$、甚至面积，只要能唯一确定系统姿势且互不约束，都能当广义坐标。',
        },
        {
          latex: 't',
          color: '#D99B26',
          label: '时间变量（非定常标志）',
          plainMeaning: '如果导轨或斜面本身在动，位置换算公式里就会显式冒出时间 $t$，这就是“非定常约束”。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-1',
        goal: '不用背定义！按顺序点下面 3 个按钮，亲眼把最容易混淆的 3 类约束看透：',
        steps: [
          {
            stepNumber: 1,
            title: '对比“定常 vs 非定常”',
            actionLabel: '点我：先看导轨晃动 (A=0.8)',
            whatToWatch: '看左图金色抛物线导轨左右晃动，蓝色实线是小珠在实验室里的真实轨迹——发现了吗？真实轨迹像波浪一样“切穿”了导轨！再把 A 拖回 0，轨迹立刻完全贴死在导轨上。',
            takeaway: '导轨不动（定常）→ 轨迹贴在约束线上；导轨在动（非定常）→ 轨迹会离开某一瞬间的约束线！',
            preset: { modelId: 'model-5-1', tab: 'rheonomic', params: { ampA: 0.85, driveW: 2.3 } },
          },
          {
            stepNumber: 2,
            title: '亲眼抓拍“单面约束脱离瞬间”',
            actionLabel: '点我：从光滑球顶滑落',
            whatToWatch: '盯着右图红色 N/mg 曲线：当小球滑到大约 48.2° 时，支持力 N 刚好归零！左图小球立刻在红点处脱离球面，变成红色虚线抛物线飞出去。',
            takeaway: '球面只能“往外顶”不能“往里拉”（$r \\ge R$），这就是不等式单面约束；如果换成穿在铁环上的珠子（双面约束），支持力可以变负，珠子永远不会飞走。',
            preset: { modelId: 'model-5-1', tab: 'unilateral', params: { v0: 0, R: 1.8, unilateralMode: true } },
          },
          {
            stepNumber: 3,
            title: '看懂 3D“不完整约束”硬币',
            actionLabel: '点我：观察 3D 纯滚动硬币',
            whatToWatch: '看右图俯视图：硬币每一瞬间都只能沿着黄色箭头滚动，红色箭头（横着侧滑）是被绝对禁止的；但只要一边滚一边转方向，它依然能开到桌面任何一个 $(x,y)$ 位置！',
            takeaway: '这就是“不完整约束”的精髓：它只卡死你的**瞬时速度方向**，却无法削减你的**位置坐标数**（就像汽车不能横着螃蟹走，却能侧方停车到任何车位）。',
            preset: { modelId: 'model-5-1', tab: 'nonholonomic', params: { spinRate: 1.6, steerRate: 0.55 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.1 数自由度与选广义坐标万能 3 步法',
      steps: [
        '先看系统有几个质点/刚体，在平面运动（每个质点 2 维、刚体 3 维）还是空间运动（每个质点 3 维、刚体 6 维）。',
        '列出所有死板的等式几何限制（例如“始终在斜面上”“杆长恒定”“绳子拉直”），数出独立完整约束数 $k$，算出自由度 $s$。',
        '挑选 $s$ 个最自然、让动能和势能表达式最简单的变量（通常是转角 $\\theta$、沿斜面位移 $s$、斜面水平位移 $X$）作为广义坐标，写出直角坐标与它们的换算式。',
      ],
      pitfallWarning: '⚠️ 新手必踩坑：数自由度时**只减完整约束**！像“纯滚动不打滑”这种不可积的速度限制（不完整约束）不能减少广义坐标个数。',
    },
    quizzes: [
      {
        id: 'q-5-1-1',
        question: '一个刚性双摆（两根轻杆连接两个小球，只在竖直平面内摆动），它有几个自由度？',
        options: ['4 个（两个小球各有 x 和 y）', '2 个（只需两根杆与竖直线的夹角 θ₁ 和 θ₂）', '1 个（两个小球连在一起）', '6 个（三维空间每个球 3 个坐标）'],
        correctIndex: 1,
        explanation: '平面内 2 个小球原本有 $2 \\times 2 = 4$ 个坐标，两根刚性杆施加了 $k = 2$ 个完整长度约束，所以自由度 $s = 4 - 2 = 2$，只需 $(\\theta_1, \\theta_2)$ 就能完全确定位形！',
      },
      {
        id: 'q-5-1-2',
        question: '放在水平桌面上直立滚动且不打滑的硬币，为什么说它受到的是“不完整约束”？',
        options: ['因为硬币是圆的，不是完整的矩形', '因为硬币有可能会倒下', '因为“不打滑”只限制瞬时速度方向，无法积分消去任何位置坐标', '因为桌面有摩擦力'],
        correctIndex: 2,
        explanation: '完全正确！无滑动条件 $\\dot{x} - R\\dot{\\phi}\\cos\\theta = 0$ 是不可积的微分方程，它卡住了瞬时侧滑速度，但通过转向组合，硬币仍可停在平面任意位置与朝向。',
      },
    ],
  },

  '5.2': {
    sectionId: '5.2',
    plainOneLiner: '不想求支持力和绳子拉力？按下“时间暂停键”微微挪动系统，所有光滑接触面的约束反力做功全变成 0，瞬间只剩重力等已知力！',
    everydayAnalogy: '想象一个装满水的天平或者千斤顶：你想知道多大的手推力能顶起汽车，完全不需要去拆开千斤顶算里面十几根钢梁的内部受力！只要想象“把把手多压下去 1 厘米，汽车会抬高 0.1 厘米”，只要手做的功等于重力做的负功，它就刚好平衡！',
    whyLearnThis: '学完 §5.1 我们有了广义坐标，但怎么列平衡方程？如果用牛顿力学，必须把每个铰链的内力、每段绳子的张力全画出来再一个个消元。虚功原理就是一把“手术刀”，直接绕开所有未知的理想约束反力！',
    learningGoals: [
      '彻底搞懂“实位移 $d\\mathbf{r}$”和“虚位移 $\\delta\\mathbf{r}$”的区别，不再混淆',
      '破除最大误区：知道为什么移动光滑斜面上的支持力“实功不为 0，但虚功恒为 0”',
      '学会用 $\\delta W = 0$ 一步秒杀复杂连杆/斜面静平衡，并理解未定乘数 $\\lambda$ 怎么把支持力“请回来”',
    ],
    formulaAnatomy: {
      title: '虚功原理核心方程拆解',
      fullLatex: '\\textcolor{#4F6D9A}{\\sum \\mathbf{N}_i \\cdot \\delta\\mathbf{r}_i \\equiv 0} \\quad\\Longrightarrow\\quad \\textcolor{#D99B26}{\\delta W} = \\sum \\textcolor{#0D9488}{\\mathbf{F}_i} \\cdot \\textcolor{#D99B26}{\\delta\\mathbf{r}_i} = \\sum \\textcolor{#0D9488}{Q_\\alpha} \\,\\textcolor{#D99B26}{\\delta q_\\alpha} = 0',
      oneLineSummary: '先保证约束是“理想”的（反力虚功为 0），那么平衡就等价于“所有主动力在任意假想微移下做的总功为 0”。',
      parts: [
        {
          latex: '\\delta\\mathbf{r}_i',
          color: '#D99B26',
          label: '虚位移（冻结时间微移）',
          plainMeaning: '假装时间静止（$\\delta t = 0$），沿着当前瞬间轨道允许的方向，自己假想的一个极小位移。',
        },
        {
          latex: '\\mathbf{N}_i \\cdot \\delta\\mathbf{r}_i \\equiv 0',
          color: '#4F6D9A',
          label: '理想约束定义',
          plainMeaning: '光滑接触面支持力、不可伸长轻绳张力、光滑铰链内力，都跟冻结时刻的虚位移垂直或成对抵消，虚功恒为 0！',
        },
        {
          latex: '\\mathbf{F}_i',
          color: '#0D9488',
          label: '主动力（已知力）',
          plainMeaning: '重力、弹簧弹力、外加推力/拉力等明确知道公式的力——方程里只剩它们！',
        },
        {
          latex: 'Q_\\alpha = 0',
          color: '#0D9488',
          label: '广义力为零',
          plainMeaning: '因为广义坐标的虚位移 $\\delta q_\\alpha$ 相互独立，总虚功为 0 就等于每个广义坐标方向上的“广义合力”都为 0。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-2-1',
        goal: '30 秒彻底破除理论力学第一大概念误区（理想约束到底做不做功？）：',
        steps: [
          {
            stepNumber: 1,
            title: '先看静止斜面 (u = 0)',
            actionLabel: '点我：让斜面停住 (u = 0)',
            whatToWatch: '当斜面静止时，蓝色实位移 dr 和金色虚位移 δr 完全重合，都垂直于红色支持力 N。此时右图两根柱子都是 0！',
            takeaway: '在静止斜面（定常约束）上，支持力既不做实功，也不做虚功——这就是很多人产生误解的源头！',
            preset: { modelId: 'model-5-2-1', tab: 'wedge', params: { uVel: 0, alphaDeg: 35, frozen: true, deltaS: 0.75 } },
          },
          {
            stepNumber: 2,
            title: '让斜面以 u = 1.8 m/s 移动！',
            actionLabel: '点我：开动斜面 (u = 1.8)',
            whatToWatch: '看左图：蓝色实位移 dr 指向虚线位置（t+dt 时刻的新斜面），和红色支持力 N 夹角小于 90°！右图红色“实功”柱子瞬间蹿高，而金色“虚功”依然死死钉在 0.000 J！',
            takeaway: '彻底记住：理想约束并不是“支持力不做功”，而是“按下时间暂停键后的**虚功**恒为 0”！',
            preset: { modelId: 'model-5-2-1', tab: 'wedge', params: { uVel: 1.8, alphaDeg: 35, frozen: true, deltaS: 0.75 } },
          },
          {
            stepNumber: 3,
            title: '验证旋转光滑直杆',
            actionLabel: '点我：切换旋转直杆',
            whatToWatch: '直杆匀速旋转时，杆侧壁给小珠的法向推力 N 严格垂直于冻结直杆方向的 δr（虚功=0），却一直在推动小珠转圈做正实功（实功≠0）！',
            takeaway: '不管约束多复杂，只要表面光滑，虚功原理就永远成立。',
            preset: { modelId: 'model-5-2-1', tab: 'rod', params: { omega: 1.6, frozen: true, deltaS: 0.75 } },
          },
        ],
      },
      {
        modelId: 'model-5-2-2',
        goal: '动手体验“不用画内力图，靠虚功正负抵消找平衡”的爽感：',
        steps: [
          {
            stepNumber: 1,
            title: '看失衡状态：总虚功不为 0',
            actionLabel: '点我：偏离平衡角 (θ=55°)',
            whatToWatch: '拖动 δθ 滑块：左图金色虚线是假想微移后的菱形。看右图，绿色拉力虚功与蓝色/红色重力虚功无法抵消，最右侧金色“总虚功”明显不为 0。',
            takeaway: '只要总虚功 δW ≠ 0，说明系统往某个方向挪动可以降低势能，它绝不可能静止平衡！',
            preset: { modelId: 'model-5-2-2', tab: 'rhombus', params: { thetaDeg: 55, loadP: 18, pullF: 26, deltaQ: 0.1 } },
          },
          {
            stepNumber: 2,
            title: '一秒锁定精确平衡角',
            actionLabel: '点我：调至平衡构型',
            whatToWatch: '右图各主动力的正负虚功刚好完全抵消，总虚功归零（δW = 0.00 J）！全过程我们一根杆的内力都没求！',
            takeaway: '虚功原理的威力：把多个铰链的矢量力分解，变成了一行简单的标量求导。',
            preset: { modelId: 'model-5-2-2', tab: 'rhombus', params: { thetaDeg: 36, loadP: 18, deltaQ: 0.1 } },
          },
          {
            stepNumber: 3,
            title: '反过来想求支持力？请出未定乘数 λ！',
            actionLabel: '点我：解除球面约束求支持力',
            whatToWatch: '故意假想小球可以沿着径向 δr 微微离开球面，把原本消失的支持力用系数 λ 标出来，右图立刻画出支持力 λ(θ) 随角度降到 0 的完整曲线！',
            takeaway: '“不想求反力”→ 直接用广义坐标消掉它；“偏想求反力”→ 故意留着多余坐标，挂个未定乘数 λ 就能算出来！',
            preset: { modelId: 'model-5-2-2', tab: 'multiplier', params: { sphThetaDeg: 48, sphV0: 0, deltaR: 0.25 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.2 虚功原理求静平衡万能 4 步法',
      steps: [
        '选定 1 个（或 $s$ 个）广义坐标（例如角度 $\\theta$），确定坐标系正方向。',
        '只找出**主动力**（重力、弹簧力、外拉力），写出每个主动力作用点沿受力方向的坐标表达式（如 $y_G(\\theta), x_B(\\theta)$）。',
        '对每个坐标求微分变分（如 $\\delta(l\\cos\\theta) = -l\\sin\\theta\\,\\delta\\theta$），列出总虚功 $\\delta W = \\sum F_i \\delta x_i = 0$。',
        '提出公因子 $\\delta\\theta$，令其前面的括号等于 0，直接解出平衡条件！',
      ],
      pitfallWarning: '⚠️ 符号最易错：重力向下时，如果坐标轴 $y$ 竖直向下，则重力虚功是 $+mg\\,\\delta y$；如果 $y$ 竖直向上，则是 $-mg\\,\\delta y$！先画箭头标清坐标正方向再求导。',
    },
    quizzes: [
      {
        id: 'q-5-2-1',
        question: '光滑斜面正在水平向右加速平移，滑块沿斜面下滑。关于斜面支持力 N 做功的说法，正确的是？',
        options: ['支持力既不做实功，也不做虚功', '支持力做实功（不为 0），但虚功恒为 0', '支持力做虚功（不为 0），但实功恒为 0', '因为斜面在动，所以不再是理想约束'],
        correctIndex: 1,
        explanation: '完全抓住了核心！斜面光滑即为理想约束，在冻结时间（$\\delta t=0$）时 $\\delta\\mathbf{r}$ 严格沿斜面切向，与 $\\mathbf{N}$ 垂直，故虚功 $\\mathbf{N}\\cdot\\delta\\mathbf{r}\\equiv 0$；而真实位移含斜面牵连移动，故实功 $\\mathbf{N}\\cdot d\\mathbf{r} \\neq 0$。',
      },
      {
        id: 'q-5-2-2',
        question: '双斜面系统（左倾角 30°，右倾角 30°）用不可伸长轻绳连着质量分别为 m₁ 和 m₂ 的两光滑滑块，用虚功原理列方程时，需要考虑绳子张力 T 吗？',
        options: ['必须考虑，要先隔离两个滑块算出 T', '不需要！因为轻绳不可伸长，两端张力做的虚功大小相等、正负抵消，总虚功为 0', '只有 m₁ = m₂ 时才不需要', '需要把 T 当作主动力'],
        correctIndex: 1,
        explanation: '正确！不可伸长轻绳属于理想约束：一个滑块沿绳前进 $\\delta s$，另一个必后退 $\\delta s$，绳子拉力做功 $T\\delta s - T\\delta s \\equiv 0$，直接跳过即可！',
      },
    ],
  },

  '5.3': {
    sectionId: '5.3',
    plainOneLiner: '欢迎来到全章最重要的一节！拉格朗日方程是一台“全自动动力学生成器”：你只需喂给它动能 T 和势能 V，它直接吐出所有运动方程，彻底告别受力分析！',
    everydayAnalogy: '牛顿力学像“手工切菜”——每碰到一个斜面、圆环、双摆，你都要重新画受力图、建局部坐标系、分解向心力和科里奥利力；拉格朗日力学像“全自动料理机”——不管系统多奇葩，流程永远死板统一：写 $T$ → 写 $V$ → 算 $L=T-V$ → 求导，无脑出答案！',
    whyLearnThis: '上一节的虚功原理只能算“静止不动”的平衡问题。一旦物体加速动起来，加上惯性力（达朗贝尔原理）往广义坐标一投影，就诞生了分析力学皇冠上的明珠——拉格朗日方程！',
    learningGoals: [
      '背会并会无脑套用保守系拉格朗日方程 $\\frac{d}{dt}(\\frac{\\partial L}{\\partial \\dot{q}}) - \\frac{\\partial L}{\\partial q} = 0$',
      '一眼识别“循环坐标”（$L$ 里没出现哪个字母，它对应的广义动量就铁定守恒！）',
      '彻底攻克期末考头号大坑：看清旋转圆环上为什么“广义能量 $h$ 守恒，机械能 $E$ 却疯狂波动”',
    ],
    formulaAnatomy: {
      title: '保守系拉格朗日方程逐项解剖（其实它就是高级版 F = ma！）',
      fullLatex: '\\frac{d}{dt}\\!\\left(\\textcolor{#4F6D9A}{\\frac{\\partial L}{\\partial \\dot{q}_\\alpha}}\\right) - \\textcolor{#0D9488}{\\frac{\\partial L}{\\partial q_\\alpha}} = 0, \\qquad \\textcolor{#D99B26}{L = T - V}',
      oneLineSummary: '左项是“广义动量的变化率”（相当于 ma），右项移过去是“广义力”（相当于 F）！',
      parts: [
        {
          latex: 'L = T - V',
          color: '#D99B26',
          label: '拉格朗日函数',
          plainMeaning: '系统总动能 $T$ 减去总势能 $V$。注意动能必须是相对于**惯性系（地面）**的速度算出来的！',
        },
        {
          latex: 'p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}',
          color: '#4F6D9A',
          label: '广义动量',
          plainMeaning: '对广义速度求偏导。对直线运动 $L=\\frac{1}{2}m\\dot{x}^2-V$，它就是普通动量 $m\\dot{x}$；对转动，它就是角动量！',
          newtonAnalogy: '等价于牛顿力学里的动量 p = mv',
        },
        {
          latex: '\\frac{\\partial L}{\\partial q_\\alpha}',
          color: '#0D9488',
          label: '广义驱动力',
          plainMeaning: '对广义坐标求偏导。如果 $L$ 里压根没出现字母 $q_\\alpha$，这一项立刻为 0 → 广义动量 $p_\\alpha$ 守恒（循环积分）！',
          newtonAnalogy: '等价于牛顿力学里的合力 F',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-3-1',
        goal: '按这 3 步做完实验，你将瞬间碾压 90% 的理论力学考试压轴题：',
        steps: [
          {
            stepNumber: 1,
            title: '先看“循环坐标”白捡守恒律',
            actionLabel: '点我：打开可动斜面',
            whatToWatch: '滑块下滑时斜面拼命往左退（蓝线和青线一正一负剧烈变化），但因为整个桌面水平平移物理规律不变，L 里不含 X，右图金色总广义动量 p_X 是一条绝对笔直的水平线！',
            takeaway: '以后写完 L 先扫一眼：少了哪个坐标字母，哪个动量就立刻守恒，不用解方程！',
            preset: { modelId: 'model-5-3-1', tab: 'wedge', params: { massRatio: 2.0, wedgeAlphaDeg: 35, initVx: 0.4 } },
          },
          {
            stepNumber: 2,
            title: '亲眼见证全书头号陷阱：h 守恒但 E 不守恒！',
            actionLabel: '点我：旋转圆环 h vs E 对照',
            whatToWatch: '看右图！金色水平直线是广义能量 h（纹丝不动，严格守恒），而红色机械能 E = T + V 却像过山车一样上下剧烈波动！因为背后有电机在强行维持圆环匀速旋转，持续对小珠做正负功！',
            takeaway: '牢记铁律：∂L/∂t = 0 只保证广义能量 h 守恒；只有当约束静止（定常）时，才有 h = E！',
            preset: { modelId: 'model-5-3-1', tab: 'hoop', params: { omega: 4.5, theta0: 0.45, rightMode: 'energy' } },
          },
          {
            stepNumber: 3,
            title: '把转速 ω 跨过 3.13，看“平衡分岔”',
            actionLabel: '点我：观察有效势能分岔',
            whatToWatch: '看右图势能曲线的底部 θ=0：当 ω=4.5 > ωc(3.13) 时，最低点原本的“谷底”突然鼓起来变成了“山顶”（红点失稳），左右两侧新裂出两个稳定绿点！再把 ω 拖回 2.0，它又变回单谷底！',
            takeaway: '这就是非线性力学里著名的“叉式分岔”——靠画出有效势能 V_eff(θ)，一眼就能看出稳不稳定！',
            preset: { modelId: 'model-5-3-1', tab: 'hoop', params: { omega: 4.5, theta0: 0.45, rightMode: 'veff' } },
          },
        ],
      },
      {
        modelId: 'model-5-3-2',
        goal: '看懂“锤子一敲”瞬间的冲击拉格朗日方程：',
        steps: [
          {
            stepNumber: 1,
            title: '敲击端点 A，观察未受力的杆 BC！',
            actionLabel: '点我：在 A 端施加竖直冲击',
            whatToWatch: '冲量 I 只打在左侧杆 AB 的端点 A，右侧杆 BC 压根没被锤子碰到！但点击冲击后看右图柱状图：杆 BC 的角速度 ω₂⁺ 瞬间跃变到 -2.55 rad/s！',
            takeaway: '拉格朗日冲击方程 Δp = Q* 直接通过动能交叉项算出铰链传递的瞬时速度跃变，完全不用求未知的铰链瞬时冲力！',
            preset: { modelId: 'model-5-3-2', params: { alphaDeg: 90, impulseAngleDeg: 90, impulseMag: 3.0, trigger: true } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.3 拉格朗日方程解题“无脑五步流水线”',
      steps: [
        '**选坐标**：数清自由度 $s$，选定广义坐标 $q_1, \\dots, q_s$。',
        '**写速度（最关键）**：在**惯性系**下写出每个物体的直角坐标 $(x,y)$，对时间求导得 $(\\dot{x}, \\dot{y})$，再代入 $T = \\sum \\frac{1}{2}m(\\dot{x}^2+\\dot{y}^2)$。',
        '**写势能**：选定零势能面，写出重力/弹性势能 $V(q)$，立即拼出 $L = T - V$。',
        '**先捡便宜（找守恒量）**：看看 $L$ 里缺哪个 $q$（写循环积分 $p = \\text{const}$），再看 $L$ 是否不含 $t$（写广义能量 $h = \\text{const}$）。',
        '**套方程求导**：依次算出 $\\frac{\\partial L}{\\partial \\dot{q}}$、再对 $t$ 求导、减去 $\\frac{\\partial L}{\\partial q} = 0$，整理即得运动微分方程！',
      ],
      pitfallWarning: '⚠️ 新手 90% 的计算错误出在第 2 步：在移动斜面或旋转圆环上，**动能里的速度必须是相对地面的绝对速度**，千万别只写了相对速度！',
    },
    quizzes: [
      {
        id: 'q-5-3-1',
        question: '写出某系统的拉格朗日函数 $L = \\frac{1}{2}m(\\dot{r}^2 + r^2\\dot{\\phi}^2) - V(r)$，一眼就能看出哪个量一定守恒？',
        options: ['径向动量 $p_r = m\\dot{r}$ 守恒', '因为 $L$ 中没有出现字母 $\\phi$，所以广义角动量 $p_\\phi = mr^2\\dot{\\phi}$ 严格守恒', '因为 $L$ 中没有 $r$，所以位置守恒', '看不出任何守恒量'],
        correctIndex: 1,
        explanation: '太棒了！$\\phi$ 没在 $L$ 中显式出现（只出现了 $\\dot{\\phi}$），所以 $\\phi$ 是循环坐标，$\\frac{\\partial L}{\\partial \\phi} = 0 \\implies p_\\phi = \\frac{\\partial L}{\\partial \\dot{\\phi}} = mr^2\\dot{\\phi} = \\text{const}$！',
      },
      {
        id: 'q-5-3-2',
        question: '小珠在绕竖直轴以恒定角速度 ω 旋转的光滑竖直圆环上自由滑动，其机械能 E = T + V 守恒吗？',
        options: ['守恒，因为圆环光滑没有摩擦力', '不守恒！因为维持圆环匀速转动的约束反力一直在做实功；但广义能量 $h$ 守恒', '只有 $\\omega > \\omega_c$ 时才守恒', '$h$ 和 $E$ 都不守恒'],
        correctIndex: 1,
        explanation: '记住这个经典考题！只要约束是随时间运动的（非定常），光滑接触面的支持力依然会做实功，导致机械能 $E$ 波动；不过因为 $\\partial L/\\partial t = 0$，广义能量（雅可比积分）$h$ 严格守恒！',
      },
    ],
  },

  '5.4': {
    sectionId: '5.4',
    plainOneLiner: '任何复杂的微弱摇晃（不管是桥梁共振还是 CO₂ 分子振动），本质上都是几个互不干扰的“纯音符（简正模式）”叠加出来的和弦！',
    everydayAnalogy: '你同时按下钢琴的 Do 和 Sol 两个键，空气波形看起来乱七八糟像锯齿；但耳朵一听就知道，它只是两个纯正弦音符的叠加！“简正坐标”就是力学里的“听音识谱”：把互相拉扯的混乱位移 $x_1, x_2$ 拆成纯正弦的“力学音符” $Q_1, Q_2$！',
    whyLearnThis: '上一节写出的非线性拉格朗日方程往往解不出来（比如双摆会混沌）。但在工程和分子物理里，绝大多数系统都在**稳定平衡点附近微微晃动**——把势能展开成二次抛物面后，任何多自由度方程都能严格精确解出！',
    learningGoals: [
      '用 3D 地形直觉秒懂稳定性判据：“碗底（正定）稳，山顶（负定）倒，马鞍面（不定）往一边滑走”',
      '直观理解为什么弹簧弱耦合双摆会出现“拍频”（能量在左右两摆之间像传球一样来回倒腾）',
      '看懂特征方程 $\\det(V_{\\alpha\\beta} - \\omega^2 T_{\\alpha\\beta}) = 0$ 算出来的本征频率就是离散频谱上的两根竖线',
    ],
    formulaAnatomy: {
      title: '简正坐标对角化核心公式拆解',
      fullLatex: '\\det\\!\\big(\\textcolor{#4F6D9A}{V_{\\alpha\\beta}} - \\textcolor{#D99B26}{\\omega^2}\\,\\textcolor{#0D9488}{T_{\\alpha\\beta}}\\big) = 0 \\quad\\Longrightarrow\\quad L = \\frac{1}{2}\\sum_{k=1}^s \\big(\\dot{Q}_k^2 - \\textcolor{#D99B26}{\\omega_k^2} Q_k^2\\big)',
      oneLineSummary: '解久期方程找到“天然共振频率 $\\omega_k$”，换用简正坐标 $Q_k$ 后，整个耦合系统彻底变成各自独立的单弹簧振子！',
      parts: [
        {
          latex: 'V_{\\alpha\\beta}',
          color: '#4F6D9A',
          label: '刚度矩阵（势能弯曲程度）',
          plainMeaning: '势能在平衡点处的二阶导数矩阵（海森矩阵），衡量往各个方向偏离时“往回拉的劲有多大”。正定 = 碗底稳定！',
          newtonAnalogy: '相当于多维版的弹簧劲度系数 k',
        },
        {
          latex: 'T_{\\alpha\\beta}',
          color: '#0D9488',
          label: '质量矩阵（惯量矩阵）',
          plainMeaning: '动能二次型里的系数矩阵，衡量系统的惯性大小。',
          newtonAnalogy: '相当于多维版的质量 m',
        },
        {
          latex: '\\omega_k',
          color: '#D99B26',
          label: '本征频率（天然共振频率）',
          plainMeaning: '系统天生偏爱的几个“纯音调”频率，相当于单振子 $\\omega = \\sqrt{k/m}$ 的多自由度推广！',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-4-1',
        goal: '像看地形图一样，30 秒搞懂海森矩阵正定性与平衡稳定性：',
        steps: [
          {
            stepNumber: 1,
            title: '正定：椭圆形山谷（稳定）',
            actionLabel: '点我：看稳定椭圆盆',
            whatToWatch: '左图是一个光滑的碗，小球无论怎么偏离原点都会被拉回谷底附近绕圈。下方公式显示 V₁₁ > 0 且 det(V) > 0（严格正定）。',
            takeaway: '势能取严格极小值 = 稳定平衡！',
            preset: { modelId: 'model-5-4-1', tab: 'elliptic', params: { sliceC: 0.55 } },
          },
          {
            stepNumber: 2,
            title: '不定：马鞍面（最狡猾的鞍点！）',
            actionLabel: '点我：切到马鞍面鞍点',
            whatToWatch: '沿着 q₁ 方向看像个稳定的山谷，但沿着 q₂ 方向却是下坡！小球先往谷里滚，随即顺着下坡迅速滑飞！此时 det(V) < 0。',
            takeaway: '只要存在任意一个方向是下坡，平衡点就是不稳定的——这就是为什么一维检验不够，二维必须算海森行列式！',
            preset: { modelId: 'model-5-4-1', tab: 'saddle', params: { sliceC: 0.2 } },
          },
        ],
      },
      {
        modelId: 'model-5-4-2',
        goal: '亲手拨动耦合双摆，秒懂“什么是简正模式、什么是拍频”：',
        steps: [
          {
            stepNumber: 1,
            title: '先激发纯“对称模式 Q₁”',
            actionLabel: '点我：激发纯对称模式',
            whatToWatch: '看左上角双摆：两球步调完全一致，中间弹簧根本不伸缩！再看右下角频谱图：只亮起一根金色谱线 ω₁，红色谱线高度为 0！',
            takeaway: '当系统处于单一简正模式时，所有质点以完全相同的频率同步简谐振动！',
            preset: { modelId: 'model-5-4-2', tab: 'pendulums', params: { mode: 'sym', kPrime: 0.6 } },
          },
          {
            stepNumber: 2,
            title: '再激发纯“反对称模式 Q₂”',
            actionLabel: '点我：激发纯反对称模式',
            whatToWatch: '两球像照镜子一样反向对撞，中间弹簧被狠狠压缩拉长，所以振动更快（ω₂ > ω₁），右下角频谱只亮起一根红色谱线！',
            takeaway: '耦合弹簧越硬（k\' 越大），反对称模式 ω₂ 频率飙得越高，两根谱线分得越开！',
            preset: { modelId: 'model-5-4-2', tab: 'pendulums', params: { mode: 'antisym', kPrime: 0.6 } },
          },
          {
            stepNumber: 3,
            title: '只拉动左球：见证神奇“拍频传球”！',
            actionLabel: '点我：弱耦合拍频现象',
            whatToWatch: '看左下角蓝/绿波形：左摆振幅渐渐变小直到几乎停住，右摆振幅同时变大到最大，然后反过来传回去！再看右上角 Q₁、Q₂：竟然依然是两条极其规矩的纯正弦波！',
            takeaway: '这就是简正坐标的魔力：肉眼看到的复杂“能量传球”，不过是两个频率很接近的纯正弦波（Q₁ 和 Q₂）一叠加产生的拍频干涉！',
            preset: { modelId: 'model-5-4-2', tab: 'pendulums', params: { mode: 'beat', kPrime: 0.32 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.4 求小振动本征频率与简正坐标 4 步法',
      steps: [
        '先解 $\\frac{\\partial V}{\\partial q_\\alpha} = 0$ 找到平衡位置 $q_0$，把坐标平移成偏离量 $\\eta_\\alpha = q_\\alpha - q_{0\\alpha}$。',
        '保留二次项写出 $T \\approx \\frac{1}{2}\\sum T_{\\alpha\\beta}\\dot{\\eta}_\\alpha\\dot{\\eta}_\\beta$ 与 $V \\approx \\frac{1}{2}\\sum V_{\\alpha\\beta}\\eta_\\alpha\\eta_\\beta$，读出对称矩阵 $T$ 和 $V$（注意交叉项系数要除以 2！）。',
        '令久期行列式 $\\det(V - \\omega^2 T) = 0$，解出全部本征频率 $\\omega_1, \\omega_2, \\dots$。',
        '把每个 $\\omega_k^2$ 代回线性方程 $(V - \\omega_k^2 T)\\mathbf{a}^{(k)} = 0$，算出各振子振幅比（即每个简正模式的“摆动姿势”）。',
      ],
      pitfallWarning: '⚠️ 计算矩阵最易丢系数：如果势能里出现 $-k\' x_1 x_2$，因为二次型展开是 $V_{12}x_1x_2 + V_{21}x_2x_1 = 2V_{12}x_1x_2$，所以非对角元 $V_{12} = V_{21} = -\\frac{1}{2}k\'$（别漏除 2！）。',
    },
    quizzes: [
      {
        id: 'q-5-4-1',
        question: '弱耦合双摆中，如果同时把左右两摆朝**相同方向**拉开相同角度后松手，摆动频率跟单个独立单摆比如何？',
        options: ['完全相同，因为中间弹簧长度始终不变，没有产生弹力', '变快，因为有弹簧拉着', '变慢，因为要拖着弹簧', '会出现剧烈拍频'],
        correctIndex: 0,
        explanation: '完全正确！两摆同相摆动时，耦合弹簧始终保持原长，等于不存在，所以对称本征频率精确等于单摆固有频率 $\\omega_1 = \\sqrt{g/l}$！',
      },
      {
        id: 'q-5-4-2',
        question: '对称线性三原子分子（如 CO₂）沿分子轴方向明明有 3 个原子（3 个自由度），为什么真正振动的非零本征频率只有 2 个？',
        options: ['因为中间碳原子不动', '因为第 3 个本征频率 ω₀ = 0，对应整个分子作为刚体一起匀速平移', '因为两个氧原子完全一样', '因为方程少算了一个根'],
        correctIndex: 1,
        explanation: '漂亮！只要系统没有被墙上的弹簧拉住（整体平移势能不变），就必然出现一个零频模 $\\omega_0 = 0$，它对应的就是整个分子匀速飞行的平动自由度。',
      },
    ],
  },

  '5.5': {
    sectionId: '5.5',
    plainOneLiner: '把“位置 + 速度”换成“位置 + 动量”，二阶方程秒变极其对称的一阶方程，从此整个力学世界变成了一幅直观的“相空间水流地图”！',
    everydayAnalogy: '想象你在看天气预报的风场图：每个坐标点 $(q, p)$ 上都画着一个小箭头，告诉你“如果粒子此刻在这个位置、带这个动量，下一秒它会流向哪儿”。你只要往图里随便点一下撒一粒沙子，顺着水流箭头漂，就是它一辈子的命运！',
    whyLearnThis: '拉格朗日方程是二阶微分方程，而且 $q$ 和 $\\dot{q}$ 地位不对称。哈密顿用“勒让德变换”把速度 $\\dot{q}$ 替换成动量 $p$，换来了一对对称到极致的**一阶正则方程**——这不仅让数值计算（辛积分）长期保能量，更是直接通往**统计力学**和**量子力学**的桥梁！',
    learningGoals: [
      '用“切线斜率与纵截距”的几何图像一次看懂抽象的勒让德变换 $H = p\\dot{q} - L$',
      '会由 $L(q,\\dot{q})$ 两步算出哈密顿函数 $H(q, p)$（记得必须消掉所有 $\\dot{q}$！）',
      '看懂相空间里的“中心（稳定打转）、鞍点（险峻山脊）、分界线（摆动与整周翻转的生死边界）”',
    ],
    formulaAnatomy: {
      title: '勒让德变换与哈密顿正则方程拆解',
      fullLatex: '\\textcolor{#D99B26}{H(q,p)} = \\textcolor{#0D9488}{p}\\dot{q} - \\textcolor{#4F6D9A}{L}, \\qquad \\dot{q} = \\textcolor{#4F6D9A}{+\\frac{\\partial H}{\\partial p}}, \\quad \\dot{p} = \\textcolor{#E11D48}{-\\frac{\\partial H}{\\partial q}}',
      oneLineSummary: '先消掉速度 $\\dot{q}$ 构造出能量函数 $H(q,p)$，再对 $p$ 和 $q$ 分别求偏导（注意一正一负！），直接给出相空间水流箭头 $(\\dot{q}, \\dot{p})$。',
      parts: [
        {
          latex: 'p = \\frac{\\partial L}{\\partial \\dot{q}}',
          color: '#0D9488',
          label: '正则动量（切线斜率）',
          plainMeaning: '在 $L(\\dot{q})$ 曲线上某点的切线斜率就是动量 $p$。必须通过它反解出 $\\dot{q}(q,p)$！',
        },
        {
          latex: 'H(q, p)',
          color: '#D99B26',
          label: '哈密顿量（切线负截距）',
          plainMeaning: '对于常见的定常保守系统，数值上 $H$ 就等于总机械能 $T + V$，只不过必须写成 $(q, p)$ 的函数！',
        },
        {
          latex: '(\\dot{q}, \\dot{p})',
          color: '#4F6D9A',
          label: '相空间流速矢量',
          plainMeaning: '右式只有一阶导数！知道此刻点 $(q, p)$ 的位置，立刻知道下一步往哪流——永远沿着等能线 $H = E$ 流动！',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-5-1',
        goal: '30 秒用几何图看透“听起来吓人的勒让德变换”：',
        steps: [
          {
            stepNumber: 1,
            title: '看懂切线斜率 p 与纵轴金色负截距 −H',
            actionLabel: '点我：拖动速度观察切线截距',
            whatToWatch: '看左图：黑色虚线是抛物线在 q̇=1.4 处的切线，它的斜率就是动量 p，它在纵轴上的截距（那段粗金色竖线）长度恰好就是 H(p)！左右两图完全对称，变换两次就能变回原样！',
            takeaway: '勒让德变换不是瞎凑的公式：用“一族切线的斜率 p 和截距 −H”去描述同一条凸曲线，信息 100% 等价无损！',
            preset: { modelId: 'model-5-5-1', tab: 'free', params: { qdot: 1.4, mass: 1.2, vOffset: 0.5 } },
          },
          {
            stepNumber: 2,
            title: '进阶验证：相对论粒子的对偶曲线',
            actionLabel: '点我：切换相对论粒子',
            whatToWatch: '当速度 q̇ 逼近光速 1 时，左图切线陡直冲天（动量 p → ∞），右图同时精准画出了著名的质能关系双曲线 H(p) = √(1+p²)！',
            takeaway: '哪怕公式不是简单的 ½mv²，勒让德变换这套几何机器依然百发百中！',
            preset: { modelId: 'model-5-5-1', tab: 'relativistic', params: { qdot: 0.78 } },
          },
        ],
      },
      {
        modelId: 'model-5-5-2',
        goal: '像玩物理沙盒一样，亲自在单摆相空间地图上撒点探险：',
        steps: [
          {
            stepNumber: 1,
            title: '能量较低 (E < 2)：困在绿色中心周围打转',
            actionLabel: '点我：投放低能摆动相点',
            whatToWatch: '右图相点在金色“鱼眼分界线”内部画闭合椭圆——这对应左图单摆在底部左右往复摆动，永远翻不过顶点！',
            takeaway: '相空间里的闭合圈 = 物理世界的周期往复振荡！',
            preset: { modelId: 'model-5-5-2', tab: 'pendulum', params: { q0: 1.4, p0: 0.3 } },
          },
          {
            stepNumber: 2,
            title: '提高动量跨过金色分界线 (E > 2)：整周狂转！',
            actionLabel: '点我：冲破分界线整周翻转',
            whatToWatch: '看右图：相点跳到金色分界线外面，形成波浪状开放轨线一路向右飞驰——左图单摆已经翻过最高点不停地绕圈整周旋转了！（你也可以直接用鼠标在右图任意位置点击投放更多相点！）',
            takeaway: '金色“分界线”就是两种截然不同物理命运的分水岭；而且看下方 |ΔH|，我们用的四阶 Yoshida 辛积分器让能量长期零漂移！',
            preset: { modelId: 'model-5-5-2', tab: 'pendulum', params: { q0: 0.0, p0: 2.35 } },
          },
          {
            stepNumber: 3,
            title: '探索双势阱（8 字形同宿分界线）',
            actionLabel: '点我：切到 Duffing 双势阱',
            whatToWatch: '两个凹坑中间隔着一座小山包（原点红叉鞍点）。能量低时小球被关在左坑或右坑，能量高过 0 就能翻越山包在两个坑之间来回穿梭！',
            takeaway: '只看一眼相图拓扑结构，不用解任何微分方程，就能说出系统的全部定性行为！',
            preset: { modelId: 'model-5-5-2', tab: 'duffing', params: { q0: 1.15, p0: 0.52 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.5 从拉格朗日量转写哈密顿正则方程 3 步法',
      steps: [
        '先由 $p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}$ 算出所有广义动量，**反解出每个 $\\dot{q}_\\alpha$ 用 $(q, p)$ 表示**。',
        '代入 $H = \\sum p_\\alpha\\dot{q}_\\alpha - L$ 并**彻底消去所有 $\\dot{q}_\\alpha$**（检查结果里绝不能再残留任何带点的速度字母！）。',
        '机械套用正则方程：$\\dot{q}_\\alpha = \\frac{\\partial H}{\\partial p_\\alpha}$（正号），$\\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}$（负号）。',
      ],
      pitfallWarning: '⚠️ 考试最常见扣分点：把 $H$ 写成 $H(q, \\dot{q}, p)$ 留着 $\\dot{q}$ 没消干净就开始求偏导！必须先完全换成纯粹的 $(q, p)$ 表达式。',
    },
    quizzes: [
      {
        id: 'q-5-5-1',
        question: '在单摆相空间 $(q, p)$ 中，原点 $(0, 0)$ 与顶点 $(\\pi, 0)$ 分别对应什么类型的不动点？',
        options: ['都是稳定中心', '原点是稳定中心（最低点），顶点是不稳定鞍点（倒立最高点）', '原点是鞍点，顶点是中心', '都不是不动点'],
        correctIndex: 1,
        explanation: '非常精准！单摆垂在正下方 $(0,0)$ 轻轻碰一下只会在周围画闭圈（中心）；倒立在正上方 $(\\pi,0)$ 哪怕偏一丁点就会倒下来（鞍点）。',
      },
      {
        id: 'q-5-5-2',
        question: '写出哈密顿量 $H(q, p)$ 时，下面哪一步是绝对不能漏掉的？',
        options: ['必须把 $H$ 里面的所有广义速度 $\\dot{q}$ 全部替换成广义动量 $p$ 的表达式', '必须令 $H = 0$', '必须把 $q$ 也消掉', '必须先求出时间 $t$ 的解析解'],
        correctIndex: 0,
        explanation: '记牢了！哈密顿量的自变量是 $(q, p, t)$，如果表达式里还留着 $\\dot{q}$，求偏导 $\\partial H/\\partial q$ 和 $\\partial H/\\partial p$ 就会全错！',
      },
    ],
  },

  '5.6': {
    sectionId: '5.6',
    plainOneLiner: '泊松括号是一台“守恒量探测器”：算一下任意物理量 f 和 H 的泊松括号 {f, H}——等于 0 就说明 f 永远守恒！',
    everydayAnalogy: '想象你在等高线地形图上散步（沿着海拔不变的路线 H = C 走）。如果另一个量 f 的等值线和你脚下的路线**处处相切重合**，那你走一辈子 f 的数值都不会变（{f, H} = 0）；如果两组线**交叉穿过**，你每走一步 f 就在变化，交叉角张成的面积越大，变化越快！',
    whyLearnThis: '有了哈密顿相空间，科学家发现任何物理量 $f(q,p)$ 随时间的变化率都可以写成一个极其工整的代数运算 $\\{f, H\\}$。更神奇的是，它直接揭示了深层的对称性代数（到了量子力学，只需把泊松括号 $\\{f,g\\}$ 换成对易子 $\\frac{1}{i\\hbar}[\\hat{f},\\hat{g}]$，经典力学就跃迁到了量子力学！）。',
    learningGoals: [
      '从二维相空间“两梯度张成的平行四边形面积”一眼看懂泊松括号的几何含义',
      '掌握判定守恒律的黄金法则：不含时间的力学量 $f$ 是运动积分 $\\iff \\{f, H\\} = 0$',
      '看懂泊松定理的威力：只要知道 $L_x$ 和 $L_y$ 守恒，算个括号立刻白送第三个守恒量 $L_z = \\{L_x, L_y\\}$！',
    ],
    formulaAnatomy: {
      title: '泊松括号与守恒律判据拆解',
      fullLatex: '\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\textcolor{#D99B26}{\\{f, H\\}}, \\qquad \\textcolor{#D99B26}{\\{f, H\\}} = \\sum_\\alpha \\left(\\textcolor{#0D9488}{\\frac{\\partial f}{\\partial q_\\alpha}}\\textcolor{#4F6D9A}{\\frac{\\partial H}{\\partial p_\\alpha}} - \\textcolor{#0D9488}{\\frac{\\partial f}{\\partial p_\\alpha}}\\textcolor{#4F6D9A}{\\frac{\\partial H}{\\partial q_\\alpha}}\\right)',
      oneLineSummary: '对二维相空间，{f, H} 恰好就是梯度矢量 ∇f 与 ∇H 张成的有向平行四边形面积！',
      parts: [
        {
          latex: '\\nabla f \\times \\nabla H',
          color: '#D99B26',
          label: '有向平行四边形面积',
          plainMeaning: '如果 $\\nabla f$ 与 $\\nabla H$ 平行（两条等值线相切），平行四边形压扁面积为 0 → $\\{f, H\\} = 0$ → $f$ 严格守恒！',
        },
        {
          latex: '\\{f, g\\} = -\\{g, f\\}',
          color: '#4F6D9A',
          label: '反对称性',
          plainMeaning: '交换括号里两个字母的位置，结果立刻变负号！所以任何量跟自己的泊松括号永远是 0（$\\{H, H\\} \\equiv 0$ → 能量自然守恒）。',
        },
        {
          latex: '\\{L_x, L_y\\} = L_z',
          color: '#0D9488',
          label: '泊松定理演示',
          plainMeaning: '两个守恒量的泊松括号必然还是守恒量！角动量满足循环对称，知二推三，彻底锁死三维轨道平面。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-6',
        goal: '通过这两步直觉对比，再也不会觉得泊松括号只是一堆偏导符号：',
        steps: [
          {
            stepNumber: 1,
            title: '先看非守恒量 f = q：等值线正交穿越',
            actionLabel: '点我：观察 f = q 的面积',
            whatToWatch: '看左图：蓝色椭圆是能量轨线 H，绿色竖线是 f=q 等值线。两箭头 ∇f 和 ∇H 之间撑起了一块明显的金色/红色平行四边形面积！右图青绿线 f(t) 也在剧烈上下震荡。',
            takeaway: '平行四边形面积不为 0 ⇔ {f, H} ≠ 0 ⇔ f 随时间变化，不是守恒量！',
            preset: { modelId: 'model-5-6', tab: 'geometry', params: { obs: 'q', omega: 1.0 } },
          },
          {
            stepNumber: 2,
            title: '切到 f = ½(q²+p²) 并改变 ω：亲眼看“压扁为零”！',
            actionLabel: '点我：验证守恒时面积瞬间归零',
            whatToWatch: '当 ω = 1.0 时，绿色圆和蓝色圆完全重合相切，∇f 和 ∇H 共线，平行四边形面积压扁成 0.000，右图 f(t) 瞬间拉直成一条绝对水平守恒线！试着把 ω 拖离 1.0，面积立刻鼓起，守恒立刻破坏！',
            takeaway: '原来“泊松括号等于 0”的几何真相就是：两个物理量的等值线处处相切！',
            preset: { modelId: 'model-5-6', tab: 'geometry', params: { obs: 'circle', omega: 1.0 } },
          },
          {
            stepNumber: 3,
            title: '3D 中心力场：体验泊松定理“知二推三”',
            actionLabel: '点我：3D 角动量泊松定理',
            whatToWatch: '旋转左图 3D 卫星椭圆轨道：虽然径距 r(t) 一直在变（右图虚线），但只要 Lx（蓝）和 Ly（绿）守恒，它们的泊松括号 Lz = {Lx, Ly}（金）必然自动守恒，把整个三维轨迹死死钉在垂直于总角动量 L 的固定平面内！',
            takeaway: '这就是泊松定理的威力：用纯代数就能发现隐藏的新守恒量！',
            preset: { modelId: 'model-5-6', tab: 'theorem', params: { eccentricity: 0.45, tiltDeg: 35, showLx: true, showLy: true } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.6 计算泊松括号与验证守恒量 3 步法',
      steps: [
        '记住基本泊松括号公理：$\\{q_\\alpha, p_\\beta\\} = \\delta_{\\alpha\\beta}$，$\\{q_\\alpha, q_\\beta\\} = \\{p_\\alpha, p_\\beta\\} = 0$。',
        '遇到多项式直接利用双线性和乘法分配律 $\\{AB, C\\} = A\\{B, C\\} + \\{A, C\\}B$ 拆开（比死算大堆偏导快十倍！）。',
        '检验一个不显含时间的量 $f$ 是否守恒：直接算 $\\{f, H\\}$，若化简为 0 即证明它是运动积分。',
      ],
      pitfallWarning: '⚠️ 正负号千万别写反：口诀是**“先对 $q$ 再对 $p$，减去先对 $p$ 再对 $q$”**（记住 $\\{q, p\\} = +1$，而不是 $-1$）。',
    },
    quizzes: [
      {
        id: 'q-5-6-1',
        question: '在二维相空间 $(q, p)$ 中，如果力学量 $f(q, p)$（不显含时间）的等值线与哈密顿量 $H(q, p)$ 的等值线处处相切，说明什么？',
        options: ['f 一定等于 0', '{f, H} = 0，因此 f 沿真实运动始终保持不变（是运动积分）', '系统处于混沌状态', 'H 不守恒'],
        correctIndex: 1,
        explanation: '精准无误！等值线处处相切意味着梯度 $\\nabla f \\parallel \\nabla H$，张成的平行四边形面积 $\\{f, H\\} = 0$，所以 $df/dt = 0$，$f$ 严格守恒！',
      },
      {
        id: 'q-5-6-2',
        question: '已知两个守恒量 $L_x$ 与 $L_y$，根据泊松定理，我们可以直接断定下面哪个量也是守恒量？',
        options: ['L_x + t', '它们的泊松括号 {L_x, L_y} = L_z', '坐标 x', '动量 p_x'],
        correctIndex: 1,
        explanation: '正是如此！泊松定理保证任意两个运动积分的泊松括号必然还是运动积分，而 $\\{L_x, L_y\\} = L_z$，因此立刻导出角动量第三分量也守恒！',
      },
    ],
  },

  '5.7': {
    sectionId: '5.7',
    plainOneLiner: '自然界其实是个“极简主义大师”：在连接起点和终点的无数条假想路径中，物体真实走的那一条，永远让总作用量 S = ∫(T − V)dt 取极值！',
    everydayAnalogy: '把石头竖直向上扔，2 秒后落回手里。石头为什么一定要划出一条漂亮的抛物线，而不是贴着地面呆 2 秒不动？因为作用量是“动能减去势能”的累加：爬高一点能赚到很大的“负势能优惠（−V）”，但爬太高起跳速度太大又会付昂贵的“动能账单（+T）”。真实抛物线恰好是把总账单压到最低的黄金折中方案！',
    whyLearnThis: '前六节我们一直在用“此时此刻推下一秒”的微分视角；最后一节哈密顿原理把整个视野拉升到**全局时空**：把整条历史轨迹作为一个整体来打分（泛函 $S[q]$），一句话 $\\delta S = 0$ 就能反推出全部拉格朗日方程——这正是爱因斯坦广义相对论和现代量子场论的统一基石！',
    learningGoals: [
      '看懂什么是“等时变分”：把整条曲线在同一时刻 $t$ 上下微微拨动，且起止两端钉死（$\\delta q(t_1)=\\delta q(t_2)=0$）',
      '亲眼用数值积分验证：不管你怎么乱改试探路径（1 阶、2 阶、高阶叠加），算出来的作用量 $S$ 永远比真实路径更大！',
      '理解抛体运动中“动能 $T$ 与势能 $V$ 互相竞争”最终选出抛物线的直观物理原因',
    ],
    formulaAnatomy: {
      title: '哈密顿最小作用量原理拆解',
      fullLatex: '\\delta \\textcolor{#D99B26}{S} = \\delta \\int_{t_1}^{t_2} \\big(\\textcolor{#0D9488}{T} - \\textcolor{#4F6D9A}{V}\\big)\\,dt = 0 \\quad \\Big(\\text{端点固定：}\\delta q(t_1)=\\delta q(t_2)=0\\Big)',
      oneLineSummary: '给真实轨迹加任何微小扭曲，作用量的一阶变化率都为 0（正处于平滑谷底），由此一步即可导出欧拉-拉格朗日方程！',
      parts: [
        {
          latex: 'S[q(t)]',
          color: '#D99B26',
          label: '作用量泛函（给路径打分）',
          plainMeaning: '普通函数吃进一个数字吐出一个数字；“泛函”吃进**一整条时空轨迹**，吐出这条轨迹的总得分 $S$！',
        },
        {
          latex: '\\delta q(t)',
          color: '#E11D48',
          label: '等时变分（竖直拨动）',
          plainMeaning: '固定同一个时刻 $t$ 比较两条路径的高度差（左图里的竖直红箭），因此变分符号 $\\delta$ 可以和求导 $d/dt$ 自由交换！',
        },
        {
          latex: '\\delta S = 0',
          color: '#0D9488',
          label: '平稳极值条件',
          plainMeaning: '在右图 $S(\\varepsilon)$ 曲线上表现为 $\\varepsilon = 0$ 处切线完全水平——偏离任何方向都会让 $S$ 往上翘！',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-7',
        goal: '亲自当一次“路径设计师”，看看你能不能设计出比大自然得分更低的路线：',
        steps: [
          {
            stepNumber: 1,
            title: '把路径往高处拱 (ε = +1.8)',
            actionLabel: '点我：试试把抛物线拔高',
            whatToWatch: '看左图底部方框：势能积分 ∫V dt 虽然变大了（减分更多），但起落太急导致动能积分 ∫T dt 暴涨！右图红点立刻沿着抛物线往上爬，ΔS > 0，输给了大自然！',
            takeaway: '想偷懒多占高处势能便宜？不行，加速爬高花掉的动能代价更高！',
            preset: { modelId: 'model-5-7', tab: 'gravity', params: { epsilon: 1.8, harmonicN: 1, showTVArea: true } },
          },
          {
            stepNumber: 2,
            title: '把路径往下压平 (ε = −1.8) 甚至加 3 阶波浪',
            actionLabel: '点我：改成 3 阶波浪扭曲路径',
            whatToWatch: '哪怕把路线扭成花哨的 3 阶正弦波，右图抛物线变得极其陡峭，ΔS 暴涨到 +100 以上！注意左图所有红色竖箭都严格垂直于时间轴（等时变分）。',
            takeaway: '路线越折腾，速度平方 ∫½m q̇² dt 飙升得越厉害，永远赢不了真实路径！',
            preset: { modelId: 'model-5-7', tab: 'gravity', params: { epsilon: -1.4, harmonicN: 3, showTVArea: true } },
          },
          {
            stepNumber: 3,
            title: '归零回到 ε = 0：见证完美谷底！',
            actionLabel: '点我：归零验证 δS = 0',
            whatToWatch: '蓝色虚线与金色真实抛物线完美重合，右图圆点落回抛物线最底端（金色水平切线处），ΔS = 0.000！',
            takeaway: '恭喜你通关第五章全部 7 节！你刚刚亲眼验证了贯穿整个现代物理学的核心原理——哈密顿原理！',
            preset: { modelId: 'model-5-7', tab: 'gravity', params: { epsilon: 0, harmonicN: 1, showTVArea: true } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '§5.7 变分法推导欧拉-拉格朗日方程经典 4 步（期末必考证明题！）',
      steps: [
        '把变分号 $\\delta$ 移进积分号内：$\\delta S = \\int_{t_1}^{t_2} \\left(\\frac{\\partial L}{\\partial q}\\delta q + \\frac{\\partial L}{\\partial \\dot{q}}\\delta\\dot{q}\\right)dt = 0$。',
        '利用等时变分交换律，把第二项里的 $\\delta\\dot{q}$ 写成 $\\frac{d}{dt}(\\delta q)$。',
        '对第二项施展**分部积分**：$\\int \\frac{\\partial L}{\\partial \\dot{q}}\\frac{d(\\delta q)}{dt}dt = \\left.\\frac{\\partial L}{\\partial \\dot{q}}\\delta q\\right|_{t_1}^{t_2} - \\int \\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial \\dot{q}}\\right)\\delta q\\,dt$。',
        '由端点固定条件 $\\delta q(t_1) = \\delta q(t_2) = 0$ 消去边界项，提取公因子 $\\delta q$，因 $\\delta q(t)$ 任意，括号内必恒为 0，拉格朗日方程证毕！',
      ],
      pitfallWarning: '⚠️ 证明题阅卷关键采分点：千万别忘写**“因为 $\\delta q(t_1)=\\delta q(t_2)=0$ 所以边界项消失”**以及**“由变分基本引理，因 $\\delta q$ 在区间内任意”**这两句！',
    },
    quizzes: [
      {
        id: 'q-5-7-1',
        question: '在哈密顿原理的推导中，为什么可以把 $\\delta(\\dot{q})$ 改写成 $\\frac{d}{dt}(\\delta q)$？',
        options: ['因为时间 $t$ 被固定不变（等时变分 $\\delta t = 0$），变分算符与时间求导互不干扰可交换', '因为速度 $\\dot{q}$ 是常数', '因为势能等于 0', '因为端点速度为 0'],
        correctIndex: 0,
        explanation: '精准！正是因为我们在同一时刻 $t$ 比较两条路径（$\\delta t = 0$），才有 $\\delta\\dot{q} = \\dot{q} - \\dot{q}_0 = \\frac{d}{dt}(q - q_0) = \\frac{d}{dt}(\\delta q)$。',
      },
      {
        id: 'q-5-7-2',
        question: '竖直上抛运动的真实抛物线路径，让下列哪个物理量在固定起止时空点之间取极小值？',
        options: ['总路程 ∫ds', '总能量 ∫(T + V)dt', '哈密顿作用量 S = ∫(T − V)dt', '平均速度'],
        correctIndex: 2,
        explanation: '记死拉氏量是减号！真实物理轨道使作用量 $S = \\int_{t_1}^{t_2} (T - V)\\,dt$ 取平稳值（此处为严格极小值），而不是总能量 $T+V$！',
      },
    ],
  },
};
