import {
  ArenaQuestion,
  ExperimentBetSpec,
  FormulaMatchPair,
  GuidedDrill,
  SectionBadgeMeta,
  SectionId,
} from '../types/curriculum';

/**
 * 7 节专属学术勋章元数据（掌握度 >= 80% 自动点亮）
 */
export const SECTION_BADGES: SectionBadgeMeta[] = [
  { sectionId: '5.1', code: '§5.1', badgeName: '降维架构师', tagline: '一眼数清自由度与约束分类' },
  { sectionId: '5.2', code: '§5.2', badgeName: '虚功消除者', tagline: '按下暂停键，让未知内力蒸发' },
  { sectionId: '5.3', code: '§5.3', badgeName: '标量炼金师', tagline: '玩转 L=T−V、循环积分与 h≠E' },
  { sectionId: '5.4', code: '§5.4', badgeName: '简正谱师', tagline: '把耦合摇晃拆成独立纯音符' },
  { sectionId: '5.5', code: '§5.5', badgeName: '相图领航员', tagline: '看透勒让德变换与相空间流场' },
  { sectionId: '5.6', code: '§5.6', badgeName: '代数破壁者', tagline: '不解方程用泊松括号抓守恒量' },
  { sectionId: '5.7', code: '§5.7', badgeName: '作用量行者', tagline: '从 δS=0 直通费曼量子路径积分' },
];

/**
 * 7 级成长头衔（按 XP 阶梯解锁）
 */
export interface RankTier {
  minXp: number;
  title: string;
  subtitle: string;
}

export const RANK_TIERS: RankTier[] = [
  { minXp: 0, title: '牛顿学徒', subtitle: '正从 F=ma 迈入分析力学大门' },
  { minXp: 120, title: '虚功巧匠', subtitle: '开始用标量思维绕开繁琐内力' },
  { minXp: 280, title: '拉格朗日骑士', subtitle: '能凭对称性白捡守恒定律' },
  { minXp: 480, title: '简正调音师', subtitle: '听得出复杂振动的纯音和弦' },
  { minXp: 720, title: '相空间领航员', subtitle: '能一眼看穿系统全局演化命运' },
  { minXp: 1000, title: '泊松代数师', subtitle: '熟练掌握守恒律的代数生成器' },
  { minXp: 1350, title: '费曼最小作用量大师', subtitle: '已打通经典分析力学与现代物理脉络' },
];

export function getRankForXp(xp: number): { current: RankTier; next: RankTier | null; progressPct: number } {
  let idx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) idx = i;
  }
  const current = RANK_TIERS[idx];
  const next = idx < RANK_TIERS.length - 1 ? RANK_TIERS[idx + 1] : null;
  const progressPct = next
    ? Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)))
    : 100;
  return { current, next, progressPct };
}

/**
 * 全 11 个交互实验、30 个导学步骤的“先下注再看实验”直觉押注选项
 * key 格式: `${modelId}#${stepNumber}`
 */
export const EXPERIMENT_BETS: Record<string, ExperimentBetSpec> = {
  // §5.1
  'model-5-1#1': {
    options: ['会死死贴着同一条抛物线', '不会！真实轨迹会像波浪切穿瞬时导轨'],
    correctIndex: 1,
  },
  'model-5-1#2': {
    options: ['才滑到约 48° 支持力就归零飞出去', '会一直紧贴球面滑到 90° 赤道才离开'],
    correctIndex: 0,
  },
  'model-5-1#3': {
    options: ['桌面有很多点它永远滚不到', '靠不断转向，桌面任意位置与朝向都能到达'],
    correctIndex: 1,
  },

  // §5.2
  'model-5-2-1#1': {
    options: ['实功和虚功都严格为 0', '实功不为 0，虚功为 0'],
    correctIndex: 0,
  },
  'model-5-2-1#2': {
    options: ['光滑斜面，所以实功和虚功都还是 0', '实功猛涨（不为 0），但虚功死死钉在 0'],
    correctIndex: 1,
  },
  'model-5-2-1#3': {
    options: ['侧壁狂做正实功，但冻住直杆时的虚功仍为 0', '因为杆在转，虚功也会跟着变大'],
    correctIndex: 0,
  },
  'model-5-2-2#1': {
    options: ['总虚功为 0，刚好稳住', '总虚功不为 0，机构会自发往释放能量方向垮塌'],
    correctIndex: 1,
  },
  'model-5-2-2#2': {
    options: ['重力虚功与外拉力虚功一正一负严丝合缝抵消为 0', '必须把四根杆内部铰链力全算出来才能抵消'],
    correctIndex: 0,
  },
  'model-5-2-2#3': {
    options: ['无法反求，只能回牛顿法画受力图', '故意放开径向虚位移 $\\delta r$，未定乘数 $\\lambda$ 直接给出支持力'],
    correctIndex: 1,
  },

  // §5.3
  'model-5-3-1#1': {
    options: ['因为系统水平平移对称（$L$ 不含 $X$），水平总动量 $p_X$ 严格守恒', '因为斜面很重几乎不动，所以总动量近似不变'],
    correctIndex: 0,
  },
  'model-5-3-1#2': {
    options: ['红线机械能 $E$ 是平的，金线 $h$ 上下起伏', '金线广义能量 $h$ 纹丝不动，红线机械能 $E$ 上下剧烈波动'],
    correctIndex: 1,
  },
  'model-5-3-1#3': {
    options: ['底部 $\\theta = 0$ 永远是最稳的谷底', '超过 $\\omega_c$ 后底部翻成不稳定山顶，两侧裂出两个新稳定坑'],
    correctIndex: 1,
  },
  'model-5-3-2#1': {
    options: ['右杆跟着左杆朝同一方向转', '左杆逆时针甩动，右杆居然顺时针反向弹开！'],
    correctIndex: 1,
  },

  // §5.4
  'model-5-4-1#1': {
    options: ['跑不出，永远被封闭等势椭圆圈锁在碗底', '只要推得方向合适就能逃逸'],
    correctIndex: 0,
  },
  'model-5-4-1#2': {
    options: ['只要沿 $q_1$ 是谷底，原点就一定稳定', '不稳！小球会顺着 $q_2$ 方向的下坡漏口飞走'],
    correctIndex: 1,
  },
  'model-5-4-2#1': {
    options: ['弹簧完全不变形，频率严格等于单摆原频率 $\\omega_1$', '弹簧会被拉长，摆动变快'],
    correctIndex: 0,
  },
  'model-5-4-2#2': {
    options: ['弹簧提供额外回复力，频率显著高于 $\\omega_1$', '两摆对称抵消，频率反而变慢'],
    correctIndex: 0,
  },
  'model-5-4-2#3': {
    options: ['简正坐标 $Q_1, Q_2$ 也在互相传球', '$Q_1, Q_2$ 压根没传球，只是两个等幅纯正弦波叠加！'],
    correctIndex: 1,
  },

  // §5.5
  'model-5-5-1#1': {
    options: ['会丢失原曲线信息，无法复原', '100% 无损复原——切线包络与原曲线完全对偶'],
    correctIndex: 1,
  },
  'model-5-5-1#2': {
    options: ['继续是普通抛物线 $p^2/2$', '自动吐出爱因斯坦双曲线 $H(p) = \\sqrt{1 + p^2}$'],
    correctIndex: 1,
  },
  'model-5-5-2#1': {
    options: ['画出一圈圈封闭的环（周期往复摆动）', '画出一条向右无限延伸的波浪线'],
    correctIndex: 0,
  },
  'model-5-5-2#2': {
    options: ['圈变得更大但依然闭合', '冲出金色鱼眼，变成永不闭合的波浪开轨（整周翻转）'],
    correctIndex: 1,
  },
  'model-5-5-2#3': {
    options: ['低能被困在单侧小圈，高能沿外围大圈翻越中间山包', '无论能量高低都会在两坑之间随机乱跳'],
    correctIndex: 0,
  },

  // §5.6
  'model-5-6#1': {
    options: ['等值线正面交叉，撑出非零平行四边形面积', '等值线处处相切，面积恒为 0'],
    correctIndex: 0,
  },
  'model-5-6#2': {
    options: ['面积瞬间压扁归零，右图波形拉成笔直水平线', '面积变成最大，波形振幅翻倍'],
    correctIndex: 0,
  },
  'model-5-6#3': {
    options: ['轨道仍可能在空间扭曲翻转', '$L_z = \\{L_x, L_y\\}$ 自动守恒，把轨道死死锁在一张固定平面里'],
    correctIndex: 1,
  },

  // §5.7
  'model-5-7#1': {
    options: ['先猛踩油门再刹车更省作用量', '死死匀速直线动能账单最低，任何折腾都会让 $S$ 暴涨'],
    correctIndex: 1,
  },
  'model-5-7#2': {
    options: ['拖高或贴地都能找到比抛物线更低的 $S$', '无论怎么捏，真实抛物线永远卡在总分最低谷底'],
    correctIndex: 1,
  },
  'model-5-7#3': {
    options: ['小凸起能摆在任意时刻 $t_0$，迫使每个瞬间 $M(t_0) = 0$', '只有在 $t_0 = 1\\,\\text{s}$ 中点处才成立'],
    correctIndex: 0,
  },
  'model-5-7#4': {
    options: ['所有地方的相位箭头都朝同一个方向', '陡坡上箭头狂转互相抵消，只在谷底 $\\varepsilon \\approx 0$ 附近同向相长！'],
    correctIndex: 1,
  },
};

/**
 * 每节费曼讲台复述的 3 条自查要点（勾选确认后才真正计入复述分）
 */
export const TEACHBACK_CHECKPOINTS: Record<SectionId, string[]> = {
  '5.1': [
    '讲清了“广义坐标”是消化死板几何限制后的最少独立旋钮',
    '讲清了“完整约束”能削减位置坐标数（$s = 3N - k$）',
    '讲清了“不可积微分型不完整约束”只卡瞬时速度方向，却拦不住靠转向到达任意位置',
  ],
  '5.2': [
    '讲清了虚位移 $\\delta\\mathbf{r}$ 是“先按时间暂停键 $\\delta t=0$ 再试探挪动”',
    '讲清了移动光滑斜面支持力做实功却不做虚功的原因',
    '讲清了理想约束如何让黑箱内力虚功全归零、只留主动力',
  ],
  '5.3': [
    '讲清了 $L = T - V$ 缺了哪个坐标 $q$ 就对应哪种空间对称性',
    '讲清了为什么对称性（$\\partial L/\\partial q = 0$）直接推出广义动量守恒',
    '讲清了旋转圆环中机械能 $E$ 波动而广义能量 $h$ 守恒的物理原因',
  ],
  '5.4': [
    '讲清了只拉左摆本质上同时激发了“同向”和“反向”两个纯简正模式',
    '讲清了两个纯模式各自振幅恒定、本身并无能量交换',
    '讲清了频率微差导致相位一会儿相加、一会儿抵消，才出现拍频传球假象',
  ],
  '5.5': [
    '讲清了相空间每一点 $(q, p)$ 同时定死了位置和动量',
    '讲清了自治系统的正则方程唯一决定每一点的演化方向',
    '讲清了轨线若相交就违背经典力学决定论（同一初态分裂出两种未来）',
  ],
  '5.6': [
    '讲清了自治系统粒子永远沿着等能线 $H = E$ 流动',
    '讲清了 $\\{f, H\\}$ 衡量 $f$ 与 $H$ 等值线交叉倾斜程度（二维为有向面积）',
    '讲清了不显含时间的 $f$ 满足 $\\{f, H\\} = 0$ 时，粒子沿相流走一辈子都跨不出同一条 $f$ 等值面',
  ],
  '5.7': [
    '讲清了自然界挑出的路径让 $\\int(T - V)\\,dt$ 取平稳极值',
    '讲清了“贴地不动亏了负势能折扣、冲太高动能账单暴涨”的拔河折中',
    '讲清了微观上量子相位箭头 $e^{iS/\\hbar}$ 在 $\\delta S=0$ 附近相长干涉选出经典轨',
  ],
};

