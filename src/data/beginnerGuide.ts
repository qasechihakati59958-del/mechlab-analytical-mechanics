import { SectionId, SectionPedagogy } from '../types/curriculum';

/**
 * 第五章逻辑主线（以“大自然抛出的谜题 → 破局直觉”组织，告别考试提纲腔）
 */
export interface ChapterRoadmapItem {
  sectionId: SectionId;
  code: string;
  title: string;
  puzzle: string;
  intuition: string;
  estMinutes: number;
}

export const CHAPTER_ROADMAP: ChapterRoadmapItem[] = [
  {
    sectionId: '5.1',
    code: '§5.1',
    title: '约束与广义坐标',
    puzzle: '汽车不能横着走却能侧方停车；双摆两球有 4 个坐标却只有 2 个独立动作——系统真正“能动”的自由度到底怎么数？',
    intuition: '先分清只限速度的不完整约束（汽车侧滑）与焊死位置的完整约束（双摆轻杆），再用广义坐标 $q_1, \\dots, q_s$ 消化完整约束、数清自由度 $s = 3N - k$。',
    estMinutes: 10,
  },
  {
    sectionId: '5.2',
    code: '§5.2',
    title: '虚功原理',
    puzzle: '复杂连杆千斤顶里藏着十几根杆的未知内力，如果只凭“永动机不可能”，能不能一根受力箭头都不画就算出平衡？',
    intuition: '按下时间暂停键（$\\delta t = 0$）微微假想挪动一下，理想约束反力的虚功全乘 0 蒸发，瞬间只剩已知力！',
    estMinutes: 12,
  },
  {
    sectionId: '5.3',
    code: '§5.3',
    title: '拉格朗日方程',
    puzzle: '物体动起来后，$F=ma$ 要分解各种牵连加速度与支持力；更怪的是旋转圆环上机械能居然不守恒，那“积木”藏哪儿去了？',
    intuition: '用标量 $L = T - V$ 求导自动吐出运动方程；圆环机械能波动是电机在做实功，而 $L$ 不显含 $t$ 直接抓出纹丝不动的广义能量 $h$！',
    estMinutes: 18,
  },
  {
    sectionId: '5.4',
    code: '§5.4',
    title: '小振动',
    puzzle: '两只完全一样的单摆用软弹簧连着，只拉左摆松手，它为什么会诡异地把能量全“传球”给右摆、自己停住，过一会儿又传回来？',
    intuition: '简正坐标 $Q_k$：把互相扯皮的摇晃拆成几个互不干扰的纯正弦“音符”，所谓传球不过是两个纯音的拍频干涉！',
    estMinutes: 15,
  },
  {
    sectionId: '5.5',
    code: '§5.5',
    title: '哈密顿正则方程',
    puzzle: '牛顿方程只告诉你“下一微秒怎么加速”，能不能像看气象风场图那样，一眼看穿单摆是乖乖摇晃还是整周狂转的全部命运？',
    intuition: '把速度换成动量 $p$，画出一张 $(q,p)$ 相空间水流地图——每一点的箭头都已标好，撒一粒沙子顺水漂就是它的一生。',
    estMinutes: 15,
  },
  {
    sectionId: '5.6',
    code: '§5.6',
    title: '泊松括号与泊松定理',
    puzzle: '如果不准你解运动方程，也不告诉你轨道长什么样，能不能单算一个括号 $\\{f, H\\}$ 就当场判定 $f$ 守不守恒，甚至无中生有变出新守恒量？',
    intuition: '二维相空间里 $\\{f,H\\}$ 就是两条等值线梯度张成的面积；面积压扁为 0（等值线处处相切），$f$ 就永远不变！',
    estMinutes: 12,
  },
  {
    sectionId: '5.7',
    code: '§5.7',
    title: '哈密顿原理',
    puzzle: '把球竖直扔上天再落回手里，它为什么偏偏划出抛物线？更让人坐不住的是：球又没长眼睛，它怎么“提前嗅出”哪条路作用量最小？',
    intuition: '真实路径让“平均动能减平均势能”取平稳值 $\\delta S = 0$；而在更底层的量子世界，粒子真的用相位箭头 $e^{iS/\\hbar}$ 嗅遍了所有路径！',
    estMinutes: 14,
  },
];

/**
 * 零基础 3 分钟数学急救包（用费曼黑板对话风格，把符号还原成具体画面）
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
    title: '字母头顶的点：对时间的变化率',
    plainRule: '物理学家懒得一遍遍写 $\\frac{dq}{dt}$，干脆在头顶加一点表示“此刻有多快”，加两点表示“此刻加速有多猛”。',
    miniExample: '竖直扔出的球高度 $y(t) = 10t - 5t^2$，头顶加一点就是速度 $\\dot{y} = 10 - 10t$，加两点就是重力加速度 $\\ddot{y} = -10$。',
    commonTrap: '头顶的点**只认时间 $t$**，绝不是对位置求导。',
  },
  {
    symbolLatex: '\\frac{\\partial L}{\\partial \\dot{q}} \\text{ vs } \\frac{d}{dt}',
    title: '偏导 ∂ 与全导 d：先假装独立，再让时间流动',
    plainRule: '算偏导 $\\frac{\\partial L}{\\partial \\dot{q}}$ 时，把“速度 $\\dot{q}$”当成一个和位置 $q$ 毫无关系的独立旋钮，把 $q$ 锁死不动再求导；等外面套上 $\\frac{d}{dt}$ 时，再放开时间让所有随时间变的量一起动起来。',
    miniExample: '对 $L = \\frac{1}{2}m\\dot{x}^2 - mgx$：锁住 $x$ 对速度旋钮求偏导得 $\\frac{\\partial L}{\\partial \\dot{x}} = m\\dot{x}$；再让时间流动取 $\\frac{d}{dt}(m\\dot{x}) = m\\ddot{x}$。',
    commonTrap: '算 $\\frac{\\partial L}{\\partial x}$ 时别顺手去动 $\\dot{x}$——这一步里位置旋钮和速度旋钮是分开拧的！',
  },
  {
    symbolLatex: '\\delta\\mathbf{r} \\text{ vs } d\\mathbf{r}',
    title: '虚变分 δ 与实微分 d：按没按时间暂停键',
    plainRule: '$d\\mathbf{r}$ 是世界照常往前走了 $dt$ 秒后，物体**真正跑去的地方**；$\\delta\\mathbf{r}$ 是你先按下**时间暂停键（$\\delta t = 0$）**，趁轨道冻住不动，用手在脑海里试着把物体沿轨道拨动一小格。',
    miniExample: '电梯正在匀速上升，光滑滑块正沿地板水平滑动：实位移 $d\\mathbf{r}$ 跟着地板合成斜向上走；但按下暂停键后，地板冻住了，虚位移 $\\delta\\mathbf{r}$ 只能贴着静止地板水平挪。',
    commonTrap: '只有轨道本身死死不动时，$d\\mathbf{r}$ 才碰巧和某一个 $\\delta\\mathbf{r}$ 重合；一旦轨道会动，两者方向立刻分叉！',
  },
  {
    symbolLatex: 'T - V \\text{ vs } T + V',
    title: '为什么拉氏量是 T − V（减号）而不是 T + V？',
    plainRule: '费曼在《讲义》第二卷第 19 章给了一个绝妙画面：球在重力场里往上爬能赚到很大的“负势能折扣（$-V$）”，可爬太高就得猛加速、付昂贵的“动能账单（$+T$）”。一加一减的**竞争拉锯**，刚好把球逼到那条精确的抛物线上！',
    miniExample: '把 $L = \\frac{1}{2}m\\dot{y}^2 - mgy$ 放进拉格朗日方程，减号自动吐出 $\\frac{\\partial L}{\\partial y} = -mg$，正好还原牛顿重力 $m\\ddot{y} = -mg$！',
    commonTrap: '能量 $E = T + V$ 是用来“查总账守恒”的；拉氏量 $L = T - V$ 是用来“比拼路径竞争”的。',
  },
];

/**
 * §5.1 – §5.7 逐节费曼式教学脚手架数据
 */