/**
 * 全 7 节 × 2 套 = 14 套「分步交互手算微练兵」（共 42 个交互微步）
 * 每套模拟真实解题 3 步走：不直接剧透，答错给费曼提示，答对进下一步并累加掌握度！
 */
export const GUIDED_DRILLS: GuidedDrill[] = [
  // ===================== §5.1 =====================
  {
    id: 'drill-5-1-1',
    sectionId: '5.1',
    title: '微练兵 1：数清自由度与约束分类',
    subtitle: '3 步攻克自由度计数、非定常约束与可积性判定',
    difficulty: '基础',
    rewardXp: 35,
    steps: [
      {
        prompt: '光滑水平地面上放着一个可左右滑动的斜面（本身只能水平移动），一个小滑块在斜面上无脱离地滑动。整个系统（斜面 + 滑块）的自由度是多少？',
        choices: ['1 个', '2 个（斜面水平位置 $X$ + 滑块沿斜面距离 $s$）', '3 个', '4 个'],
        correctIndex: 1,
        hint: '把斜面和滑块当成两个物体：斜面只剩 1 个水平位置；斜面定住后，滑块沿斜坡只需要 1 个位置参数！',
        explanation: '斜面有 1 个水平自由度 $X$，滑块贴在斜面上再贡献 1 个相对位移 $s$，共 2 个独立广义坐标。',
      },
      {
        prompt: '某平面单摆的摆线被人用手以规律 $l(t) = l_0 + a\\sin(\\Omega t)$ 持续收放（线始终绷紧）。该约束 $x^2 + y^2 = l(t)^2$ 属于哪一类？',
        choices: ['定常、完整、双面约束', '非定常、不完整约束', '非定常、完整、双面约束', '定常、单面约束'],
        correctIndex: 2,
        hint: '看看等号右边有没有显含时间 $t$，再看它是等式还是不等式、含不含速度！',
        explanation: '方程是位置等式（完整、双面），且显含时间 $t$（非定常约束）。',
      },
      {
        prompt: '圆柱沿水平直线作无滑动纯滚动满足 $dx - R\\,d\\phi = 0$。它虽然是微分形式，为什么仍属于**完整约束**？',
        choices: ['因为圆柱质量均匀', '因为没有摩擦力', '因为速度恒定', '因为可直接积分成位置代数方程 $x - R\\phi = C$，能消去 1 个坐标'],
        correctIndex: 3,
        hint: '判断完整与不完整的金标准：能不能积分成只含坐标的有限代数方程？',
        explanation: '一维直线纯滚动可直接积分得 $x - R\\phi = C$，因此是完整约束；而二维平面能转向的滚圆盘才不可积（不完整）。',
      },
    ],
  },
  {
    id: 'drill-5-1-2',
    sectionId: '5.1',
    title: '微练兵 2：亲手验算两个速度基本引理',
    subtitle: '把 §5.3 推导拉格朗日方程的钥匙提前练熟',
    difficulty: '进阶',
    rewardXp: 35,
    steps: [
      {
        prompt: '平面极坐标 $x = r\\cos\\phi,\\; y = r\\sin\\phi$，求全导得 $\\dot{x} = \\dot{r}\\cos\\phi - r\\sin\\phi\\,\\dot{\\phi}$。算偏导 $\\frac{\\partial \\dot{x}}{\\partial \\dot{\\phi}}$ 等于多少？',
        choices: ['$-r\\sin\\phi$', '$\\cos\\phi$', '$-r\\cos\\phi\\,\\dot{\\phi}$', '$0$'],
        correctIndex: 0,
        hint: '算偏导时把 $\\dot{\\phi}$ 当成唯一变量，把 $r, \\phi, \\dot{r}$ 全锁死当常数！',
        explanation: '$\\frac{\\partial \\dot{x}}{\\partial \\dot{\\phi}} = -r\\sin\\phi$，恰好等于 $\\frac{\\partial x}{\\partial \\phi}$——这就是“消点公式”引理 1！',
      },
      {
        prompt: '小珠套在绕原点以恒定角速度 $\\omega$ 旋转的光滑直杆上：$x = r\\cos(\\omega t)$。求速度 $\\dot{x} = \\frac{\\partial x}{\\partial r}\\dot{r} + \\frac{\\partial x}{\\partial t}$ 中的牵连项 $\\frac{\\partial x}{\\partial t}$ 等于？',
        choices: ['$0$', '$\\dot{r}\\cos(\\omega t)$', '$r\\omega\\cos(\\omega t)$', '$-r\\omega\\sin(\\omega t)$'],
        correctIndex: 3,
        hint: '固定广义坐标 $r$ 不动，只对显含的 $t$ 求导！',
        explanation: '非定常约束中 $\\frac{\\partial x}{\\partial t} = -r\\omega\\sin(\\omega t) \\neq 0$，它代表冻住 $r$ 时导轨自身甩动带来的牵连速度。',
      },
      {
        prompt: '下面哪一条是 §5.3 推导拉格朗日方程必须用到的**速度基本引理 2**？',
        choices: [
          '$\\frac{\\partial\\mathbf{v}_i}{\\partial q_\\alpha} = 0$',
          '$\\frac{d}{dt}\\!\\left(\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}\\right) = \\frac{\\partial\\mathbf{v}_i}{\\partial q_\\alpha}$',
          '$\\frac{\\partial\\mathbf{r}_i}{\\partial \\dot{q}_\\alpha} = \\mathbf{v}_i$',
          '$\\frac{d\\mathbf{r}_i}{dt} = \\frac{\\partial\\mathbf{r}_i}{\\partial t}$',
        ],
        correctIndex: 1,
        hint: '引理 2 的口诀是“对 $t$ 的全导数 $\\frac{d}{dt}$ 和对 $q_\\alpha$ 的偏导数 $\\frac{\\partial}{\\partial q_\\alpha}$ 可以交换次序”！',
        explanation: '完全正确！引理 1（消点）和引理 2（求导交换）联手，4 步就能从达朗贝尔原理导出拉格朗日方程。',
      },
    ],
  },

  // ===================== §5.2 =====================
  {
    id: 'drill-5-2-1',
    sectionId: '5.2',
    title: '微练兵 1：用虚功原理 10 秒秒杀双斜面平衡',
    subtitle: '不画一张受力图、不算绳子张力直接求平衡质量比',
    difficulty: '基础',
    rewardXp: 35,
    steps: [
      {
        prompt: '左倾角 $30^\\circ$（质量 $m_1$）与右倾角 $60^\\circ$（质量 $m_2$）的光滑双斜面用不可伸长轻绳相连。假想让 $m_1$ 沿左斜面向下微移 $\\delta s$，轻绳张力对整个系统做的总虚功是多少？',
        choices: ['$2T\\,\\delta s$', '$-T\\,\\delta s$', '$0$（两端张力虚功 $+T\\delta s - T\\delta s$ 严格抵消）', '$T\\cos 30^\\circ\\,\\delta s$'],
        correctIndex: 2,
        hint: '不可伸长轻绳属于理想约束，记住费曼黑箱原则：一端绳拉着退、另一端绳拉着进！',
        explanation: '轻绳与光滑斜面都是理想约束，支持力和张力总虚功全为 0，直接从方程消失！',
      },
      {
        prompt: '当 $m_1$ 沿左斜面向下微移 $\\delta s$、同时 $m_2$ 沿右斜面向上微移 $\\delta s$ 时，两个重力的总虚功 $\\delta W$ 等于？',
        choices: [
          '$(m_1 g\\sin 30^\\circ - m_2 g\\sin 60^\\circ)\\,\\delta s$',
          '$(m_1 g\\sin 30^\\circ + m_2 g\\sin 60^\\circ)\\,\\delta s$',
          '$(m_1 g\\cos 30^\\circ - m_2 g\\cos 60^\\circ)\\,\\delta s$',
          '$(m_1 - m_2)g\\,\\delta s$',
        ],
        correctIndex: 0,
        hint: '问自己：“挪动时哪个重力帮着往下拉（正功），哪个重力拖后腿阻止往上爬（负功）？”',
        explanation: '$m_1$ 下降高度 $\\delta s\\sin 30^\\circ$（重力做正功），$m_2$ 上升高度 $\\delta s\\sin 60^\\circ$（重力做负功）。',
      },
      {
        prompt: '令总虚功 $\\delta W = 0$，平衡时质量比 $m_1 / m_2$ 必须等于多少？',
        choices: ['$1$', '$\\sqrt{3}$', '$1/\\sqrt{3}$', '$2$'],
        correctIndex: 1,
        hint: '$m_1 \\sin 30^\\circ = m_2 \\sin 60^\\circ$，代入 $\\sin 30^\\circ = \\frac{1}{2}$、$\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$！',
        explanation: '$m_1 / m_2 = \\sin 60^\\circ / \\sin 30^\\circ = \\sqrt{3}$。全程未求一个支持力与张力！',
      },
    ],
  },
  {
    id: 'drill-5-2-2',
    sectionId: '5.2',
    title: '微练兵 2：拉格朗日未定乘数反求约束反力',
    subtitle: '看懂怎么故意“松开约束”把支持力请回方程里',
    difficulty: '进阶',
    rewardXp: 40,
    steps: [
      {
        prompt: '质点受光滑球面约束 $f(r) = r - R = 0$。若想用未定乘数法求出球面径向支持力，需解除该约束并计算 $\\frac{\\partial f}{\\partial r}$，其值等于？',
        choices: ['$0$', '$1$', '$R$', '$-1/R$'],
        correctIndex: 1,
        hint: '对 $f(r) = r - R$ 关于 $r$ 求普通导数即可！',
        explanation: '$\\frac{\\partial f}{\\partial r} = 1$，因此径向广义约束反力 $R_r = \\lambda \\frac{\\partial f}{\\partial r}$ 数值上就直接等于 $\\lambda$！',
      },
      {
        prompt: '在未定乘数方程 $Q_\\alpha + \\lambda\\frac{\\partial f}{\\partial q_\\alpha} = 0$ 中，引入附加项 $\\lambda\\,\\delta f$ 的物理直觉是什么？',
        choices: [
          '强行加入滑动摩擦力',
          '把动能改成势能',
          '允许坐标微小违背约束 $\\delta f \\neq 0$，让原本垂直不做虚功的反力现身做功 $\\lambda\\,\\delta f$',
          '把非定常约束变成定常约束',
        ],
        correctIndex: 2,
        hint: '平时支持力隐身是因为 $\\delta f = 0$；一旦松开 $\\delta f \\neq 0$ 会发生什么？',
        explanation: '极妙！松开哪条约束，对应的约束反力就会乘上 $\\delta f$ 跳出来，乘数 $\\lambda$ 直接给出它的大小。',
      },
      {
        prompt: '若约束换为固定光滑斜坡 $f(x, y) = y - x\\tan\\alpha = 0$，由 $R_x = \\lambda\\frac{\\partial f}{\\partial x},\\; R_y = \\lambda\\frac{\\partial f}{\\partial y}$，反力矢量 $(R_x, R_y)$ 的方向比例为？',
        choices: ['$(1, \\tan\\alpha)$（沿斜面切向）', '$(0, 1)$（竖直向上）', '$(\\tan\\alpha, 1)$', '$(-\\tan\\alpha, 1)$（沿斜面法向，严格垂直于斜面）'],
        correctIndex: 3,
        hint: '分别求 $\\frac{\\partial f}{\\partial x}$ 与 $\\frac{\\partial f}{\\partial y}$！',
        explanation: '$\\nabla f = (-\\tan\\alpha, 1)$ 恰好与斜面切向 $(1, \\tan\\alpha)$ 点乘为零，自动保证光滑支持力沿斜面法向！',
      },
    ],
  },

  // ===================== §5.3 =====================
  {
    id: 'drill-5-3-1',
    sectionId: '5.3',
    title: '微练兵 1：可动斜面写 L = T − V 与白捡循环积分',
    subtitle: '攻克 90% 新手易错的“惯性系绝对速度合成”',
    difficulty: '基础',
    rewardXp: 40,
    steps: [
      {
        prompt: '倾角 $\\alpha$ 的光滑斜面（质量 $M$）在光滑水平桌面移动（坐标 $X$ 向右），滑块（质量 $m$）沿斜面向右下方滑动距离 $s$。滑块绝对坐标 $x = X + s\\cos\\alpha,\\; y = -s\\sin\\alpha$，则滑块绝对速度平方 $v_m^2$ 为？',
        choices: [
          '$\\dot{X}^2 + \\dot{s}^2 + 2\\dot{X}\\dot{s}\\cos\\alpha$',
          '$\\dot{X}^2 + \\dot{s}^2$',
          '$\\dot{X}^2 + \\dot{s}^2 - 2\\dot{X}\\dot{s}\\sin\\alpha$',
          '$(\\dot{X} + \\dot{s})^2$',
        ],
        correctIndex: 0,
        hint: '把 $\\dot{x} = \\dot{X} + \\dot{s}\\cos\\alpha$ 与 $\\dot{y} = -\\dot{s}\\sin\\alpha$ 平方相加，展开 $(a+b)^2$ 别丢交叉项！',
        explanation: '$\\dot{x}^2 + \\dot{y}^2 = \\dot{X}^2 + 2\\dot{X}\\dot{s}\\cos\\alpha + \\dot{s}^2(\\cos^2\\alpha + \\sin^2\\alpha) = \\dot{X}^2 + \\dot{s}^2 + 2\\dot{X}\\dot{s}\\cos\\alpha$！',
      },
      {
        prompt: '拼出 $L = \\frac{1}{2}(M+m)\\dot{X}^2 + \\frac{1}{2}m\\dot{s}^2 + m\\dot{X}\\dot{s}\\cos\\alpha + mgs\\sin\\alpha$。扫一眼 $L$，哪个广义坐标是**循环坐标**？',
        choices: ['$s$（滑块沿斜面距离）', '$X$（斜面水平位置，因 $L$ 不显含 $X$）', '两者都是', '两者都不是'],
        correctIndex: 1,
        hint: '看看公式里缺了哪一个不带点的位置字母！',
        explanation: '$L$ 里只出现了 $\\dot{X}$ 没出现 $X$（整个系统左右平移物理规律不变），故 $X$ 是循环坐标！',
      },
      {
        prompt: '由循环坐标 $X$ 立刻得到的守恒广义动量 $p_X = \\frac{\\partial L}{\\partial \\dot{X}}$ 等于？',
        choices: [
          '$M\\dot{X} = \\text{const}$',
          '$m\\dot{s} + m\\dot{X}\\cos\\alpha = \\text{const}$',
          '$(M+m)\\dot{X} + m\\dot{s}\\cos\\alpha = \\text{const}$',
          '$M\\dot{X} - m\\dot{s}\\sin\\alpha = \\text{const}$',
        ],
        correctIndex: 2,
        hint: '固定其他字母，把 $L$ 中含 $\\dot{X}$ 的两项对 $\\dot{X}$ 求偏导！',
        explanation: '正是系统水平方向的总动量守恒！用拉氏量看对称性，1 秒白捡首次积分。',
      },
    ],
  },
  {
    id: 'drill-5-3-2',
    sectionId: '5.3',
    title: '微练兵 2：旋转圆环的 h vs E 与分岔临界角速度',
    subtitle: '彻底拿下周衍柏第五章最高频压轴考点',
    difficulty: '真题感',
    rewardXp: 45,
    steps: [
      {
        prompt: '半径 $R$ 光滑竖直圆环绕竖直直径以恒定角速度 $\\omega$ 旋转，小珠绝对动能 $T = \\frac{1}{2}mR^2\\dot{\\theta}^2 + \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$。关于广义速度 $\\dot{\\theta}$ 的齐次分解 $T = T_2 + T_1 + T_0$ 为？',
        choices: [
          '$T_2 = T,\\; T_0 = 0$',
          '$T_1 = \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$',
          '$T_2 = \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$',
          '$T_2 = \\frac{1}{2}mR^2\\dot{\\theta}^2,\\; T_1 = 0,\\; T_0 = \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$',
        ],
        correctIndex: 3,
        hint: '按 $\\dot{\\theta}$ 的次数分类：含 $\\dot{\\theta}^2$ 的是 $T_2$，完全不含 $\\dot{\\theta}$ 的（即使含 $\\omega^2$）是 $T_0$！',
        explanation: '$\\omega$ 是外加已知常数而非广义速度，因此离心动能项 $\\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$ 是 $\\dot{\\theta}$ 的 0 次项 $T_0$！',
      },
      {
        prompt: '取 $V = -mgR\\cos\\theta$。因为 $\\frac{\\partial L}{\\partial t} = 0$，守恒的广义能量 $h = T_2 - T_0 + V$ 表达式为？（特别注意中间符号！）',
        choices: [
          '$\\frac{1}{2}mR^2\\dot{\\theta}^2 - \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta - mgR\\cos\\theta$',
          '$\\frac{1}{2}mR^2\\dot{\\theta}^2 + \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta - mgR\\cos\\theta$（机械能 $E$）',
          '$\\frac{1}{2}mR^2\\dot{\\theta}^2 - mgR\\cos\\theta$',
          '$\\frac{1}{2}mR^2\\omega^2\\sin^2\\theta + mgR\\cos\\theta$',
        ],
        correctIndex: 0,
        hint: '记住公式 $h = T_2 - T_0 + V$，把 $T_0$ 前面的加号翻成减号！',
        explanation: '太关键了！正是这个减号使 $h = E - 2T_0$：$h$ 严格守恒，而机械能 $E = h + 2T_0$ 随小珠高度剧烈起伏！',
      },
      {
        prompt: '由 $h$ 读出有效势能 $V_{\\text{eff}}(\\theta) = -mgR\\cos\\theta - \\frac{1}{2}mR^2\\omega^2\\sin^2\\theta$，求导得 $V_{\\text{eff}}\'\'(0) = mgR - mR^2\\omega^2$。何时最低点 $\\theta=0$ 失稳分岔？',
        choices: ['$\\omega < \\sqrt{g/R}$', '任意 $\\omega > 0$ 都会失稳', '$\\omega > \\sqrt{g/R}$', '永远稳定'],
        correctIndex: 2,
        hint: '谷底（稳定）要求二阶导 $> 0$；翻成山顶（失稳）则是二阶导 $< 0$！',
        explanation: '当 $\\omega > \\omega_c = \\sqrt{g/R}$ 时，$V_{\\text{eff}}\'\'(0) < 0$，最低点翻脸成不稳定山顶，两侧裂出稳定角 $\\theta_0 = \\pm\\arccos\\!\\left(\\frac{g}{R\\omega^2}\\right)$！',
      },
    ],
  },

  // ===================== §5.4 =====================
  {
    id: 'drill-5-4-1',
    sectionId: '5.4',
    title: '微练兵 1：海森矩阵与西尔维斯特正定判据实战',
    subtitle: '彻底杜绝“漏 2 倍 / 多除 2”与单方向误判鞍点',
    difficulty: '基础',
    rewardXp: 35,
    steps: [
      {
        prompt: '二维势能 $V(x, y) = 2x^2 - 2xy + y^2$。按标准二次型 $V = \\frac{1}{2}(V_{11}x^2 + 2V_{12}xy + V_{22}y^2)$，写出海森矩阵 $V_{\\alpha\\beta} = \\frac{\\partial^2 V}{\\partial q_\\alpha\\partial q_\\beta}$：',
        choices: [
          '$\\begin{pmatrix} 2 & -2 \\\\ -2 & 1 \\end{pmatrix}$',
          '$\\begin{pmatrix} 4 & -1 \\\\ -1 & 2 \\end{pmatrix}$',
          '$\\begin{pmatrix} 4 & -2 \\\\ -2 & 2 \\end{pmatrix}$',
          '$\\begin{pmatrix} 2 & -1 \\\\ -1 & 1 \\end{pmatrix}$',
        ],
        correctIndex: 2,
        hint: '直接求二阶偏导最不会错：$V_{11} = \\frac{\\partial^2 V}{\\partial x^2}$，$V_{12} = \\frac{\\partial^2 V}{\\partial x\\partial y}$，$V_{22} = \\frac{\\partial^2 V}{\\partial y^2}$！',
        explanation: '直接求二阶偏导得 $V_{11}=4,\\; V_{12}=-2,\\; V_{22}=2$，永远不会在 2 倍系数上翻车！',
      },
      {
        prompt: '计算该海森矩阵的顺序主子式 $V_{11}$ 与 $\\det(V)$，判定原点 $(0,0)$ 的稳定性：',
        choices: [
          '$V_{11}=4>0,\\; \\det(V)=4>0 \\implies$ 稳定（椭圆碗底）',
          '$V_{11}=4>0,\\; \\det(V)=-4<0 \\implies$ 不稳定（鞍点）',
          '$\\det(V)=0 \\implies$ 中性平衡',
          '$V_{11}<0 \\implies$ 不稳定（山顶）',
        ],
        correctIndex: 0,
        hint: '$\\det(V) = V_{11}V_{22} - V_{12}^2 = 4 \\times 2 - (-2)^2$！',
        explanation: '$V_{11}=4>0$ 且 $\\det(V)=8-4=4>0$，由西尔维斯特判据矩阵严格正定，平衡必然稳定！',
      },
      {
        prompt: '若把势能交叉项加倍改成 $V = 2x^2 - 4xy + y^2$（此时仍有 $V_{11}=4>0, V_{22}=2>0$，但 $V_{12}=-4$），原点还是稳定平衡吗？',
        choices: ['依然稳定，因为 $V_{11}>0$ 且 $V_{22}>0$', '变成山顶最大值', '无法判定', '变成不稳定鞍点！因为 $\\det(V) = 4\\times 2 - (-4)^2 = -8 < 0$'],
        correctIndex: 3,
        hint: '检查沿着斜对角线 $y = 2x$ 方向势能 $V(x, 2x) = 2x^2 - 8x^2 + 4x^2 = -2x^2 < 0$！',
        explanation: '只看坐标轴方向都是上坡，但沿斜对角方向偷偷裂出了一条下坡沟！$\\det(V) = -8 < 0$ 一眼抓出鞍点！',
      },
    ],
  },
  {
    id: 'drill-5-4-2',
    sectionId: '5.4',
    title: '微练兵 2：亲手解一次三弹簧双振子久期方程',
    subtitle: '列矩阵 → 解行列式 → 读懂两个纯音符姿势',
    difficulty: '真题感',
    rewardXp: 45,
    steps: [
      {
        prompt: '两相同质点 $m$ 由三根劲度均为 $k$ 的弹簧连在两堵固定墙间：$V = \\frac{1}{2}kx_1^2 + \\frac{1}{2}k(x_2-x_1)^2 + \\frac{1}{2}kx_2^2 = kx_1^2 - kx_1x_2 + kx_2^2$。刚度矩阵 $V_{\\alpha\\beta}$ 是？',
        choices: [
          '$\\begin{pmatrix} k & -k \\\\ -k & k \\end{pmatrix}$',
          '$\\begin{pmatrix} 2k & -2k \\\\ -2k & 2k \\end{pmatrix}$',
          '$\\begin{pmatrix} 2k & k \\\\ k & 2k \\end{pmatrix}$',
          '$\\begin{pmatrix} 2k & -k \\\\ -k & 2k \\end{pmatrix}$',
        ],
        correctIndex: 3,
        hint: '分别算 $\\frac{\\partial^2 V}{\\partial x_1^2} = 2k$ 和 $\\frac{\\partial^2 V}{\\partial x_1\\partial x_2} = -k$！',
        explanation: '完美！注意对角元是 $2k$（每球连着两根弹簧），非对角元是 $-k$。',
      },
      {
        prompt: '代入质量矩阵 $T = \\begin{pmatrix} m & 0 \\\\ 0 & m \\end{pmatrix}$，解久期方程 $\\det(V - \\omega^2 T) = (2k - m\\omega^2)^2 - k^2 = 0$，两个本征频率为？',
        choices: [
          '$\\omega_1 = \\sqrt{k/m},\\; \\omega_2 = \\sqrt{2k/m}$',
          '$\\omega_1 = \\sqrt{k/m},\\; \\omega_2 = \\sqrt{3k/m}$',
          '$\\omega_1 = 0,\\; \\omega_2 = \\sqrt{2k/m}$',
          '$\\omega_1 = \\sqrt{2k/m},\\; \\omega_2 = \\sqrt{4k/m}$',
        ],
        correctIndex: 1,
        hint: '直接开方：$2k - m\\omega^2 = \\pm k$，千万别把 $(2k-m\\omega^2)^2$ 硬展开！',
        explanation: '$2k - m\\omega^2 = +k \\Rightarrow \\omega_1 = \\sqrt{k/m}$；$2k - m\\omega^2 = -k \\Rightarrow \\omega_2 = \\sqrt{3k/m}$！',
      },
      {
        prompt: '把低频 $\\omega_1^2 = k/m$ 代回 $(2k - m\\omega_1^2)A_1 - kA_2 = 0$，它对应哪种物理振动姿势？',
        choices: [
          '同相摆动（$A_1 = A_2$，中间弹簧始终保持原长）',
          '反相摆动（$A_1 = -A_2$，中间弹簧剧烈压缩拉伸）',
          '左球不动、右球独振',
          '两球一起匀速平移',
        ],
        correctIndex: 0,
        hint: '解 $kA_1 - kA_2 = 0$ 立刻看出 $A_1$ 和 $A_2$ 的关系！',
        explanation: '$A_1 = A_2$！两球步调一致同向摇晃时，中间弹簧压根没拉也没压，所以频率正好等于单根外墙弹簧的 $\\sqrt{k/m}$！',
      },
    ],
  },

  // ===================== §5.5 =====================
  {
    id: 'drill-5-5-1',
    sectionId: '5.5',
    title: '微练兵 1：极坐标粒子的勒让德变换与正则方程',
    subtitle: '把速度彻底清场，看正则方程怎么自动吐出离心力',
    difficulty: '基础',
    rewardXp: 40,
    steps: [
      {
        prompt: '平面中心力场拉格朗日量 $L = \\frac{1}{2}m(\\dot{r}^2 + r^2\\dot{\\phi}^2) - V(r)$。求两个正则动量 $p_r = \\frac{\\partial L}{\\partial\\dot{r}}$ 与 $p_\\phi = \\frac{\\partial L}{\\partial\\dot{\\phi}}$：',
        choices: [
          '$p_r = m\\dot{r},\\; p_\\phi = m\\dot{\\phi}$',
          '$p_r = mr\\dot{r},\\; p_\\phi = mr\\dot{\\phi}$',
          '$p_r = m\\dot{r},\\; p_\\phi = mr^2\\dot{\\phi}$',
          '$p_r = \\dot{r}/m,\\; p_\\phi = \\dot{\\phi}/(mr^2)$',
        ],
        correctIndex: 2,
        hint: '对 $\\dot{\\phi}$ 求偏导时，$r^2$ 完整保留在前面，于是 $p_\\phi$ 自动就是角动量！',
        explanation: '正确！$p_\\phi = mr^2\\dot{\\phi}$ 随后反解为 $\\dot{\\phi} = \\frac{p_\\phi}{mr^2}$。',
      },
      {
        prompt: '把 $\\dot{r} = p_r/m$、$\\dot{\\phi} = p_\\phi/(mr^2)$ 代入 $H = p_r\\dot{r} + p_\\phi\\dot{\\phi} - L$ 彻底消去速度，得到 $H$ 为？',
        choices: [
          '$\\frac{p_r^2}{2m} + \\frac{p_\\phi^2}{2m} + V(r)$',
          '$\\frac{p_r^2}{2m} - \\frac{p_\\phi^2}{2mr^2} + V(r)$',
          '$\\frac{p_r^2}{2m} + \\frac{1}{2}mr^2\\dot{\\phi}^2 + V(r)$',
          '$\\frac{p_r^2}{2m} + \\frac{p_\\phi^2}{2mr^2} + V(r)$',
        ],
        correctIndex: 3,
        hint: '铁律：表达式里绝不能残留任何带点的 $\\dot{\\phi}$，且分母里一定要保留 $r^2$！',
        explanation: '定常保守系 $H = T + V$，写成动量形式即 $\\frac{p_r^2}{2m} + \\frac{p_\\phi^2}{2mr^2} + V(r)$！',
      },
      {
        prompt: '代入哈密顿正则方程 $\\dot{p}_r = -\\frac{\\partial H}{\\partial r}$（记住固定 $p_\\phi$ 对 $r$ 求偏导！），算出的 $\\dot{p}_r$ 等于？',
        choices: [
          '$+\\frac{p_\\phi^2}{mr^3} - V\'(r)$',
          '$-V\'(r)$',
          '$-\\frac{p_\\phi^2}{mr^3} - V\'(r)$',
          '$\\frac{p_r}{m}$',
        ],
        correctIndex: 0,
        hint: '求导 $\\frac{d}{dr}(r^{-2}) = -2r^{-3}$，再乘上正则方程前面的负号！',
        explanation: '负负得正！$+\\frac{p_\\phi^2}{mr^3} = mr\\dot{\\phi}^2$ 自动把离心效应吐了出来！',
      },
    ],
  },
  {
    id: 'drill-5-5-2',
    sectionId: '5.5',
    title: '微练兵 2：像读气象图一样读穿单摆相空间',
    subtitle: '不解椭圆积分，3 步精准预言单摆的命运',
    difficulty: '进阶',
    rewardXp: 40,
    steps: [
      {
        prompt: '无量纲单摆哈密顿量 $H(q, p) = \\frac{1}{2}p^2 + (1 - \\cos q)$，它的正则方程组 $(\\dot{q}, \\dot{p})$ 是？',
        choices: [
          '$\\dot{q} = -p,\\; \\dot{p} = \\sin q$',
          '$\\dot{q} = p,\\; \\dot{p} = -\\sin q$',
          '$\\dot{q} = \\sin q,\\; \\dot{p} = -p$',
          '$\\dot{q} = p,\\; \\dot{p} = \\cos q$',
        ],
        correctIndex: 1,
        hint: '$\\dot{q} = +\\frac{\\partial H}{\\partial p}$，$\\dot{p} = -\\frac{\\partial H}{\\partial q}$，且 $\\frac{d}{dq}(1 - \\cos q) = +\\sin q$！',
        explanation: '一正一负：$\\dot{q} = p$，$\\dot{p} = -\\sin q$。在 $q>0$ 时 $\\dot{p}<0$ 往回拉，直觉立刻自检通过！',
      },
      {
        prompt: '倒立最高点 $(q, p) = (\\pi, 0)$ 是分隔“摆动”与“整周旋转”的不稳定鞍点，它对应的分界线能量 $E_{\\text{sep}} = H(\\pi, 0)$ 为？',
        choices: ['$0$', '$1$', '$2$', '$\\pi$'],
        correctIndex: 2,
        hint: '代入 $p = 0,\\; \\cos\\pi = -1$ 算 $1 - (-1)$！',
        explanation: '$E_{\\text{sep}} = 2$！$E < 2$ 困在金色鱼眼里往复摆动，$E > 2$ 冲破鱼眼整周旋转！',
      },
      {
        prompt: '若单摆在最低点 $q = 0$ 获得初动量 $p_0 = 2.2$，不解方程直接预言它的运动形态：',
        choices: [
          '在最低点附近做往复摆动（闭合椭圆）',
          '恰好渐近停在倒立最高点（分界线）',
          '振幅衰减最终静止',
          '翻过最高点持续整周旋转（因 $H = \\frac{1}{2}\\times 2.2^2 = 2.42 > 2$）',
        ],
        correctIndex: 3,
        hint: '算一下初态能量 $H(0, 2.2) = \\frac{1}{2}p_0^2$，拿它和临界值 $2$ 比一比！',
        explanation: '因为 $H = 2.42 > 2$，它已经越过金色分界线，必做无阻尼整周持续翻转！',
      },
    ],
  },

  // ===================== §5.6 =====================
  {
    id: 'drill-5-6-1',
    sectionId: '5.6',
    title: '微练兵 1：用莱布尼茨律 3 步速算泊松括号',
    subtitle: '告别满纸偏导展开，像乘法求导一样算角动量代数',
    difficulty: '基础',
    rewardXp: 40,
    steps: [
      {
        prompt: '用莱布尼茨乘法律速算单项括号 $\\{x p_y,\\; y p_z\\}$（只找唯一能配对的共轭对 $(y, p_y)$！），结果等于？',
        choices: ['$+x p_z$', '$-x p_z$', '$0$', '$x y p_y p_z$'],
        correctIndex: 1,
        hint: '把不参与配对的 $x, p_z$ 当常数提出来，剩下 $\\{p_y, y\\}$——记住 $\\{q, p\\}=+1$，反过来 $\\{p, q\\} = ?$',
        explanation: '$\\{x p_y, y p_z\\} = x p_z \\{p_y, y\\} = -x p_z$！1 秒出答案，不用写 6 项偏导！',
      },
      {
        prompt: '同理展开 $\\{L_x, L_y\\} = \\{y p_z - z p_y,\\; z p_x - x p_z\\}$，把唯二非零项 $\\{y p_z, z p_x\\} + \\{-z p_y, -x p_z\\}$ 合并得？',
        choices: ['$-L_z$', '$0$', '$x p_y - y p_x = L_z$', '$L_x + L_y$'],
        correctIndex: 2,
        hint: '第一项提 $y p_x\\{p_z, z\\} = -y p_x$，第二项提 $x p_y\\{z, p_z\\} = +x p_y$！',
        explanation: '合并即得 $x p_y - y p_x = L_z$！这就是著名的三维角动量泊松代数！',
      },
      {
        prompt: '在三维中心力场中，如果已经验证 $L_x$ 和 $L_y$ 守恒，为什么不用再算 $\\{L_z, H\\}$ 就能直接断定 $L_z$ 也守恒？',
        choices: [
          '由泊松定理：两个运动积分的泊松括号 $\\{L_x, L_y\\} = L_z$ 必然仍是运动积分',
          '因为三个坐标轴名字对称',
          '因为角动量永远等于 0',
          '因为能量守恒',
        ],
        correctIndex: 0,
        hint: '想想 §5.6(2) 那个用雅可比恒等式证明的“知二推三”大定理！',
        explanation: '泊松定理是守恒律生成器：免费从 $L_x, L_y$ 生出 $L_z$，把行星轨道死死钉在一个平面内！',
      },
    ],
  },
  {
    id: 'drill-5-6-2',
    sectionId: '5.6',
    title: '微练兵 2：守恒量判定与显含时间积分实战',
    subtitle: '避开期末考试最爱考的“漏掉 ∂f/∂t”陷阱',
    difficulty: '进阶',
    rewardXp: 40,
    steps: [
      {
        prompt: '一维谐振子 $H = \\frac{p^2}{2m} + \\frac{1}{2}m\\omega^2 q^2$，用莱布尼茨律计算 $\\{q^2, H\\}$ 等于？',
        choices: ['$0$', '$-2m\\omega^2 q^2$', '$\\frac{p}{m}$', '$\\frac{2qp}{m}$'],
        correctIndex: 3,
        hint: '$\\{q^2, q^2\\} = 0$，只需算 $\\{q^2, \\frac{p^2}{2m}\\} = 2q\\{q, \\frac{p^2}{2m}\\} = 2q \\cdot \\frac{2p}{2m}\\{q, p\\}$！',
        explanation: '结果是 $\\frac{2qp}{m} = 2q\\dot{q} = \\frac{d(q^2)}{dt}$，直接吻合链式法则自检！',
      },
      {
        prompt: '一维自由粒子 $H = \\frac{p^2}{2m}$，检验显含时间的力学量 $f = q - \\frac{p}{m}t$ 是否守恒。它的两项 $\\frac{\\partial f}{\\partial t}$ 与 $\\{f, H\\}$ 分别是？',
        choices: [
          '$\\frac{\\partial f}{\\partial t} = -\\frac{p}{m},\\; \\{f, H\\} = +\\frac{p}{m}$（相加为 0，严格守恒！）',
          '$\\frac{\\partial f}{\\partial t} = 0,\\; \\{f, H\\} = 0$',
          '$\\frac{\\partial f}{\\partial t} = -\\frac{p}{m},\\; \\{f, H\\} = 0$（不守恒）',
          '$\\frac{\\partial f}{\\partial t} = +\\frac{p}{m},\\; \\{f, H\\} = +\\frac{p}{m}$',
        ],
        correctIndex: 0,
        hint: '分别对显含的 $t$ 求偏导，再算 $\\{q, \\frac{p^2}{2m}\\} = +\\frac{p}{m}$！',
        explanation: '两项正负精准抵消！物理上 $q - vt = q_0$ 正是自由粒子的初始出发位置，当然永远守恒！',
      },
      {
        prompt: '只要哈密顿量 $H(q, p)$ 不显含时间 $t$，无论势能 $V(q)$ 多么复杂扭曲，为什么 $H$ 本身永远是运动积分？',
        choices: [
          '因为所有系统的动能都恒定',
          '因为势能对时间导数为 0',
          '因为 $\\frac{dH}{dt} = \\frac{\\partial H}{\\partial t} + \\{H, H\\} = 0 + 0 = 0$（反对称性保证 $\\{H, H\\} \\equiv 0$）',
          '因为广义动量守恒',
        ],
        correctIndex: 2,
        hint: '交换次序变负号：$\\{H, H\\} = -\\{H, H\\} \\implies \\{H, H\\} \\equiv 0$！',
        explanation: '一行代数证明能量守恒！反对称性带来的简洁美感，正是哈密顿-泊松体系的灵魂。',
      },
    ],
  },

  // ===================== §5.7 =====================
  {
    id: 'drill-5-7-1',
    sectionId: '5.7',
    title: '微练兵 1：亲手走完 δS = 0 导出拉氏方程的核心 3 步',
    subtitle: '掌握变分法唯一万金油大招——分部积分甩导数',
    difficulty: '基础',
    rewardXp: 40,
    steps: [
      {
        prompt: '计算 $\\delta S = \\int_{t_1}^{t_2}\\left(\\frac{\\partial L}{\\partial q}\\delta q + \\frac{\\partial L}{\\partial \\dot{q}}\\delta\\dot{q}\\right)dt = 0$ 时，为了把 $\\delta q$ 提成公因子，第一步先用哪条变分法则处理 $\\delta\\dot{q}$？',
        choices: [
          '$\\delta\\dot{q} = 0$',
          '$\\delta\\dot{q} = \\frac{d}{dt}(\\delta q)$（等时变分与求导可交换）',
          '$\\delta\\dot{q} = \\dot{q}\\,\\delta t$',
          '$\\delta\\dot{q} = -\\delta q$',
        ],
        correctIndex: 1,
        hint: '因为是等时变分（时间网格没动），先相减再求导 = 先求导再相减！',
        explanation: '换成 $\\frac{d}{dt}(\\delta q)$ 后，就可以祭出微积分的“分部积分”大招把导数甩到前面去！',
      },
      {
        prompt: '对 $\\int_{t_1}^{t_2}\\frac{\\partial L}{\\partial\\dot{q}}\\frac{d(\\delta q)}{dt}dt$ 分部积分得 $\\left[\\frac{\\partial L}{\\partial\\dot{q}}\\delta q\\right]_{t_1}^{t_2} - \\int_{t_1}^{t_2}\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}}\\right)\\delta q\\,dt$。边界项为什么自动蒸发？',
        choices: [
          '因为端点速度一定等于 0',
          '因为 $L$ 在两端等于 0',
          '因为分部积分本身没有边界项',
          '因为起止时空点钉死，变分满足 $\\delta q(t_1) = \\delta q(t_2) = 0$',
        ],
        correctIndex: 3,
        hint: '回忆实验左图那两个黑点 $(t_1, q_1)$ 和 $(t_2, q_2)$：你拖动蓝色节点时，两端点能动吗？',
        explanation: '两端钉死 $\\delta q(t_1) = \\delta q(t_2) = 0$ 让边界项直接归零，只剩干净的积分项！',
      },
      {
        prompt: '合并成 $\\int_{t_1}^{t_2}\\left[\\frac{\\partial L}{\\partial q} - \\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}}\\right)\\right]\\delta q(t)\\,dt = 0$ 后，费曼如何直观证明中括号在每一点都必须为 0？',
        choices: [
          '令 $\\delta q(t)$ 等于常数 1',
          '对两边同时再求一次时间导数',
          '把 $\\delta q(t)$ 取成只在任意时刻 $t_0$ 鼓起的一瞬“局部小凸起 (Blip)”，积分只挑出中括号在 $t_0$ 的值',
          '假设 $L$ 不含 $q$',
        ],
        correctIndex: 2,
        hint: '回忆你在 交互 5.7 里拖动的“费曼局部小凸起 (Blip)”滑块！',
        explanation: '小凸起指哪打哪，逼出欧拉-拉格朗日方程在每一个瞬间都严格成立——全局原理完美等价于局部微分方程！',
      },
    ],
  },
  {
    id: 'drill-5-7-2',
    sectionId: '5.7',
    title: '微练兵 2：作用量增量、平稳鞍点与费曼量子路径积分',
    subtitle: '把经典变分原理与现代量子物理连成一条直线',
    difficulty: '进阶',
    rewardXp: 45,
    steps: [
      {
        prompt: '自由粒子 $L = \\frac{1}{2}m\\dot{q}^2$ 在 $[0, T]$ 间从 $0$ 走到 $d$，真实路径是匀速直线 $q_0(t) = \\frac{d}{T}t$。加上两端为零的任意扭曲 $\\eta(t)$ 后，作用量增量 $\\Delta S = S[q_0 + \\eta] - S[q_0]$ 化简为？',
        choices: [
          '$\\int_0^T \\frac{1}{2}m\\dot{\\eta}^2\\,dt \\ge 0$（交叉项因两端 $\\eta=0$ 严格消去）',
          '$\\int_0^T m\\dot{q}_0\\dot{\\eta}\\,dt$',
          '$-\\int_0^T \\frac{1}{2}m\\dot{\\eta}^2\\,dt \\le 0$',
          '$0$',
        ],
        correctIndex: 0,
        hint: '展开 $\\frac{1}{2}m(\\dot{q}_0 + \\dot{\\eta})^2$：因为 $\\dot{q}_0$ 是常数，交叉项积分 $m\\dot{q}_0[\\eta(T)-\\eta(0)] = 0$！',
        explanation: '剩下一个纯平方积分 $\\int \\frac{1}{2}m\\dot{\\eta}^2 dt > 0$——这就是费曼“开车上学无论怎么折腾都赢不了匀速直线”的 2 行严格证明！',
      },
      {
        prompt: '一维简谐振子的演化时间超过半个周期（$\\omega T > \\pi$）时，哈密顿原理 $\\delta S = 0$ 还能用吗？',
        choices: [
          '彻底失效，拉氏方程不再成立',
          '此时作用量取严格最大值',
          '只有把质量减半才能用',
          '完全有效！此时真实路径变成泛函鞍点（不再是绝对极小），但一阶变分 $\\delta S = 0$ 依然严格成立',
        ],
        correctIndex: 3,
        hint: '这就是为什么教材与费曼都强调严格叫“平稳作用量原理”而不只叫“最小”！',
        explanation: '切记：$\\delta S = 0$ 要的是一阶斜率为零（平稳值），短时间是极小值，跨过共轭点后成鞍点，但方程铁打不动！',
      },
      {
        prompt: '费曼在量子路径积分里用小箭头 $e^{iS/\\hbar}$ 揭示了粒子“挑选”经典路径的真相：为什么远离 $\\delta S = 0$ 的荒唐路径最后看不见？',
        choices: [
          '因为能量不够走不到那里',
          '因为远离平稳点处相邻路径的 $S$ 变化剧烈，相位 $S/\\hbar$ 疯狂旋转，箭头首尾打架抵消成零',
          '因为荒唐路径的概率幅模长比经典路径小',
          '因为普朗克常数 $\\hbar$ 很大',
        ],
        correctIndex: 1,
        hint: '每条路径的箭头长度其实**完全一样**！区别全在于相邻箭头的方向是“齐刷刷指向同一边”还是“乱转抵消”！',
        explanation: '恭喜打通现代物理任督二脉！宏观下 $S \\gg \\hbar$，只有 $\\delta S = 0$ 谷底处相位停滞、千军万马同向相长！',
      },
    ],
  },
];

/**
 * 闯关与诊断中心综合题库（28 道高质量考前诊断题：4 题/节 × 7 节）
 * 涵盖概念辨析、快速手算与周衍柏第五章高频易错陷阱
 */
export const ARENA_QUESTIONS: ArenaQuestion[] = [
  // §5.1 (4)
  {
    id: 'aq-5-1-1',
    sectionId: '5.1',
    kind: '快速手算',
    question: '一根刚性轻杆两端焊着两个质点（哑铃模型），在三维空间中自由运动，它共有几个自由度？',
    options: ['3 个', '4 个', '5 个（$3\\times 2 - 1 = 5$）', '6 个'],
    correctIndex: 2,
    explanation: '2 个空间质点原本有 $3\\times 2 = 6$ 个坐标，刚性杆距离固定 $(x_1-x_2)^2+(y_1-y_2)^2+(z_1-z_2)^2 = l^2$ 消耗 1 个完整约束，剩 5 个自由度。',
  },
  {
    id: 'aq-5-1-2',
    sectionId: '5.1',
    kind: '易错陷阱',
    question: '质点放在固定光滑半球顶自由滑落（$r \\ge R$），它在贴面下滑至 $\\theta_c = \\arccos(2/3)$ 脱离，该约束属于？',
    options: ['定常、双面、完整约束', '非定常、双面约束', '运动约束', '定常、单面、不完整（不等式）约束'],
    correctIndex: 3,
    explanation: '不等式约束 $r \\ge R$ 属于单面约束，且不能无条件化为等式消去自由度（脱离后自由度突增），故归类为定常、单面、不完整约束。',
  },
  {
    id: 'aq-5-1-3',
    sectionId: '5.1',
    kind: '直觉辨析',
    question: '关于水平桌面上直立无滑动滚动的薄圆盘，下列哪句描述最精准？',
    options: [
      '有 4 个位形坐标 $(x,y,\\theta,\\phi)$，但瞬时独立广义速度只有 2 个（$\\dot{\\theta},\\dot{\\phi}$）',
      '只有 2 个位形坐标和 2 个速度自由度',
      '有 4 个独立速度自由度',
      '它根本不能拐弯',
    ],
    correctIndex: 0,
    explanation: '这就是不完整约束的标志性特征：不可积微分约束卡死了瞬时速度维数，却不能削减位形空间维数！',
  },
  {
    id: 'aq-5-1-4',
    sectionId: '5.1',
    kind: '直觉辨析',
    question: '在定常完整约束下，若选用了不含时间 $t$ 的广义坐标变换 $\\mathbf{r}_i(q_1,\\dots,q_s)$，那么速度展开式里哪一项恒为零？',
    options: ['$\\frac{\\partial\\mathbf{r}_i}{\\partial q_\\alpha}$', '$\\frac{\\partial\\mathbf{r}_i}{\\partial t}$', '$\\dot{q}_\\alpha$', '动能 $T_2$'],
    correctIndex: 1,
    explanation: '变换式不显含时间 $t$ 时，$\\frac{\\partial\\mathbf{r}_i}{\\partial t} \\equiv 0$，于是动能严格为广义速度的纯二次齐次函数 $T = T_2$。',
  },

  // §5.2 (4)
  {
    id: 'aq-5-2-1',
    sectionId: '5.2',
    kind: '易错陷阱',
    question: '下面哪种约束**不是**理想约束？',
    options: [
      '匀速向右平动的光滑斜面',
      '无滑动纯滚动接触面（静摩擦力作用点瞬时静止）',
      '存在滑动摩擦的粗糙固定斜面',
      '不可伸长轻绳连接两滑块',
    ],
    correctIndex: 2,
    explanation: '粗糙面上的滑动摩擦力沿斜面切向（与真实相对滑动方向相反），对沿斜面的任意切向虚位移 $\\delta\\mathbf{r}$ 有 $\\mathbf{f}\\cdot\\delta\\mathbf{r} = \\pm f|\\delta\\mathbf{r}| \\neq 0$，因此不是理想约束！',
  },
  {
    id: 'aq-5-2-2',
    sectionId: '5.2',
    kind: '直觉辨析',
    question: '在匀加速向上运动的电梯地板上，放着一个光滑滑块。下列关于地板支持力 $\\mathbf{N}$ 做功的说法正确的是？',
    options: [
      '实功不为 0（地板带着滑块上升），但虚功严格为 0（冻住地板后 $\\delta\\mathbf{r}$ 水平）',
      '实功不为 0，虚功也不为 0',
      '实功为 0，虚功不为 0',
      '实功和虚功都为 0',
    ],
    correctIndex: 0,
    explanation: '牢记“虚位移按下时间暂停键 $\\delta t=0$”：电梯冻住时滑块只能水平挪动，支持力竖直向上与之严格垂直，虚功恒为 0！',
  },
  {
    id: 'aq-5-2-3',
    sectionId: '5.2',
    kind: '快速手算',
    question: '顶点固定、底端挂重力为 $P$ 的重物的铰接菱形剪式机构（4 根质量均为 $m$ 的杆，左右铰链各受水平向外拉力 $F$，杆与竖直线夹角 $\\theta$），用虚功原理得出的平衡拉力 $F$ 为？',
    options: ['$(mg + P)\\tan\\theta$', '$(2mg + P)\\tan\\theta$', '$(4mg + P)\\sin\\theta$', '$(2mg + P)\\cot\\theta$'],
    correctIndex: 1,
    explanation: '4 杆质心距顶铰链向下深度为 $l\\cos\\theta$（总重 $4mg$），重物向下深度为 $2l\\cos\\theta$，水平跨度为 $2l\\sin\\theta$：虚功 $2l[F\\cos\\theta - (2mg+P)\\sin\\theta]\\delta\\theta = 0 \\implies F = (2mg+P)\\tan\\theta$。',
  },
  {
    id: 'aq-5-2-4',
    sectionId: '5.2',
    kind: '直觉辨析',
    question: '若系统广义坐标选定为角度 $\\theta$，则与之共轭的广义力 $Q_\\theta$ 的物理量纲是什么？',
    options: ['力（牛顿 $\\text{N}$）', '能量（$\\text{J}$）', '无量纲', '力矩（$\\text{N}\\cdot\\text{m}$）'],
    correctIndex: 3,
    explanation: '因为虚功 $\\delta W = Q_\\theta\\,\\delta\\theta$ 必须具有功（$\\text{N}\\cdot\\text{m}$）的量纲，而 $\\delta\\theta$ 是弧度（无量纲），故 $Q_\\theta$ 必为力矩！',
  },

  // §5.3 (4)
  {
    id: 'aq-5-3-1',
    sectionId: '5.3',
    kind: '直觉辨析',
    question: '若给拉格朗日量加上任意只含坐标和时间的函数全导数 $L\' = L + \\frac{df(q, t)}{dt}$，运动方程会怎样变化？',
    options: ['完全不变（拉格朗日量的规范不变性）', '增加一个额外外力项', '只有在 $f$ 不含 $t$ 时才不变', '动能会翻倍'],
    correctIndex: 0,
    explanation: '由哈密顿原理 $\\int_{t_1}^{t_2}\\frac{df}{dt}dt = f(q_2,t_2)-f(q_1,t_1)$ 只依赖固定端点，变分恒为零，故运动方程丝毫不变！',
  },
  {
    id: 'aq-5-3-2',
    sectionId: '5.3',
    kind: '易错陷阱',
    question: '小珠在绕竖直直径匀速旋转的光滑圆环上滑动。为什么说它是验证“$h$ 守恒但 $E$ 不守恒”的头号范例？',
    options: [
      '因为圆环存在隐蔽空气阻力',
      '因为重力势能显含时间',
      '因为角动量不守恒',
      '因为 $\\partial L/\\partial t = 0$ 使 $h = T_2 - T_0 + V$ 守恒，但非定常项 $T_0 \\neq 0$ 使 $E = h + 2T_0$ 随 $\\theta$ 变化',
    ],
    correctIndex: 3,
    explanation: '电机通过光滑圆环持续做实功导致 $E$ 增减，而 $L$ 不显含 $t$ 保证了广义能量 $h = T_2 - T_0 + V$ 严格守恒！',
  },
  {
    id: 'aq-5-3-3',
    sectionId: '5.3',
    kind: '易错陷阱',
    question: '处理含有**不完整微分约束** $\\sum a_{\\beta\\alpha}\\dot{q}_\\alpha = 0$ 的系统时，下列哪种做法是**绝对禁止**的？',
    options: [
      '先按无约束坐标写 $L$ 并求拉格朗日方程，右边加上 $\\sum \\lambda_\\beta a_{\\beta\\alpha}$',
      '先把不完整约束代入 $L$ 中消掉一个速度，再对化简后的 $L$ 套标准拉格朗日方程',
      '把乘数方程和微分约束方程联立求解',
      '在冻结时间 $\\delta t=0$ 下写虚位移条件 $\\sum a_{\\beta\\alpha}\\delta q_\\alpha = 0$',
    ],
    correctIndex: 1,
    explanation: '千万不能把不完整约束提前塞进 $L$ 里再变分求导！那样会破坏变分与约束的不可积关系，算出完全错误的方程。',
  },
  {
    id: 'aq-5-3-4',
    sectionId: '5.3',
    kind: '快速手算',
    question: '极短冲击瞬间 $\\Delta t \\to 0$，冲击拉格朗日方程 $\\Delta p_\\alpha = Q_\\alpha^*$ 中为什么可以把重力、弹簧弹力通通扔掉？',
    options: [
      '因为冲击时物体失重了',
      '因为保守力不做功',
      '因为有限力在 $\\Delta t \\to 0$ 内的时间积分 $\\int F\\,dt \\to 0$，只有冲击冲量 $\\mathbf{I}$ 贡献非零跃变',
      '因为位置坐标突然跳变',
    ],
    correctIndex: 2,
    explanation: '有限量在趋零时间段里的积分趋于零，而位置来不及变化（$\\Delta q_\\alpha = 0$），方程直接退化成线性代数方程组 $M\\Delta\\dot{\\mathbf{q}} = \\mathbf{Q}^*$！',
  },

  // §5.4 (4)
  {
    id: 'aq-5-4-1',
    sectionId: '5.4',
    kind: '易错陷阱',
    question: '某二维势能二次型写成 $V = x_1^2 - 3x_1x_2 + 2x_2^2$。它的对称刚度矩阵非对角元 $V_{12} = V_{21}$ 等于多少？',
    options: ['$-1.5$', '$-6$', '$-3$', '$+3$'],
    correctIndex: 2,
    explanation: '标准二次型 $V = \\frac{1}{2}V_{11}x_1^2 + V_{12}x_1x_2 + \\frac{1}{2}V_{22}x_2^2$ 外面已有 $\\frac{1}{2}$！直接算 $V_{12} = \\frac{\\partial^2 V}{\\partial x_1\\partial x_2} = -3$！',
  },
  {
    id: 'aq-5-4-2',
    sectionId: '5.4',
    kind: '直觉辨析',
    question: '两只相同单摆用极软弹簧相连，只拉左摆松手出现“能量来回传球（拍频）”。如果把耦合弹簧换得**越来越软**（$k\'$ 变小），传完一次球的时间会怎么变？',
    options: ['越来越长（因为频率差 $\\Delta\\omega = \\omega_2 - \\omega_1$ 变小，拍频周期 $2\\pi/\\Delta\\omega$ 拉长）', '越来越短（传得更快）', '完全不变', '立刻停止振动'],
    correctIndex: 0,
    explanation: '直觉极限自检！$k\' \\to 0$ 等于剪断弹簧，能量永远传不过去，拍频周期当然趋于无穷大！',
  },
  {
    id: 'aq-5-4-3',
    sectionId: '5.4',
    kind: '直觉辨析',
    question: '多自由度小振动中，不同本征频率对应的简正特征向量满足“$T$-正交性” $\\mathbf{A}^{(l)T} T \\mathbf{A}^{(k)} = \\delta_{kl}$，它的物理意义是什么？',
    options: [
      '两个模式的振幅必须相等',
      '所有质点沿垂直方向运动',
      '系统一定存在零频模',
      '换用简正坐标 $Q_k$ 后，动能与势能里的交叉项彻底消失，各简正模式能量完全独立、互不串扰',
    ],
    correctIndex: 3,
    explanation: '同时对角化 $T$ 和 $V$ 后，复杂耦合系立刻解耦成 $s$ 个毫不相干的一维独立简谐振子！',
  },
  {
    id: 'aq-5-4-4',
    sectionId: '5.4',
    kind: '快速手算',
    question: '对称线性三原子分子（如 $\\text{CO}_2$，两端氧质量 $m$，中心碳质量 $M$，键刚度 $k$），对称伸缩模（碳静止、两氧反相）的频率 $\\omega_1$ 是？',
    options: ['$\\omega_1 = 0$', '$\\omega_1 = \\sqrt{k/m}$', '$\\omega_1 = \\sqrt{\\frac{k}{m}(1 + \\frac{2m}{M})}$', '$\\omega_1 = \\sqrt{2k/M}$'],
    correctIndex: 1,
    explanation: '碳原子稳如泰山不动，等效成一面固定墙，左右两颗氧原子各自连着一根刚度 $k$ 的弹簧独立振动，频率一眼看出就是 $\\sqrt{k/m}$！',
  },

  // §5.5 (4)
  {
    id: 'aq-5-5-1',
    sectionId: '5.5',
    kind: '直觉辨析',
    question: '从拉格朗日量 $L(\\dot{q})$ 经过勒让德变换得到 $H(p) = p\\dot{q} - L$，从几何上看 $p$ 和 $-H$ 分别对应 $L(\\dot{q})$ 切线的什么？',
    options: [
      '$p$ 是切点横坐标，$-H$ 是切点纵坐标',
      '$p$ 是切线斜率，$-H$ 是切线在纵轴上的截距',
      '$p$ 是曲率半径，$H$ 是曲线面积',
      '$p$ 是法线斜率，$H$ 是横轴截距',
    ],
    correctIndex: 1,
    explanation: '切线方程 $y = p\\dot{q} + b$ 过点 $(\\dot{q}, L)$，故纵轴截距 $b = L - p\\dot{q} = -H$！',
  },
  {
    id: 'aq-5-5-2',
    sectionId: '5.5',
    kind: '直觉辨析',
    question: '哈密顿正则方程 $\\dot{q} = +\\frac{\\partial H}{\\partial p},\\; \\dot{p} = -\\frac{\\partial H}{\\partial q}$ 的“一正一负”结构直接导致相空间流速矢量 $\\mathbf{X}_H$ 的散度 $\\frac{\\partial\\dot{q}}{\\partial q} + \\frac{\\partial\\dot{p}}{\\partial p}$ 等于？',
    options: ['$+1$', '$-1$', '恒等于 $0$（相空间流体不可压缩——刘维尔定理）', '等于总能量 $H$'],
    correctIndex: 2,
    explanation: '$\\frac{\\partial^2 H}{\\partial q\\partial p} - \\frac{\\partial^2 H}{\\partial p\\partial q} \\equiv 0$！相空间体积沿哈密顿流严格守恒，这是统计力学和辛积分器的几何基石！',
  },
  {
    id: 'aq-5-5-3',
    sectionId: '5.5',
    kind: '快速手算',
    question: '一维相对论自由粒子（$m = c = 1$）的拉格朗日量 $L = -\\sqrt{1 - \\dot{q}^2}$，经勒让德变换得到的哈密顿量 $H(p)$ 为？',
    options: ['$\\frac{1}{2}p^2$', '$\\sqrt{1 - p^2}$', '$1 + p^2$', '$\\sqrt{1 + p^2}$'],
    correctIndex: 3,
    explanation: '$p = \\dot{q}/\\sqrt{1-\\dot{q}^2} \\Rightarrow \\dot{q} = p/\\sqrt{1+p^2}$，代入 $p\\dot{q} - L = \\frac{p^2+1}{\\sqrt{1+p^2}} = \\sqrt{1+p^2}$！',
  },
  {
    id: 'aq-5-5-4',
    sectionId: '5.5',
    kind: '直觉辨析',
    question: '为什么处理循环坐标降维时，哈密顿体系比拉格朗日体系更省事？',
    options: [
      '因为 $\\frac{\\partial H}{\\partial q_\\beta} = 0 \\implies p_\\beta = c_\\beta$（常数），直接把常数 $c_\\beta$ 留在 $H$ 里就能降维，无需再构造劳斯函数',
      '因为哈密顿体系没有循环坐标',
      '因为哈密顿方程阶数更高',
      '因为 $H$ 里不含坐标 $q$',
    ],
    correctIndex: 0,
    explanation: '在拉氏体系里不能把循环积分直接代回 $L$（需做劳斯变换），而在哈密顿体系里 $p_\\beta$ 本身就是独立变量，直接当常数代入立刻降维！',
  },

  // §5.6 (4)
  {
    id: 'aq-5-6-1',
    sectionId: '5.6',
    kind: '快速手算',
    question: '对任意光滑函数 $f(q, p)$，泊松括号 $\\{q, f\\}$ 与 $\\{p, f\\}$ 分别等于？',
    options: [
      '$\\{q, f\\} = \\frac{\\partial f}{\\partial p},\\; \\{p, f\\} = -\\frac{\\partial f}{\\partial q}$',
      '$\\{q, f\\} = \\frac{\\partial f}{\\partial q},\\; \\{p, f\\} = \\frac{\\partial f}{\\partial p}$',
      '$\\{q, f\\} = -\\frac{\\partial f}{\\partial p},\\; \\{p, f\\} = \\frac{\\partial f}{\\partial q}$',
      '两者恒为 $0$',
    ],
    correctIndex: 0,
    explanation: '把 $f = H$ 代入立刻验出 $\\{q, H\\} = \\frac{\\partial H}{\\partial p} = \\dot{q}$、$\\{p, H\\} = -\\frac{\\partial H}{\\partial q} = \\dot{p}$！',
  },
  {
    id: 'aq-5-6-2',
    sectionId: '5.6',
    kind: '直觉辨析',
    question: '在证明泊松定理（两个守恒量的括号仍是守恒量）时，最核心、不可替代的代数恒等式是哪一条？',
    options: ['欧拉齐次函数定理', '西尔维斯特判据', '牛顿第三定律', '雅可比恒等式 $\\{f,\\{g,h\\}\\} + \\{g,\\{h,f\\}\\} + \\{h,\\{f,g\\}\\} \\equiv 0$'],
    correctIndex: 3,
    explanation: '雅可比恒等式将 $\\{\\{f, g\\}, H\\}$ 改写成 $\\{\\{f, H\\}, g\\} + \\{f, \\{g, H\\}\\}$，3 步直接证毕泊松定理！',
  },
  {
    id: 'aq-5-6-3',
    sectionId: '5.6',
    kind: '易错陷阱',
    question: '某显含时间的力学量 $f(q, p, t)$ 满足 $\\{f, H\\} = 0$，但 $\\frac{\\partial f}{\\partial t} \\neq 0$。请问 $f$ 是运动积分（守恒量）吗？',
    options: [
      '是，只要 $\\{f, H\\}=0$ 就一定守恒',
      '不是！因为 $\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\} = \\frac{\\partial f}{\\partial t} \\neq 0$',
      '只有当 $H$ 不含时间时才守恒',
      '无法判断',
    ],
    correctIndex: 1,
    explanation: '守恒的完整充要条件是全导数 $\\frac{\\partial f}{\\partial t} + \\{f, H\\} = 0$；只有不显含 $t$ 时才简化为 $\\{f, H\\} = 0$！',
  },
  {
    id: 'aq-5-6-4',
    sectionId: '5.6',
    kind: '直觉辨析',
    question: '狄拉克在建立量子力学时发现，经典泊松括号 $\\{f, g\\}$ 与量子算符对易子 $[\\hat{f}, \\hat{g}]$ 之间的对应桥梁是？',
    options: [
      '$\\{f, g\\} \\longleftrightarrow i\\hbar[\\hat{f}, \\hat{g}]$',
      '$\\{f, g\\} \\longleftrightarrow \\hat{f} + \\hat{g}$',
      '$\\{f, g\\} \\longleftrightarrow \\frac{1}{i\\hbar}[\\hat{f}, \\hat{g}]$',
      '两者没有任何数学联系',
    ],
    correctIndex: 2,
    explanation: '代入基本括号 $\\{q, p\\} = 1$，立刻得到量子力学基石 $[\\hat{q}, \\hat{p}] = i\\hbar$！',
  },

  // §5.7 (4)
  {
    id: 'aq-5-7-1',
    sectionId: '5.7',
    kind: '直觉辨析',
    question: '在固定端点 $t_1=0, t_2=2\\,\\text{s}$ 的重力竖直上抛中，为什么球不选择“贴着地面慢慢爬”来节省动能？',
    options: [
      '因为地面有摩擦力',
      '因为拉氏量是 $T - V$：贴地虽然省了动能 $+T$，却损失了高处带来的负势能折扣 $-V$，总作用量反而更高',
      '因为重力势能恒为负',
      '因为作用量是 $T + V$',
    ],
    correctIndex: 1,
    explanation: '费曼经典比喻：球在“爬高赚 $-V$ 折扣”和“别猛加速以免 $+T$ 暴涨”之间精准拉锯，抛物线正是唯一最低谷！',
  },
  {
    id: 'aq-5-7-2',
    sectionId: '5.7',
    kind: '直觉辨析',
    question: '由修正哈密顿原理 $\\delta\\int_{t_1}^{t_2}(\\sum p_\\alpha\\dot{q}_\\alpha - H)\\,dt = 0$ 导出哈密顿正则方程时，对 $q_\\alpha$ 和 $p_\\alpha$ 的变分方式是？',
    options: [
      '先固定 $p_\\alpha = \\frac{\\partial L}{\\partial\\dot{q}_\\alpha}$ 再只变分 $q_\\alpha$',
      '要求两端 $\\delta p_\\alpha$ 和 $\\delta q_\\alpha$ 全为 0 且 $\\dot{q}=0$',
      '只变分时间端点 $t_1, t_2$',
      '把 $q_\\alpha(t)$ 与 $p_\\alpha(t)$ 视为相空间中**各自独立变分**的路径（且端点 $\\delta q_\\alpha(t_1)=\\delta q_\\alpha(t_2)=0$）',
    ],
    correctIndex: 3,
    explanation: '正因为 $\\delta q_\\alpha$ 和 $\\delta p_\\alpha$ 独立任意，一次变分同时吐出 $\\dot{q}_\\alpha = \\frac{\\partial H}{\\partial p_\\alpha}$ 和 $\\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}$ 两组方程！',
  },
  {
    id: 'aq-5-7-3',
    sectionId: '5.7',
    kind: '易错陷阱',
    question: '在等时变分运算法则中，下列哪一条表述是**错误**的？',
    options: [
      '$\\delta\\!\\left(\\frac{dq}{dt}\\right) = \\frac{d}{dt}(\\delta q)$',
      '$\\delta\\int_{t_1}^{t_2} L\\,dt = \\int_{t_1}^{t_2}\\delta L\\,dt$',
      '$\\delta F(q, \\dot{q}, t) = \\frac{\\partial F}{\\partial q}\\delta q + \\frac{\\partial F}{\\partial\\dot{q}}\\delta\\dot{q} + \\frac{\\partial F}{\\partial t}\\delta t$（$\\delta t \\neq 0$）',
      '对所有满足端点固定的 $\\delta q$ 均有 $\\int M(t)\\delta q\\,dt = 0 \\implies M(t) \\equiv 0$',
    ],
    correctIndex: 2,
    explanation: '等时变分顾名思义是“同一时刻比较两条路径”，即 $\\delta t \\equiv 0$，绝没有 $\\frac{\\partial F}{\\partial t}\\delta t$ 这一项！',
  },
  {
    id: 'aq-5-7-4',
    sectionId: '5.7',
    kind: '直觉辨析',
    question: '费曼在《讲义》Vol. II Ch. 19 指出：如果在光子或电子飞行半路放上狭缝挡板，不让它“嗅探”周围路径，会发生什么现象？',
    options: [
      '粒子失去周围路径的相消干涉，发生明显的衍射 / 干涉弯曲！',
      '粒子会走得更直',
      '粒子立刻静止',
      '作用量变成零',
    ],
    correctIndex: 0,
    explanation: '经典直线传播其实是大量偏离路径互相抵消的结果；挡板挡住了原本用来抵消的旁路，波的衍射就立刻现身！',
  },
];