export const SECTION_PEDAGOGY: Record<SectionId, SectionPedagogy> = {
  '5.1': {
    sectionId: '5.1',
    feynmanHook: {
      badge: '费曼式开场谜题 · 先看现象再立概念',
      question: '汽车的轮子绝不允许它横着“螃蟹走”，那为什么你还能靠倒车入库把车侧方停进任何一个车位？',
      setup: '按理说，“不准侧滑”是一条实打实的限制——既然少了一种运动方式，汽车能去的位置是不是也该减少？再想第二个怪事：一颗光滑小珠从半圆形冰屋顶轻轻滑下，它明明被冰面稳稳托着，可滑到大约 48° 时却会毫无征兆地“松手”飞向空中。为什么这两种看似都是“限制”，脾气却截然不同？',
      directAnswers: [
        {
          label: '解开 ① · 为什么不能横着走却能侧方停车？（不完整约束）',
          explanation: '因为“不准侧滑”只卡死了汽车**此刻的瞬时速度方向**（$\\dot{x}, \\dot{y}$ 必须沿轮子朝向，写出来是不可积的速度微分方程），却并没有把车焊死在某条轨道上！只要交替组合“前进/倒车 + 打方向盘”，就能把横向位移一步步“拼”出来。所以它减少了**瞬时速度自由度**，却**减不掉汽车最终能到达的位置坐标**——这就是**不完整约束**。',
        },
        {
          label: '解开 ② · 为什么冰屋顶小珠滑到约 48° 会突然“松手”飞出？（单面约束）',
          explanation: '因为冰面只能往外托举（支持力 $N \\ge 0$）、不能往里吸住小珠，它的限制是不等式 $r \\ge R$ 而非等式 $r = R$。滑到 $\\theta_c = \\arccos(2/3) \\approx 48.2^\\circ$ 时，重力沿径向的分量刚好全部拿去提供向心力，支持力跌到 $N = 0$，约束当场失效，小珠脱离球面飞向空中——这就是**单面约束**。',
        },
      ],
      bridgeToSection: '看清这两类“怪脾气”限制后，本节主线就一目了然了：先按四对标准把各种约束分清（完整/不完整、双面/单面、定常/非定常、几何/运动）；然后把那些真正**焊死位置等式的完整约束**一次性“吞掉”——就像摩天轮钢架把三维 $(x, y, z)$ 焊死在圆周上，只剩 1 个转角 $\\theta$ 一样——用最少的独立变量（**广义坐标** $q_1,\\dots,q_s$，自由度 $s = 3N - k$）甩掉所有冗余坐标。记住：刚才汽车那种不完整约束**不能**算进下面公式里的 $k$！',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：自由度与广义坐标',
      fullLatex: '\\textcolor{#4F6D9A}{s} = \\textcolor{#0F172A}{3N} - \\textcolor{#E11D48}{k}, \\qquad \\textcolor{#4F6D9A}{\\mathbf{r}_i} = \\mathbf{r}_i(\\textcolor{#0D9488}{q_1, q_2, \\dots, q_s}, \\textcolor{#D99B26}{t})',
      oneLineSummary: '真正独立的旋钮数 = 毫无束缚时的坐标总数 − 写死位置关系的等式条数。',
      parts: [
        {
          latex: '3N',
          color: '#0F172A',
          label: '自由放飞时的坐标数',
          plainMeaning: '空间里每个自由质点要 3 个数 $(x,y,z)$，$N$ 个质点共 $3N$ 个数（全在平面内运动则是 $2N$）。',
        },
        {
          latex: 'k',
          color: '#E11D48',
          label: '独立完整约束条数',
          plainMeaning: '每加一条独立完整约束（几何等式或可积微分约束，如杆长固定 $x^2+y^2=l^2$），就焊死 1 个旋钮。',
        },
        {
          latex: 'q_1, \\dots, q_s',
          color: '#0D9488',
          label: '广义坐标（独立旋钮）',
          plainMeaning: '完全不必是厘米或米！角度 $\\theta$、弧长 $s$，只要拧动它们能无遗漏地摆出系统一切姿势，就能当广义坐标。',
        },
        {
          latex: 't',
          color: '#D99B26',
          label: '显含时间（导轨自己在动）',
          plainMeaning: '如果斜面、圆环或电梯本身随时间移动，坐标换算公式里就会多出一个 $t$，这就是非定常约束。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-1',
        goal: '别背名词！先猜一猜，再按步骤在画布上亲眼抓住 3 类约束的脾气：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '小珠一直套在金色抛物线导轨上没脱轨——猜猜如果导轨本身左右晃动，在实验室拍长曝光照片，小珠的真实轨迹还会是一条抛物线吗？',
            actionLabel: '动手验证：晃动导轨 (A=0.85)',
            whatToWatch: '看左图：金色抛物线在左右摆动，蓝色实线是小珠在实验室留下的真实轨迹。把 A 拖回 0 对比一下两者的差别。',
            takeaway: '不会！导轨不动（定常）时轨迹死死贴在轨道上；导轨一动（非定常），真实轨迹像波浪一样“切穿”了每一瞬间的导轨——这也埋下了下一节“虚位移 ≠ 实位移”的伏笔！',
            preset: { modelId: 'model-5-1', tab: 'rheonomic', params: { ampA: 0.85, driveW: 2.3 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '把小球放在光滑球顶轻轻一碰，它沿着球面下滑。猜猜它会一直滚到赤道（90°）才掉下去，还是远远没到赤道就“腾空起飞”？',
            actionLabel: '动手验证：光滑球顶滑落',
            whatToWatch: '盯着右图蓝色支持力曲线 $N/mg$：看它在哪个角度（红点处）撞上 0 线并闯入红色失效区，同时看左图小球在红点处轨迹发生了什么变化。',
            takeaway: '才滑到 $\\theta_c = \\arccos(2/3) \\approx 48.2^\\circ$ 支持力就归零飞出去了！因为球面只能往外顶、不能往里吸（$r \\ge R$ 单面约束）；若换成穿在铁环上的珠子（双面约束），支持力能变负，就永远不会飞。',
            preset: { modelId: 'model-5-1', tab: 'unilateral', params: { v0: 0, R: 1.8, unilateralMode: true } },
          },
          {
            stepNumber: 3,
            predictPrompt: '直立硬币不准侧滑（只能沿轮面滚），按理说少了一个速度方向——那是不是桌面有些点它永远开不到？',
            actionLabel: '动手验证：3D 纯滚动硬币',
            whatToWatch: '看右图俯视图中金色允许滚动速度箭头 $v$ 与垂直于盘面的红色禁止侧滑箭头，再观察转向角 $\\theta$ 变化时硬币的轨迹覆盖范围。',
            takeaway: '它哪儿都能开到！“不打滑”写出来是两条速度微分关系 $\\dot{x} = R\\dot{\\phi}\\cos\\theta,\\; \\dot{y} = R\\dot{\\phi}\\sin\\theta$，积不出位置等式——它卡死了**瞬时速度自由度（只有 2 个）**，却没减少**位形坐标数（仍是 4 个）**。这就是不完整约束！',
            preset: { modelId: 'model-5-1', tab: 'nonholonomic', params: { spinRate: 1.6, steerRate: 0.55 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手起手式：选广义坐标的 3 步直觉检查',
      steps: [
        '先问自己：**如果把所有杆子、绳子、轨道全拆掉**，需要几个坐标才能定出每个物体的位置（平面质点 2 个，空间质点 3 个，平面刚体 3 个）？',
        '把真正**写死几何位置**的等式一条条数出来（$k$ 条），算出独立自由度 $s = 3N - k$。',
        '挑 $s$ 个最贴合自然运动的旋钮（转角 $\\theta$、沿斜面距离 $s$ 等），把直角坐标 $(x,y,z)$ 写成它们的函数。',
      ],
      limitSanityCheck: '费曼极限自检：把你选好的广义坐标逐个“拧一拧”——固定其余坐标只改某一个 $q_\\alpha$，系统能不能真的无冲突地动起来？如果动不了，说明这几个坐标之间还藏着没消干净的约束！',
      pitfallWarning: '留意边界：像“纯滚动不打滑”这种只限制速度方向的不完整约束，**不能**用来砍掉广义坐标个数；写位形时仍要保留全部坐标，再把速度条件单独附在旁边。',
    },
    feynmanDeepDive: {
      question: '等等——自然界微观上只有原子之间的电磁力，哪来什么“绝对刚性的杆子”和“绝对光滑的轨道”？我们是不是在作弊？',
      answer: '问到点子上了！真实世界里根本没有绝对刚体，一根钢杆其实是亿万个原子靠极硬的电磁弹簧拉在一起。如果小球试图把杆子拉长哪怕 $10^{-12}$ 米，原子弹簧就会爆发巨大的拉力把它拽回来。所谓“约束”，就是物理学家聪明地取了**“弹簧劲度系数 $k \\to \\infty$”的理想近似**——省去求解亿万个微观原子振动的噩梦，只留宏观几何形状。只要物体撞击剧烈到杆子真弯了或断了，这个近似就失效，我们得乖乖把弹性形变加回来！',
    },
    quizzes: [
      {
        id: 'q-5-1-1',
        question: '一个刚性双摆（两根轻杆连着两个小球，只在竖直平面内摆动），需要几个独立旋钮（自由度）就能完全确定它的姿势？',
        options: ['1 个（两个小球连在一起）', '4 个（两个小球各有 $x$ 和 $y$）', '2 个（两根杆与竖直线的夹角 $\\theta_1$ 和 $\\theta_2$）', '6 个（空间每个球 3 个坐标）'],
        correctIndex: 2,
        explanation: '平面里 2 个球原本有 $2 \\times 2 = 4$ 个坐标，两根刚性杆焊死了 $k = 2$ 个长度等式，所以只剩 $s = 4 - 2 = 2$ 个独立旋钮 $(\\theta_1, \\theta_2)$。',
      },
      {
        id: 'q-5-1-2',
        question: '水平桌面上直立无滑动滚动的硬币，其纯滚动条件为什么属于“不完整约束”？',
        options: ['因为硬币是圆形的', '因为硬币有可能会倒下', '因为无滑动条件只能写成不可积的速度微分关系，卡死瞬时侧滑却无法积分消去任何位置坐标', '因为桌面存在静摩擦力'],
        correctIndex: 2,
        explanation: '正中靶心！无滑动条件 $\\dot{x} - R\\dot{\\phi}\\cos\\theta = 0,\\; \\dot{y} - R\\dot{\\phi}\\sin\\theta = 0$ 是不可积的微分关系，它管住了每一瞬间的运动方向，却无法削减平面位置与朝向这 4 个位形坐标。',
      },
    ],
    feynmanTeachBack: {
      prompt: '试着合上公式，用两句大白话向没学过理论力学的朋友解释：什么是“广义坐标”？以及为什么“不打滑的汽车轮子”和“焊在圆环上的珠子”是本质不同的两种限制？',
      keyInsight: '广义坐标就是把所有死板限制消化后，描述物体姿势最少的那几个独立旋钮（如摩天轮只需一个角度）。焊在圆环上直接削减了你**能去的地方**（完整约束）；不打滑的轮子只限制你**此刻往哪滑**，但转几下方向盘依然能停进任何车位（不完整约束）。',
    },
  },

  '5.2': {
    sectionId: '5.2',
    feynmanHook: {
      badge: '费曼讲义 Vol. I Ch. 4 经典论证 · 可逆起重机',
      question: '如果有人宣称造出一台藏满齿轮连杆的“超级千斤顶”，放 1 斤砝码就能把 3 斤重物抬得比理想杠杆还高——你能不拆机箱，10 秒拆穿他吗？',
      setup: '机箱被焊死了，里面藏着上百根互相顶来顶去的钢梁和齿轮，你根本没法画受力图去算每一根杆的内力。在《费曼物理学讲义》第一卷第 4 章，费曼压根没动螺丝刀，只靠一个思想实验就在 10 秒内当场拆穿了骗局——猜猜他是怎么想的？',
      directAnswers: [
        {
          label: '解开 ① · 10 秒拆穿骗局（费曼可逆机归谬）',
          explanation: '只要先用这台“超级千斤顶”让 1 斤砝码下落把 3 斤重物抬得比理想杠杆更高，再把 3 斤重物放到普通理想杠杆上落回原位——由于它起步更高，放回原位时顺手就能把 1 斤砝码**抬到比起点更高的位置**，凭空净赚了高度差和能量（造出永动机）！既然自然界不允许永动机，只要无摩擦，压下手柄 10 厘米、汽车顶高 1 厘米，推力就铁定等于车重的 $1/10$。',
        },
        {
          label: '解开 ② · 为什么不用拆机箱算那一万根钢梁的内力？',
          explanation: '因为机箱里光滑接触面、刚性轻杆、不可伸长轻绳内部的约束力成对抵消或垂直于轨道，在一次微小试探挪动中**总虚功严格等于 $0$**（理想约束 $\\sum \\mathbf{N}_i \\cdot \\delta\\mathbf{r}_i \\equiv 0$）！只要按下“时间暂停键”假想挪动一毫米，黑箱里所有未知内力瞬间隐身，只剩外部已知主动力做功相互扯平。',
        },
      ],
      bridgeToSection: '这就是本节核心——**虚功原理** $\\delta W = \\sum \\mathbf{F}_i \\cdot \\delta\\mathbf{r}_i = 0$。下面我们先用下方公式分清“真实走出去的 $d\\mathbf{r}$”与“冻住时间挪动的虚位移 $\\delta\\mathbf{r}$”（亲眼破解移动光滑斜面支持力做实功却不做虚功的经典错觉），再学会绕开全部内力一步求平衡！',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：虚功原理为什么能绕开内力',
      fullLatex: '\\textcolor{#4F6D9A}{\\sum \\mathbf{N}_i \\cdot \\delta\\mathbf{r}_i \\equiv 0} \\;\\xrightarrow{\\text{静平衡}}\\; \\textcolor{#D99B26}{\\delta W} = \\sum \\textcolor{#0D9488}{\\mathbf{F}_i} \\cdot \\textcolor{#D99B26}{\\delta\\mathbf{r}_i} = \\sum \\textcolor{#0D9488}{Q_\\alpha} \\,\\textcolor{#D99B26}{\\delta q_\\alpha} = 0',
      oneLineSummary: '先确认黑箱无摩擦（约束反力虚功全为 0），那么静平衡就等价于：往任何允许方向试探挪一毫米，所有已知主动力做的总功刚好扯平。',
      parts: [
        {
          latex: '\\delta\\mathbf{r}_i',
          color: '#D99B26',
          label: '虚位移（冻住时间试探挪动）',
          plainMeaning: '假装时间静止（$\\delta t = 0$），沿着此刻轨道允许的方向，在脑海里试着把系统轻轻推一毫米。',
        },
        {
          latex: '\\mathbf{N}_i \\cdot \\delta\\mathbf{r}_i \\equiv 0',
          color: '#4F6D9A',
          label: '理想约束（黑箱不吞功也不造功）',
          plainMeaning: '光滑支持力垂直于冻结轨道，不可伸长轻绳两端的张力一正一负抵消，所以它们的虚功严格归零。',
        },
        {
          latex: '\\mathbf{F}_i',
          color: '#0D9488',
          label: '主动力（真正露在黑箱外的已知力）',
          plainMeaning: '重力、弹簧弹力、外加推拉力——方程里只留下这些已知量。',
        },
        {
          latex: 'Q_\\alpha = 0',
          color: '#0D9488',
          label: '广义力为零',
          plainMeaning: '因为各个独立旋钮 $\\delta q_\\alpha$ 可以单独拧动，总虚功永远为 0 就要求每个旋钮对应的广义推力各自归零。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-2-1',
        goal: '30 秒亲手破除理论力学头号直觉错觉：光滑斜面的支持力到底做不做功？',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '斜面静止不动时，滑块往下滑，支持力 $N$ 既垂直于真实轨迹又垂直于斜面——此时实功和虚功分别是多少？',
            actionLabel: '动手验证：斜面静止 (u = 0)',
            whatToWatch: '看左图蓝色实位移 $d\\mathbf{r}$ 与金色虚位移 $\\delta\\mathbf{r}$ 是否重合，再看右图两根做功柱子。',
            takeaway: '两根柱子全是 0！很多人正是因为高中只见过静止斜面，才误以为“光滑支持力永远不做功”。',
            preset: { modelId: 'model-5-2-1', tab: 'wedge', params: { uVel: 0, alphaDeg: 35, frozen: true, deltaS: 0.75 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '保持斜面绝对光滑，但用推土机推着斜面以 $u=1.8\\,\\text{m/s}$ 向右平移！猜猜此时支持力 $N$ 对滑块做不做**实功**？做不做**虚功**？',
            actionLabel: '动手验证：开动斜面 (u = 1.8)',
            whatToWatch: '对比左图蓝色箭头 $d\\mathbf{r}$ 与金色箭头 $\\delta\\mathbf{r}$ 和红色支持力 $N$ 的夹角，盯着右图红金两根柱子的剧烈反差！',
            takeaway: '蓝色实位移 $d\\mathbf{r}$ 被斜面拖着斜向右移，和支持力 $N$ 夹角小于 90°，红色实功柱子猛地蹿高！但因为虚位移 $\\delta\\mathbf{r}$ 按下了时间暂停键，永远贴着冻住的斜面，所以金色虚功死死钉在 0.000 J！',
            preset: { modelId: 'model-5-2-1', tab: 'wedge', params: { uVel: 1.8, alphaDeg: 35, frozen: true, deltaS: 0.75 } },
          },
          {
            stepNumber: 3,
            predictPrompt: '一根光滑直杆匀速甩着小珠转圈，杆子侧壁把小珠越甩越快——它显然在做正实功，那它的虚功呢？',
            actionLabel: '动手验证：切换旋转直杆',
            whatToWatch: '看红色推力 $N$ 与冻住直杆时的沿杆径向虚位移 $\\delta\\mathbf{r}$ 是否始终垂直，观察右图两柱对比。',
            takeaway: '一模一样！只要接触面光滑，冻住直杆时小珠只能沿杆滑，侧壁推力永远垂直于虚位移——实功疯狂做功，虚功永远是 0！',
            preset: { modelId: 'model-5-2-1', tab: 'rod', params: { omega: 1.6, frozen: true, deltaS: 0.75 } },
          },
        ],
      },
      {
        modelId: 'model-5-2-2',
        goal: '像费曼的黑箱千斤顶一样，不用画任何铰链内力图，凭虚功抵消找平衡：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '保持外拉力 $F = 27.3\\,\\text{N}$（对应的精确平衡角为 $36.0^\\circ$），却把铰接菱形故意拉宽到 $\\theta = 55^\\circ$，再试探微调张角 $\\delta\\theta$——猜猜此时重力与外拉力的总虚功还能归零吗？松手后机构能停住吗？',
            actionLabel: '动手验证：偏离平衡角 (θ=55°)',
            whatToWatch: '拖一下 $\\delta\\theta$ 滑块（正负方向都试试），看右图最右边那根“总虚功”柱子有没有归零。',
            takeaway: '总虚功 $\\delta W \\neq 0$（拉宽 $\\delta\\theta > 0$ 时 $\\delta W < 0$，反之收窄 $\\delta\\theta < 0$ 时 $\\delta W > 0$），说明机构往收窄方向挪一毫米就会释放能量，松手立刻向 $36.0^\\circ$ 平衡角回缩，绝不会停在 $55^\\circ$！',
            preset: { modelId: 'model-5-2-2', tab: 'rhombus', params: { thetaDeg: 55, loadP: 18, pullF: 27.3, deltaQ: 0.1 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '回到精确平衡角 $\\theta = 36.0^\\circ$ 时，重力和外拉力的虚功分别长什么样？',
            actionLabel: '动手验证：调至平衡构型',
            whatToWatch: '看右图各个主动力的虚功正负如何刚好抵消，让最右边那根“总虚功”柱子归零变青（$\\delta W = 0.00\\,\\text{J}$）。',
            takeaway: '全过程我们连一根菱形杆内部的拉压力都没算，只写了一行高度变化就秒算出平衡！',
            preset: { modelId: 'model-5-2-2', tab: 'rhombus', params: { thetaDeg: 36, loadP: 18, deltaQ: 0.1 } },
          },
          {
            stepNumber: 3,
            predictPrompt: '刚才我们千方百计把支持力消掉了；如果我反过来偏想知道小球对球面的压力多大，怎么把它请回来？',
            actionLabel: '动手验证：用未定乘数 λ 求支持力',
            whatToWatch: '看左图在 $\\theta = 30^\\circ$ 处故意允许沿径向挪开一小段 $\\delta r$，原本垂直的球面支持力红箭立刻做了功 $\\lambda\\,\\delta r$，右图同步标出该角度的支持力大小！',
            takeaway: '太机智了！不想求反力 → 用广义坐标自动消掉；偏想求反力 → 故意假想违反一下约束，挂个系数 $\\lambda$ 就是那个约束反力（这里沿用 §5.1 例题 5.1 下滑工况将向心惯性力一并计入，下一节 §5.3 学完达朗贝尔-拉格朗日方程即可严谨导出 $3\\cos\\theta - 2$ 动力学公式）！',
            preset: { modelId: 'model-5-2-2', tab: 'multiplier', params: { sphThetaDeg: 30, sphV0: 0, deltaR: 0.25 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手推一遍：用虚功原理找平衡的 4 步直觉流',
      steps: [
        '选定最顺手的独立旋钮（如菱形张角 $\\theta$），明确画好坐标轴正方向。',
        '把黑箱里的铰链力、光滑支持力、不可伸长轻绳张力**统统无视**，只盯住外面的主动力（重力、弹簧、外拉力）。',
        '写出每个主动力作用点沿受力方向的坐标（如 $y_G(\\theta), x_B(\\theta)$），像求微分一样写出微小挪动 $\\delta y_G, \\delta x_B$。',
        '列出总虚功 $\\delta W = \\sum F_i \\delta x_i = 0$，提出公因子 $\\delta\\theta$，括号归零即为平衡条件！',
      ],
      limitSanityCheck: '费曼极限自检：算完平衡公式后，试着把角度推向极端（如 $\\theta \\to 0^\\circ$ 或 $\\theta \\to 90^\\circ$），看看所需的拉力是不是合理地趋于无穷大或 0——10 秒就能抓出正负号和 $\\sin/\\cos$ 笔误！',
      pitfallWarning: '唯一容易翻车的是正负号：重力朝下，若 $y$ 轴向上，则重心升高 $\\delta y > 0$ 时重力做负功 $-mg\\,\\delta y$；别死背符号，直接问自己“挪动时力是帮着推还是拖后腿？”',
    },
    feynmanDeepDive: {
      question: '现实世界里哪有完全没有摩擦的机器？既然有摩擦，虚功原理是不是纸上谈兵？',
      answer: '完全不是！费曼在讲可逆机器时非常诚实：真实机器确实有摩擦，所以你实际需要的推力总会比理想值大一点点。但这恰恰说明虚功原理的价值——它先给你画出**绝对不可能超越的物理极限**（就像热力学卡诺效率）；更棒的是，只要你把已知的滑动摩擦力 $f = \\mu N$ 当成**普通主动力**也写进 $\\delta W$ 里，虚功原理照样精确成立！它不是忽略摩擦，而是把“你关心且知道规律的力”和“纯几何死板反力”干净分开。',
    },
    quizzes: [
      {
        id: 'q-5-2-1',
        question: '向右下方倾斜的光滑斜面正被水平向右推动，滑块沿斜面滑下。关于斜面支持力 $\\mathbf{N}$ 做功的说法，哪个对？',
        options: ['支持力既不做实功，也不做虚功', '支持力做虚功（不为 0），但实功恒为 0', '因为斜面在动，所以不再是理想约束', '支持力做实功（不为 0），但虚功恒为 0'],
        correctIndex: 3,
        explanation: '完全通透！冻住时间（$\\delta t=0$）时 $\\delta\\mathbf{r}$ 沿斜面切向，与 $\\mathbf{N}$ 垂直，所以虚功恒为 0；但真实运动里斜面把滑块一起往右推，故实功 $\\mathbf{N}\\cdot d\\mathbf{r} \\neq 0$。',
      },
      {
        id: 'q-5-2-2',
        question: '光滑双斜面（左倾角 $30^\\circ$、右倾角 $60^\\circ$）上用不可伸长轻绳连着质量分别为 $m_1$ 和 $m_2$ 的两滑块，用虚功原理求平衡条件时要算绳子张力 $T$ 吗？',
        options: ['不用算！绳不可伸长，一端进 $\\delta s$ 另一端退 $\\delta s$，两端张力虚功刚好正负抵消', '必须算，要先隔离两滑块消元', '只有 $m_1 = m_2$ 时才不用算', '要把张力当主动力写进去'],
        correctIndex: 0,
        explanation: '正是费曼黑箱的精髓！不可伸长轻绳属于理想约束，无论倾角与质量如何，两头拉力做的虚功 $+T\\delta s - T\\delta s \\equiv 0$，直接跳过即可。',
      },
    ],
    feynmanTeachBack: {
      prompt: '试着向朋友讲明白两件事：① 为什么斜面在水平移动时，支持力明明把滑块推快了（做了实功），我们却依然可以说它的“虚功为零”？② 为什么无摩擦连杆黑箱里藏着上百个内力，求平衡时却可以一根都不画？',
      keyInsight: '① “实功”看的是时间流逝后物体真实飞向哪里（斜面跟着右移，支持力与实位移 $d\\mathbf{r}$ 不垂直，当然做实功）；而“虚位移 $\\delta\\mathbf{r}$”是先按下时间暂停键（$\\delta t = 0$）把斜面冻住再沿轨道试探挪动，支持力与 $\\delta\\mathbf{r}$ 严格垂直，所以虚功恒为 0。② 无摩擦铰链、刚性轻杆、不可伸长轻绳构成理想约束，内部反力成对抵消或垂直于虚位移，总虚功 $\\sum \\mathbf{N}_i\\cdot\\delta\\mathbf{r}_i \\equiv 0$，因此方程里只留下已知主动力！',
    },
  },

  '5.3': {
    sectionId: '5.3',
    feynmanHook: {
      badge: '费曼讲义 Vol. I Ch. 4 经典比喻 · 丹尼斯的 28 块积木',
      question: '把一颗小珠穿在光滑圆环上，再用电机带着圆环绕竖直轴匀速旋转——明明没有一丝摩擦，为什么小珠的机械能 $E = T + V$ 却像过山车一样忽大忽小？',
      setup: '高中物理说“光滑轨道支持力不做功，机械能一定守恒”。可在这个没有一点摩擦的旋转圆环里，机械能却剧烈波动！费曼讲过淘气鬼“丹尼斯与 28 块积木”的故事：积木总数变了，一定是因为有人偷偷开窗往外扔或往里塞。这里到底是谁在偷偷给小珠塞能量？机械能不守恒了，难道就彻底没有守恒量了吗？',
      directAnswers: [
        {
          label: '解开 ① · 是谁偷改了机械能 $E = T + V$？',
          explanation: '是**电机通过圆环侧壁的支持力**！因为圆环自己在旋转（非定常约束），光滑支持力虽然垂直于“冻住的圆环”（虚功为 $0$），却**不垂直于小珠相对静止地面的真实速度**，所以一直在对小珠做正负**实功**——就像有人不断往房间里塞积木又拿走积木，机械能 $E = T + V$ 自然忽大忽小。',
        },
        {
          label: '解开 ② · 机械能丢了，什么隐藏总账纹丝不动？',
          explanation: '把视角换成拉格朗日量 $L = T - V$ 后，你会发现 $L$ 虽然含有转速 $\\omega$，但表达式里**不显含时间 $t$**（时间平移对称）。拉格朗日体系立刻帮你抓出一笔隐藏总账——**广义能量（雅可比积分）** $h = T_2 - T_0 + V$：扣掉旋转带来的离心势能项后，它严格守恒、纹丝不动！',
        },
      ],
      bridgeToSection: '这一幕正是本节 **拉格朗日方程** 的真正威力：不用在旋转圆环里痛苦分解支持力、向心力和科里奥利力，只要站在惯性系写出标量账本 $L = T - V$，套进下方统一公式就能在任意广义坐标下直接吐出运动方程；而且扫一眼“$L$ 里缺了哪个坐标或时间 $t$”，就能一秒白捡守恒量！',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：它其实就是脱掉坐标系枷锁的 F = ma',
      fullLatex: '\\frac{d}{dt}\\!\\left(\\textcolor{#4F6D9A}{\\frac{\\partial L}{\\partial \\dot{q}_\\alpha}}\\right) - \\textcolor{#0D9488}{\\frac{\\partial L}{\\partial q_\\alpha}} = 0, \\qquad \\textcolor{#D99B26}{L = T - V}',
      oneLineSummary: '左边是“广义动量的变化率”（升级版 $dp/dt$），把右边移过去就是“广义力（含几何惯性项）”。',
      parts: [
        {
          latex: 'L = T - V',
          color: '#D99B26',
          label: '拉格朗日量（标量账本）',
          plainMeaning: '惯性系下的总动能 $T$ 减去总势能 $V$。注意它只是一个数字，没有箭头方向，写起来比矢量轻松十倍。',
        },
        {
          latex: 'p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}',
          color: '#4F6D9A',
          label: '广义动量',
          plainMeaning: '对广义速度求偏导：直线运动时它就是普通动量 $m\\dot{x}$；转动时它自动变成角动量 $mr^2\\dot{\\phi}$！',
          newtonAnalogy: '退化到 1D 直线就是 $p = mv$',
        },
        {
          latex: '\\frac{\\partial L}{\\partial q_\\alpha}',
          color: '#0D9488',
          label: '广义力（含几何惯性项）',
          plainMeaning: '合写了保守力 $-\\frac{\\partial V}{\\partial q_\\alpha}$ 与弯曲坐标下的几何惯性项 $+\\frac{\\partial T}{\\partial q_\\alpha}$（如极坐标离心项）。若 $L$ 压根不依赖 $q_\\alpha$（平移或旋转对称），此项归零 → $p_\\alpha$ 守恒！',
          newtonAnalogy: '直角坐标保守场下退化为 $F = -dV/dx$',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-3-1',
        goal: '通过 3 个让人拍案叫绝的动力学实验，把循环积分、h ≠ E 与分岔一次看透：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '滑块从光滑斜面滑下时，斜面会被反推着往左退——滑块和斜面各自水平动量都在剧烈变，为什么总动量像拿尺子画出来一样平？',
            actionLabel: '动手验证：打开可动斜面',
            whatToWatch: '盯着右图：蓝线（斜面动量）和青线（滑块动量）一正一负反向拉扯，再看水平拉直的金色总动量 $p_X$。',
            takeaway: '把整个桌面左右平移 1 米，物理规律一模一样，所以 $L$ 里根本不出现斜面位置 $X$！这种“空间平移对称”立刻免费送你一条守恒律：$p_X = \\text{const}$。',
            preset: { modelId: 'model-5-3-1', tab: 'wedge', params: { massRatio: 2.0, wedgeAlphaDeg: 35, initVx: 0.4 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '光滑竖直圆环被电机带着匀速转动——猜猜小珠滑动时，红线（机械能 $E=T+V$）和金线（广义能量 $h$）哪条是水平直线，哪条会上下起伏？',
            actionLabel: '动手验证：旋转圆环 h vs E',
            whatToWatch: '盯着右图实时曲线！观察红线 $E$ 为什么随小珠高度起起伏伏，而金线 $h$ 却纹丝不动。',
            takeaway: '机械能 $E$ 波动是因为电机正通过光滑圆环不停对小珠做正负实功（就像丹尼斯开着窗往外扔积木又捡回来）！但因为 $L$ 不显含时间 $t$，扣除旋转势能后的广义能量 $h = T_2 - T_0 + V$ 严格守恒！',
            preset: { modelId: 'model-5-3-1', tab: 'hoop', params: { omega: 4.5, theta0: 0.45, rightMode: 'energy' } },
          },
          {
            stepNumber: 3,
            predictPrompt: '圆环不转时，小珠最安稳地待在最底部 $\\theta=0$。猜猜如果你把圆环越转越快，超过临界转速 $\\omega_c = \\sqrt{g/R} \\approx 3.13$ 时，小珠还能安稳待在最底部吗？',
            actionLabel: '动手验证：跨过 ωc 看势能分岔',
            whatToWatch: '把 $\\omega$ 在 2.0 和 4.5 之间来回拖，盯着右图 $\\theta=0$ 处曲线怎样从“凹谷底”突然鼓成“凸山顶”，两侧裂出两个新的绿色稳定坑！',
            takeaway: '离心效应把最低点推成了不稳定山顶！只要轻轻一碰，小珠就会滚进左右两侧对称的稳定平衡角 $\\cos\\theta_0 = g/(R\\omega^2)$——这就是物理学里大名鼎鼎的自发对称性破缺（叉式分岔）！',
            preset: { modelId: 'model-5-3-1', tab: 'hoop', params: { omega: 4.5, theta0: 0.45, rightMode: 'veff' } },
          },
        ],
      },
      {
        modelId: 'model-5-3-2',
        goal: '看懂“锤子一瞬间敲下去”的冲击拉格朗日方程：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '两根铰接细杆静止在光滑桌面，锤子只敲左杆端点 A（根本没碰到右杆 BC）——猜猜敲下去的瞬间，右杆是跟着往同一方向转，还是朝反方向弹开？',
            actionLabel: '动手验证：在 A 端施加水平向左冲击',
            whatToWatch: '点击「施加瞬时冲击」，看两根杆瞬间怎么甩动，再看右图柱状图里 $\\omega_1^+$ 与 $\\omega_2^+$ 的正负号！',
            takeaway: '左杆逆时针甩动（$\\omega_1^+ = +7.64\\,\\text{rad/s}$），没被锤子碰到的右杆居然顺时针反向弹开了（$\\omega_2^+ = -2.55\\,\\text{rad/s}$）！我们连铰链 B 那一瞬间有多大撞击力都没求，冲击拉格朗日方程 $\\Delta p = Q^*$ 靠动能交叉项直接把速度跃变算出来了。',
            preset: { modelId: 'model-5-3-2', params: { alphaDeg: 90, impulseAngleDeg: 180, impulseMag: 3.0, trigger: true } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手推一遍：用拉格朗日方程解题的 4 步直觉流',
      steps: [
        '**先选最省事的广义坐标** $q_1, \\dots, q_s$（把所有死板几何限制吞掉）。',
        '**站回地面（惯性系）算速度**：写出每个质点在惯性系里的 $(x, y, z)$，求导得绝对速度，写出动能 $T$ 与势能 $V$，拼出 $L = T - V$。',
        '**先扫一眼对称性白捡守恒量**：$L$ 里缺了哪个 $q$？立刻写 $p_q = \\text{const}$；$L$ 里没显含 $t$？立刻写 $h = \\text{const}$！',
        '**套入求导机器**：算 $\\frac{\\partial L}{\\partial \\dot{q}}$，再对 $t$ 求导，减去 $\\frac{\\partial L}{\\partial q} = 0$，方程直接到手。',
      ],
      limitSanityCheck: '费曼极限自检：推出可动斜面加速度后，把斜面质量 $M \\to \\infty$（变成焊死在地面上的固定斜面），看看你的公式是不是立刻退化成 $\\ddot{X} \\to 0$ 与高中熟悉的沿斜面加速度 $\\ddot{s} \\to g\\sin\\alpha$！若退化不回去，肯定漏了交叉项或正负号。',
      pitfallWarning: '90% 的失手都发生在第 2 步：圆环在转、斜面在滑时，**动能里的速度必须是相对静止地面的绝对速度**（别漏了牵连速度 $R\\omega\\sin\\theta$ 或 $\\dot{X}$）！',
    },
    feynmanDeepDive: {
      question: '拉格朗日量永远都等于“动能减势能 ($T - V$)”吗？有没有例外？',
      answer: '非常敏锐！费曼在《讲义》第二卷第 19 章特地敲过黑板：**$L = T - V$ 只是非相对论低速世界的特例！** 如果粒子高速飞驰接近光速，拉格朗日量不再是 $T - V$，而是 $L = -m_0 c^2\\sqrt{1 - v^2/c^2} - e(\\varphi - \\mathbf{v}\\cdot\\mathbf{A})$——第一项甚至不是相对论动能！费曼幽默地说：在更深层的物理里，并没有一条天条规定 $L$ 必须长成 $T-V$；物理学家靠试错、对称性和实验检验，去寻找那个能正确生出自然界运动方程的拉格朗日量。',
    },
    quizzes: [
      {
        id: 'q-5-3-1',
        question: '一个系统的拉格朗日量是 $L = \\frac{1}{2}m(\\dot{r}^2 + r^2\\dot{\\phi}^2) - V(r)$，不用解方程，你能一眼看出什么量一定守恒？',
        options: ['径向动量 $p_r = m\\dot{r}$ 守恒', '因为 $L$ 不含 $r$，位置守恒', '看不出任何守恒量', '因为 $L$ 不含角度 $\\phi$（旋转对称），广义角动量 $p_\\phi = mr^2\\dot{\\phi}$ 严格守恒'],
        correctIndex: 3,
        explanation: '漂亮！把系统整体转一个角度 $\\phi$，$L$ 纹丝不动（旋转对称性），于是 $\\frac{\\partial L}{\\partial \\phi} = 0$ 直接送你角动量守恒！',
      },
      {
        id: 'q-5-3-2',
        question: '小珠在绕竖直轴匀速旋转的光滑圆环上滑动，为什么它的机械能 $E = T + V$ 不守恒，而广义能量 $h$ 守恒？',
        options: ['因为电机通过非定常约束反力持续做实功让 $E$ 波动；但 $L$ 不显含时间 $t$，故雅可比积分 $h$ 严格守恒', '因为圆环存在隐形摩擦', '只有转速很快时 $E$ 才不守恒', '其实 $E$ 和 $h$ 都守恒'],
        correctIndex: 0,
        explanation: '完美区分了“积木有没有进出房间”！非定常约束反力做实功导致 $E$ 增减，而 $\\partial L/\\partial t = 0$ 保证了广义能量 $h = T_2 - T_0 + V$ 纹丝不动。',
      },
    ],
    feynmanTeachBack: {
      prompt: '合上公式，试着给朋友讲清楚两件事：① 为什么“拉格朗日量里缺了一个坐标字母”就意味着对应广义动量守恒？② 匀速旋转的光滑圆环里，为什么机械能 $E = T + V$ 忽大忽小，而广义能量 $h$ 却纹丝不动？',
      keyInsight: '① $L$ 里没出现某个坐标（比如水平位置 $X$ 或转角 $\\phi$），物理上代表系统沿该方向具有平移或旋转对称性，没有偏心驱动力（$\\partial L/\\partial q = 0$），所以对应的广义动量自然守恒。② 旋转圆环属于非定常约束，电机通过光滑支持力持续对小珠做正负实功导致机械能 $E$ 波动；但因 $L$ 不显含时间 $t$（$\\partial L/\\partial t = 0$），扣除旋转离心项后的广义能量（雅可比积分）$h = T_2 - T_0 + V$ 严格守恒！',
    },
  },

  '5.4': {
    sectionId: '5.4',
    feynmanHook: {
      badge: '费曼讲义 Vol. I Ch. 49 经典现象 · 耦合单摆与拍频',
      question: '把两只一模一样的单摆用一根极软的弹簧连起来，只拉动左边那一只再松手——为什么左摆会越晃越小直到几乎彻底停住，把能量像传球一样全部交给右摆？',
      setup: '两个单摆之间只隔着一根很软的小弹簧，并没有什么智能开关在数圈数。可松手之后，左摆的能量竟然一点点“流干”停在最低点，右摆同时荡到最高，过一会儿又原封不动传回左边。这背后真有什么神秘的“能量传球机制”吗？',
      directAnswers: [
        {
          label: '谜底直解 · 根本没人“传球”，只是两个纯音符同时在响',
          explanation: '这套双摆天生只有两种互不干扰的纯摆法（**简正模式**）：① 两摆**同向同步摆**（弹簧不形变，频率较慢 $\\omega_1$）；② 两摆**反向镜像摆**（弹簧被拉扯，频率稍快 $\\omega_2$）。当你“只拉左摆、右摆不动”松手时，几何上恰好等于**同时敲响了“半个同向模式 + 半个反向模式”**。',
        },
        {
          label: '为什么左摆会停住、能量全跑到右摆？',
          explanation: '刚开始，两个模式在左边同相相加（振幅最大）、在右边反向抵消（静止）；因为 $\\omega_2$ 比 $\\omega_1$ 略快一点，经过半个拍频周期，快的那个多走了半圈——相位彻底翻面，变成**左边反向抵消停住、右边同相相加荡到最高**！就像钢琴同时按下相邻两键听出“一鼓一瘪”的拍频，背后两个纯音符其实各自等幅振动、从未互相传球。',
        },
      ],
      bridgeToSection: '这就是本节 **小振动与简正坐标** 的核心威力：无论多少个耦合振子（双摆、桥梁、$\\text{CO}_2$ 分子）晃得多眼花缭乱，只要在稳定势能谷底附近展开成二次型，解出下方久期方程 $\\det(V - \\omega^2 T) = 0$，就能把纠缠的复杂运动彻底拆成一组互不打架的独立“纯音符” $Q_k$！',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：把纠缠的振子拆成独立纯音符',
      fullLatex: '\\det\\!\\big(\\textcolor{#4F6D9A}{V_{\\alpha\\beta}} - \\textcolor{#D99B26}{\\omega^2}\\,\\textcolor{#0D9488}{T_{\\alpha\\beta}}\\big) = 0 \\quad\\Longrightarrow\\quad L = \\frac{1}{2}\\sum_{k=1}^s \\big(\\dot{Q}_k^2 - \\textcolor{#D99B26}{\\omega_k^2} Q_k^2\\big)',
      oneLineSummary: '求特征频率就是找系统天生爱振动的“纯音调 $\\omega_k$”；换用简正坐标 $Q_k$ 后，所有交叉拉扯彻底消失，变成各自独立的单弹簧！',
      parts: [
        {
          latex: 'V_{\\alpha\\beta}',
          color: '#4F6D9A',
          label: '刚度矩阵（势能碗的弯曲度）',
          plainMeaning: '势能在平衡点附近的二阶导数矩阵，衡量往每个方向偏一点时“拉回来的劲有多硬”。正定 = 四面八方都是上坡（碗底）！',
          newtonAnalogy: '1D 时就是弹簧劲度系数 $k$',
        },
        {
          latex: 'T_{\\alpha\\beta}',
          color: '#0D9488',
          label: '质量矩阵（惯量矩阵）',
          plainMeaning: '动能二次型里的系数矩阵，衡量系统各个自由度的惯性有多沉。',
          newtonAnalogy: '1D 时就是质量 $m$',
        },
        {
          latex: '\\omega_k',
          color: '#D99B26',
          label: '本征频率（天然纯音调）',
          plainMeaning: '所有质点以同一节拍同步简谐振动时的固有频率，就是多自由度版的 $\\omega = \\sqrt{k/m}$。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-4-1',
        goal: '不用背正定矩阵定理！旋转 3D 地形，亲眼看懂什么叫“最狡猾的马鞍点”：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '小球放在椭圆形碗底，无论朝哪个方向轻轻一推，它能跑出这个碗吗？',
            actionLabel: '动手验证：查看稳定椭圆盆',
            whatToWatch: '观察左图 3D 碗面与右图闭合的等势椭圆圈，以及下方海森行列式 $\\det(V) > 0$。',
            takeaway: '对二次势能，海森矩阵正定（$V_{11}>0$ 且 $\\det V > 0$）保证势能取严格极小值，平衡必然稳定，小球永远被锁在碗底打转。',
            preset: { modelId: 'model-5-4-1', tab: 'elliptic', params: { sliceC: 0.55 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '如果只沿着 $q_1$ 方向检查，发现二阶导 $V_{11} > 0$（往上弯的谷底），你敢断定原点是稳定的吗？',
            actionLabel: '动手验证：切到 3D 马鞍面',
            whatToWatch: '看左图：沿着 $q_1$ 确实是谷底，可转个视角沿 $q_2$ 却是陡峭下坡！看小球怎么先滑近原点、随即顺着下坡一路飞走。',
            takeaway: '千万别只查一个方向！只要存在哪怕一条下坡漏口（$\\det V < 0$），微扰就会沿那条方向指数逃逸——这就是为什么二维必须看整个海森矩阵的正定性。',
            preset: { modelId: 'model-5-4-1', tab: 'saddle', params: { sliceC: 0.2 } },
          },
        ],
      },
      {
        modelId: 'model-5-4-2',
        goal: '亲自拨动耦合双摆，看穿费曼讲的“纯音符”和“能量传球”：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '把两个一样的单摆朝**同一边**拉开同样角度再松手，猜猜中间那根弹簧会拉伸还是压缩？频率会比单个单摆快吗？',
            actionLabel: '动手验证：激发纯对称模式',
            whatToWatch: '看左上角双摆之间弹簧的长度变没变，再看右下角频谱图亮起了几根竖线。',
            takeaway: '弹簧压根没形变，跟剪断了一样！所以频率精准等于单摆固有频率 $\\omega_1 = \\sqrt{g/l}$，频谱上只亮起一根金色纯音线！',
            preset: { modelId: 'model-5-4-2', tab: 'pendulums', params: { mode: 'sym', kPrime: 0.6 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '如果把两摆像照镜子一样**反向拉开**再松手，中间弹簧会被狠狠拉扯——猜猜它振得比刚才快还是慢？',
            actionLabel: '动手验证：激发纯反对称模式',
            whatToWatch: '对比摆动节奏与右下角红色谱线 $\\omega_2$ 的位置，试着拖动弹簧刚度 $k\'$ 看两根谱线怎么分开。',
            takeaway: '弹簧给了额外的回复力，频率立刻飙升到 $\\omega_2 = \\sqrt{g/l + 2k\'/m}$！弹簧越硬，红金两根谱线劈得越开。',
            preset: { modelId: 'model-5-4-2', tab: 'pendulums', params: { mode: 'antisym', kPrime: 0.6 } },
          },
          {
            stepNumber: 3,
            predictPrompt: '只拉开左摆、右摆不动再松手：左下角左右两摆在拼命互相“传球”，猜猜右上角的简正坐标 $Q_1(t), Q_2(t)$ 也在互相传球吗？',
            actionLabel: '动手验证：观察弱耦合拍频',
            whatToWatch: '同时盯住左下角（蓝绿波形一涨一落像传球）和右上角（金红波形 $Q_1, Q_2$ 的振幅变没变）！',
            takeaway: '震撼吧！右上角 $Q_1$ 和 $Q_2$ 压根没传球，各自是等幅纯正弦波！只拉左摆恰好是“半个对称模式 + 半个反对称模式”；因为两频率很近，相位一会儿同向相加（能量全在左摆）、一会儿反向抵消（左摆停住，能量全跑到右摆）！',
            preset: { modelId: 'model-5-4-2', tab: 'pendulums', params: { mode: 'beat', kPrime: 0.32 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手推一遍：求本征频率与简正模式的 4 步直觉流',
      steps: [
        '先解 $\\frac{\\partial V}{\\partial q_\\alpha} = 0$ 找到静止谷底 $q_0$，把坐标原点挪到谷底（设微小偏离 $\\eta_\\alpha = q_\\alpha - q_{0\\alpha}$）。',
        '保留到二次项写出 $T \\approx \\frac{1}{2}\\sum T_{\\alpha\\beta}\\dot{\\eta}_\\alpha\\dot{\\eta}_\\beta$ 与 $V \\approx \\frac{1}{2}\\sum V_{\\alpha\\beta}\\eta_\\alpha\\eta_\\beta$，读出对称矩阵 $T$、$V$。',
        '解久期方程 $\\det(V - \\omega^2 T) = 0$，拿出一组本征频率 $\\omega_1, \\omega_2, \\dots$。',
        '把每个 $\\omega_k^2$ 代回 $(V - \\omega_k^2 T)\\mathbf{A}^{(k)} = 0$，算出各振子的振幅比，你就看到了每种纯音符的“摆动姿势”！',
      ],
      limitSanityCheck: '费曼极限自检：把耦合弹簧劲度系数设成 $k\' \\to 0$（剪断耦合弹簧），看看你算出的两个本征频率是不是都乖乖退回单个独立振子的频率！同时检查有没有漏掉零频平动模（如 $\\text{CO}_2$ 自由分子）。',
      pitfallWarning: '写对称矩阵时最容易差一个 2 倍：因为标准二次型外面已有 $\\frac{1}{2}$，展开后为 $V = \\frac{1}{2}V_{11}x_1^2 + V_{12}x_1x_2 + \\frac{1}{2}V_{22}x_2^2$——所以若 $V$ 中直接出现 $-k\' x_1 x_2$，非对角元就是 $V_{12} = V_{21} = \\frac{\\partial^2 V}{\\partial x_1\\partial x_2} = -k\'$（别多除一次 2）；只有先提出公因子 $\\frac{1}{2}$ 后，括号里的交叉项系数才平分给 $V_{12}$ 与 $V_{21}$！',
    },
    feynmanDeepDive: {
      question: '我们凭什么把势能泰勒展开时，理直气壮地把三次、四次高阶项全扔掉？如果某个谷底二阶导刚好等于 0 怎么办？',
      answer: '只要偏离 $\\eta$ 足够小（比如 $0.01$），它的平方 $\\eta^2 = 10^{-4}$ 比立方 $\\eta^3 = 10^{-6}$ 大整整 100 倍，所以几乎所有光滑谷底放大看都像一个二次抛物碗！但费曼永远提醒你检查特例：如果势能是 $V(x) = x^4$，在 $x=0$ 处一阶导、二阶导全是 0，此时二次近似完全失效——物体虽然依然稳定且作周期振荡，但振动频率会随振幅变化，不再是等周期的简谐波（而在多自由度耦合或受周期外力驱动的强非线性系统中，还可能进一步出现混沌）。',
    },
    quizzes: [
      {
        id: 'q-5-4-1',
        question: '两只相同的单摆由一根轻弹簧相连，如果同时把两摆朝**相同方向**拉开相同小角度再松手，摆动频率与单个独立单摆比如何？',
        options: ['完全相同，因为弹簧长度始终不变，没有产生弹力', '变快，因为有弹簧拉着', '变慢，因为要拖着弹簧', '会出现剧烈能量传球'],
        correctIndex: 0,
        explanation: '直觉满分！同向同步摆动时中间弹簧始终保持原长，跟没有一样，所以对称简正频率严格等于 $\\omega_1 = \\sqrt{g/l}$。',
      },
      {
        id: 'q-5-4-2',
        question: '对称线性三原子分子（如 $\\text{CO}_2$）沿轴向有 3 个原子（3 个自由度），为什么真正来回振动的非零频率只有 2 个？',
        options: ['因为中间碳原子永远不动', '因为第 3 个本征频率 $\\omega_0 = 0$，对应整个分子作为整体一起匀速平移', '因为两个氧原子完全一样', '因为矩阵少算了一个根'],
        correctIndex: 1,
        explanation: '一针见血！分子在空间自由漂浮，整体平移不改变弹簧势能，所以必有一个 $\\omega_0 = 0$ 的刚体平动模。',
      },
    ],
    feynmanTeachBack: {
      prompt: '合上公式，试着给朋友讲清楚：耦合双摆里明明看到“左摆停住、能量全跑去右摆”，为什么物理学家说这背后压根没有什么“能量传球机制”，只是两个纯音符叠加？',
      keyInsight: '只拉左摆其实同时敲响了“同向摆”和“反向摆”两个纯模式。因为弹簧很软，这两个纯音调频率只差一点点：一开始它俩在左摆处同相叠加、在右摆处反向抵消；过半个拍频周期，快的那一个多走了半圈，变成左摆抵消停住、右摆同相叠加——能量看起来就像在两摆间来回传球！',
    },
  },

  '5.5': {
    sectionId: '5.5',
    feynmanHook: {
      badge: '费曼讲义 Vol. I Ch. 2 视角 · 退后十步看清整盘棋',
      question: '牛顿和拉格朗日方程明明已经能算出下一秒的位置了，物理学家干嘛还多此一举，费劲把“速度 $\\dot{q}$”换成“动量 $p$”，再把一个二阶方程拆成两倍数量的一阶方程？',
      setup: '对很多初学者来说，刚学会拉格朗日方程，突然又要做一遍“勒让德变换”、消掉所有 $\\dot{q}$ 凑出哈密顿量 $H(q, p)$，看起来像在把简单问题搞复杂。如果只为算一道滑块加速度题，这番折腾到底图什么？',
      directAnswers: [
        {
          label: '图什么 ① · 把轨迹变成一眼看穿命运的“相空间水流图”',
          explanation: '在拉格朗日的二阶方程里，只看当前位置 $q$ 看不出下一秒往哪走；但把 $(q, \\dot{q})$ 换成地位完全平等的 $(q, p)$ 后，每个点都唯一对应一支一阶流速箭头 $(\\dot{q}, \\dot{p})$，整个力学世界变成了一张**水流永不相交的地图（相空间）**——不用解复杂方程，瞄一眼地形图就能看穿单摆是在“鱼眼”里往复摆动，还是冲破分界线整周翻转。',
        },
        {
          label: '图什么 ② · 推开统计物理与量子力学大门的通行证',
          explanation: '换成 $(q, p)$ 后会涌现拉格朗日坐标里看不见的深层对称：相空间水流像不可压缩液体一样**保持面积守恒**（刘维尔定理，热力学与统计物理的基石）；更重要的是，量子力学的薛定谔方程与海森堡对易关系直接吃进的正是哈密顿量 $\\hat{H}(q, p)$，根本不认拉格朗日速度 $\\dot{q}$！',
        },
      ],
      bridgeToSection: '下面我们就从最直观的几何切线画面拆解**勒让德变换**（看懂下方 $H = p\\dot{q} - L$ 为什么长这样），再亲自在单摆与双势阱的**相空间水流图**上点击撒点，感受这种全局视角有多锋利！',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：相空间的对称水流箭头',
      fullLatex: '\\textcolor{#D99B26}{H(q,p)} = \\textcolor{#0D9488}{p}\\dot{q} - \\textcolor{#4F6D9A}{L}, \\qquad \\dot{q} = \\textcolor{#4F6D9A}{+\\frac{\\partial H}{\\partial p}}, \\quad \\dot{p} = \\textcolor{#E11D48}{-\\frac{\\partial H}{\\partial q}}',
      oneLineSummary: '先消掉速度 $\\dot{q}$ 得到能量地形 $H(q,p)$，再分别对 $p$ 和 $q$ 求偏导（一正一负），直接画出相空间每一点的水流箭头 $(\\dot{q}, \\dot{p})$。',
      parts: [
        {
          latex: 'p = \\frac{\\partial L}{\\partial \\dot{q}}',
          color: '#0D9488',
          label: '正则动量（切线斜率）',
          plainMeaning: '在 $L(\\dot{q})$ 曲线上某点的切线斜率就是动量 $p$；用它把速度 $\\dot{q}$ 反解成 $p$ 的函数。',
        },
        {
          latex: 'H(q, p)',
          color: '#D99B26',
          label: '哈密顿量（切线负截距）',
          plainMeaning: '对常见的静止约束保守系统，它的数值就是总机械能 $T + V$，只不过必须彻底写成 $(q, p)$ 的函数！',
        },
        {
          latex: '(\\dot{q}, \\dot{p})',
          color: '#4F6D9A',
          label: '相空间流速矢量',
          plainMeaning: '这一正一负刚好保证流速矢量永远垂直于梯度 $\\nabla H$——当 $H$ 不显含时间 $t$（自治系统）时，粒子永远沿着等高线 $H = E$ 流动，哈密顿量自然守恒！',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-5-1',
        goal: '30 秒用几何切线看穿听起来吓人的“勒让德变换”：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '一条凸抛物线通常用“横坐标 $\\dot{q}$ 对应的点”来描述；如果我不报点的坐标，而是报出“每一条切线的斜率 $p$ 和纵轴截距 $-H$”，你能把原曲线 100% 复原吗？',
            actionLabel: '动手验证：拖动速度观察切线截距',
            whatToWatch: '看左图黑色切线的斜率 $p$ 和纵轴上那段金色截距线段，对比右图曲线上同步移动的对应点！',
            takeaway: '100% 无损复原！这就是勒让德变换的全部秘密：它不是拍脑袋凑的公式，而是把“点的集合”等价地改写成“一族切线包络”，连做两次还能严丝合缝变回原样！',
            preset: { modelId: 'model-5-5-1', tab: 'free', params: { qdot: 1.4, mass: 1.2, vOffset: 0.5 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '把粒子加速到接近光速 $c = 1$ 时，$L = -\\sqrt{1-\\dot{q}^2}$ 的切线会越来越陡——猜猜右图对偶曲线会长成什么经典形状？',
            actionLabel: '动手验证：切换相对论粒子',
            whatToWatch: '拖动速度逼近 1，看左图切线陡直冲天，同时看右图自动画出的能量-动量关系曲线！',
            takeaway: '它自动吐出了爱因斯坦著名的双曲线 $H(p) = \\sqrt{1 + p^2}$！哪怕脱离了 $\\frac{1}{2}mv^2$，这套几何对偶机器依然百发百中。',
            preset: { modelId: 'model-5-5-1', tab: 'relativistic', params: { qdot: 0.78 } },
          },
        ],
      },
      {
        modelId: 'model-5-5-2',
        goal: '直接用手或鼠标在单摆相空间地图上撒点，像看水流图一样预言它的命运：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '单摆在最低点轻轻推一下，它在真实空间里左右往复摆动——猜猜在 $(q, p)$ 相空间地图上，它会画出什么形状？',
            actionLabel: '动手验证：投放低能摆动相点',
            whatToWatch: '看右图相点在金色“鱼眼分界线”内部画出的轨迹，对应左图单摆的动作。',
            takeaway: '闭合的圆环！相空间里的闭合圈就是物理世界的周期往复振荡——位置和动量周而复始回到初始出发点 $(q_0, p_0)$。',
            preset: { modelId: 'model-5-5-2', tab: 'pendulum', params: { q0: 1.4, p0: 0.3 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '给单摆一个更大的初始动量让它翻过最高点不停绕圈——此时它在右图相空间里还会画闭合圈吗？',
            actionLabel: '动手验证：冲破分界线整周翻转',
            whatToWatch: '看相点如何跳出金色鱼眼、沿着上方波浪线一路向右奔跑！你还可以直接点击/轻触右图任意位置，自己撒几个新相点对比。',
            takeaway: '金色“分界线”就是两种截然不同物理命运的分水岭（对应刚好以零速停在倒立最高点的临界轨迹）；而且看下方 $|\\Delta H|$，四阶辛积分器让相空间面积与能量长期零漂移！',
            preset: { modelId: 'model-5-5-2', tab: 'pendulum', params: { q0: 0.0, p0: 2.35 } },
          },
          {
            stepNumber: 3,
            predictPrompt: '两座低谷中间隔着一座小山包（原点鞍点）——猜猜能量略低于山顶 vs 略高于山顶，相图会分成哪两类轨迹？',
            actionLabel: '动手验证：切到 Duffing 双势阱',
            whatToWatch: '在右图“8 字形”圈内和圈外分别点一下撒点，看左图小球怎么被困在单坑或翻越山包来回穿梭。',
            takeaway: '这就是相空间几何的降维打击：你根本不需要解出椭圆函数解析解，瞄一眼地形拓扑就说清了全部运动形态！',
            preset: { modelId: 'model-5-5-2', tab: 'duffing', params: { q0: 1.15, p0: 0.52 } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手推一遍：写哈密顿正则方程的 3 步直觉流',
      steps: [
        '由 $p_\\alpha = \\frac{\\partial L}{\\partial \\dot{q}_\\alpha}$ 求出广义动量，**把每个速度 $\\dot{q}_\\alpha$ 反解成 $(q, p)$ 的表达式**。',
        '代入 $H = \\sum p_\\alpha\\dot{q}_\\alpha - L$ 并**彻底清场——绝不留一个带点的速度字母 $\\dot{q}$**。',
        '写出相空间水流箭头：$\\dot{q}_\\alpha = +\\frac{\\partial H}{\\partial p_\\alpha}$（正），$\\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}$（负）。',
      ],
      limitSanityCheck: '费曼极限自检：把你写出的正则方程代回最简单的 1D 自由落体 $H = \\frac{p^2}{2m} + mgy$，瞬间验证 $\\dot{y} = p/m$、$\\dot{p} = -mg$ ——一秒记牢哪一个带正号、哪一个带负号，永远不会背反！',
      pitfallWarning: '唯一容易踩的坑是求偏导前忘了把 $\\dot{q}$ 换干净：哈密顿量 $H$ 的独立旋钮是 $(q, p)$，如果表达式里还混着 $\\dot{q}$，偏导 $\\partial H/\\partial q$ 就会漏掉隐藏依赖！',
    },
    feynmanDeepDive: {
      question: '是不是任意拉格朗日量 $L(q,\\dot{q})$ 都能顺利做勒让德变换换成 $H(q,p)$？以及哈密顿量 $H$ 永远等于总机械能 $E = T + V$ 吗？',
      answer: '两个极其关键的底层边界！① **并非总能直接反解**：局部反解 $\\dot{q}(q, p)$ 要求速度海森矩阵非奇异 $\\det\\!\\left(\\frac{\\partial^2 L}{\\partial\\dot{q}_\\alpha\\partial\\dot{q}_\\beta}\\right) \\neq 0$（进一步要求矩阵正定即 $L(\\dot{q})$ 严格凸，才能保证全局唯一可逆）；一旦行列式为 0（比如电磁场标势 $\\varphi$，即四维势分量 $A_0$ 的时间导数压根不出现在 $L$ 里），就会得到**奇异拉氏量**，需要用到近代场论中著名的“狄拉克约束哈密顿理论”。② **$H$ 并非永远等于 $E = T + V$**：只有定常理想约束且选用不含时坐标变换、势能不含速度（或静磁场）时才有 $H = T + V$；像 §5.3 的匀速旋转圆环，约束非定常，$H = h = T_2 - T_0 + V$ 严格守恒（因为 $\\partial H/\\partial t = 0$），但它与剧烈波动的机械能 $E = T_2 + T_0 + V$ 并不相等！',
    },
    quizzes: [
      {
        id: 'q-5-5-1',
        question: '在单摆相空间 $(q, p)$ 中，最低点 $(0, 0)$ 与倒立最高点 $(\\pi, 0)$ 分别对应哪种不动点？',
        options: [
          '都是稳定中心',
          '最低点是鞍点，最高点是中心',
          '最低点是稳定中心（周围闭合打转），倒立最高点是不稳定鞍点（一偏就倒）',
          '都不是不动点',
        ],
        correctIndex: 2,
        explanation: '画面感极佳！垂在下方 $(0,0)$ 轻推只在旁边画椭圆（中心）；倒立在顶点 $(\\pi,0)$ 哪怕偏一丁点就会沿分界线倒下（鞍点）。',
      },
      {
        id: 'q-5-5-2',
        question: '写出哈密顿量 $H(q, p)$ 准备套正则方程之前，下面哪一步绝对不能省？',
        options: [
          '必须令 $H = 0$',
          '必须把坐标 $q$ 消掉',
          '必须先求出 $q(t)$ 的解析解',
          '必须把 $H$ 里的所有广义速度 $\\dot{q}$ 彻底消去，改写成 $(q, p)$ 的函数',
        ],
        correctIndex: 3,
        explanation: '抓得极准！正则方程里的偏导是固定 $p$ 对 $q$ 求导、固定 $q$ 对 $p$ 求导，所以表达式里只能留 $(q, p, t)$。',
      },
    ],
    feynmanTeachBack: {
      prompt: '试着用两句话向朋友解释：为什么在自治系统（$H$ 不显含时间）的相空间水流图里，一条单摆轨迹绝不会自己和自己交叉（或者两条轨迹相交）？',
      keyInsight: '因为相空间里的每一个点 $(q, p)$ 同时定死了单摆“现在在哪儿”和“现在多快”，自治系统的哈密顿正则方程唯一决定了每一点的演化方向。如果两条轨迹在某一点相交，就等于同一个初始状态能分裂出两种不同未来，违背了经典力学的决定论！',
    },
  },

  '5.6': {
    sectionId: '5.6',
    feynmanHook: {
      badge: '费曼式代数直觉 · 不解方程抓守恒量',
      question: '如果不准你解任何微分方程，甚至不告诉你轨道长什么样，你能不能只用 10 秒钟算一个代数括号，就当场判决某个物理量会不会随时间改变？',
      setup: '更不可思议的是：假如你在中心力场里只查出了两个角动量分量 $L_x$ 和 $L_y$ 守恒，不靠牛顿定律也不画受力图，竟然只要把这两个公式丢进同一个括号算一下，就能凭空“生出”第三个守恒量 $L_z$！一个看似满纸偏导数的代数括号，凭什么有这种近乎魔法的本事？',
      directAnswers: [
        {
          label: '解开 ① · 10 秒判决守恒（等值线相切 = 面积为零）',
          explanation: '利用哈密顿正则方程，任意不显含时间的物理量 $f(q, p)$ 的时间变化率恰好等于它与 $H$ 的泊松括号：$\\frac{df}{dt} = \\{f, H\\}$。在二维相空间里，$\\{f, H\\}$ 几何上就是梯度 $\\nabla f$ 与 $\\nabla H$ 张成的**有向平行四边形面积**——一旦面积压扁成 $0$（$\\{f, H\\} = 0$），说明 $f$ 的等值线和能量水流线 $H=E$ 处处相切重合，粒子顺着水流走一辈子也跨不出 $f$ 的同一条线，不解方程就能铁口直断 $f$ 严格守恒！',
        },
        {
          label: '解开 ② · 为什么能“知二推三”生出 $L_z$？（泊松定理）',
          explanation: '泊松括号满足严格的**雅可比恒等式**，由此可一步证明：若 $\\{f, H\\} = 0$ 且 $\\{g, H\\} = 0$，那么 $\\{\\{f, g\\}, H\\}$ 必然自动为 $0$！也就是说，任意两个守恒量的泊松括号一定还是守恒量；而角动量分量恰好满足 $\\{L_x, L_y\\} = L_z$，于是第三个守恒量免费到手。',
        },
      ],
      bridgeToSection: '这套把“解微分方程”升级成“算代数括号”的工具，就是本节的**泊松括号与泊松定理**——下面先用平行四边形面积看穿公式，再在 3D 中心力场里亲眼验证 $\\{L_x, L_y\\} = L_z$ 如何把三维轨道锁死在同一平面；它也是狄拉克把经典力学翻译成量子对易子 $[\\hat{q}, \\hat{p}] = i\\hbar$ 的直接桥梁。',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：两个梯度张成的有向面积',
      fullLatex: '\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\textcolor{#D99B26}{\\{f, H\\}}, \\qquad \\textcolor{#D99B26}{\\{f, H\\}} = \\sum_\\alpha \\left(\\textcolor{#0D9488}{\\frac{\\partial f}{\\partial q_\\alpha}}\\textcolor{#4F6D9A}{\\frac{\\partial H}{\\partial p_\\alpha}} - \\textcolor{#0D9488}{\\frac{\\partial f}{\\partial p_\\alpha}}\\textcolor{#4F6D9A}{\\frac{\\partial H}{\\partial q_\\alpha}}\\right)',
      oneLineSummary: '对二维相平面（$s=1$），括号右边恰好就是两个梯度矢量 $\\nabla f$ 和 $\\nabla H$ 叉积的垂直分量（有向平行四边形面积）！',
      parts: [
        {
          latex: '(\\nabla f \\times \\nabla H)_z',
          color: '#D99B26',
          label: '二维有向平行四边形面积',
          plainMeaning: '在二维相平面中，若 $\\nabla f \\parallel \\nabla H$（两条等值线处处相切），平行四边形彻底压扁面积归零 → $\\{f,H\\}=0$；对不显含时间的物理量 $f$，这就意味着 $df/dt = 0$ 严格守恒！',
        },
        {
          latex: '\\{f, g\\} = -\\{g, f\\}',
          color: '#4F6D9A',
          label: '反对称性（有向面积翻面）',
          plainMeaning: '交换两个矢量顺序，有向面积立刻变负号！所以任何量和自己的括号永远是 0（$\\{H, H\\} \\equiv 0$ → 当 $\\partial H/\\partial t = 0$ 时自治保守系哈密顿量自然守恒）。',
        },
        {
          latex: '\\{L_x, L_y\\} = L_z',
          color: '#0D9488',
          label: '泊松定理（守恒量生成器）',
          plainMeaning: '两个守恒量的泊松括号必然还是守恒量！就像角动量代数，知道 $L_x, L_y$ 守恒，不用再解方程就自动得到 $L_z$ 守恒。',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-6',
        goal: '通过这 3 步几何对照，把“偏导差值”变成眼睛一眼能看穿的平行四边形：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '对谐振子而言，位置 $q$ 显然一直在变（不守恒）——猜猜左图里 $q$ 的等值线和能量椭圆 $H$ 是平行相切，还是交叉穿过？',
            actionLabel: '动手验证：看 f = q 撑起的面积',
            whatToWatch: '看左图绿色竖线 $f=q$ 与蓝色能量椭圆相交，两个梯度箭头撑起一块晃动的金色/红色平行四边形；右图 $f(t)$ 上下剧烈震荡。',
            takeaway: '面积不为 0 $\\iff \\{f, H\\} \\neq 0 \\iff f$ 随时间变化！面积越大，右图曲线爬得越陡。',
            preset: { modelId: 'model-5-6', tab: 'geometry', params: { obs: 'q', omega: 1.0 } },
          },
          {
            stepNumber: 2,
            predictPrompt: '取 $f = \\frac{1}{2}(q^2 + p^2)$（同心圆），当振子频率 $\\omega = 1.0$ 时，猜猜它和蓝色等能线重合瞬间，那块面积和右图波形会发生什么？',
            actionLabel: '动手验证：见证面积压扁归零',
            whatToWatch: '先看 $\\omega = 1.0$ 时平行四边形面积瞬间压成 0.000、右图拉成笔直水平线；再故意把 $\\omega$ 滑块拖离 1.0，看面积怎么立刻鼓起、守恒怎么瞬间破灭！',
            takeaway: '这就是 $\\{f, H\\} = 0$ 的全部几何真相：两个物理量的等值线完美贴合，粒子顺着 $H$ 线走一辈子也跨不出 $f$ 的同一条等值线！',
            preset: { modelId: 'model-5-6', tab: 'geometry', params: { obs: 'circle', omega: 1.0 } },
          },
          {
            stepNumber: 3,
            predictPrompt: '卫星绕太阳飞椭圆轨道，到太阳的距离 $r(t)$ 时远时近；如果已知 $L_x$ 和 $L_y$ 守恒，轨道还能在三维空间里扭来扭去吗？',
            actionLabel: '动手验证：3D 角动量泊松定理',
            whatToWatch: '旋转 3D 轨道（手机/平板先点右上角开启 3D 旋转），对比右图虚线 $r(t)$ 的剧烈波动和 $L_x, L_y, L_z = \\{L_x, L_y\\}$ 三条绝对水平直线。',
            takeaway: '由泊松定理，$L_z = \\{L_x, L_y\\}$ 必然自动守恒！总角动量矢量 $\\mathbf{L}$ 方向被彻底锁死，把整个三维卫星轨道死死钉在一张固定平面里！',
            preset: { modelId: 'model-5-6', tab: 'theorem', params: { eccentricity: 0.45, tiltDeg: 35, showLx: true, showLy: true } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手算一遍：泊松括号的 3 步代数速算',
      steps: [
        '记住唯一需要记的底牌：$\\{q_\\alpha, p_\\beta\\} = \\delta_{\\alpha\\beta}$，$\\{q_\\alpha, q_\\beta\\} = \\{p_\\alpha, p_\\beta\\} = 0$。',
        '遇到乘积不要闷头展开一堆偏导——直接像求导乘法法则一样用莱布尼茨律 $\\{AB, C\\} = A\\{B, C\\} + \\{A, C\\}B$ 拆开，快十倍！',
        '检查不显含时间的量 $f$ 守不守恒：算 $\\{f, H\\}$，结果为 0 就当场过关。',
      ],
      limitSanityCheck: '费曼极限自检：永远拿最简单的 $\\{q, p\\}$ 验证你的正负号——因为 $\\dot{q} = \\{q, H\\} = \\frac{\\partial H}{\\partial p}$，若设 $H = p$ 则 $\\dot{q} = +1$，所以 $\\{q, p\\}$ 铁定是 $+1$（先对 $q$ 后对 $p$，减去先对 $p$ 后对 $q$）！',
      pitfallWarning: '留意显含时间的情况：若 $f(q, p, t)$ 自己显式含 $t$，守恒条件是全导数 $\\frac{\\partial f}{\\partial t} + \\{f, H\\} = 0$，不能只看 $\\{f, H\\} = 0$！',
    },
    feynmanDeepDive: {
      question: '经典力学的泊松括号 $\\{q, p\\} = 1$ 和量子力学的海森堡对易关系 $[\\hat{q}, \\hat{p}] = i\\hbar$ 长得几乎一模一样，这只是数学巧合吗？',
      answer: '绝非巧合！狄拉克在 1925 年散步时突然闪过这个念头，惊得彻夜未眠——两者满足**完全相同的代数公理**（反对称、双线性、莱布尼茨乘法律、雅可比恒等式）。物理世界在底层有一套统一的“对称性生成元代数”：动量 $p$ 是空间平移的生成元，角动量 $\\mathbf{L}$ 是空间旋转的生成元，哈密顿量 $H$ 是时间演化的生成元。你今天在经典力学里算的 $\\{L_x, L_y\\} = L_z$，到了量子力学里原封不动就是角动量量子化与电子自旋的骨架！',
    },
    quizzes: [
      {
        id: 'q-5-6-1',
        question: '二维相空间 $(q, p)$ 中，若不显含时间的物理量 $f(q, p)$ 的等值线与 $H(q, p)$ 的等值线处处相切，说明什么？',
        options: ['$f$ 一定恒等于 0', '$\\{f, H\\} = 0$，因此 $f$ 沿真实运动始终保持不变（守恒量）', '系统一定会混沌', '能量 $H$ 不守恒'],
        correctIndex: 1,
        explanation: '完全通透！等值线处处相切 $\\iff \\nabla f \\parallel \\nabla H \\iff$ 张成的平行四边形面积 $\\{f, H\\} = 0 \\iff df/dt = 0$！',
      },
      {
        id: 'q-5-6-2',
        question: '已知两个守恒量 $L_x$ 与 $L_y$，用泊松定理能直接“免费生成”哪个新守恒量？',
        options: ['$L_x + t$', '坐标 $x$', '它们的泊松括号 $\\{L_x, L_y\\} = L_z$', '动量 $p_x$'],
        correctIndex: 2,
        explanation: '正是如此！泊松定理保证任意两个运动积分的泊松括号仍是运动积分，而 $\\{L_x, L_y\\} = L_z$，直接白捡第三分量守恒！',
      },
    ],
    feynmanTeachBack: {
      prompt: '试着不写偏导公式，只用“地形等高线”的比喻，用两句话向朋友讲明白：在自治系统里，为什么不显含时间的物理量 $f$ 只要满足 $\\{f, H\\} = 0$ 就永远守恒？',
      keyInsight: '自治系统中粒子在相空间里永远沿着等能面 $H = E$ 流动。二维相平面中，$\\{f, H\\}$ 衡量的是 $f$ 的等值线和 $H$ 的等能线交叉得有多斜（梯度张成的有向面积）；当不显含时间的 $f$ 满足 $\\{f, H\\} = 0$ 时，哈密顿相流处处相切于 $f$ 的等值面（二维中两套等值线处处相切），粒子顺着相流走一辈子也跨不出同一条 $f$ 等值面，所以 $f$ 永远不变！',
    },
  },

  '5.7': {
    sectionId: '5.7',
    feynmanHook: {
      badge: '费曼讲义 Vol. II Ch. 19 传奇特讲 · 巴德先生的秘密',
      question: '把球竖直扔上天、2 秒后落回手里——球又没长眼睛，它怎么提前知道走哪条抛物线能让整段旅程的“平均动能减平均势能”最小？难道它会“嗅探”周围所有假想路径吗？',
      setup: '高中某天放学后，物理老师巴德先生叫住费曼，告诉他一个听起来像魔法的事实：自然界似乎不是靠力一步步推着球走，而是给起点到终点的每条假想路径算出一个总分 $S = \\int (T - V)\\,dt$，真实抛物线永远恰好是总分取平稳极值的那一条！球当然不会提前算微积分——大自然究竟是怎么做到的？',
      directAnswers: [
        {
          label: '先看 · 为什么偏偏是抛物线？（动能与势能的拔河）',
          explanation: '把 $L = T - V$ 拆开看：向上爬得越高，赚到的负势能折扣（$-V$）越大；可要在固定 2 秒内冲上去再落回手里，爬太高就必须猛加速，付出的动能账单（$+T$）会按速度平方暴涨！贴地偷懒亏了势能折扣、冲上云霄爆了动能账单，唯有真实抛物线正好卡在总账 $S$ 最低的平衡谷底。',
        },
        {
          label: '终极谜底 · 球到底怎么“嗅探”周围路径的？',
          explanation: '费曼在《讲义》第二卷第 19 章诚实揭晓了微观真相：在量子世界里，粒子**真的把所有假想路径同时走了一遍**，每条路都带着一个旋转相位小箭头 $e^{iS/\\hbar}$！远离谷底的荒唐路径作用量 $S$ 剧烈变化，相邻箭头疯狂转圈、彼此打架抵消成 0；唯有在平稳谷底 $\\delta S = 0$ 附近，相邻路径的 $S$ 几乎相同，箭头指着同一方向发生**相长干涉**——经典力学里的真实轨道正是这样浮现出来的！',
        },
      ],
      bridgeToSection: '而在经典力学内部，只要要求整条路径的一阶变分为零（$\\delta S = 0$），就能一步反推出前面学过的全部拉格朗日方程与哈密顿方程。下面先看清下方泛函与变分符号，再亲手在时空图上**拖拽路径挑战大自然**，并点亮费曼的**量子相位箭头**亲眼验证刚才的答案！',
    },
    formulaAnatomy: {
      title: '把符号还原成画面：给整条历史路径打分',
      fullLatex: '\\delta \\textcolor{#D99B26}{S} = \\delta \\int_{t_1}^{t_2} \\big(\\textcolor{#0D9488}{T} - \\textcolor{#4F6D9A}{V}\\big)\\,dt = 0 \\quad \\Big(\\text{两端钉死：}\\delta q(t_1)=\\delta q(t_2)=0\\Big)',
      oneLineSummary: '在平稳谷底，把路径朝任意方向微微拨歪一阶，总分 $S$ 的一阶变化率严格为 0（只剩二阶以上变化）！',
      parts: [
        {
          latex: 'S[q(t)]',
          color: '#D99B26',
          label: '作用量泛函（整条路径的总账单）',
          plainMeaning: '普通函数吃进一个数字吐出一个数字；泛函吃进**一整条时空曲线**，算出这条历史路径的总分 $S$。',
        },
        {
          latex: '\\delta q(t)',
          color: '#E11D48',
          label: '等时变分（钉死两端的微小拨动）',
          plainMeaning: '同一时刻 $t$ 把假想路径上下拨开一小段（左图红色竖箭）。只要在某时刻 $t_0$ 顶起一个小凸起，就能局部检验那一瞬间的力学平衡！',
        },
        {
          latex: '\\delta S = 0',
          color: '#0D9488',
          label: '平稳极值条件（一阶变化为零）',
          plainMeaning: '就像碗底切线是平的：如果一阶斜率不为 0，那么拨歪 $+\\varepsilon$ 让 $S$ 变大、反方向拨歪 $-\\varepsilon$ 就会让 $S$ 变小，就绝不可能是极值谷底——因此平稳点处一阶斜率必严格为 0！',
        },
      ],
    },
    guidedMissions: [
      {
        modelId: 'model-5-7',
        goal: '按费曼 Vol. II Ch. 19 的真实讲课顺序，亲自动手挑战大自然：',
        steps: [
          {
            stepNumber: 1,
            predictPrompt: '没有重力（$V=0$），规定你 2 秒内必须从 $q=0$ 开到 $q=4$。猜猜“先猛踩油门再踩刹车”和“死死匀速开”，哪种开法的动能账单 $\\int \\frac{1}{2}m\\dot{q}^2 dt$ 更低？',
            actionLabel: '动手验证：费曼开车上学',
            whatToWatch: '直接用手指或鼠标拖动左图蓝色控制点（或试着把路径弯成弧线），看底部动能账单 $\\int T\\,dt$ 和 $\\Delta S$ 能不能低于金色匀速直线！',
            takeaway: '永远赢不了！平均速度已经钉死了，只要速度一快一慢，因为“平方的均值永远大于均值的平方”，动能账单铁定暴涨——这就是惯性定律（匀速直线）的最小作用量解释！',
            preset: { modelId: 'model-5-7', tab: 'free', params: { mode: 'drag', presetShape: 'arch' } },
          },
          {
            stepNumber: 2,
            predictPrompt: '加上重力后，爬得越高赚到的负势能折扣 $-\\int V dt$ 越多！那把路径故意拖高赚更多折扣，或者压平贴地省动能，你猜能不能捏出比真实抛物线更低的总作用量 $S$？',
            actionLabel: '动手验证：手拖路径挑战大自然',
            whatToWatch: '试试在左图拖高蓝色控制点（看 $\\int V dt$ 变大但 $\\int T dt$ 暴涨得更快），再拖平贴地（省了动能却亏了势能折扣），看右图 $\\Delta S$ 能不能变负！',
            takeaway: '无论你怎么手动捏造型，总分 $S$ 永远高于金色真实抛物线！大自然找到的正是“多赚负势能”和“少花动能”两头拉锯后的精确折中！',
            preset: { modelId: 'model-5-7', tab: 'gravity', params: { mode: 'drag', presetShape: 'flat', showQuantum: false } },
          },
          {
            stepNumber: 3,
            predictPrompt: '分部积分后整条路径满足 $\\int M(t)\\eta(t)\\,dt = 0$（其中 $M(t) = \\frac{\\partial L}{\\partial q} - \\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}}$），凭什么就能断定每个瞬间都有 $M(t) = 0$？',
            actionLabel: '动手验证：移动费曼局部小凸起',
            whatToWatch: '拖动“凸起时刻 $t_0$”滑块：这条试探路径只在 $t_0$ 附近短短一瞬间鼓起一个小包，其余全贴着真实路径！',
            takeaway: '这就是费曼 Vol. II Ch. 19 拍案叫绝的证明：既然小凸起可以摆在任何时刻 $t_0$ 而不引起一阶变化，那么括号里的欧拉-拉格朗日残差 $M(t_0)$ 在**每一个瞬间**都必须严格为 0！',
            preset: { modelId: 'model-5-7', tab: 'gravity', params: { mode: 'blip', epsilon: 1.35, blipT0: 1.0, showQuantum: false } },
          },
          {
            stepNumber: 4,
            predictPrompt: '球到底怎么“嗅探”旁边所有路径的？打开量子相位箭头，对比右图谷底（$\\varepsilon=0$）和陡坡（$\\varepsilon\\neq 0$）上小箭头的朝向！',
            actionLabel: '动手验证：点亮量子相位箭头',
            whatToWatch: '盯着右图上方那一排同步排开的量子相位钟表箭头，以及中央小框里的考纽螺线合成矢量：在陡坡处箭头狂转互相卷成小圈抵消；只在谷底 $\\varepsilon \\approx 0$ 附近，箭头几乎指向**同一个方向**，合成出一支粗大的金色主箭头！',
            takeaway: '这正是费曼 1942 年的博士论文惊天发现！粒子真的把所有路径都走了一遍，每条路带一个相位箭头 $e^{iS/\\hbar}$；只有在 $\\delta S = 0$ 的真实路径附近，相邻路径相位步调一致发生相长干涉，其他荒唐路径全自己打架抵消了！',
            preset: { modelId: 'model-5-7', tab: 'gravity', params: { mode: 'harmonic', epsilon: 0.25, harmonicN: 1, showQuantum: true } },
          },
        ],
      },
    ],
    solveTemplate: {
      title: '动手推一遍：费曼式变分法 4 步核心套路',
      steps: [
        '把假想路径写成真实路径加一点微小扭曲：$q(t) = q_0(t) + \\eta(t)$（两端钉死 $\\eta(t_1)=\\eta(t_2)=0$），展开 $S$ 只留**一阶小量** $\\delta S$。',
        '凡是碰到带速度导数的项 $\\frac{\\partial L}{\\partial \\dot{q}}\\dot{\\eta}$，只有一个万金油大招——**分部积分**，把导数从 $\\eta$ 头上甩到前面去！',
        '利用两端钉死 $\\eta(t_1)=\\eta(t_2)=0$，边界项自动蒸发，整个积分化成 $\\int [\\text{某堆东西}] \\cdot \\eta(t)\\,dt = 0$。',
        '放上费曼的“局部小凸起” $\\eta(t)$ 扫过每个时刻，立刻逼出中括号在每一点恒为 0——欧拉-拉格朗日方程证毕！',
      ],
      limitSanityCheck: '费曼极限自检：分部积分写完后，立刻把一维重力抛体 $L = \\frac{1}{2}m\\dot{x}^2 - mgx$ 代进去检验——看看中括号是不是精准吐出 $-m\\ddot{x} - mg = 0$！如果出来正号，说明分部积分漏了负号。',
      pitfallWarning: '费曼在讲义里特别提醒：我们证出来的其实是**一阶变化为零（平稳值）**，不保证永远是绝对极小值！比如简谐振子时间跨度超过半周期（$\\omega T > \\pi$）时，真实路径会变成鞍点，但 $\\delta S = 0$ 依然铁打不动！',
    },
    feynmanDeepDive: {
      question: '等等——既然微观上是靠量子相位箭头 $e^{iS/\\hbar}$ 互相干涉才选出经典路径，那如果我们在半路放块挡板，不让粒子去“嗅探”旁边的路径会怎样？',
      answer: '你刚才问出了费曼在 Vol. II Ch. 19 第 9 页的原话！答案震撼到让人起鸡皮疙瘩：**如果你在半路架起狭缝挡板，硬是不让光子或电子去嗅探周围路径，它就真的“懵了”，不知道哪条才是直线，于是四散拐弯——那就是光的衍射和电子双缝干涉！** 经典力学里的最小作用量原理并不是什么神秘的“自然界偷懒哲学”，它就是量子力学路径积分在宏观尺度的（$S \\gg \\hbar$）自然投影。',
    },
    quizzes: [
      {
        id: 'q-5-7-1',
        question: '在费曼的变分推导里，为什么只需把 $\\eta(t)$ 取成一个只在时刻 $t_0$ 鼓起的“局部小凸起”，就能证明 $\\int M(t)\\eta(t)dt = 0 \\implies M(t) \\equiv 0$（其中 $M = \\frac{\\partial L}{\\partial q} - \\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}}$）？',
        options: ['因为积分只在小凸起那一瞬非零，迫使 $M(t_0)=0$；而小凸起可以任意摆在每个时刻 $t_0$', '因为 $M(t)$ 一定是常数', '因为 $\\eta(t)$ 处处等于 0', '因为端点速度必须为 0'],
        correctIndex: 0,
        explanation: '简直太清澈了！再也不用死背“变分基本引理”那句干巴巴的法律条文——小凸起指哪打哪，逼得欧拉-拉格朗日残差 $M(t)$ 处处归零！',
      },
      {
        id: 'q-5-7-2',
        question: '费曼用量子路径积分解释“粒子如何找到 $\\delta S = 0$ 的经典路径”时，核心机制是什么？',
        options: ['粒子真的会提前算微积分', '只有 $\\delta S = 0$ 附近相邻路径的相位 $S/\\hbar$ 几乎相同、相位箭头同向相长；远离处箭头乱转互相抵消', '粒子只走动能为 0 的路径', '其他路径被墙壁挡住了'],
        correctIndex: 1,
        explanation: '恭喜你直通现代物理学的核心！宏观尺度下 $\\hbar$ 极小，只要路径稍稍偏离平稳谷底，相位 $S/\\hbar$ 就狂转抵消；只有谷底附近的一束相邻路径齐心协力叠加出我们看到的经典轨道！',
      },
    ],
    feynmanTeachBack: {
      prompt: '通关第五章的最后一道费曼考验：请用 30 秒向朋友讲明白两件事——① 把球竖直扔上天再接住，为什么自然界挑出的抛物线既不是“贴地偷懒”也不是“冲上云霄”？② 球又没长眼睛，微观上它到底怎么“嗅出”这条路径的？',
      keyInsight: '① 自然界挑出的路径让作用量 $S = \\int(T - V)\\,dt$ 取平稳极值（$\\delta S = 0$）：贴地不动虽然省了动能，却完全没赚到高处的负势能折扣（$-V$）；冲得太高虽然赚了很多负势能，但要在规定时间内折返必须猛加速，动能账单（$+T$）暴涨得更狠，真实抛物线正好卡在两者的折中谷底。② 微观上粒子用量子相位箭头 $e^{iS/\\hbar}$ 走遍所有路径：远离谷底处箭头乱转互相抵消，唯有在 $\\delta S = 0$ 谷底附近相邻路径同向相长干涉，选出了经典轨道！',
    },
  },
};