/**
 * 「⚡ 公式闪电配对」小游戏牌库（20 对高频原题与核心公式，每局随机洗出 6 对挑战！）
 */
export const FORMULA_MATCH_POOL: FormulaMatchPair[] = [
  { id: 'fm-1', sectionId: '5.1', badgeLabel: '作业 1 · 刚体', prompt: '【作业 1】过原点单位方向轴的转动惯量', formulaLatex: 'I_u = \\mathbf{e}_u^T \\hat{I}\\,\\mathbf{e}_u' },
  { id: 'fm-2', sectionId: '5.1', badgeLabel: '作业 1 · 刚体', prompt: '【作业 1】欧拉角本体系 z 轴角速度分量', formulaLatex: '\\omega_z = \\dot{\\varphi}\\cos\\theta + \\dot{\\psi}' },
  { id: 'fm-3', sectionId: '5.2', prompt: '【作业 2·1.8】连续体达朗贝尔原理（注意负号！）', formulaLatex: '\\int_m (d\\mathbf{F} - dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0' },
  { id: 'fm-4', sectionId: '5.2', prompt: '【作业 2·1.8/1.13】均匀细直棒圆锥摆周期', formulaLatex: 'T = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}' },
  { id: 'fm-5', sectionId: '5.2', prompt: '【作业 2·1.9】靠墙搭钉均匀直棒的平衡角', formulaLatex: '\\sin^3\\theta = \\frac{2d}{l}' },
  { id: 'fm-6', sectionId: '5.2', prompt: '【作业 3·问答 2】冗余坐标拉格朗日乘子方程', formulaLatex: 'G_m + \\sum_{j=1}^l \\lambda_j\\frac{\\partial f_j}{\\partial u_m} = 0' },
  { id: 'fm-7', sectionId: '5.3', prompt: '保守完整系拉格朗日方程', formulaLatex: '\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha} = 0' },
  { id: 'fm-8', sectionId: '5.3', prompt: '【作业 3·1.25】旋转抛物面 R²=2pz 平衡转速', formulaLatex: '\\omega = \\sqrt{\\frac{g}{p}}' },
  { id: 'fm-9', sectionId: '5.3', prompt: '【作业 3·1.38】广义能量积分（雅可比积分）', formulaLatex: 'h = \\sum_\\alpha \\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L = T_2 - T_0 + V' },
  { id: 'fm-10', sectionId: '5.4', prompt: '多自由度小振动久期方程', formulaLatex: '\\det\\!\\left(V_{\\alpha\\beta} - \\omega^2 T_{\\alpha\\beta}\\right) = 0' },
  { id: 'fm-11', sectionId: '5.4', prompt: '【作业 4·问答 2】瑞利耗散函数与能量损耗率', formulaLatex: '\\frac{dE}{dt} = -2\\mathcal{F},\\quad Q_{\\alpha,\\text{damp}} = -\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha}' },
  { id: 'fm-12', sectionId: '5.4', prompt: '【作业 4·2.8】异号电荷双单摆反相频率平方', formulaLatex: '\\omega_2^2 \\simeq \\frac{g}{l} - \\frac{q^2}{\\pi\\varepsilon_0 m d^3}' },
  { id: 'fm-13', sectionId: '5.4', prompt: '【作业 4·2.9】秩 1 横向刚度矩阵唯一非零根', formulaLatex: '\\omega_\\perp^2 = \\operatorname{Tr}(M^{-1}K_y)' },
  { id: 'fm-14', sectionId: '5.5', prompt: '勒让德变换与哈密顿正则方程', formulaLatex: 'H = \\sum p_\\alpha\\dot{q}_\\alpha - L,\\; \\dot{q}_\\alpha = \\frac{\\partial H}{\\partial p_\\alpha},\\; \\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}' },
  { id: 'fm-15', sectionId: '5.5', prompt: '【作业 5·3.3】相对论粒子哈密顿量', formulaLatex: 'H = \\sqrt{m_0^2 c^4 + p^2 c^2} + V(\\mathbf{r}, t)' },
  { id: 'fm-16', sectionId: '5.5', prompt: '【作业 5·3.12】劳斯函数定义（消循环速度）', formulaLatex: 'R = \\sum p_\\beta\\dot{q}_\\beta - L' },
  { id: 'fm-17', sectionId: '5.6', prompt: '【作业 6】泊松括号乘积律（莱布尼茨律）', formulaLatex: '[u, vw] = [u, v]w + v[u, w]' },
  { id: 'fm-18', sectionId: '5.6', prompt: '力学量全时间导数的泊松形式', formulaLatex: '\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\}' },
  { id: 'fm-19', sectionId: '5.7', prompt: '【作业 3·问答 3】哈密顿原理（切记带 δ！）', formulaLatex: '\\delta S = \\delta\\int_{t_1}^{t_2} L\\,dt = 0' },
  { id: 'fm-20', sectionId: '5.7', prompt: '【作业 3·1.15】圆柱面上一般短程线（螺旋线）', formulaLatex: 'z = C_1\\theta + C_2' },
];

export interface SprintDayPlan {
  day: number;
  label: string;
  focusTitle: string;
  targetSections: SectionId[];
  targetHwSets: (1 | 2 | 3 | 4 | 5 | 6)[];
  reviewNote: string;
}

/**
 * 7 天期末原题速通节奏规划（精确对应第 1–6 次作业 28 道抽考原题 + 6h → 1d → 2d → 4d 保鲜）
 */
export const SEVEN_DAY_PLAN: SprintDayPlan[] = [
  {
    day: 1,
    label: 'Day 1',
    focusTitle: '作业 1（刚体 3 题）+ 作业 2（虚功/达朗贝尔 6 题）',
    targetSections: ['5.1', '5.2', '5.3'],
    targetHwSets: [1, 2],
    reviewNote: '攻克惯量张量、1.8 达朗贝尔与 1.9 钉墙平衡，6 小时后保鲜',
  },
  {
    day: 2,
    label: 'Day 2',
    focusTitle: '作业 3（守恒律/抛物面/变分/能量积分 7 题）',
    targetSections: ['5.2', '5.3', '5.7'],
    targetHwSets: [3],
    reviewNote: '彻底拿下 1.15 短程线、1.25 抛物面模型辨析与 1.38 严格证明',
  },
  {
    day: 3,
    label: 'Day 3',
    focusTitle: '作业 4（小振动/带电双摆 2.8/三原子 2.9）',
    targetSections: ['5.4'],
    targetHwSets: [4],
    reviewNote: '练熟耗散函数、弱库仑系数 4 与秩 1 矩阵求迹秒杀法，保鲜前两天',
  },
  {
    day: 4,
    label: 'Day 4',
    focusTitle: '作业 5（相对论/3.6/螺旋线 3.9/劳斯 3.12）',
    targetSections: ['5.5'],
    targetHwSets: [5],
    reviewNote: '熟练勒让德消速度、3.3 严密推导与 3.12 劳斯降维防反号',
  },
  {
    day: 5,
    label: 'Day 5',
    focusTitle: '作业 6（泊松括号 2 大题）+ 压轴大题二刷',
    targetSections: ['5.6'],
    targetHwSets: [6],
    reviewNote: '背熟莱布尼茨律 5 性质与复合 H 证明，回刷前四天标记的重点大题',
  },
  {
    day: 6,
    label: 'Day 6',
    focusTitle: '错题清零 + 期末原题 10 题抽考模拟',
    targetSections: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7'],
    targetHwSets: [1, 2, 3, 4, 5, 6],
    reviewNote: '清空错题本，跑 2 局期末原题抽考模拟 + 闪电配对抓残余盲区',
  },
  {
    day: 7,
    label: 'Day 7',
    focusTitle: '考前 28 题总保鲜 + 闭卷默写冲刺',
    targetSections: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7'],
    targetHwSets: [1, 2, 3, 4, 5, 6],
    reviewNote: '按 28 题清单快速默写每题起手式与防扣分红线，稳稳进考场！',
  },
];


