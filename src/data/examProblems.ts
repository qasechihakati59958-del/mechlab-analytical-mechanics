import { ArenaQuestion, ExamProblem, ExamProblemSection, HwSetId, HwSetMeta } from '../types/curriculum';

/**
 * 6 次作业元数据（对应期末抽考原题总纲）
 */
export const HW_SETS_META: HwSetMeta[] = [
  {
    hwSet: 1,
    label: '第 1 次作业',
    topic: '刚体运动学与惯量张量',
    mappedSections: '刚体专题（3 题）',
    summary: '刚体两点速度投影证明、欧拉角本体系角速度、三质点惯量张量与任意轴转动惯量',
  },
  {
    hwSet: 2,
    label: '第 2 次作业',
    topic: '虚位移、达朗贝尔与虚功原理',
    mappedSections: '§5.1 / §5.2 / §5.3（6 题）',
    summary: '虚位移 vs 实位移、位形空间、1.7 方程等价、1.8/1.13 圆锥细棒双解法、1.9 钉墙直棒平衡',
  },
  {
    hwSet: 3,
    label: '第 3 次作业',
    topic: '守恒律、哈密顿原理与拉氏进阶',
    mappedSections: '§5.2 / §5.3 / §5.7（7 题）',
    summary: '2s 运动积分与对称性、冗余乘子法、哈密顿原理、1.15 柱面短程线、1.25 旋转抛物面、1.37/1.38 能量积分',
  },
  {
    hwSet: 4,
    label: '第 4 次作业',
    topic: '小振动、耗散函数与分子简正模',
    mappedSections: '§5.4（4 题）',
    summary: '对角久期方程、耗散函数物理意义、2.8 带电双单摆频率、2.9 非对称线性三原子分子纵横振动',
  },
  {
    hwSet: 5,
    label: '第 5 次作业',
    topic: '哈密顿正则方程与劳斯函数',
    mappedSections: '§5.5（6 题）',
    summary: '循环坐标与劳斯函数、3.3 相对论粒子、3.6 L=q̇²+q 求解、3.9 重力螺旋线、3.12 劳斯降维',
  },
  {
    hwSet: 6,
    label: '第 6 次作业',
    topic: '泊松括号性质与守恒证明',
    mappedSections: '§5.6（2 题）',
    summary: '泊松括号 5 条基本性质严格证明、复合哈密顿量 H[f(q₁,p₁),q₂,p₂,t] 守恒证明',
  },
];

/**
 * 全部 28 道期末原题（经独立物理推导与数值验算，完整标注原答案纠错/补漏/严谨补强）
 */
export const EXAM_PROBLEMS: ExamProblem[] = [
  // =========================================================================
  // 第 1 次作业（刚体运动学与惯量张量 · 3 题）
  // =========================================================================
  {
    id: 'hw1-1',
    hwSet: 1,
    code: '作业 1 · 第 1 题',
    sectionId: 'rigid',
    sectionLabel: '刚体专题',
    kind: '计算/证明大题',
    priority: '必考核心',
    title: '证明刚体上任意两点的速度在连线方向分量相等',
    statement: '证明刚体上任意两点的速度在两点连线方向的分量相等。',
    feynmanIntuition:
      '如果两点沿连线方向的分速度不相等，连接两点的钢条在下一微秒就会被拉长或压扁——这直接违背刚体“任意两点间距恒定”的定义！把“距离平方对时间求导为零”写出来，3 行证毕。',
    steps: [
      {
        label: '① 写出刚体约束的矢量平方形式',
        hint: '直接对距离 $|\\mathbf{r}_B - \\mathbf{r}_A|$ 求导有根号，对距离的平方求导最清爽！',
        derivation:
          '设刚体上任意相异两点 $A, B$ 相对固定参考点 $O$ 的位矢为 $\\mathbf{r}_A, \\mathbf{r}_B$，间距为常数 $L > 0$，则有：$$|\\mathbf{r}_B - \\mathbf{r}_A|^2 = (\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{r}_B - \\mathbf{r}_A) = L^2.$$',
      },
      {
        label: '② 两边对时间 $t$ 求导',
        hint: '利用矢量点积的求导法则 $\\frac{d}{dt}(\\mathbf{u}\\cdot\\mathbf{u}) = 2\\mathbf{u}\\cdot\\dot{\\mathbf{u}}$。',
        derivation:
          '对时间 $t$ 求导，因 $L$ 为常数：$$2(\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{v}_B - \\mathbf{v}_A) = 0 \\implies (\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{v}_B - \\mathbf{v}_A) = 0.$$',
      },
      {
        label: '③ 化为单位方向矢量投影并收尾',
        hint: '除以 $L > 0$ 引入由 $A$ 指向 $B$ 的单位矢量 $\\mathbf{e}$。',
        derivation:
          '令 $\\mathbf{e} = \\frac{\\mathbf{r}_B - \\mathbf{r}_A}{L}$（由 $A$ 指向 $B$ 的单位矢量），上式两边同除以 $L$ 得：$$(\\mathbf{v}_B - \\mathbf{v}_A)\\cdot\\mathbf{e} = 0 \\implies \\mathbf{v}_A\\cdot\\mathbf{e} = \\mathbf{v}_B\\cdot\\mathbf{e}.$$ 左右两端恰为 $A, B$ 两点速度在连线 $AB$ 方向上的投影分量，命题得证。',
      },
    ],
    finalAnswer: '$(\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{v}_B - \\mathbf{v}_A) = 0 \\implies \\mathbf{v}_A\\cdot\\mathbf{e}_{AB} = \\mathbf{v}_B\\cdot\\mathbf{e}_{AB}$',
    examChecklist: '卷面务必注明 $A, B$ 为相异两点（$L > 0$）再除以 $L$；若 $A, B$ 重合结论平凡成立。',
    checkSteps: [
      {
        prompt: '证明此命题最简洁的第一步是对哪个等式两边关于时间 $t$ 求导？',
        choices: [
          '$(\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{r}_B - \\mathbf{r}_A) = L^2$',
          '$|\\mathbf{r}_A| = |\\mathbf{r}_B|$',
          '$\\mathbf{r}_A\\times\\mathbf{r}_B = \\text{const}$',
          '$\\mathbf{v}_B - \\mathbf{v}_A = \\mathbf{0}$',
        ],
        correctIndex: 0,
        hint: '刚体的定义是任意两点间距离恒为常数，平方后避免根号！',
        explanation: '平方后直接用点积求导得到 $2(\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{v}_B - \\mathbf{v}_A) = 0$，一步见分晓。',
      },
      {
        prompt: '由 $(\\mathbf{r}_B - \\mathbf{r}_A)\\cdot(\\mathbf{v}_B - \\mathbf{v}_A) = 0$ 能否推出 $\\mathbf{v}_A = \\mathbf{v}_B$？',
        choices: [
          '能，刚体上所有点速度必须相同',
          '只有静止时才成立',
          '不能，它只说明相对速度 $\\mathbf{v}_B - \\mathbf{v}_A$ 垂直于连线 $AB$，允许绕轴转动',
          '说明两点速度相互垂直',
        ],
        correctIndex: 2,
        hint: '想想绕定轴旋转的车轮：轮缘与轮心的速度显然不同，但它们沿辐条方向的分量都是 0！',
        explanation: '点积为零仅表示相对速度垂直于连线（即 $\\mathbf{v}_B - \\mathbf{v}_A = \\boldsymbol{\\omega}\\times(\\mathbf{r}_B - \\mathbf{r}_A)$），因此沿连线投影相等！',
      },
    ],
  },
  {
    id: 'hw1-2',
    hwSet: 1,
    code: '作业 1 · 第 2 题',
    sectionId: 'rigid',
    sectionLabel: '刚体专题',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '已知欧拉角随时间变化求本体系角速度分量',
    statement:
      '刚体的欧拉角随时间的变化关系为 $\\varphi = 4t,\\; \\theta = \\frac{\\pi}{3},\\; \\psi = \\frac{\\pi}{2} - 2t$，求本体系中的角速度分量。',
    feynmanIntuition:
      '刚体同时在做进动 $\\dot{\\varphi}=4$ 和反向自转 $\\dot{\\psi}=-2$。把进动角速度投影到本体 $z$ 轴得 $\\dot{\\varphi}\\cos(\\pi/3)=+2$，刚好与自转 $\\dot{\\psi}=-2$ 严丝合缝抵消！于是 $\\omega_z \\equiv 0$，总角速度矢量始终躺在本体 $xy$ 平面内画圆！',
    steps: [
      {
        label: '① 求出三个欧拉角导数及三角函数值',
        hint: '别忘了用诱导公式化简 $\\sin(\\frac{\\pi}{2}-2t)$ 与 $\\cos(\\frac{\\pi}{2}-2t)$！',
        derivation:
          '对时间求导：$$\\dot{\\varphi} = 4, \\qquad \\dot{\\theta} = 0, \\qquad \\dot{\\psi} = -2.$$ 又 $\\theta = \\frac{\\pi}{3}$，有 $\\sin\\theta = \\frac{\\sqrt{3}}{2},\\; \\cos\\theta = \\frac{1}{2}$；且 $$\\sin\\psi = \\sin\\!\\left(\\frac{\\pi}{2}-2t\\right) = \\cos 2t, \\qquad \\cos\\psi = \\cos\\!\\left(\\frac{\\pi}{2}-2t\\right) = \\sin 2t.$$',
      },
      {
        label: '② 写出标准 ZXZ 欧拉刚体运动学方程（本体系）',
        hint: '记住口诀：进动 $\\dot{\\varphi}$ 先投到赤道平面乘 $\\sin\\theta$ 再拆到 $(x,y)$（$x$ 配 $\\sin\\psi$，$y$ 配 $\\cos\\psi$），章动 $\\dot{\\theta}$ 沿节线（$x$ 配 $+\\cos\\psi$，$y$ 配 $-\\sin\\psi$）。',
        derivation:
          '$$\\begin{cases} \\omega_x = \\dot{\\varphi}\\sin\\theta\\sin\\psi + \\dot{\\theta}\\cos\\psi, \\\\ \\omega_y = \\dot{\\varphi}\\sin\\theta\\cos\\psi - \\dot{\\theta}\\sin\\psi, \\\\ \\omega_z = \\dot{\\varphi}\\cos\\theta + \\dot{\\psi}. \\end{cases}$$',
      },
      {
        label: '③ 代入数值计算本体系三分量',
        hint: '算完立刻用模长自检：$\\omega_x^2 + \\omega_y^2 = 12$ 是否等于 $|\\boldsymbol{\\omega}|^2 = \\dot{\\varphi}^2 + \\dot{\\psi}^2 + 2\\dot{\\varphi}\\dot{\\psi}\\cos\\theta$！',
        derivation:
          '$$\\omega_x = 4\\cdot\\frac{\\sqrt{3}}{2}\\cos 2t = 2\\sqrt{3}\\cos 2t, \\qquad \\omega_y = 4\\cdot\\frac{\\sqrt{3}}{2}\\sin 2t = 2\\sqrt{3}\\sin 2t, \\qquad \\omega_z = 4\\cdot\\frac{1}{2} - 2 = 0.$$ 自检模长平方：$\\omega^2 = 12(\\cos^2 2t + \\sin^2 2t) = 12$，而 $\\dot{\\varphi}^2 + \\dot{\\psi}^2 + 2\\dot{\\varphi}\\dot{\\psi}\\cos\\theta = 16 + 4 + 2(4)(-2)(\\frac{1}{2}) = 12$，完全吻合！',
      },
    ],
    finalAnswer: '$\\omega_x = 2\\sqrt{3}\\cos 2t,\\quad \\omega_y = 2\\sqrt{3}\\sin 2t,\\quad \\omega_z = 0$',
    examChecklist: '千万别把 $\\omega_x$ 中的 $\\sin\\psi$ 和 $\\omega_y$ 中的 $\\cos\\psi$ 写反！代入 $\\psi=0$（本体 $x$ 轴与节线重合）一秒自检：此时 $\\dot{\\theta}$ 应全部落在 $\\omega_x$ 上，故 $\\omega_x$ 必含 $+\\dot{\\theta}\\cos\\psi$。',
    checkSteps: [
      {
        prompt: '在标准 ZXZ 欧拉角本体系运动学方程中，本体 $z$ 轴角速度分量 $\\omega_z$ 等于？',
        choices: [
          '$\\dot{\\varphi}\\sin\\theta + \\dot{\\psi}$',
          '$\\dot{\\theta} + \\dot{\\psi}$',
          '$\\dot{\\varphi}\\cos\\theta - \\dot{\\psi}$',
          '$\\dot{\\varphi}\\cos\\theta + \\dot{\\psi}$',
        ],
        correctIndex: 3,
        hint: '自转轴本身就是本体 $z$ 轴，进动轴（空间 $Z$ 轴）与本体 $z$ 轴夹角为 $\\theta$！',
        explanation: '进动角速度在本体 $z$ 轴上的投影是 $\\dot{\\varphi}\\cos\\theta$，直接加上自转角速度 $\\dot{\\psi}$ 得 $\\omega_z = \\dot{\\varphi}\\cos\\theta + \\dot{\\psi}$。',
      },
      {
        prompt: '代入 $\\varphi = 4t,\\; \\theta = \\frac{\\pi}{3},\\; \\psi = \\frac{\\pi}{2} - 2t$，算出的 $(\\omega_x, \\omega_y, \\omega_z)$ 为？',
        choices: [
          '$(2\\sqrt{3}\\sin 2t,\\; 2\\sqrt{3}\\cos 2t,\\; 0)$',
          '$(2\\sqrt{3}\\cos 2t,\\; 2\\sqrt{3}\\sin 2t,\\; 0)$',
          '$(2\\sqrt{3}\\cos 2t,\\; 2\\sqrt{3}\\sin 2t,\\; 4)$',
          '$(4\\cos 2t,\\; 4\\sin 2t,\\; -2)$',
        ],
        correctIndex: 1,
        hint: '注意 $\\sin(\\frac{\\pi}{2} - 2t) = \\cos 2t$，且 $4\\cos(\\pi/3) + (-2) = 2 - 2 = 0$！',
        explanation: '$\\omega_x = 4\\cdot\\frac{\\sqrt{3}}{2}\\sin\\psi = 2\\sqrt{3}\\cos 2t$，$\\omega_y = 2\\sqrt{3}\\sin 2t$，$\\omega_z = 0$！',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'rigid',
      label: '打开「原题实验室 · 欧拉角角速度 3D 视图」',
    },
  },
  {
    id: 'hw1-3',
    hwSet: 1,
    code: '作业 1 · 第 3 题',
    sectionId: 'rigid',
    sectionLabel: '刚体专题',
    kind: '计算/证明大题',
    priority: '必考核心',
    title: '三质点系关于原点的惯量张量与 (1,1,0) 轴转动惯量',
    statement:
      '一个质点系由位于 $(a, -a, a)$ 质量为 $4m$、位于 $(-a, a, a)$ 质量为 $3m$ 和位于 $(a, a, a)$ 质量为 $2m$ 的三个质点组成。求关于原点的惯量张量 $\\hat{I}$，以及过原点方向为 $(1, 1, 0)$ 的轴的转动惯量 $I_u$。',
    feynmanIntuition:
      '记住惯量张量非对角元自带负号 $I_{xy} = -\\sum m_i x_i y_i$！算完后用物理直觉秒验 $I_u$：方向 $(1,1,0)$ 恰好与前两个质点 $(a,-a,a), (-a,a,a)$ 的位置矢量垂直（距离平方都是 $3a^2$），第 3 个质点到该轴距离平方为 $a^2$，所以 $I_u = (4\\times 3 + 3\\times 3 + 2\\times 1)ma^2 = 23ma^2$，跟矩阵二次型结果严丝合缝！',
    steps: [
      {
        label: '① 写出离散质点系惯量张量公式',
        hint: '对角元是“另外两个坐标平方之和”，非对角元切记带负号！',
        derivation:
          '$$I_{xx} = \\sum_i m_i(y_i^2 + z_i^2), \\quad I_{yy} = \\sum_i m_i(x_i^2 + z_i^2), \\quad I_{zz} = \\sum_i m_i(x_i^2 + y_i^2),$$ $$I_{xy} = I_{yx} = -\\sum_i m_i x_i y_i, \\quad I_{xz} = I_{zx} = -\\sum_i m_i x_i z_i, \\quad I_{yz} = I_{zy} = -\\sum_i m_i y_i z_i.$$',
      },
      {
        label: '② 逐项计算对角与非对角分量',
        hint: '三个质点都有 $x_i^2 = y_i^2 = z_i^2 = a^2$，所以三个对角元完全相等，总质量 $(4+3+2)m = 9m$！',
        derivation:
          '对角元：$I_{xx} = I_{yy} = I_{zz} = (4 + 3 + 2)m\\cdot 2a^2 = 18ma^2$。 非对角元（注意负号！）：' +
          '$$I_{xy} = -[4a(-a) + 3(-a)a + 2a^2]m = -(-5)ma^2 = +5ma^2,$$ ' +
          '$$I_{xz} = -[4a^2 + 3(-a)a + 2a^2]m = -3ma^2, \\qquad I_{yz} = -[4(-a)a + 3a^2 + 2a^2]m = -ma^2.$$ ' +
          '因此惯量张量为：$$\\hat{I} = ma^2\\begin{pmatrix} 18 & 5 & -3 \\\\ 5 & 18 & -1 \\\\ -3 & -1 & 18 \\end{pmatrix}.$$',
      },
      {
        label: '③ 求方向 $(1,1,0)$ 的单位矢量并计算 $I_u = \\mathbf{e}_u^T \\hat{I}\\mathbf{e}_u$',
        hint: '别忘了先把 $(1,1,0)$ 归一化除以 $\\sqrt{2}$！',
        derivation:
          '单位矢量 $\\mathbf{e}_u = \\frac{1}{\\sqrt{2}}(1, 1, 0)^T$。由转动动能 $T_r = \\frac{1}{2}\\boldsymbol{\\omega}^T\\hat{I}\\boldsymbol{\\omega} = \\frac{1}{2}I_u\\omega^2$ 得：' +
          '$$I_u = \\mathbf{e}_u^T\\hat{I}\\mathbf{e}_u = \\frac{1}{2}(I_{xx} + 2I_{xy} + I_{yy}) = \\frac{1}{2}(18 + 10 + 18)ma^2 = 23ma^2.$$',
      },
    ],
    finalAnswer:
      '$\\hat{I} = ma^2\\begin{pmatrix} 18 & 5 & -3 \\\\ 5 & 18 & -1 \\\\ -3 & -1 & 18 \\end{pmatrix}, \\qquad I_u = 23ma^2$',
    examChecklist: '① 非对角元最常丢负号（丢负号会把 $I_{xy}$ 算成 $-5$ 导致 $I_u$ 错算成 $13ma^2$！）；② 算完务必用几何距离法 $I_u = \\sum m_i(r_i^2 - (\\mathbf{r}_i\\cdot\\mathbf{e}_u)^2) = (12+9+2)ma^2 = 23ma^2$ 双重验算！',
    checkSteps: [
      {
        prompt: '本题中惯量积非对角元 $I_{xy} = -\\sum m_i x_i y_i$ 等于多少？',
        choices: ['$-5ma^2$', '$+9ma^2$', '$+5ma^2$', '$-9ma^2$'],
        correctIndex: 2,
        hint: '$4(-1) + 3(-1) + 2(+1) = -5$，别忘了公式最前面的负号！',
        explanation: '$I_{xy} = -(-5ma^2) = +5ma^2$，负负得正！',
      },
      {
        prompt: '过原点沿 $(1,1,0)$ 方向的转动惯量 $I_u = \\mathbf{e}_u^T\\hat{I}\\mathbf{e}_u$ 等于？',
        choices: ['$23ma^2$', '$13ma^2$', '$36ma^2$', '$46ma^2$'],
        correctIndex: 0,
        hint: '单位矢量 $\\mathbf{e}_u = \\frac{1}{\\sqrt{2}}(1,1,0)^T$，别忘了 $\\left(\\frac{1}{\\sqrt{2}}\\right)^2 = \\frac{1}{2}$！',
        explanation: '$I_u = \\frac{1}{2}(I_{xx} + 2I_{xy} + I_{yy}) = \\frac{1}{2}(18 + 10 + 18)ma^2 = 23ma^2$！',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'rigid',
      label: '打开「原题实验室 · 三质点惯量张量 3D 视图」',
    },
  },

  // =========================================================================
  // 第 2 次作业（虚位移、位形空间、达朗贝尔与虚功原理 · 6 题）
  // =========================================================================
  {
    id: 'hw2-q1',
    hwSet: 2,
    code: '作业 2 · 问答 1',
    sectionId: '5.2',
    sectionLabel: '§5.2 虚功原理',
    kind: '概念简答题',
    priority: '必考核心',
    title: '无限小虚位移相比实位移有什么区别？',
    statement: '无限小虚位移相比实位移有什么区别？',
    feynmanIntuition:
      '就记“按没按时间暂停键”：实位移 $d\\mathbf{r}$ 是世界照常往前走了 $dt$ 秒物体真正去到的地方；虚位移 $\\delta\\mathbf{r}$ 是先按下时间暂停键（$\\delta t=0$）冻住此刻约束，再试探拨动的一小格。',
    auditAlert: {
      severity: '严谨补强',
      originalFlaw: '原作业答案只有两句简述，漏掉了考试核心踩分点：“定常约束下实位移必是虚位移之一，非定常约束下实位移一般不在虚位移集合中”。',
      fixedNote: '补充完整 4 条对比维度（时间、约束与动力学方程、唯一性、包含关系），保证简答题一分不丢。',
    },
    steps: [
      {
        label: '① 时间性质不同（$\\delta t = 0$ vs $dt \\neq 0$）',
        hint: '虚位移是等时假想位移，实位移伴随真实时间流逝。',
        derivation:
          '**时间差异**：虚位移 $\\delta\\mathbf{r}_i$ 是在**冻结时间（$\\delta t = 0$）**瞬间设想的几何位移；实位移 $d\\mathbf{r}_i$ 是在真实时间间隔 $dt$ 内实际发生的位移。',
      },
      {
        label: '② 决定条件与唯一性不同',
        hint: '虚位移只看几何约束（无穷多组），实位移还得听牛顿/拉氏方程和初值的话（唯一）。',
        derivation:
          '**决定条件与个数**：虚位移仅需满足该时刻的瞬时几何约束条件，与主动力、初速无关，可有**无穷多种**可能方向；实位移不仅满足约束，还必须满足动力学方程与初始条件，因而是**唯一确定**的。',
      },
      {
        label: '③ 两者的包含关系（高频考点！）',
        hint: '想想移动斜面 vs 静止斜面！',
        derivation:
          '**包含关系**：对于**定常约束**（$\\frac{\\partial\\mathbf{r}_i}{\\partial t} = 0$），实位移 $d\\mathbf{r}_i$ 必然是无数虚位移中的一个；对于**非定常约束**（$\\frac{\\partial\\mathbf{r}_i}{\\partial t} \\neq 0$，如移动斜面），实位移包含牵连项 $\\frac{\\partial\\mathbf{r}_i}{\\partial t}dt$，一般**不属于**虚位移集合！',
      },
    ],
    finalAnswer:
      '① 虚位移等时（$\\delta t=0$）假想，实位移历时 $dt$ 真实发生；② 虚位移仅受瞬时约束限制（不唯一），实位移由动力学方程与初值唯一决定；③ 定常约束时实位移是虚位移之一，非定常约束时实位移一般不是虚位移。',
    examChecklist: '答简答题时把“$\\delta t = 0$”和“定常/非定常约束下的包含关系”写出来，老师一眼给满分！',
    checkSteps: [
      {
        prompt: '关于实位移 $d\\mathbf{r}$ 与虚位移 $\\delta\\mathbf{r}$ 的包含关系，哪句最严谨？',
        choices: [
          '实位移永远是虚位移之一',
          '定常约束下实位移是虚位移之一；非定常约束下实位移一般不是虚位移',
          '实位移永远不是虚位移',
          '只有静止时两者才重合',
        ],
        correctIndex: 1,
        hint: '对比 $d\\mathbf{r} = \\sum\\frac{\\partial\\mathbf{r}}{\\partial q_\\alpha}dq_\\alpha + \\frac{\\partial\\mathbf{r}}{\\partial t}dt$ 与 $\\delta\\mathbf{r} = \\sum\\frac{\\partial\\mathbf{r}}{\\partial q_\\alpha}\\delta q_\\alpha$！',
        explanation: '非定常约束多出的牵连项 $\\frac{\\partial\\mathbf{r}}{\\partial t}dt \\neq 0$ 使 $d\\mathbf{r}$ 偏离了冻结时间约束面，因此一般不再是虚位移。',
      },
    ],
    linkedSim: {
      type: 'chapter-model',
      sectionId: '5.2',
      anchorId: 'model-5-2-1',
      label: '去 §5.2 亲眼看移动斜面 dr vs δr',
    },
  },
  {
    id: 'hw2-q2',
    hwSet: 2,
    code: '作业 2 · 问答 2',
    sectionId: '5.1',
    sectionLabel: '§5.1 约束与广义坐标',
    kind: '概念简答题',
    priority: '必考核心',
    title: '位形空间相比物理坐标空间有什么区别？',
    statement: '位形空间相比物理坐标空间有什么区别？',
    feynmanIntuition:
      '物理空间是一间 3 维屋子，双摆两个球要在屋里标出 2 个点（4 个受约束的坐标）；位形空间是一张抽象的 2 维平面 $(\\theta_1, \\theta_2)$，用**单独一个点**就一次性拍下了整个双摆的全部姿势！',
    steps: [
      {
        label: '① 维数与坐标独立性对比',
        hint: '物理空间固定 3 维（或平面 2 维），位形空间维数等于系统自由度 $s$。',
        derivation:
          '**维数与独立性**：物理坐标空间是真实的 3 维空间，描述 $N$ 个受约束质点时坐标之间不相互独立；位形空间是由 $s$ 个独立广义坐标 $(q_1, \\dots, q_s)$ 张成的 $s$ 维抽象空间，维数等于完整系统的自由度 $s$，各坐标相互独立。',
      },
      {
        label: '② “一个点”的物理含义对比',
        hint: '一个点代表单质点 vs 整个质点系。',
        derivation:
          '**点的含义**：物理空间中一个点仅代表**单个质点**在某时刻的空间位置；位形空间中一个点 $(q_1,\\dots,q_s)$ 同时代表**整个质点系**在某时刻的完整位置构型。',
      },
      {
        label: '③ “一条曲线”的物理含义对比',
        hint: '单质点轨道 vs 整个系统演化的全局历史。',
        derivation:
          '**曲线的含义**：物理空间中一条曲线表示**单个质点**的真实运动轨迹；位形空间中一条曲线（位形轨线）表示**整个力学系统**所有质点协同演化的全过程。',
      },
    ],
    finalAnswer:
      '① 维数：位形空间 $s$ 维且坐标独立 vs 物理空间 3 维且受约束不独立；② 点：整个系统构型 vs 单个质点位置；③ 曲线：整个系统演化路径 vs 单个质点空间轨迹。',
    examChecklist: '按“维数/独立性、点的含义、曲线的含义”分三条作答，逻辑清晰最易拿满！',
    checkSteps: [
      {
        prompt: '一个由 3 个质点组成、受 2 个独立完整约束的空间力学系统，其位形空间的维数以及位形空间中“一个点”的含义是？',
        choices: [
          '3 维；代表 1 个质点位置',
          '2 维；代表约束方程数',
          '9 维；代表 3 个质点的速度',
          '7 维（$3\\times 3 - 2 = 7$）；代表整个 3 质点系在某时刻的完整构型',
        ],
        correctIndex: 3,
        hint: '自由度 $s = 3N - k = 3\\times 3 - 2$！',
        explanation: '完整系位形空间维数等于独立自由度 $s = 3N - k = 7$，其中一点唯一确定整个系统的全部位形。',
      },
    ],
  },
  {
    id: 'hw2-1-7',
    hwSet: 2,
    code: '作业 2 · 1.7',
    sectionId: '5.1',
    sectionLabel: '§5.1 约束与广义坐标',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '固定铅直圆环上质点两套运动方程的等价性证明',
    statement:
      '质量为 $m$ 的质点可在半径为 $R$ 的固定金属圆环上无摩擦地滑动，而圆环位于铅直平面内，设质点坐标为 $(x, y)$，极角为 $\\theta$，证明质点的运动方程 $y\\ddot{x} - x\\ddot{y} - gx = 0$ 和 $R\\ddot{\\theta} + g\\cos\\theta = 0$ 是等价的。',
    feynmanIntuition:
      '第一条方程其实是牛顿法消掉支持力 $N$ 后的直角坐标切向方程，第二条是极角 $\\theta$ 下的广义坐标方程。用 $x = R\\cos\\theta,\\; y = R\\sin\\theta$ 代换求导，角速度平方项 $\\dot{\\theta}^2$ 正负完美抵消，立刻看出两式只差一个非零常数因子 $-R$！',
    steps: [
      {
        label: '① 明确坐标与极角约定并求一、二阶时间导数',
        hint: '从方程 $R\\ddot{\\theta}+g\\cos\\theta=0$ 在 $\\theta=0$ 时 $\\ddot{\\theta}=-g/R<0$ 可知：$y$ 轴竖直向上，$\\theta$ 从 $+x$ 水平轴逆时针量起！',
        derivation:
          '取圆心为原点，$y$ 轴竖直向上，$\\theta$ 为位矢与 $+x$ 轴夹角，则满足圆环约束 $x^2+y^2=R^2$ 的参数方程为：$$x = R\\cos\\theta, \\qquad y = R\\sin\\theta.$$ 依次对 $t$ 求导：$$\\dot{x} = -R\\dot{\\theta}\\sin\\theta, \\qquad \\dot{y} = R\\dot{\\theta}\\cos\\theta,$$ $$\\ddot{x} = -R(\\dot{\\theta}^2\\cos\\theta + \\ddot{\\theta}\\sin\\theta), \\qquad \\ddot{y} = R(-\\dot{\\theta}^2\\sin\\theta + \\ddot{\\theta}\\cos\\theta).$$',
      },
      {
        label: '② 构造组合 $y\\ddot{x} - x\\ddot{y}$ 消去 $\\dot{\\theta}^2$ 交叉项',
        hint: '把 $y\\ddot{x}$ 和 $x\\ddot{y}$ 分别写出，观察 $-R^2\\dot{\\theta}^2\\sin\\theta\\cos\\theta$ 如何精准抵消！',
        derivation:
          '$$y\\ddot{x} = -R^2(\\dot{\\theta}^2\\sin\\theta\\cos\\theta + \\ddot{\\theta}\\sin^2\\theta), \\qquad x\\ddot{y} = R^2(-\\dot{\\theta}^2\\sin\\theta\\cos\\theta + \\ddot{\\theta}\\cos^2\\theta).$$ 两式相减，向心项抵消，利用 $\\sin^2\\theta + \\cos^2\\theta = 1$ 得：$$y\\ddot{x} - x\\ddot{y} = -R^2\\ddot{\\theta}.$$',
      },
      {
        label: '③ 代入 $gx = gR\\cos\\theta$ 证毕双向等价',
        hint: '因为 $R > 0$ 非零，乘以或除以 $-R$ 是充要（双向等价）变换！',
        derivation:
          '于是恒有：$$y\\ddot{x} - x\\ddot{y} - gx = -R^2\\ddot{\\theta} - gR\\cos\\theta = -R(R\\ddot{\\theta} + g\\cos\\theta).$$ 因 $R > 0$，故 $$y\\ddot{x} - x\\ddot{y} - gx = 0 \\iff R\\ddot{\\theta} + g\\cos\\theta = 0,$$ 两方程完全等价。',
      },
    ],
    finalAnswer: '$y\\ddot{x} - x\\ddot{y} - gx = -R(R\\ddot{\\theta} + g\\cos\\theta) \\implies$ 两方程双向等价',
    examChecklist: '写明“因 $R > 0$，等式两边可逆同除以 $-R$”，体现充分性与必要性（双向等价）。',
    checkSteps: [
      {
        prompt: '代入 $x = R\\cos\\theta,\\; y = R\\sin\\theta$ 后，$y\\ddot{x} - x\\ddot{y}$ 化简等于？',
        choices: ['$+R^2\\ddot{\\theta}$', '$0$', '$-R^2\\dot{\\theta}^2$', '$-R^2\\ddot{\\theta}$'],
        correctIndex: 3,
        hint: '注意 $\\frac{d}{dt}(x\\dot{y} - y\\dot{x}) = x\\ddot{y} - y\\ddot{x} = R^2\\ddot{\\theta}$，本题次序正好反过来！',
        explanation: '巧记：$x\\dot{y} - y\\dot{x} = R^2\\dot{\\theta}$ 是角动量（除以 $m$），求导得 $x\\ddot{y} - y\\ddot{x} = R^2\\ddot{\\theta}$，故 $y\\ddot{x} - x\\ddot{y} = -R^2\\ddot{\\theta}$！',
      },
    ],
  },
  {
    id: 'hw2-1-8',
    hwSet: 2,
    code: '作业 2 · 1.8',
    sectionId: '5.2',
    sectionLabel: '§5.2 虚功原理',
    kind: '计算/证明大题',
    priority: '压轴拉分',
    title: '均匀细直棒匀速圆锥转动周期（达朗贝尔原理）',
    statement:
      '长为 $l$、质量为 $m$ 的均匀细直棒，其上端固定，棒与铅直方向成 $\\theta$ 角进行匀速转动，试用达朗贝尔原理求转动周期 $T$。',
    feynmanIntuition:
      '如果把棒想象成一串微元小珠，重力想把棒往下拉回竖直（往减小 $\\theta$ 拉），而匀速圆周运动产生的向外离心惯性力 $-dm\\,\\ddot{\\mathbf{r}}$ 想把棒往外甩平（往增大 $\\theta$ 拉）。达朗贝尔原理说：轻轻拨动 $\\delta\\theta$ 时，这两种力的虚功刚好扯平！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw:
        '原作业答案存在 3 处硬伤：① 开头把达朗贝尔原理写成 $(d\\mathbf{F} + dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r}=0$（**正负号写反！**惯性力是 $-dm\\,\\ddot{\\mathbf{r}}$）；② 积分过程把 $s\\sin\\theta\\cdot s\\cos\\theta$ 误写成 $s\\sin\\theta\\cos\\theta\\cdot s^2$（多乘了一个 $s$）；③ 合并结果时发现按自己写错的 `+` 号算不出正角速度，竟偷偷把第二项翻号凑出了答案！',
      fixedNote:
        '已修正为严格达朗贝尔原理 $\\int_m (d\\mathbf{F} - dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0$，每一步符号和幂次完全自洽，并补明物理存在条件 $\\omega > \\sqrt{\\frac{3g}{2l}}$。',
    },
    steps: [
      {
        label: '① 写出正确的连续体达朗贝尔原理（切忌写反减号！）',
        hint: '达朗贝尔惯性力是 $-dm\\,\\ddot{\\mathbf{r}}$，与主动力 $d\\mathbf{F}$ 相加为零，所以中间一定是减号！',
        derivation:
          '取悬点 $O$ 为原点，$z$ 轴**竖直向下**为正。因上端光滑铰链为理想约束，连续体达朗贝尔原理为：$$\\int_m (d\\mathbf{F} - dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0, \\qquad dm = \\frac{m}{l}\\,ds.$$',
      },
      {
        label: '② 计算重力的总虚功 $\\int d\\mathbf{F}\\cdot\\delta\\mathbf{r}$',
        hint: '$z$ 轴向下为正，质心深度 $z_C = \\frac{l}{2}\\cos\\theta$；当 $\\theta$ 增大（棒抬高）时，重力做负虚功！',
        derivation:
          '主动力为重力 $d\\mathbf{F} = dm\\,g\\,\\mathbf{e}_z$，质心坐标 $z_C = \\frac{l}{2}\\cos\\theta$，故：$$\\int_m d\\mathbf{F}\\cdot\\delta\\mathbf{r} = mg\\,\\delta z_C = mg\\,\\delta\\!\\left(\\frac{l}{2}\\cos\\theta\\right) = -\\frac{mgl}{2}\\sin\\theta\\,\\delta\\theta.$$',
      },
      {
        label: '③ 计算惯性力虚功 $-\\int dm\\,\\ddot{\\mathbf{r}}\\cdot\\delta\\mathbf{r}$',
        hint: '距悬点 $s$ 处的微元做半径 $\\rho = s\\sin\\theta$ 的匀速圆周运动，加速度向心 $\\ddot{\\mathbf{r}} = -\\rho\\dot{\\varphi}^2\\mathbf{e}_\\rho$，因此惯性力 $-dm\\,\\ddot{\\mathbf{r}} = +dm\\,\\rho\\dot{\\varphi}^2\\mathbf{e}_\\rho$ 向外甩，做**正虚功**！',
        derivation:
          '柱坐标下 $\\mathbf{r} = \\rho\\mathbf{e}_\\rho + z\\mathbf{e}_z$，$\\rho = s\\sin\\theta$，$\\delta\\rho = s\\cos\\theta\\,\\delta\\theta$。匀速转动时加速度纯向心 $\\ddot{\\mathbf{r}} = -\\rho\\dot{\\varphi}^2\\mathbf{e}_\\rho$，故惯性力虚功为：' +
          '$$-\\int_m dm\\,\\ddot{\\mathbf{r}}\\cdot\\delta\\mathbf{r} = +\\int_0^l \\frac{m}{l}\\rho\\dot{\\varphi}^2\\,\\delta\\rho\\,ds = \\frac{m}{l}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta\\,\\delta\\theta\\int_0^l s^2\\,ds = +\\frac{ml^2}{3}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta\\,\\delta\\theta.$$',
      },
      {
        label: '④ 合并令总虚功为零，解出角速度与周期 $T$',
        hint: '由 $\\delta\\theta$ 任意性且 $\\theta \\in (0, \\pi/2)$ 约去 $\\sin\\theta$！',
        derivation:
          '代入达朗贝尔原理：$$\\left(\\frac{ml^2}{3}\\dot{\\varphi}^2\\cos\\theta - \\frac{mgl}{2}\\right)\\sin\\theta\\,\\delta\\theta = 0.$$ 对 $\\theta \\neq 0$，括号归零得 $$\\dot{\\varphi}^2 = \\frac{3g}{2l\\cos\\theta} \\implies T = \\frac{2\\pi}{\\dot{\\varphi}} = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}.$$ （注：要求 $\\cos\\theta < 1$，故需转速 $\\dot{\\varphi} > \\sqrt{\\frac{3g}{2l}}$ 才能张开成圆锥摆！）',
      },
    ],
    finalAnswer: '$\\dot{\\varphi}^2 = \\frac{3g}{2l\\cos\\theta}, \\qquad T = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}$',
    examChecklist: '绝对不要抄错原作业的 `(dF + dm r̈)`！一定要写成 `(dF - dm r̈)·δr = 0`，并用直觉复核：$\\theta$ 增大时重力做负功、离心惯性力做正功，一负一正才能抵消！',
    checkSteps: [
      {
        prompt: '使用达朗贝尔原理求解本题时，正确的连续体方程是？',
        choices: [
          '$\\int_m (d\\mathbf{F} + dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0$',
          '$\\int_m (d\\mathbf{F} - dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0$',
          '$\\int_m (d\\mathbf{F} - dm\\,\\dot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0$',
          '$\\int_m d\\mathbf{F}\\cdot d\\mathbf{r} = 0$',
        ],
        correctIndex: 1,
        hint: '达朗贝尔原理把惯性力 $\\mathbf{F}_I = -m\\mathbf{a}$ 加到主动力上！',
        explanation: '原作业答案在此处写错了加号；正确形式必须是 $(d\\mathbf{F} - dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0$！',
      },
      {
        prompt: '对均匀细棒求得离心惯性力总虚功 $-\\int_0^l dm\\,\\ddot{\\mathbf{r}}\\cdot\\delta\\mathbf{r}$ 的系数为？（对比质点单摆的 $ml^2$）',
        choices: [
          '$+\\frac{ml^2}{3}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta\\,\\delta\\theta$',
          '$+\\frac{ml^2}{2}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta\\,\\delta\\theta$',
          '$-\\frac{ml^2}{3}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta\\,\\delta\\theta$',
          '$+\\frac{ml^2}{4}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta\\,\\delta\\theta$',
        ],
        correctIndex: 0,
        hint: '积分 $\\int_0^l s^2\\,ds = \\frac{l^3}{3}$，且离心惯性力向外推，增大 $\\theta$ 时做正功！',
        explanation: '因为 $\\int_0^l \\frac{m}{l}s^2 ds = \\frac{ml^2}{3}$（恰好是细棒绕端点的转动惯量 $J_O$！），故周期仅为同长单摆 $2\\pi\\sqrt{\\frac{l\\cos\\theta}{g}}$ 的 $\\sqrt{2/3}$ 倍！',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'rod',
      label: '打开「原题实验室 · 1.8/1.13 圆锥摆细直棒」',
    },
  },
  {
    id: 'hw2-1-9',
    hwSet: 2,
    code: '作业 2 · 1.9',
    sectionId: '5.2',
    sectionLabel: '§5.2 虚功原理',
    kind: '计算/证明大题',
    priority: '必考核心',
    title: '靠光滑铅直墙、搭光滑钉子的直棒平衡角（虚功原理）',
    statement:
      '一根长为 $l$ 的直棒下端与光滑的铅直墙壁接触，棒搭在固定而光滑的钉子上，钉与墙壁的水平距离为 $d$。试用虚功原理求下列两种平衡情形下棒与铅直方向所成的夹角 $\\theta$：（1）棒的质量均匀分布；（2）棒质量可忽略，其上端 $B$ 挂一重物 $Q$。',
    feynmanIntuition:
      '墙壁和钉子都光滑（理想约束），支持力全隐身！只需要写出重力作用点的竖直高度 $y(\\theta)$：当棒倾角 $\\theta$ 增大时，靠墙下端 $A$ 被迫往上顶（$-d\\cot\\theta$ 升高），但棒身放平又让上端往下沉（$+s\\cos\\theta$ 降低）——两者升降速度刚好抵消的那个角度就是平衡角！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw:
        '原作业答案开头明确写“$y$ 轴向下为正”，但紧接着写出的 $y_A = -d\\cot\\theta$ 和 $y(s) = -d\\cot\\theta + s\\cos\\theta$ 实际上全是 **$y$ 轴竖直向上为正** 时的坐标（向下为正时 $A$ 在钉子下方应为 $+d\\cot\\theta$，沿棒向上应为 $-s\\cos\\theta$）！而且接着按向上坐标却写了正向重力功 $+mg\\delta y$，只是因为等于 0 掩盖了整体负号。',
      fixedNote:
        '已统一采用最自然的 **$y$ 轴竖直向上为正**（钉子为 $(d, 0)$），重力虚功严格写为 $\\delta W = -mg\\,\\delta y_C = 0$，坐标与力的方向 100% 自洽，并补充存在条件 $l > 2d$ / $l > d$。',
    },
    steps: [
      {
        label: '① 建立自洽坐标系并写出棒上任意点的高度 $y(s)$',
        hint: '取墙壁为 $y$ 轴（**竖直向上为正**），钉子在 $(d, 0)$，下端 $A$ 在钉子下方 $d\\cot\\theta$ 处，所以 $y_A = -d\\cot\\theta$！',
        derivation:
          '以墙壁所在直线为 $y$ 轴（**竖直向上为正**），过钉子的水平线为 $x$ 轴（向右为正），则钉子坐标为 $(d, 0)$。设棒与竖直墙壁夹角为 $\\theta$，下端 $A$ 靠在墙上且位于钉子下方，其坐标为 $(0, -d\\cot\\theta)$。距下端 $A$ 长度为 $s$ 的点，其竖直高度为：$$y(s) = -d\\cot\\theta + s\\cos\\theta.$$',
      },
      {
        label: '② 求竖直虚位移 $\\delta y(s)$',
        hint: '记住导数 $(\\cot\\theta)\' = -\\frac{1}{\\sin^2\\theta}$，所以 $(-d\\cot\\theta)\' = +\\frac{d}{\\sin^2\\theta}$！',
        derivation:
          '对 $\\theta$ 取变分得：$$\\delta y(s) = \\left(\\frac{d}{\\sin^2\\theta} - s\\sin\\theta\\right)\\delta\\theta.$$',
      },
      {
        label: '③ 情形（1）均匀细棒：令重力总虚功为零',
        hint: '均匀棒的重力等效作用在质心 $s = l/2$，重力沿 $-y$ 方向，虚功为 $-mg\\,\\delta y_C = 0$！',
        derivation:
          '墙壁与钉子均为光滑理想约束，约束反力虚功为零。重力沿 $-y$ 方向，质心在 $s = \\frac{l}{2}$ 处，虚功原理给出：' +
          '$$\\delta W = -mg\\,\\delta y\\!\\left(\\frac{l}{2}\\right) = -mg\\left(\\frac{d}{\\sin^2\\theta} - \\frac{l}{2}\\sin\\theta\\right)\\delta\\theta = 0.$$ ' +
          '由 $\\delta\\theta$ 任意性得 $\\frac{d}{\\sin^2\\theta} = \\frac{l}{2}\\sin\\theta \\implies \\sin^3\\theta = \\frac{2d}{l}$，即 $$\\theta_1 = \\arcsin\\sqrt[3]{\\frac{2d}{l}} \\quad (l > 2d).$$',
      },
      {
        label: '④ 情形（2）无质量棒上端 $B$ 挂重物 $Q$',
        hint: '只需把质心 $s = l/2$ 换成上端 $s = l$！',
        derivation:
          '此时仅上端 $B$（$s = l$）所挂重物 $Q$ 做虚功：$$\\delta W = -Q\\,\\delta y(l) = -Q\\left(\\frac{d}{\\sin^2\\theta} - l\\sin\\theta\\right)\\delta\\theta = 0.$$ ' +
          '解得 $\\sin^3\\theta = \\frac{d}{l}$，即 $$\\theta_2 = \\arcsin\\sqrt[3]{\\frac{d}{l}} \\quad (l > d).$$',
      },
    ],
    finalAnswer:
      '（1）$\\theta = \\arcsin\\sqrt[3]{\\frac{2d}{l}}$；（2）$\\theta = \\arcsin\\sqrt[3]{\\frac{d}{l}}$',
    examChecklist: '① 务必写清“$y$ 轴竖直向上为正”与重力虚功前的负号（切勿照抄原答案坐标朝向自相矛盾的写法）；② 易验证 $y_C\'\'(\\theta_1) < 0$，该平衡是势能极大值（不稳定平衡），说明需要光滑钉壁精确卡在临界角上。',
    checkSteps: [
      {
        prompt: '取墙壁为 $y$ 轴（**竖直向上为正**）、钉子在 $(d, 0)$ 时，下端 $A$ 靠在墙上且棒与竖直方向成 $\\theta$ 角，距 $A$ 为 $s$ 处的高度 $y(s)$ 应写为？',
        choices: [
          '$y(s) = +d\\cot\\theta - s\\cos\\theta$',
          '$y(s) = -d\\tan\\theta + s\\sin\\theta$',
          '$y(s) = -d\\cot\\theta + s\\cos\\theta$',
          '$y(s) = d\\sin\\theta + s\\cos\\theta$',
        ],
        correctIndex: 2,
        hint: '下端 $A$ 在钉子下方（高度为负 $-d\\cot\\theta$），沿棒从 $A$ 向上走 $s$，高度增加 $+s\\cos\\theta$！',
        explanation: '原作业写“$y$ 轴向下为正”却用了向上为正的公式；我们统一取 $y$ 向上为正，使几何坐标和重力方向完全自洽！',
      },
      {
        prompt: '均匀棒（1）与上端挂重物（2）的平衡角分别满足？',
        choices: [
          '（1）$\\sin^3\\theta = \\frac{2d}{l}$；（2）$\\sin^3\\theta = \\frac{d}{l}$',
          '（1）$\\sin^3\\theta = \\frac{d}{l}$；（2）$\\sin^3\\theta = \\frac{2d}{l}$',
          '（1）$\\sin^2\\theta = \\frac{2d}{l}$；（2）$\\sin^2\\theta = \\frac{d}{l}$',
          '（1）$\\cos^3\\theta = \\frac{2d}{l}$；（2）$\\cos^3\\theta = \\frac{d}{l}$',
        ],
        correctIndex: 0,
        hint: '质量集中在更远的上端 $s=l$ 时力臂更大，更小的倾角 $\\theta$ 就足以压住棒！',
        explanation: '均匀棒等效质心在 $l/2$，故 $\\sin^3\\theta = \\frac{2d}{l}$；上端挂重物在 $l$，故 $\\sin^3\\theta = \\frac{d}{l}$。',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'rod',
      label: '打开「原题实验室 · 1.9 钉墙直棒虚功平衡」',
    },
  },
  {
    id: 'hw2-1-13',
    hwSet: 2,
    code: '作业 2 · 1.13',
    sectionId: '5.3',
    sectionLabel: '§5.3 拉格朗日方程',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '用拉格朗日方程重解 1.8 圆锥摆细直棒周期',
    statement: '用拉格朗日方法求解第 1.8 题（上端固定的均匀细直棒与铅直方向成 $\\theta$ 角匀速转动的周期）。',
    feynmanIntuition:
      '对比 1.8 的达朗贝尔法，拉格朗日法根本不用管向心加速度方向！只用标量积分算出 $T = \\frac{ml^2}{6}(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta)$ 和 $V = -\\frac{1}{2}mgl\\cos\\theta$，对 $\\theta$ 求两次导，3 行直接出周期！',
    steps: [
      {
        label: '① 用球坐标 $(\\theta, \\varphi)$ 积分写出总动能 $T$',
        hint: '距悬点 $s$ 处质量元 $dm = \\frac{m}{l}ds$ 的速度平方 $v^2 = s^2(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta)$，积分 $\\int_0^l s^2 ds = l^3/3$！',
        derivation:
          '取悬点 $O$ 为原点，$\\theta$ 为棒与向下铅直线的夹角，$\\varphi$ 为方位角。总动能为：$$T = \\int_0^l \\frac{1}{2}\\frac{m}{l}\\left(s^2\\dot{\\theta}^2 + s^2\\dot{\\varphi}^2\\sin^2\\theta\\right)ds = \\frac{ml^2}{6}\\left(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta\\right).$$',
      },
      {
        label: '② 写出重力势能 $V$ 与拉格朗日量 $L = T - V$',
        hint: '取悬点 $O$ 为势能零点，质心在下方 $\\frac{l}{2}\\cos\\theta$，势能为负值！',
        derivation:
          '$$V = -\\frac{1}{2}mgl\\cos\\theta, \\qquad L = T - V = \\frac{ml^2}{6}\\left(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta\\right) + \\frac{1}{2}mgl\\cos\\theta.$$',
      },
      {
        label: '③ 列 $\\theta$ 的拉格朗日方程并代入稳态条件 $\\ddot{\\theta} = 0,\\; \\dot{\\varphi} = \\omega$',
        hint: '注意 $\\frac{\\partial}{\\partial\\theta}(\\sin^2\\theta) = 2\\sin\\theta\\cos\\theta$，和前面的 $\\frac{1}{6}$ 约成 $\\frac{1}{3}$！',
        derivation:
          '由 $\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{\\theta}}\\right) - \\frac{\\partial L}{\\partial\\theta} = 0$ 得：$$\\frac{ml^2}{3}\\ddot{\\theta} - \\frac{ml^2}{3}\\dot{\\varphi}^2\\sin\\theta\\cos\\theta + \\frac{1}{2}mgl\\sin\\theta = 0.$$ 匀速圆锥转动时 $\\theta = \\text{const} \\neq 0$，$\\ddot{\\theta} = 0,\\; \\dot{\\varphi} = \\omega$，约去 $\\sin\\theta$ 得：$$\\omega^2 = \\frac{3g}{2l\\cos\\theta} \\implies T = \\frac{2\\pi}{\\omega} = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}.$$',
      },
    ],
    finalAnswer:
      '$L = \\frac{ml^2}{6}(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta) + \\frac{1}{2}mgl\\cos\\theta, \\qquad T = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}$',
    examChecklist: '动能前系数是 $\\frac{1}{2} \\times \\frac{ml^2}{3} = \\frac{ml^2}{6}$（别漏掉动能自带的 $\\frac{1}{2}$ 而误写成 $\\frac{ml^2}{3}$！）。',
    checkSteps: [
      {
        prompt: '上端固定的均匀细直棒的动能表达式 $T$ 中，系数应为？',
        choices: [
          '$\\frac{ml^2}{3}(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta)$',
          '$\\frac{ml^2}{2}(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta)$',
          '$\\frac{ml^2}{6}(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta)$',
          '$\\frac{ml^2}{12}(\\dot{\\theta}^2 + \\dot{\\varphi}^2\\sin^2\\theta)$',
        ],
        correctIndex: 2,
        hint: '细棒绕端点的转动惯量 $J_O = \\frac{1}{3}ml^2$，动能是 $\\frac{1}{2}J_O\\omega^2$！',
        explanation: '$\\frac{1}{2} \\times \\frac{1}{3}ml^2 = \\frac{1}{6}ml^2$，求一次偏导后才变成 $\\frac{1}{3}ml^2\\dot{\\theta}$！',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'rod',
      label: '打开「原题实验室 · 1.8/1.13 圆锥摆细直棒」',
    },
  },

  // =========================================================================
  // 第 3 次作业（守恒律、乘子法、哈密顿原理、短程线、抛物面、能量积分 · 7 题）
  // =========================================================================
  {
    id: 'hw3-q1',
    hwSet: 3,
    code: '作业 3 · 问答 1',
    sectionId: '5.3',
    sectionLabel: '§5.3 拉格朗日方程',
    kind: '概念简答题',
    priority: '必考核心',
    title: '2s 个运动积分对应牛顿力学什么量 + 三大对称性与守恒律',
    statement:
      '解分析力学微分方程的 $2s$ 个运动积分对应以往所学牛顿力学里常说的什么量？写出三种时空对称性（不变性）以及其对应的守恒定律。',
    feynmanIntuition:
      '拉格朗日方程是 $s$ 个二阶微分方程，解出通解刚好需要 $2s$ 个积分常数——在牛顿力学里，它们就是决定系统全部未来的 $2s$ 个初始条件（初始位置与初始速度），而其中最有物理意义的特殊组合就是能量、动量、角动量！',
    auditAlert: {
      severity: '原答案补漏',
      originalFlaw: '原作业答案只写了后半问（三种对称性与守恒律），**完全漏答了前半问**“$2s$ 个运动积分对应牛顿力学里常说的什么量”！考试直接丢一半分数！',
      fixedNote: '完整补齐前半问：$2s$ 个独立运动积分（积分常数）由牛顿力学中的 $2s$ 个初始条件（初始位置 $q_\\alpha(t_0)$ 与初始速度 $\\dot{q}_\\alpha(t_0)$，或初始动量 $p_\\alpha(t_0)$）唯一确定，其物理组合即能量、动量、角动量等守恒量。',
    },
    steps: [
      {
        label: '① 补全前半问：$2s$ 个运动积分的物理对应',
        hint: '$s$ 个二阶常微分方程的通解含有 $2s$ 个任意常数！',
        derivation:
          '对于 $s$ 自由度完整系统，运动方程为 $s$ 个二阶微分方程（或 $2s$ 个一阶正则方程），其通解含 $2s$ 个独立积分常数（运动积分），对应牛顿力学中确定运动轨迹所需的 **$2s$ 个初始条件**（$s$ 个初始广义坐标与 $s$ 个初始广义速度/动量），其中具有明确物理意义的不含时间组合就是**守恒量**（如能量、动量、角动量）。',
      },
      {
        label: '② 写出三种基本时空对称性与对应守恒定律（诺特定理）',
        hint: '时间均匀性、空间均匀性、空间各向同性！',
        derivation:
          '- **时间平移不变性（时间均匀性）** $\\longleftrightarrow$ **能量守恒定律**\n- **空间平移不变性（空间均匀性）** $\\longleftrightarrow$ **动量守恒定律**\n- **空间转动不变性（空间各向同性）** $\\longleftrightarrow$ **角动量守恒定律**',
      },
    ],
    finalAnswer:
      '前半问：对应牛顿力学中的 **$2s$ 个初始条件**（初位置与初速度/动量）及守恒量；后半问：时间平移↔能量守恒、空间平移↔动量守恒、空间转动↔角动量守恒。',
    examChecklist: '千万别像原答案那样漏掉前半问！简答题读清有几个问号就分几条答。',
    checkSteps: [
      {
        prompt: '一个 $s$ 自由度系统的 $2s$ 个独立运动积分，在牛顿力学中直接由什么唯一确定？',
        choices: [
          '$s$ 个约束方程',
          '外力大小',
          '系统总质量与体积',
          '$2s$ 个初始条件（$s$ 个初位置 + $s$ 个初速度/初动量）',
        ],
        correctIndex: 3,
        hint: '回忆二阶微分方程解的唯一性定理（例如一维抛体需要 $x_0$ 和 $v_0$ 两个初始条件）！',
        explanation: '每个自由度需要初位置与初速度 2 个初值，$s$ 个自由度共对应 $2s$ 个运动积分。',
      },
    ],
  },
  {
    id: 'hw3-q2',
    hwSet: 3,
    code: '作业 3 · 问答 2',
    sectionId: '5.2',
    sectionLabel: '§5.2 虚功原理',
    kind: '概念简答题',
    priority: '高频大题',
    title: '冗余坐标下的准广义力、虚功原理与拉格朗日乘子方程',
    statement:
      '写出冗余坐标 $u_m\\;(m = 1, \\dots, M)$ 下的准广义力以及虚功原理，并写出 $l$ 个约束条件 $f_j$ 用拉格朗日乘子法求解虚功原理的系数方程。',
    feynmanIntuition:
      '当坐标选多了（$M$ 个冗余坐标间夹着 $l$ 条约束），$\\delta u_m$ 不再互相独立，不能直接令每个 $G_m = 0$；给每条约束挂一个待定乘数 $\\lambda_j$ 后，就可以把 $M$ 个变分全当成独立变量，一举写出 $M$ 个系数方程！',
    steps: [
      {
        label: '① 写出准广义力 $G_m$ 与虚功原理',
        hint: '形式与广义力完全相同，只是把 $q_\\alpha$ 换成冗余坐标 $u_m$。',
        derivation:
          '准广义力：$$G_m = \\sum_{i=1}^N \\mathbf{F}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial u_m} \\qquad (m = 1, 2, \\dots, M).$$ 虚功原理：$$\\sum_{m=1}^M G_m\\,\\delta u_m = 0.$$',
      },
      {
        label: '② 写出约束变分与拉格朗日乘子系数方程',
        hint: '把 $\\sum_{j=1}^l \\lambda_j\\,\\delta f_j = 0$ 加进虚功原理并令每个 $\\delta u_m$ 的系数归零！',
        derivation:
          '由 $l$ 个完整约束 $f_j(u_1,\\dots,u_M, t) = 0$ 的等时变分 $\\sum_{m=1}^M \\frac{\\partial f_j}{\\partial u_m}\\delta u_m = 0$，引入乘子 $\\lambda_1,\\dots,\\lambda_l$ 得系数方程：$$G_m + \\sum_{j=1}^l \\lambda_j\\frac{\\partial f_j}{\\partial u_m} = 0 \\qquad (m = 1, 2, \\dots, M).$$ （联立 $l$ 个约束方程 $f_j = 0$，共 $M+l$ 个方程可解出全部 $u_m$ 与 $\\lambda_j$。）',
      },
    ],
    finalAnswer:
      '$G_m = \\sum_i \\mathbf{F}_i\\cdot\\frac{\\partial\\mathbf{r}_i}{\\partial u_m},\\; \\sum_{m=1}^M G_m\\delta u_m = 0,\\; G_m + \\sum_{j=1}^l \\lambda_j\\frac{\\partial f_j}{\\partial u_m} = 0\\;(m=1,\\dots,M)$',
    examChecklist: '指标范围别漏写：$m = 1,\\dots,M$，$j = 1,\\dots,l$；同时补一句“联立 $l$ 个约束方程 $f_j = 0$ 求解”更显严谨。',
    checkSteps: [
      {
        prompt: '在 $M$ 个冗余坐标与 $l$ 个约束的拉格朗日乘子法中，一共有多少个未知量（坐标 + 乘子）？',
        choices: ['$M$ 个', '$M + l$ 个', '$M - l$ 个', '$l$ 个'],
        correctIndex: 1,
        hint: '$M$ 个冗余坐标 $u_m$ 加上 $l$ 个未定乘数 $\\lambda_j$！',
        explanation: '共 $M + l$ 个未知量，恰好由 $M$ 个乘子系数方程与 $l$ 个约束方程 $f_j = 0$ 联立求解！',
      },
    ],
  },
  {
    id: 'hw3-q3',
    hwSet: 3,
    code: '作业 3 · 问答 3',
    sectionId: '5.7',
    sectionLabel: '§5.7 哈密顿原理',
    kind: '概念简答题',
    priority: '必考核心',
    title: '简述哈密顿原理并写出方程表达式',
    statement: '简述哈密顿原理（平稳/最小作用量原理），并写出方程表达式。',
    feynmanIntuition:
      '从已知起点 $(q_1, t_1)$ 到已知终点 $(q_2, t_2)$ 之间有无数条假想路径，大自然挑出的真实运动路径让作用量泛函 $S = \\int_{t_1}^{t_2} L\\,dt$ 取平稳值（一阶变分为零）！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw: '原作业答案方程写成 $\\delta S = \\int_{t_1}^{t_2} L\\,dt = 0$——**漏掉了积分号前面的变分符号 $\\delta$！** 这相当于写成了“作用量 $S$ 本身等于 0”，是严重笔误，考场直接扣分！',
      fixedNote: '修正为 $\\delta S = \\delta\\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt = 0$，并补全等时变分与起止端点固定条件 $\\delta q_\\alpha(t_1) = \\delta q_\\alpha(t_2) = 0,\\; \\delta t = 0$。',
    },
    steps: [
      {
        label: '① 完整文字表述（覆盖适用范围与端点条件）',
        hint: '切记交代：保守完整系、固定起止位形与时间、作用量取平稳值（一阶变分为零）。',
        derivation:
          '对于理想完整保守力学系统，在时刻 $t_1$ 到 $t_2$ 之间，连接两个固定起止位形 $q(t_1)$ 与 $q(t_2)$ 的一切满足约束的等时假想路径中，系统实际发生的真实运动路径使**作用量泛函** $S = \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt$ 取平稳值（一阶变分为零）。',
      },
      {
        label: '② 写出带变分号 $\\delta$ 的标准方程表达式',
        hint: '积分号前面绝对不能丢掉 $\\delta$！',
        derivation:
          '$$\\delta S = \\delta\\int_{t_1}^{t_2} L(q_1,\\dots,q_s, \\dot{q}_1,\\dots,\\dot{q}_s, t)\\,dt = 0,$$ 端点条件：$\\delta q_\\alpha(t_1) = \\delta q_\\alpha(t_2) = 0\\;(\\alpha = 1,\\dots,s)$，且为等时变分 $\\delta t = 0$。',
      },
    ],
    finalAnswer:
      '$\\delta S = \\delta\\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt = 0 \\quad (\\delta q_\\alpha(t_1) = \\delta q_\\alpha(t_2) = 0,\\; \\delta t = 0)$',
    examChecklist: '千万检查积分号前面有没有写 $\\delta$！不要写成 $\\delta S = \\int L\\,dt = 0$！',
    checkSteps: [
      {
        prompt: '下面哪一条是哈密顿原理的**正确**数学表达式？',
        choices: [
          '$\\delta S = \\int_{t_1}^{t_2} L\\,dt = 0$',
          '$\\frac{d}{dt}\\int_{t_1}^{t_2} L\\,dt = 0$',
          '$\\delta S = \\delta\\int_{t_1}^{t_2} L\\,dt = 0$（固定两端 $\\delta q(t_1)=\\delta q(t_2)=0$）',
          '$\\delta L = 0$',
        ],
        correctIndex: 2,
        hint: '作用量本身一般不为零，为零的是它的一阶变分！',
        explanation: '原作业答案正是误选了 A 的写法（漏掉了积分号前的 $\\delta$）；正确写法必带 $\\delta\\int$！',
      },
    ],
    linkedSim: {
      type: 'chapter-model',
      sectionId: '5.7',
      anchorId: 'model-5-7',
      label: '去 §5.7 亲手拖动路径验证 δS = 0',
    },
  },
  {
    id: 'hw3-1-15',
    hwSet: 3,
    code: '作业 3 · 1.15',
    sectionId: '5.7',
    sectionLabel: '§5.7 哈密顿原理',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '求圆柱面上两点间的短程线（变分法）',
    statement: '求半径为 $R$ 的圆柱面上两点间的短程线。',
    feynmanIntuition:
      '把圆柱面沿母线剪开摊平就是一张长方形纸！纸上两点间最短的线是一条直线 $z = C_1\\theta + C_2$；把纸卷回圆柱，倾斜直线变成**圆柱螺旋线**，竖直线变成**母线**，水平线变成**圆周**！用变分法求弧长极值，两个变量都是循环坐标，3 行就严格证出来了。',
    auditAlert: {
      severity: '严谨补强',
      originalFlaw: '原作业直接将两首次积分相除写 $dz/d\\theta = BR^2/A$，未讨论 $A = 0$（两点在同一条竖直母线上，此时 $\\dot{\\theta}=0$ 不能作分母）的退化情形。',
      fixedNote: '补充 $A = 0$（母线 $\\theta = \\text{const}$）与 $A \\neq 0$（圆柱螺旋线 $z = C_1\\theta + C_2$，含圆周特例 $C_1=0$）完整分类讨论。',
    },
    steps: [
      {
        label: '① 用柱面坐标 $(\\theta, z)$ 写出弧长泛函',
        hint: '圆柱面上半径 $R$ 为常数，弧元 $ds^2 = R^2 d\\theta^2 + dz^2$。',
        derivation:
          '在半径为 $R$ 的圆柱面上取柱坐标 $(\\theta, z)$，以参数 $t$ 刻画曲线，弧长泛函为：$$S = \\int_{t_1}^{t_2} f(\\dot{\\theta}, \\dot{z})\\,dt = \\int_{t_1}^{t_2} \\sqrt{R^2\\dot{\\theta}^2 + \\dot{z}^2}\\,dt.$$',
      },
      {
        label: '② 利用循环坐标写出两条欧拉-拉格朗日首次积分',
        hint: '被积函数 $f$ 不显含 $\\theta$ 也不显含 $z$，所以两个广义动量全是常数！',
        derivation:
          '因 $\\frac{\\partial f}{\\partial\\theta} = 0,\\; \\frac{\\partial f}{\\partial z} = 0$，由欧拉方程 $\\frac{d}{dt}\\frac{\\partial f}{\\partial\\dot{y}} - \\frac{\\partial f}{\\partial y} = 0$ 立刻得：$$\\frac{R^2\\dot{\\theta}}{\\sqrt{R^2\\dot{\\theta}^2 + \\dot{z}^2}} = A, \\qquad \\frac{\\dot{z}}{\\sqrt{R^2\\dot{\\theta}^2 + \\dot{z}^2}} = B,$$ 其中 $A, B$ 为积分常数（且满足 $A^2/R^2 + B^2 = 1$）。',
      },
      {
        label: '③ 分类积分得圆柱螺旋线（及母线特例）',
        hint: '先讨论 $A = 0$，再对 $A \\neq 0$ 两式相除消去根号！',
        derivation:
          '- 若 $A = 0$，则 $\\dot{\\theta} = 0 \\implies \\theta = \\text{const}$（两点在同一条圆柱母线上，短程线为竖直直线）。\n- 若 $A \\neq 0$，两式相除得 $\\frac{dz}{d\\theta} = \\frac{BR^2}{A} = C_1$，积分得 $$z = C_1\\theta + C_2$$（圆柱螺旋线；当 $C_1 = 0$ 时退化为水平圆周），常数 $C_1, C_2$ 由起止两点坐标确定。',
      },
    ],
    finalAnswer: '$z = C_1\\theta + C_2$（圆柱螺旋线；特殊情形 $A=0$ 为竖直母线 $\\theta=\\text{const}$，$C_1=0$ 为水平圆周）',
    examChecklist: '也可以直接选 $\\theta$ 为自变量写 $S = \\int \\sqrt{R^2 + (z\')^2}\\,d\\theta$（更短），但参数化写法天然涵盖了竖直母线 $A=0$ 的情形，考场分类补一句直接拿满分！',
    checkSteps: [
      {
        prompt: '圆柱面弧长泛函 $S = \\int \\sqrt{R^2 + (z\')^2}\\,d\\theta$（其中 $z\' = dz/d\\theta$）的欧拉方程立刻给出？',
        choices: [
          '$\\frac{z\'}{\\sqrt{R^2 + (z\')^2}} = \\text{const} \\implies z\' = C_1 \\implies z = C_1\\theta + C_2$',
          '$z\'\' = R$',
          '$z = R\\sin\\theta$',
          '$z = C_1\\theta^2 + C_2$',
        ],
        correctIndex: 0,
        hint: '被积函数不含 $z$，故 $\\frac{\\partial f}{\\partial z\'} = \\text{const}$，反解出 $z\'$ 本身就是常数！',
        explanation: '摊开圆柱面后直线方程就是 $z = C_1\\theta + C_2$，卷回圆柱面即等螺距圆柱螺旋线！',
      },
    ],
  },
  {
    id: 'hw3-1-25',
    hwSet: 3,
    code: '作业 3 · 1.25',
    sectionId: '5.3',
    sectionLabel: '§5.3 拉格朗日方程',
    kind: '计算/证明大题',
    priority: '压轴拉分',
    title: '旋转光滑抛物面 / 抛物线小环拉氏量、方程与临界转速 ω',
    statement:
      '光滑刚性抛物面 $R^2 = 2pz$ 以常角速度 $\\omega$ 绕着铅直轴 $z$ 旋转，其上套有质量为 $m$ 的小环，求小环的拉格朗日函数及运动方程；如果小环稳定在抛物线某处，求 $\\omega$。',
    feynmanIntuition:
      '抛物面有个惊人几何性质：斜率 $\\frac{dz}{dR} = \\frac{R}{p}$ 正比于半径 $R$！因此重力沿斜面向下拉的分量正比于 $R$，离心力向外甩的分量 $m\\omega^2 R$ 也正比于 $R$！于是平衡条件 $\\omega = \\sqrt{g/p}$ 竟然**与半径 $R_0$ 无关**——正好对应液体在旋转水桶里形成的自由液面！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw:
        '原题干本身混用了“光滑抛物面”（2 自由度，$\\phi$ 自由且 $R^2\\dot{\\phi}=\\text{const}$）与“套有小环 / 抛物线”（1 自由度强迫旋转细丝，$\\dot{\\phi}\\equiv\\omega$）两种物理模型；**原作业答案仅按 2 自由度抛物面写 $L$ 并给出定常圆轨道 $\\dot{\\phi}=\\omega=\\sqrt{g/p}$**，未区分 1 自由度强迫细丝情形（后者在 $\\omega=\\sqrt{g/p}$ 处实为**随遇平衡**而非严格稳定！）。',
      fixedNote:
        '清晰给出**模型 A（2 自由度光滑抛物面，$L_z$ 守恒 → 任意 $R_0>0$ 均严格稳定）**与**模型 B（1 自由度强迫旋转抛物线细丝，$\\dot{\\phi}\\equiv\\omega$ → $\\omega=\\sqrt{g/p}$ 时呈随遇平衡）**的精确对照，两者角速度同为 $\\omega = \\sqrt{g/p}$，卷面注明差异稳拿满分！',
    },
    steps: [
      {
        label: '① 柱坐标 $(R, \\varphi, z)$ 下消去 $z = \\frac{R^2}{2p}$ 写拉格朗日量',
        hint: '别漏掉竖直速度 $\\dot{z} = \\frac{R}{p}\\dot{R}$ 对动能的贡献 $\\frac{R^2}{p^2}\\dot{R}^2$！',
        derivation:
          '取 $z$ 轴竖直向上，由 $z = \\frac{R^2}{2p}$ 得 $\\dot{z} = \\frac{R}{p}\\dot{R}$，重力势能 $V = mgz = \\frac{mgR^2}{2p}$。\n- **按光滑抛物面（2 自由度 $R, \\varphi$）**：光滑轴对称旋转不施加切向力矩，$\\varphi$ 自由：$$L(R, \\dot{R}, \\dot{\\varphi}) = \\frac{m}{2}\\left[\\left(1 + \\frac{R^2}{p^2}\\right)\\dot{R}^2 + R^2\\dot{\\varphi}^2 - \\frac{g}{p}R^2\\right].$$\n- **按套在强迫旋转抛物线细丝上（1 自由度 $R$，$\\dot{\\varphi}\\equiv\\omega$）**：把上式中的 $\\dot{\\varphi}$ 换为常数 $\\omega$ 即可。',
      },
      {
        label: '② 写出 $R$ 与 $\\varphi$ 的拉格朗日运动方程',
        hint: '计算 $\\frac{d}{dt}\\left[(1+\\frac{R^2}{p^2})\\dot{R}\\right]$ 时用乘积法则，别忘减掉 $\\frac{\\partial L}{\\partial R}$ 里的 $+\\frac{mR}{p^2}\\dot{R}^2$！',
        derivation:
          '对 $R$：$\\frac{\\partial L}{\\partial\\dot{R}} = m\\left(1+\\frac{R^2}{p^2}\\right)\\dot{R}$，$\\frac{\\partial L}{\\partial R} = m\\left(\\frac{R}{p^2}\\dot{R}^2 + R\\dot{\\varphi}^2 - \\frac{gR}{p}\\right)$。代入拉氏方程（$2\\frac{R}{p^2}\\dot{R}^2 - \\frac{R}{p^2}\\dot{R}^2 = +\\frac{R}{p^2}\\dot{R}^2$）得：' +
          '$$\\left(1 + \\frac{R^2}{p^2}\\right)\\ddot{R} + \\frac{R}{p^2}\\dot{R}^2 - R\\dot{\\varphi}^2 + \\frac{gR}{p} = 0.$$ 对光滑抛物面，$\\varphi$ 是循环坐标，还有角动量守恒方程：$$\\frac{d}{dt}(mR^2\\dot{\\varphi}) = 0 \\implies R^2\\dot{\\varphi} = h_z = \\text{const}.$$',
      },
      {
        label: '③ 求平衡角速度 $\\omega$ 并辨析稳定性',
        hint: '代入 $R = R_0 > 0,\\; \\dot{R} = \\ddot{R} = 0,\\; \\dot{\\varphi} = \\omega$！',
        derivation:
          '令 $\\dot{R} = \\ddot{R} = 0,\\; \\dot{\\varphi} = \\omega$ 代入径向方程：$$R_0\\left(\\frac{g}{p} - \\omega^2\\right) = 0 \\implies \\omega = \\sqrt{\\frac{g}{p}} \\quad (R_0 > 0).$$ **关键物理辨析**：\n- 在**光滑抛物面（2 自由度）**中，$L_z = mR_0^2\\omega$ 守恒，有效势能 $V_{\\text{eff}}(R) = \\frac{L_z^2}{2mR^2} + \\frac{mgR^2}{2p}$，在 $R_0$ 处 $V_{\\text{eff}}\'\'(R_0) = \\frac{4mg}{p} > 0$，**严格稳定**！\n- 在**强迫旋转抛物线细丝（1 自由度，$\\dot{\\varphi}\\equiv\\omega$）**中，有效势能 $V_{\\text{eff}}(R) = \\frac{m}{2}(\\frac{g}{p}-\\omega^2)R^2 \\equiv 0$，任意 $R_0$ 都是**随遇平衡**（$\\omega < \\sqrt{g/p}$ 滑回底端，$\\omega > \\sqrt{g/p}$ 飞出）。',
      },
    ],
    finalAnswer:
      '$\\left(1+\\frac{R^2}{p^2}\\right)\\ddot{R} + \\frac{R}{p^2}\\dot{R}^2 - R\\dot{\\varphi}^2 + \\frac{gR}{p} = 0,\\quad R^2\\dot{\\varphi}=\\text{const},\\quad \\omega = \\sqrt{\\frac{g}{p}}$',
    examChecklist: '① 径向方程里 $\\dot{R}^2$ 项系数是 $+\\frac{R}{p^2}$（$2 - 1 = +1$，极易漏减 $\\frac{\\partial L}{\\partial R}$ 错写成 $+\\frac{2R}{p^2}$！）；② 顺手补一句模型稳定性辨析，老师看了会拍案叫绝！',
    checkSteps: [
      {
        prompt: '计算本题径向拉格朗日方程时，$\\dot{R}^2$ 项的正确系数是多少？',
        choices: [
          '$+\\frac{2R}{p^2}\\dot{R}^2$',
          '$+\\frac{R}{p^2}\\dot{R}^2$',
          '$-\\frac{R}{p^2}\\dot{R}^2$',
          '$0$',
        ],
        correctIndex: 1,
        hint: '$\\frac{d}{dt}\\left(\\frac{R^2}{p^2}\\dot{R}\\right)$ 吐出 $+\\frac{2R}{p^2}\\dot{R}^2$，再减去 $\\frac{\\partial L}{\\partial R}$ 里的 $+\\frac{R}{p^2}\\dot{R}^2$！',
        explanation: '$2 - 1 = +1$，切记别漏减 $\\frac{\\partial}{\\partial R}\\left(\\frac{mR^2}{2p^2}\\dot{R}^2\\right)$！',
      },
      {
        prompt: '在光滑抛物面（2 自由度，$L_z$ 守恒）与强迫旋转抛物线细丝（1 自由度，$\\dot{\\varphi}\\equiv\\omega$）两种理解下，平衡角速度 $\\omega = \\sqrt{g/p}$ 处的平衡稳定性分别是？',
        choices: [
          '两者都不稳定',
          '细丝严格稳定，抛物面不稳定',
          '两者都是随遇平衡',
          '光滑抛物面为严格稳定圆轨道；强迫旋转抛物线细丝为随遇平衡',
        ],
        correctIndex: 3,
        hint: '在抛物面里，小环往外偏一点角动量守恒会使 $\\dot{\\varphi} = L_z/(mR^2)$ 降速，离心力变小把它拉回来！',
        explanation: '角动量守恒提供额外的离心势垒 $\\frac{L_z^2}{2mR^2}$，使 $V_{\\text{eff}}\'\'(R_0) = \\frac{4mg}{p} > 0$（严格稳定）；而强迫恒速细丝没有这个负反馈，有效势恒为零呈随遇平衡！',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'paraboloid',
      label: '打开「原题实验室 · 1.25 旋转抛物面 vs 细丝对比」',
    },
  },
  {
    id: 'hw3-1-37',
    hwSet: 3,
    code: '作业 3 · 1.37',
    sectionId: '5.3',
    sectionLabel: '§5.3 拉格朗日方程',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '一维变质量系数自然系统的运动方程与能量守恒验证',
    statement:
      '考虑一维自然系统，系统具有 $T = \\frac{1}{2}m(q)\\dot{q}^2$ 和 $V = V(q)$，求运动方程，并验证：如果令总能量 $E = T + V$ 守恒能得到同样结果。',
    feynmanIntuition:
      '这其实就是广义坐标下的变系数惯量（比如单摆或抛物线上的 $(1+R^2/p^2)$！）。对一维保守系统，能量守恒是一阶首次积分，只要系统不在静止（$\\dot{q} \\neq 0$），把 $dE/dt = 0$ 约掉公共因子 $\\dot{q}$ 就能反推出二阶运动方程！',
    auditAlert: {
      severity: '严谨补强',
      originalFlaw: '原作业直接从 $\\frac{dE}{dt} = \\dot{q}[\\dots] = 0$ 消去 $\\dot{q}$，未声明非静止前提 $\\dot{q} \\neq 0$（若恒静止 $\\dot{q}\\equiv 0$，能量守恒恒满足但推不出 $V\'(q)=0$）。',
      fixedNote: '补充写明“在非静止运动（$\\dot{q} \\neq 0$）情形下消去 $\\dot{q}$”，并指出这是 1 自由度系统的特权（多自由度不能靠一条 $dE/dt=0$ 推出全部方程）。',
    },
    steps: [
      {
        label: '① 由拉格朗日方程导出运动方程',
        hint: '展开 $\\frac{d}{dt}(m(q)\\dot{q}) = m(q)\\ddot{q} + m\'(q)\\dot{q}^2$，再减掉 $\\frac{1}{2}m\'(q)\\dot{q}^2$！',
        derivation:
          '拉格朗日量 $L = T - V = \\frac{1}{2}m(q)\\dot{q}^2 - V(q)$。代入拉格朗日方程：$$\\frac{d}{dt}(m(q)\\dot{q}) - \\frac{1}{2}m\'(q)\\dot{q}^2 + V\'(q) = 0.$$ ' +
          '利用 $\\frac{dm(q)}{dt} = m\'(q)\\dot{q}$ 展开第一项得：$$m(q)\\ddot{q} + \\frac{1}{2}m\'(q)\\dot{q}^2 + V\'(q) = 0 \\quad \\text{（或 } m(q)\\ddot{q} + \\frac{\\dot{q}}{2}\\frac{dm(q)}{dt} + \\frac{dV}{dq} = 0\\text{）}.$$',
      },
      {
        label: '② 对总能量 $E = T + V$ 求时间全导数并验证等价性',
        hint: '先提取公因子 $\\dot{q}$，再注明 $\\dot{q} \\neq 0$ 约去！',
        derivation:
          '令 $E = \\frac{1}{2}m(q)\\dot{q}^2 + V(q) = \\text{const}$，两边对 $t$ 求导：$$\\frac{dE}{dt} = m(q)\\dot{q}\\ddot{q} + \\frac{1}{2}m\'(q)\\dot{q}^3 + V\'(q)\\dot{q} = \\dot{q}\\left[m(q)\\ddot{q} + \\frac{1}{2}m\'(q)\\dot{q}^2 + V\'(q)\\right] = 0.$$ ' +
          '对非静止运动（$\\dot{q} \\neq 0$），约去 $\\dot{q}$ 即得完全相同的运动方程 $m(q)\\ddot{q} + \\frac{1}{2}m\'(q)\\dot{q}^2 + V\'(q) = 0$。',
      },
    ],
    finalAnswer: '$m(q)\\ddot{q} + \\frac{1}{2}m\'(q)\\dot{q}^2 + V\'(q) = 0$（当 $\\dot{q} \\neq 0$ 时与 $\\frac{dE}{dt} = 0$ 等价）',
    examChecklist: '千万别漏写“非静止运动 $\\dot{q} \\neq 0$ 时约去 $\\dot{q}$”；另外检查 $\\frac{1}{2}m\'(q)\\dot{q}^2$ 的正号（$1 - \\frac{1}{2} = +\\frac{1}{2}$）！',
    checkSteps: [
      {
        prompt: '对于 $T = \\frac{1}{2}m(q)\\dot{q}^2,\\; V = V(q)$，运动方程中 $\\dot{q}^2$ 项前面的系数是？',
        choices: ['$-\\frac{1}{2}m\'(q)$', '$0$', '$+m\'(q)$', '$+\\frac{1}{2}m\'(q)$'],
        correctIndex: 3,
        hint: '$\\frac{d}{dt}(m\\dot{q})$ 给出 $+m\'\\dot{q}^2$，再减去 $\\frac{\\partial T}{\\partial q} = +\\frac{1}{2}m\'\\dot{q}^2$！',
        explanation: '$m\'\\dot{q}^2 - \\frac{1}{2}m\'\\dot{q}^2 = +\\frac{1}{2}m\'(q)\\dot{q}^2$，和 $\\frac{dE}{dt}$ 提公因子 $\\dot{q}$ 的结果严丝合缝！',
      },
    ],
  },
  {
    id: 'hw3-1-38',
    hwSet: 3,
    code: '作业 3 · 1.38',
    sectionId: '5.3',
    sectionLabel: '§5.3 拉格朗日方程',
    kind: '计算/证明大题',
    priority: '压轴拉分',
    title: '证明能量积分时间全导数与拉氏方程乘 q̇ 求和恒等',
    statement:
      '已知一个 $N$ 自由度的保守完整系统（$L$ 不显含时间 $t$），试证明：若令能量积分对时间的全导数等于零，则由此得到的微分方程和第 $\\alpha$ 个拉格朗日方程乘以 $\\dot{q}_\\alpha$ 然后对 $\\alpha$ 求和所得的方程相同。',
    feynmanIntuition:
      '这道题就是上一题 1.37 的 $N$ 自由度总推广！直接从广义能量定义 $h = \\sum \\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L$ 出发对 $t$ 求导，利用 $\\frac{\\partial L}{\\partial t} = 0$，两项 $\\ddot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}$ 一正一负瞬间消掉，4 行证毕，千万不要绕远路！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw:
        '原作业答案存在 **4 处严重数学与逻辑错误**：① 把非零恒等式误写成了 `0 = ...`；② 非法把 $\\frac{\\partial T}{\\partial\\dot{q}_\\alpha}$ 提到求和号 $\\sum_\\alpha$ 外面；③ 漏写偏导符号 $\\frac{\\partial L}{\\dot{q}_\\alpha}$；④ 最致命的是最后一行从 $\\sum_\\alpha E_\\alpha\\dot{q}_\\alpha = 0$ 错推出了 $\\sum_\\alpha E_\\alpha = 0$（完全错误，且题目压根没要求这一步！）',
      fixedNote: '已彻底剔除原答案全部错误，给出严格、干净的 3 步标准证明，顺手注明广义能量 $h = T_2 - T_0 + V$。',
    },
    steps: [
      {
        label: '① 写出不显含时间 $t$ 时的能量积分（广义能量 $h$）',
        hint: '能量积分即雅可比积分 $h = \\sum_{\\alpha=1}^N \\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L$（当 $V=V(q)$ 且 $T=T_2+T_1+T_0$ 时，$h = T_2 - T_0 + V$；定常约束时即机械能 $E = T + V$）。',
        derivation:
          '系统为保守完整系且存在能量积分，说明拉格朗日量不显含时间 $t$（$\\frac{\\partial L}{\\partial t} = 0$）。其能量积分（广义能量）为：$$h = \\sum_{\\alpha=1}^N \\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L.$$',
      },
      {
        label: '② 对 $h$ 求时间全导数，并展开 $\\frac{dL}{dt}$',
        hint: '用链式法则展开 $\\frac{dL}{dt} = \\sum_\\alpha\\left(\\frac{\\partial L}{\\partial q_\\alpha}\\dot{q}_\\alpha + \\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\ddot{q}_\\alpha\\right) + \\frac{\\partial L}{\\partial t}$，代入 $\\frac{\\partial L}{\\partial t}=0$！',
        derivation:
          '$$\\frac{dh}{dt} = \\sum_{\\alpha=1}^N \\left[\\ddot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} + \\dot{q}_\\alpha\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right)\\right] - \\sum_{\\alpha=1}^N \\left(\\frac{\\partial L}{\\partial q_\\alpha}\\dot{q}_\\alpha + \\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\ddot{q}_\\alpha\\right) - \\underbrace{\\frac{\\partial L}{\\partial t}}_{0}.$$',
      },
      {
        label: '③ 抵消 $\\ddot{q}_\\alpha$ 项，证毕！',
        hint: '千万在此停笔，绝对不要像原答案那样瞎推 $\\sum[\\dots]=0$！',
        derivation:
          '前后两项中的 $\\ddot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}$ 严格抵消，直接得到：$$\\frac{dh}{dt} = \\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha}\\right]\\dot{q}_\\alpha.$$ 因此方程 $\\frac{dh}{dt} = 0$ 与 $\\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha}\\right]\\dot{q}_\\alpha = 0$ 完全相同，命题得证！',
      },
    ],
    finalAnswer:
      '$\\frac{dh}{dt} = \\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha}\\right]\\dot{q}_\\alpha = 0$（证毕即停，绝不推 $\\sum E_\\alpha = 0$！）',
    examChecklist: '用上面这个 3 步直接求导法最简洁、零破绽！绝对不要写原答案最后那行错误的 $\\implies \\sum [\\dots] = 0$。',
    checkSteps: [
      {
        prompt: '本题证明到 $\\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - \\frac{\\partial L}{\\partial q_\\alpha}\\right]\\dot{q}_\\alpha = 0$ 后，能不能进一步推出 $\\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - \\frac{\\partial L}{\\partial q_\\alpha}\\right] = 0$？',
        choices: [
          '能，直接把 $\\dot{q}_\\alpha$ 约掉即可',
          '不能！各 $\\dot{q}_\\alpha$ 互不相同，加权和为零推不出无权和为零，且题目只需证到此步！',
          '只有 $N \\ge 2$ 时能推出',
          '因为 $\\dot{q}_\\alpha$ 全等于 1，所以能推出',
        ],
        correctIndex: 1,
        hint: '举个反例：$2\\times 1 + (-1)\\times 2 = 0$，难道 $2 + (-1) = 0$ 吗？',
        explanation: '原作业答案最后一行犯了极其低级的逻辑错！证明到 $\\frac{dh}{dt} = \\sum_\\alpha E_\\alpha\\dot{q}_\\alpha = 0$ 已经 100% 证毕！',
      },
    ],
  },

  // =========================================================================
  // 第 4 次作业（小振动、耗散函数、带电双单摆、三原子分子 · 4 题）
  // =========================================================================
  {
    id: 'hw4-q1',
    hwSet: 4,
    code: '作业 4 · 问答 1',
    sectionId: '5.4',
    sectionLabel: '§5.4 小振动',
    kind: '概念简答题',
    priority: '必考核心',
    title: '3 自由度对角小振动的久期方程与固有频率',
    statement:
      '写出自由度为 3 的保守体系的小振动 $T \\approx \\frac{1}{2}\\sum_{\\alpha=1}^3 \\dot{q}_\\alpha^2$，$V \\approx \\frac{1}{2}\\sum_{\\alpha=1}^3 \\lambda_\\alpha^2 q_\\alpha^2$（$\\lambda_\\alpha > 0$）的久期方程（行列式形式）及固有频率 $\\omega_\\alpha$。',
    feynmanIntuition:
      '动能与势能里压根没有交叉项，说明 $q_1, q_2, q_3$ 已经是现成的简正坐标！质量矩阵是单位阵 $I$，刚度矩阵是对角阵 $\\text{diag}(\\lambda_1^2, \\lambda_2^2, \\lambda_3^2)$，行列式直接对角相乘，一眼读出三个固有频率！',
    steps: [
      {
        label: '① 读出质量矩阵 $T$ 与刚度矩阵 $V$',
        hint: '标准二次型 $T = \\frac{1}{2}\\sum T_{\\alpha\\beta}\\dot{q}_\\alpha\\dot{q}_\\beta$，$V = \\frac{1}{2}\\sum V_{\\alpha\\beta}q_\\alpha q_\\beta$。',
        derivation:
          '由题意直接读出 $T = \\text{diag}(1, 1, 1)$，$V = \\text{diag}(\\lambda_1^2, \\lambda_2^2, \\lambda_3^2)$。',
      },
      {
        label: '② 写出行列式形式的久期方程并读出固有频率',
        hint: '久期方程是 $\\det(V - \\omega^2 T) = 0$。',
        derivation:
          '久期方程为：$$\\begin{vmatrix} \\lambda_1^2 - \\omega^2 & 0 & 0 \\\\ 0 & \\lambda_2^2 - \\omega^2 & 0 \\\\ 0 & 0 & \\lambda_3^2 - \\omega^2 \\end{vmatrix} = 0.$$ 展开得 $(\\lambda_1^2 - \\omega^2)(\\lambda_2^2 - \\omega^2)(\\lambda_3^2 - \\omega^2) = 0$，故三个固有频率为（取正值）：$$\\omega_1 = |\\lambda_1|, \\qquad \\omega_2 = |\\lambda_2|, \\qquad \\omega_3 = |\\lambda_3| \\quad (\\lambda_\\alpha > 0\\text{ 时即 } \\omega_\\alpha = \\lambda_\\alpha).$$',
      },
    ],
    finalAnswer:
      '$\\begin{vmatrix} \\lambda_1^2 - \\omega^2 & 0 & 0 \\\\ 0 & \\lambda_2^2 - \\omega^2 & 0 \\\\ 0 & 0 & \\lambda_3^2 - \\omega^2 \\end{vmatrix} = 0, \\qquad \\omega_1 = |\\lambda_1|,\\; \\omega_2 = |\\lambda_2|,\\; \\omega_3 = |\\lambda_3|$',
    examChecklist: '注意题目要求“行列式形式”，一定要画竖线 $|\\cdots| = 0$ 而非圆括号矩阵！',
    checkSteps: [
      {
        prompt: '若 $T = \\frac{1}{2}(\\dot{q}_1^2 + \\dot{q}_2^2 + \\dot{q}_3^2),\\; V = \\frac{1}{2}(\\lambda_1^2 q_1^2 + \\lambda_2^2 q_2^2 + \\lambda_3^2 q_3^2)$（$\\lambda_\\alpha > 0$），系统固有频率为？',
        choices: [
          '$\\omega_\\alpha = \\lambda_\\alpha$',
          '$\\omega_\\alpha = \\lambda_\\alpha^2$',
          '$\\omega_\\alpha = \\sqrt{\\lambda_\\alpha}$',
          '$\\omega_\\alpha = 2\\lambda_\\alpha$',
        ],
        correctIndex: 0,
        hint: '解 $\\lambda_\\alpha^2 - \\omega^2 = 0$ 即可！',
        explanation: '因为二次型里已经是 $\\lambda_\\alpha^2$，所以 $\\omega^2 = \\lambda_\\alpha^2 \\implies \\omega_\\alpha = \\lambda_\\alpha$（一般写 $|\\lambda_\\alpha|$）。',
      },
    ],
  },
  {
    id: 'hw4-q2',
    hwSet: 4,
    code: '作业 4 · 问答 2',
    sectionId: '5.4',
    sectionLabel: '§5.4 小振动',
    kind: '概念简答题',
    priority: '必考核心',
    title: '瑞利耗散函数的两种物理意义',
    statement: '耗散函数的两种物理意义是什么？',
    feynmanIntuition:
      '势能 $V(q)$ 是位置空间里保守力的“母函数”（求负梯度得保守力）；瑞利耗散函数 $\\mathcal{F}(\\dot{q}) = \\frac{1}{2}\\sum c_{\\alpha\\beta}\\dot{q}_\\alpha\\dot{q}_\\beta$ 就是**速度空间里线性阻尼力的“母函数”**，同时它刚好等于系统每秒因摩擦发掉的热功率的**一半**！',
    steps: [
      {
        label: '① 意义一：速度空间中线性阻尼力的广义势函数',
        hint: '记住带耗散项的拉格朗日方程 $\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - \\frac{\\partial L}{\\partial q_\\alpha} + \\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha} = 0$！',
        derivation:
          '**速度空间的阻尼广义势**：对线性粘滞阻尼力，广义阻尼力可由耗散函数 $\\mathcal{F} = \\frac{1}{2}\\sum_{\\alpha,\\beta} c_{\\alpha\\beta}\\dot{q}_\\alpha\\dot{q}_\\beta$ 对广义速度求负偏导直接生成：$$Q_{\\alpha,\\text{damp}} = -\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha}.$$',
      },
      {
        label: '② 意义二：体系机械能时间损耗率（功率）的一半',
        hint: '利用欧拉齐次函数定理：$\\sum \\dot{q}_\\alpha Q_{\\alpha,\\text{damp}} = -\\sum \\dot{q}_\\alpha\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha} = -2\\mathcal{F}$！',
        derivation:
          '**能量损耗率的一半**：由功率关系 $\\frac{dE}{dt} = \\sum_\\alpha Q_{\\alpha,\\text{damp}}\\dot{q}_\\alpha = -\\sum_\\alpha \\dot{q}_\\alpha\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha} = -2\\mathcal{F}$，故 $$\\mathcal{F} = -\\frac{1}{2}\\frac{dE}{dt},$$ 即耗散函数等于系统单位时间内机械能损耗率的 $\\frac{1}{2}$。',
      },
    ],
    finalAnswer:
      '① 速度空间中线性阻尼力的广义势函数（$Q_{\\alpha,\\text{damp}} = -\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha}$）；② 系统机械能时间损耗率的一半（$\\frac{dE}{dt} = -2\\mathcal{F}$）。',
    examChecklist: '文字加上两个短公式 $Q_{\\alpha,\\text{damp}} = -\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha}$ 与 $\\frac{dE}{dt} = -2\\mathcal{F}$，绝无丢分可能！',
    checkSteps: [
      {
        prompt: '在线性粘滞阻尼小振动中，系统机械能损耗率 $\\frac{dE}{dt}$ 与瑞利耗散函数 $\\mathcal{F}$ 的关系是？',
        choices: [
          '$\\frac{dE}{dt} = -\\mathcal{F}$',
          '$\\frac{dE}{dt} = +2\\mathcal{F}$',
          '$\\frac{dE}{dt} = -2\\mathcal{F}$',
          '$\\frac{dE}{dt} = -\\frac{1}{2}\\mathcal{F}$',
        ],
        correctIndex: 2,
        hint: '$\\mathcal{F}$ 是广义速度的二次齐次函数，用欧拉定理 $\\sum \\dot{q}_\\alpha\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha} = 2\\mathcal{F}$！',
        explanation: '因为 $\\frac{dE}{dt} = -2\\mathcal{F}$，所以 $\\mathcal{F}$ 等于机械能时间损耗率的 $1/2$！',
      },
    ],
  },
  {
    id: 'hw4-2-8',
    hwSet: 4,
    code: '作业 4 · 2.8',
    sectionId: '5.4',
    sectionLabel: '§5.4 小振动',
    kind: '计算/证明大题',
    priority: '压轴拉分',
    title: '带等量异号电荷 q, −q 的双单摆小振动频率',
    statement:
      '质量为 $m$、摆长为 $l$ 的两个单摆悬挂在同一水平线上相距为 $d$ 的两个固定点，两个摆锤带有等量异号电荷 $q, -q$，求体系小振动的频率（结果取库仑力远小于重力的近似情况）。',
    feynmanIntuition:
      '两摆同向一起摇晃时，两球间距几乎不变，库仑引力完全不出力，所以频率还是单个单摆的 $\\omega_1^2 \\simeq g/l$；两摆相向靠近时，异号电荷越近吸得越猛（相当于“反弹簧”把回复力变软！），而且两球同时靠近让距离缩短 2 倍，所以反相频率变慢为 $\\omega_2^2 \\simeq \\frac{g}{l} - \\frac{4\\kappa}{md^3}$！',
    steps: [
      {
        label: '① 设对称平衡偏角 $\\alpha$ 与微小偏离 $\\eta_1, \\eta_2$（均向内为正）',
        hint: '平衡时库仑引力把两球轻轻往内拉偏一个小角 $\\alpha$，满足 $\\tan\\alpha = \\frac{\\kappa}{mg r_0^2}$！',
        derivation:
          '令 $\\kappa = k_e q^2 = \\frac{q^2}{4\\pi\\varepsilon_0}$（高斯制中 $\\kappa = q^2$）。设两摆平衡时各向内偏角 $\\alpha$，平衡间距 $r_0 = d - 2l\\sin\\alpha$，静力平衡满足 $\\tan\\alpha = \\frac{\\kappa}{mg r_0^2}$。取相对平衡位置的向内小角位移为 $\\eta_1, \\eta_2$，则两球间距分量：' +
          '$$r_x = d - l[\\sin(\\alpha+\\eta_1)+\\sin(\\alpha+\\eta_2)], \\quad r_y = l[\\cos(\\alpha+\\eta_1)-\\cos(\\alpha+\\eta_2)], \\quad r = \\sqrt{r_x^2 + r_y^2}.$$',
      },
      {
        label: '② 写总势能 $V = V_g + V_e$ 并在平衡点展开至二阶（含精确刚度矩阵）',
        hint: '在弱库仑极限 $\\alpha \\ll 1$ 下可直接速算：$r \\approx d - l(\\eta_1+\\eta_2)$，$V_e = -\\frac{\\kappa}{r}$ 泰勒展开的二次项是 $-\\frac{\\kappa l^2}{d^3}(\\eta_1+\\eta_2)^2$！',
        derivation:
          '总势能 $V = mgl[2\\cos\\alpha - \\cos(\\alpha+\\eta_1) - \\cos(\\alpha+\\eta_2)] + \\kappa\\!\\left(\\frac{1}{r_0} - \\frac{1}{r}\\right)$。在 $\\eta_1=\\eta_2=0$ 处求二阶偏导得精确刚度矩阵元：' +
          '$$K_{11} = K_{22} = mgl\\cos\\alpha + \\frac{\\kappa l}{r_0^3}[d\\sin\\alpha - l(1+\\cos^2\\alpha)], \\qquad K_{12} = K_{21} = -\\frac{\\kappa l^2}{r_0^3}(1+\\cos^2\\alpha).$$ 动能 $T = \\frac{1}{2}ml^2(\\dot{\\eta}_1^2 + \\dot{\\eta}_2^2)$，质量矩阵 $M = ml^2 I$。',
      },
      {
        label: '③ 解 $2\\times 2$ 久期方程并取弱库仑极限 $\\frac{\\kappa}{mgd^2} \\ll 1$',
        hint: '对称 $2\\times 2$ 久期方程 $(K_{11}-ml^2\\omega^2)^2 - K_{12}^2 = 0$ 两根直接是 $(K_{11} \\pm K_{12})/(ml^2)$！',
        derivation:
          '精确本征频率平方为：$$\\omega_1^2 = \\frac{K_{11} - K_{12}}{ml^2} = \\frac{g\\cos\\alpha}{l} + \\frac{\\kappa d\\sin\\alpha}{ml r_0^3}, \\qquad \\omega_2^2 = \\frac{K_{11} + K_{12}}{ml^2} = \\frac{g}{l\\cos\\alpha} - \\frac{4\\kappa\\cos^2\\alpha}{m r_0^3}.$$ ' +
          '当库仑力远小于重力（$\\frac{\\kappa}{mgd^2} \\ll 1$）时，$\\alpha \\simeq \\frac{\\kappa}{mgd^2} \\ll 1,\\; r_0 \\simeq d$，保留一阶项得：' +
          '$$\\omega_1 \\simeq \\sqrt{\\frac{g}{l}}, \\qquad \\omega_2 \\simeq \\sqrt{\\frac{g}{l} - \\frac{4\\kappa}{md^3}} = \\sqrt{\\frac{g}{l} - \\frac{q^2}{\\pi\\varepsilon_0 m d^3}}.$$',
      },
    ],
    finalAnswer:
      'SI 制：$\\omega_1 \\simeq \\sqrt{\\frac{g}{l}},\\; \\omega_2 \\simeq \\sqrt{\\frac{g}{l} - \\frac{q^2}{\\pi\\varepsilon_0 m d^3}}$（高斯制：$\\omega_2 \\simeq \\sqrt{\\frac{g}{l} - \\frac{4q^2}{md^3}}$）',
    examChecklist: '① 注意符号是**减号**（异号吸引使反相回复力变软，频率降低！若题目改成同号排斥则变加号）；② 注意系数是 $4\\kappa/(md^3) = q^2/(\\pi\\varepsilon_0 md^3)$（因为两球同时相向运动距离变化翻倍！）；③ 考场可直接用弱场近似 $r \\approx d - l(\\eta_1+\\eta_2)$ 速算，快且绝不出错！',
    checkSteps: [
      {
        prompt: '与无电荷单摆相比，带等量**异号**电荷双单摆的同相频率 $\\omega_1$ 与反相频率 $\\omega_2$ 在弱库仑近似下如何变化？',
        choices: [
          '$\\omega_1 \\simeq \\sqrt{g/l}$ 基本不变，$\\omega_2$ 变小（$\\sqrt{\\frac{g}{l} - \\frac{4\\kappa}{md^3}}$）',
          '$\\omega_1$ 不变，$\\omega_2$ 变大（$\\frac{g}{l} + \\frac{4\\kappa}{md^3}$）',
          '两者都变大',
          '两者都变小',
        ],
        correctIndex: 0,
        hint: '异号电荷相互吸引，靠得越近吸得越紧——这是帮助重力拉回平衡，还是跟重力抢着往中间拽？',
        explanation: '异号电荷引力起“负刚度（反弹簧）”作用，削弱了反相模式的重力回复力，因此 $\\omega_2 < \\sqrt{g/l}$！',
      },
      {
        prompt: '在 SI 单位制下（$\\kappa = \\frac{q^2}{4\\pi\\varepsilon_0}$），反相模式 $\\omega_2^2$ 的库仑修正项 $-\\frac{4\\kappa}{md^3}$ 化简等于？',
        choices: [
          '$-\\frac{q^2}{4\\pi\\varepsilon_0 m d^3}$',
          '$-\\frac{q^2}{2\\pi\\varepsilon_0 m d^3}$',
          '$-\\frac{q^2}{\\pi\\varepsilon_0 m d^3}$',
          '$-\\frac{4q^2}{\\pi\\varepsilon_0 m d^3}$',
        ],
        correctIndex: 2,
        hint: '分子上的 $4$ 和分母上的 $4\\pi\\varepsilon_0$ 里的 $4$ 恰好约掉！',
        explanation: '$\\frac{4}{md^3}\\cdot\\frac{q^2}{4\\pi\\varepsilon_0} = \\frac{q^2}{\\pi\\varepsilon_0 md^3}$，如果电荷过大导致 $\\frac{q^2}{\\pi\\varepsilon_0 md^3} > \\frac{g}{l}$，两球就会吸撞失稳！',
      },
    ],
    linkedSim: {
      type: 'exam-lab',
      labTab: 'paraboloid',
      label: '打开「原题实验室 · 2.8 带电异号双单摆频率」',
    },
  },
  {
    id: 'hw4-2-9',
    hwSet: 4,
    code: '作业 4 · 2.9',
    sectionId: '5.4',
    sectionLabel: '§5.4 小振动',
    kind: '计算/证明大题',
    priority: '压轴拉分',
    title: '非对称线性三原子分子的纵向与横向振动频率',
    statement:
      '求线性非对称三原子分子（质量分别为 $m_1, m_2, m_3$，平衡键长 $l_1, l_2$，轴向弹性系数 $k_1, k_2$，弯曲等效线刚度 $k\'$）的振动频率。',
    feynmanIntuition:
      '三个原子在空间共有 $3\\times 3 = 9$ 个自由度，减去整体平动 3 个、绕垂直分子轴转动 2 个，只剩 **4 个真振动模**：2 个沿轴伸缩（纵向）+ 2 个垂直弯曲（横向二重简并）！最绝的考场神技在横向：因为横向刚度矩阵 $K_y$ 的秩只有 1（只有一个弯曲角 $\\Delta\\theta$），3 个特征根里必有 2 个零根，唯一非零根直接等于矩阵的迹 $\\operatorname{Tr}(M^{-1}K_y)$，一秒免算三阶行列式！',
    steps: [
      {
        label: '① 自由度盘点与纵向振动矩阵（沿 $x$ 轴，2 个非零频率）',
        hint: '设轴向小位移 $x_1, x_2, x_3$，写出两根键的弹性势能 $V_x = \\frac{1}{2}k_1(x_2-x_1)^2 + \\frac{1}{2}k_2(x_3-x_2)^2$！',
        derivation:
          '总自由度 $9 = 3(\\text{平动}) + 2(\\text{转动}) + 4(\\text{振动})$。纵向动能 $T_x = \\frac{1}{2}(m_1\\dot{x}_1^2 + m_2\\dot{x}_2^2 + m_3\\dot{x}_3^2)$，势能 $V_x = \\frac{1}{2}k_1(x_2-x_1)^2 + \\frac{1}{2}k_2(x_3-x_2)^2$，故质量与刚度矩阵为：' +
          '$$M = \\begin{pmatrix} m_1 & 0 & 0 \\\\ 0 & m_2 & 0 \\\\ 0 & 0 & m_3 \\end{pmatrix}, \\qquad K_x = \\begin{pmatrix} k_1 & -k_1 & 0 \\\\ -k_1 & k_1+k_2 & -k_2 \\\\ 0 & -k_2 & k_2 \\end{pmatrix}.$$',
      },
      {
        label: '② 解纵向久期方程 $\\det(K_x - \\omega^2 M) = 0$',
        hint: '把第 1、3 行全加到第 2 行可瞬间提公因子 $-\\omega^2$（对应整体平移零频模）！',
        derivation:
          '展开 $\\det(K_x - \\omega^2 M) = 0$，提出整体平动零根 $\\omega^2 = 0$ 后，其余两个纵向非零频率满足关于 $\\omega^2$ 的二次方程：' +
          '$$\\omega^4 - \\left[k_1\\!\\left(\\frac{1}{m_1}+\\frac{1}{m_2}\\right) + k_2\\!\\left(\\frac{1}{m_2}+\\frac{1}{m_3}\\right)\\right]\\omega^2 + \\frac{k_1 k_2(m_1 + m_2 + m_3)}{m_1 m_2 m_3} = 0.$$ 用求根公式解出两正根即得 2 个纵向振动频率（对称特例 $m_1=m_3=m,\\; k_1=k_2=k$ 时完美退化回 $\\text{CO}_2$ 的 $\\omega_1^2 = \\frac{k}{m},\\; \\omega_2^2 = \\frac{k}{m}(1+\\frac{2m}{m_2})$！）。',
      },
      {
        label: '③ 横向弯曲势能与秩 1 矩阵“求迹秒杀法”（沿 $y, z$ 二重简并）',
        hint: '弯曲角变化 $\\Delta\\theta = \\theta_2 - \\theta_1 \\approx \\frac{y_3-y_2}{l_2} - \\frac{y_2-y_1}{l_1} = \\frac{1}{l_1}y_1 - \\left(\\frac{1}{l_1}+\\frac{1}{l_2}\\right)y_2 + \\frac{1}{l_2}y_3$，势能是单一线性的平方！',
        derivation:
          '取横向弯曲势能 $V_y = \\frac{1}{2}k\'\\left[\\frac{l_1+l_2}{2}\\Delta\\theta\\right]^2 = \\frac{1}{2}c\\,(\\mathbf{v}^T\\mathbf{y})^2 = \\frac{1}{2}\\mathbf{y}^T(c\\,\\mathbf{v}\\mathbf{v}^T)\\mathbf{y}$，其中 $c = k\'\\frac{(l_1+l_2)^2}{4}$，矢量 $\\mathbf{v} = \\left(\\frac{1}{l_1},\\; -\\frac{l_1+l_2}{l_1 l_2},\\; \\frac{1}{l_2}\\right)^T$。因此 $K_y = c\\,\\mathbf{v}\\mathbf{v}^T$ 的秩 $r(K_y) = 1$！\n由于 $M^{-1}K_y$ 秩也为 1，它必有双重零特征根（对应横向平动与平面转动），唯一非零特征根直接等于矩阵的迹：' +
          '$$\\omega_{\\perp}^2 = \\operatorname{Tr}(M^{-1}K_y) = \\frac{(K_y)_{11}}{m_1} + \\frac{(K_y)_{22}}{m_2} + \\frac{(K_y)_{33}}{m_3} = \\frac{k\'(l_1+l_2)^2}{4l_1^2 l_2^2}\\left[\\frac{l_2^2}{m_1} + \\frac{(l_1+l_2)^2}{m_2} + \\frac{l_1^2}{m_3}\\right].$$ 因为垂直分子轴有 $y, z$ 两个正交平面，该横向频率为二重简并！',
      },
    ],
    finalAnswer:
      '纵向（2 频）：$\\omega^4 - \\left[k_1(\\frac{1}{m_1}+\\frac{1}{m_2}) + k_2(\\frac{1}{m_2}+\\frac{1}{m_3})\\right]\\omega^2 + \\frac{k_1 k_2(m_1+m_2+m_3)}{m_1 m_2 m_3} = 0$；横向（二重简并）：$\\omega_\\perp^2 = \\frac{k\'(l_1+l_2)^2}{4l_1^2 l_2^2}\\left[\\frac{l_2^2}{m_1} + \\frac{(l_1+l_2)^2}{m_2} + \\frac{l_1^2}{m_3}\\right]$',
    examChecklist: '① 算完纵向二次方程后，立刻代入 $\\text{CO}_2$ 特例（$m_1=m_3=m,\\; k_1=k_2=k$）检验：韦达定理两根之和 $= \\frac{2k}{m} + \\frac{2k}{m_2}$，两根之积 $= \\frac{k^2(2m+m_2)}{m^2 m_2}$，瞬间确保零失误！② 横向记住“秩 1 矩阵唯一非零根 = $\\operatorname{Tr}(M^{-1}K_y)$”，省掉 10 分钟硬算三阶行列式！',
    checkSteps: [
      {
        prompt: '线性三原子分子在三维空间共有 9 个自由度，扣除整体平动和转动后，真振动自由度共有几个？',
        choices: [
          '3 个（全为纵向）',
          '6 个',
          '5 个',
          '4 个（2 个纵向伸缩 + 2 个二重简并横向弯曲）',
        ],
        correctIndex: 3,
        hint: '线性分子绕自身轴转动无转动惯量，只有 2 个转动自由度！',
        explanation: '$9 - 3(\\text{平动}) - 2(\\text{转动}) = 4$ 个振动自由度（非线性三原子分子如 $\\text{H}_2\\text{O}$ 才是 $9-3-3=3$ 个！）。',
      },
      {
        prompt: '本题横向刚度矩阵 $K_y = c\\,\\mathbf{v}\\mathbf{v}^T$ 为什么可以直接用矩阵的迹 $\\operatorname{Tr}(M^{-1}K_y)$ 一步求出唯一非零频率平方？',
        choices: [
          '因为 $K_y$ 是对角矩阵',
          '因为 $K_y$ 的秩为 1，故 $M^{-1}K_y$ 的 3 个特征根中有 2 个为 0，三根之和（迹）就等于唯一非零根',
          '因为 $m_1 = m_2 = m_3$',
          '因为横向动能等于 0',
        ],
        correctIndex: 1,
        hint: '矩阵的迹等于全部特征值之和，而秩为 1 的 $3\\times 3$ 矩阵恰有 $3 - 1 = 2$ 个零特征值！',
        explanation: '这招“秩 1 矩阵求迹法”极其优雅：两个零根物理上恰对应横向整体平移与小角度刚体转动！',
      },
    ],
    linkedSim: {
      type: 'chapter-model',
      sectionId: '5.4',
      anchorId: 'model-5-4-2',
      label: '去 §5.4 对比观察 CO₂ 三原子简正模式',
    },
  },

  // =========================================================================
  // 第 5 次作业（循环坐标、劳斯函数与哈密顿正则方程 · 6 题）
  // =========================================================================
  {
    id: 'hw5-q1',
    hwSet: 5,
    code: '作业 5 · 问答 1',
    sectionId: '5.5',
    sectionLabel: '§5.5 哈密顿正则方程',
    kind: '概念简答题',
    priority: '必考核心',
    title: '循环坐标的定义及对应广义动量的特点',
    statement: '循环坐标（可忽略坐标）是什么？它对应的广义动量有什么特点？',
    feynmanIntuition:
      '如果拉格朗日量 $L$（或哈密顿量 $H$）里根本找不到某个坐标字母 $q_\\beta$，说明沿这个方向移动系统时物理规律完全不变（对称性），所以对应的广义动量 $p_\\beta$ 纹丝不动！',
    steps: [
      {
        label: '① 定义与判定条件',
        hint: '拉格朗日量或哈密顿量不显含该坐标（但可以含其速度或动量）。',
        derivation:
          '**循环坐标定义**：若拉格朗日量 $L(q, \\dot{q}, t)$（或等价地，哈密顿量 $H(q, p, t)$）中**不显含**某个广义坐标 $q_\\beta$（即 $\\frac{\\partial L}{\\partial q_\\beta} = 0$ 或 $\\frac{\\partial H}{\\partial q_\\beta} = 0$），则称 $q_\\beta$ 为循环坐标（可忽略坐标）。',
      },
      {
        label: '② 对应广义动量的特点',
        hint: '直接代入拉格朗日方程或正则方程 $\\dot{p}_\\beta = -\\frac{\\partial H}{\\partial q_\\beta} = 0$！',
        derivation:
          '**动量特点**：循环坐标对应的广义动量 $p_\\beta = \\frac{\\partial L}{\\partial\\dot{q}_\\beta}$ 为**守恒量（运动积分、常量）**，即 $\\dot{p}_\\beta = 0 \\implies p_\\beta = c_\\beta = \\text{const}$。',
      },
    ],
    finalAnswer:
      '循环坐标是 $L$（或 $H$）不显含的广义坐标（$\\frac{\\partial L}{\\partial q_\\beta}=0$ / $\\frac{\\partial H}{\\partial q_\\beta}=0$）；其共轭广义动量 $p_\\beta$ 为**守恒量（运动积分）**。',
    examChecklist: '写上方程依据 $\\dot{p}_\\beta = \\frac{\\partial L}{\\partial q_\\beta} = -\\frac{\\partial H}{\\partial q_\\beta} = 0$ 更显功底。',
    checkSteps: [
      {
        prompt: '若 $L$ 不显含 $q_2$ 但显含 $\\dot{q}_2$，那么 $q_2$ 是循环坐标吗？',
        choices: [
          '不是，必须连 $\\dot{q}_2$ 也不含',
          '只有 $H$ 才定义循环坐标',
          '是！循环坐标只要求不显含位置坐标 $q_2$，其广义动量 $p_2 = \\partial L/\\partial\\dot{q}_2$ 守恒',
          '说明 $\\dot{q}_2$ 必为常数',
        ],
        correctIndex: 2,
        hint: '想想平面中心力场的极角 $\\varphi$：$L$ 含有 $r^2\\dot{\\varphi}^2$，不含 $\\varphi$！',
        explanation: '注意：守恒的是广义动量 $p_2$，而不是广义速度 $\\dot{q}_2$（如 $mr^2\\dot{\\varphi} = \\text{const}$ 中 $\\dot{\\varphi}$ 随 $r$ 变化）！',
      },
    ],
  },
  {
    id: 'hw5-q2',
    hwSet: 5,
    code: '作业 5 · 问答 2',
    sectionId: '5.5',
    sectionLabel: '§5.5 哈密顿正则方程',
    kind: '概念简答题',
    priority: '必考核心',
    title: '劳斯函数显含哪些变量，与 H 和 L 有何关联？',
    statement: '劳斯函数显含哪些变量和参数，和哈密顿量和拉格朗日量有什么关联？',
    feynmanIntuition:
      '劳斯函数是个“混血儿”：只对**循环坐标**做勒让德变换（把讨厌的速度换成常量动量 $p_\\beta = c_\\beta$），其余非循环坐标依然保留拉格朗日形式！这样就不用把全部坐标都变成哈密顿量，顺手实现降维！',
    steps: [
      {
        label: '① 写出劳斯函数定义与显含变量',
        hint: '设非循环坐标 $q_1,\\dots,q_k$，循环坐标 $q_{k+1},\\dots,q_s$。',
        derivation:
          '劳斯函数（采用本课程作业约定）：$$R(q_1,\\dots,q_k;\\; \\dot{q}_1,\\dots,\\dot{q}_k;\\; p_{k+1},\\dots,p_s;\\; t) = \\sum_{\\beta=k+1}^s p_\\beta\\dot{q}_\\beta - L.$$ 它显含：**非循环坐标**及其**广义速度**、**循环坐标对应的广义动量**（均为常量参数）以及**时间 $t$**（不显含循环坐标本身及其速度）。',
      },
      {
        label: '② 说明与哈密顿量 $H$ 和拉格朗日量 $L$ 的关联',
        hint: '循环部分走正则方程，非循环部分走拉氏方程！',
        derivation:
          '- **对循环坐标部分**，劳斯函数起**哈密顿量**的作用，满足正则方程：$\\dot{q}_\\beta = \\frac{\\partial R}{\\partial p_\\beta},\\; \\dot{p}_\\beta = -\\frac{\\partial R}{\\partial q_\\beta} = 0$。\n- **对非循环坐标部分**，劳斯函数（相差一个符号不影响齐次方程）起**拉格朗日量**的作用，满足拉格朗日方程：$\\frac{d}{dt}\\!\\left(\\frac{\\partial R}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial R}{\\partial q_\\alpha} = 0$。\n- （特例：若全部坐标均做变换则 $R$ 退化为 $H$；若不做任何变换则 $R = -L$。）',
      },
    ],
    finalAnswer:
      '显含：非循环坐标 $q_\\alpha$、非循环速度 $\\dot{q}_\\alpha$、循环广义动量 $p_\\beta$（常量）及时间 $t$。关联：循环部分呈哈密顿量形式（满足正则方程），非循环部分呈拉格朗日量形式（满足拉氏方程）。',
    examChecklist: '注意不同参考书有 $R = \\sum p_\\beta\\dot{q}_\\beta - L$（本作业采用）和 $R\' = L - \\sum p_\\beta\\dot{q}_\\beta$ 两种符号约定，写清定义即可，对非循环坐标拉格朗日方程两者完全等价！',
    checkSteps: [
      {
        prompt: '若系统有非循环坐标 $q_1$ 和循环坐标 $q_2$，则劳斯函数 $R = p_2\\dot{q}_2 - L$ 的自变量列表中**绝对不能残留**哪个变量？',
        choices: ['$\\dot{q}_2$', '$\\dot{q}_1$', '$q_1$', '$p_2$'],
        correctIndex: 0,
        hint: '做勒让德变换的目的就是把循环速度 $\\dot{q}_2$ 用守恒动量 $p_2$ 彻底替换掉！',
        explanation: '劳斯函数只含 $(q_1, \\dot{q}_1, p_2, t)$，必须把循环速度 $\\dot{q}_2$ 彻底消去！',
      },
    ],
  },
  {
    id: 'hw5-3-3',
    hwSet: 5,
    code: '作业 5 · 3.3',
    sectionId: '5.5',
    sectionLabel: '§5.5 哈密顿正则方程',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '写出相对论粒子的哈密顿正则方程',
    statement: '写出势场 $V(\\mathbf{r}, t)$ 中相对论粒子的哈密顿正则方程。',
    feynmanIntuition:
      '即使进入爱因斯坦相对论世界，$L$ 不再是 $\\frac{1}{2}mv^2 - V$，勒让德变换机器依然 100% 精准运转：把 $\\mathbf{p} = \\frac{m_0\\dot{\\mathbf{r}}}{\\sqrt{1-\\dot{r}^2/c^2}}$ 反解代入 $H = \\mathbf{p}\\cdot\\dot{\\mathbf{r}} - L$，立刻吐出著名的质能色散关系 $H = \\sqrt{m_0^2 c^4 + p^2 c^2} + V$！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw:
        '原作业答案有 **3 处瑕疵**：① 写 $H = \\vec{p}\\cdot\\dot{\\vec{r}} - L$ 时把第二行漏掉了点写成 $\\vec{p}\\cdot\\vec{r}$；② 解法(2)把 $H=T+V$ 错归因为“自由粒子是定常约束的特例”（实际相对论 $L$ **不是**速度的二次齐次函数，不能套用非相对论欧拉定理 $T_2$，且存在势场 $V$ 并非自由粒子！）；③ $\\frac{\\partial H}{\\partial p}$ 漏写矢量符号。',
      fixedNote: '已改用严格勒让德变换直接消去 $\\dot{\\mathbf{r}}$ 导出 $H(\\mathbf{r}, \\mathbf{p}, t)$，矢量求导符号规范严谨，并注明加减静能常数 $m_0c^2$ 不改变正则方程。',
    },
    steps: [
      {
        label: '① 写出相对论拉格朗日量 $L$ 与正则动量 $\\mathbf{p}$',
        hint: '取 $L = -m_0 c^2\\sqrt{1 - \\dot{r}^2/c^2} - V(\\mathbf{r}, t)$（或加常数 $m_0c^2$ 写成 $m_0c^2(1-\\sqrt{1-\\dot{r}^2/c^2})-V$，完全等价！）。',
        derivation:
          '势场 $V(\\mathbf{r}, t)$ 中相对论粒子的拉格朗日量为：$$L = -m_0 c^2\\sqrt{1 - \\frac{\\dot{r}^2}{c^2}} - V(\\mathbf{r}, t).$$ ' +
          '正则动量为：$$\\mathbf{p} = \\frac{\\partial L}{\\partial\\dot{\\mathbf{r}}} = \\frac{m_0\\dot{\\mathbf{r}}}{\\sqrt{1 - \\dot{r}^2/c^2}}.$$',
      },
      {
        label: '② 反解 $\\dot{\\mathbf{r}}$ 并严格通过勒让德变换求 $H(\\mathbf{r}, \\mathbf{p}, t)$',
        hint: '先对 $\\mathbf{p}$ 两边取平方解出 $1 - \\frac{\\dot{r}^2}{c^2} = \\frac{m_0^2 c^2}{m_0^2 c^2 + p^2}$！',
        derivation:
          '由 $p^2 = \\frac{m_0^2\\dot{r}^2}{1 - \\dot{r}^2/c^2}$ 解得：$$\\frac{\\dot{r}^2}{c^2} = \\frac{p^2}{m_0^2 c^2 + p^2} \\implies \\sqrt{1 - \\frac{\\dot{r}^2}{c^2}} = \\frac{m_0 c}{\\sqrt{m_0^2 c^2 + p^2}}, \\qquad \\dot{\\mathbf{r}} = \\frac{\\mathbf{p}c}{\\sqrt{m_0^2 c^2 + p^2}}.$$ ' +
          '代入勒让德变换 $H = \\mathbf{p}\\cdot\\dot{\\mathbf{r}} - L$：$$H(\\mathbf{r}, \\mathbf{p}, t) = \\frac{p^2 c + m_0^2 c^3}{\\sqrt{m_0^2 c^2 + p^2}} + V(\\mathbf{r}, t) = \\sqrt{m_0^2 c^4 + p^2 c^2} + V(\\mathbf{r}, t).$$ （若 $L$ 含 $+m_0c^2$ 常数项，则 $H$ 相应减常数 $m_0c^2$，导数完全不变。）',
      },
      {
        label: '③ 代入哈密顿正则方程',
        hint: '对矢量 $\\mathbf{p}$ 求梯度时 $\\frac{\\partial(p^2)}{\\partial\\mathbf{p}} = 2\\mathbf{p}$！',
        derivation:
          '$$\\dot{\\mathbf{r}} = \\frac{\\partial H}{\\partial\\mathbf{p}} = \\frac{\\mathbf{p}c^2}{\\sqrt{m_0^2 c^4 + p^2 c^2}} = \\frac{\\mathbf{p}}{\\sqrt{m_0^2 + p^2/c^2}}, \\qquad \\dot{\\mathbf{p}} = -\\frac{\\partial H}{\\partial\\mathbf{r}} = -\\nabla V(\\mathbf{r}, t).$$',
      },
    ],
    finalAnswer:
      '$H = \\sqrt{m_0^2 c^4 + p^2 c^2} + V(\\mathbf{r}, t), \\qquad \\dot{\\mathbf{r}} = \\frac{\\mathbf{p}}{\\sqrt{m_0^2 + p^2/c^2}}, \\qquad \\dot{\\mathbf{p}} = -\\nabla V(\\mathbf{r}, t)$',
    examChecklist: '① 千万别照抄原答案把相对论 $H=T+V$ 归因于“定常约束”，直接按勒让德变换算出来既严密又快；② 取 $c\\to\\infty$ 极限一秒自检：$\\dot{\\mathbf{r}} \\to \\mathbf{p}/m_0$，完美退回经典力学！',
    checkSteps: [
      {
        prompt: '相对论粒子（拉氏量 $L = -m_0c^2\\sqrt{1-\\dot{r}^2/c^2} - V$）经过勒让德变换得到的哈密顿量 $H(\\mathbf{r}, \\mathbf{p}, t)$ 为？',
        choices: [
          '$\\frac{p^2}{2m_0} + V$',
          '$\\sqrt{m_0^2 c^4 + p^2 c^2} + V$',
          '$\\frac{m_0 c^2}{\\sqrt{1 - p^2/(m_0^2 c^2)}} + V$',
          '$m_0 c^2\\sqrt{1 - \\dot{r}^2/c^2} + V$',
        ],
        correctIndex: 1,
        hint: '绝对不能残留速度 $\\dot{r}$，且满足相对论质能关系 $E^2 = m_0^2 c^4 + p^2 c^2$！',
        explanation: '展开 $c\\to\\infty$ 有 $\\sqrt{m_0^2 c^4 + p^2 c^2} \\approx m_0 c^2 + \\frac{p^2}{2m_0}$，正好还原静能加经典动能！',
      },
    ],
    linkedSim: {
      type: 'chapter-model',
      sectionId: '5.5',
      anchorId: 'model-5-5-1',
      label: '去 §5.5 切到「相对论粒子」看勒让德双曲线',
    },
  },
  {
    id: 'hw5-3-6',
    hwSet: 5,
    code: '作业 5 · 3.6',
    sectionId: '5.5',
    sectionLabel: '§5.5 哈密顿正则方程',
    kind: '计算/证明大题',
    priority: '必考核心',
    title: '已知 L = q̇² + q，用哈密顿正则方程求 q(t)',
    statement: '一系统的拉格朗日函数为 $L = \\dot{q}^2 + q$，用哈密顿正则方程求解该系统的 $q(t)$。',
    feynmanIntuition:
      '最纯粹的送分热身题！流程死死记住 4 步：求 $p$ → 反解 $\\dot{q}$ 写 $H$ → 写一正一负正则方程 → 先积 $\\dot{p}$ 再积 $\\dot{q}$，最后用拉氏方程 $\\ddot{q}=\\frac{1}{2}$ 3 秒验算！',
    steps: [
      {
        label: '① 求广义动量 $p$ 并构造哈密顿量 $H(q, p)$',
        hint: '别忘了把 $H = p\\dot{q} - L$ 里的 $\\dot{q} = p/2$ 彻底消干净！',
        derivation:
          '$$p = \\frac{\\partial L}{\\partial\\dot{q}} = 2\\dot{q} \\implies \\dot{q} = \\frac{p}{2}.$$ 代入 $H = p\\dot{q} - L$ 得：$$H = p\\cdot\\frac{p}{2} - \\left(\\frac{p^2}{4} + q\\right) = \\frac{p^2}{4} - q.$$',
      },
      {
        label: '② 写哈密顿正则方程并依次积分求 $q(t)$',
        hint: '注意 $\\dot{p} = -\\frac{\\partial H}{\\partial q} = -(-1) = +1$，别算反负号！',
        derivation:
          '正则方程为：$$\\dot{q} = \\frac{\\partial H}{\\partial p} = \\frac{p}{2}, \\qquad \\dot{p} = -\\frac{\\partial H}{\\partial q} = 1.$$ ' +
          '先对第二式积分得 $p(t) = t + C_1$，代入第一式积分得：$$q(t) = \\int \\frac{t + C_1}{2}\\,dt = \\frac{1}{4}t^2 + At + B,$$ 其中 $A = \\frac{C_1}{2}$、$B$ 为任意积分常数。',
      },
    ],
    finalAnswer: '$H = \\frac{p^2}{4} - q, \\qquad q(t) = \\frac{1}{4}t^2 + At + B$',
    examChecklist: '用拉格朗日方程 3 秒自检：$\\frac{d}{dt}(2\\dot{q}) - 1 = 0 \\implies \\ddot{q} = \\frac{1}{2} \\implies q(t) = \\frac{1}{4}t^2 + At + B$，100% 吻合！',
    checkSteps: [
      {
        prompt: '对 $L = \\dot{q}^2 + q$，正确的哈密顿量 $H(q, p)$ 和通解 $q(t)$ 是？',
        choices: [
          '$H = \\frac{p^2}{4} + q,\\quad q(t) = -\\frac{1}{4}t^2 + At + B$',
          '$H = p^2 - q,\\quad q(t) = t^2 + At + B$',
          '$H = \\frac{p^2}{2} - q,\\quad q(t) = \\frac{1}{2}t^2 + At + B$',
          '$H = \\frac{p^2}{4} - q,\\quad q(t) = \\frac{1}{4}t^2 + At + B$',
        ],
        correctIndex: 3,
        hint: '$p = 2\\dot{q} \\Rightarrow \\dot{q} = p/2$，且 $H = p\\dot{q} - L$ 中 $-L$ 会把 $+q$ 翻成 $-q$！',
        explanation: '$H = \\frac{p^2}{4} - q \\implies \\dot{p} = +1,\\; \\dot{q} = p/2 \\implies q(t) = \\frac{1}{4}t^2 + At + B$！',
      },
    ],
  },
  {
    id: 'hw5-3-9',
    hwSet: 5,
    code: '作业 5 · 3.9',
    sectionId: '5.5',
    sectionLabel: '§5.5 哈密顿正则方程',
    kind: '计算/证明大题',
    priority: '高频大题',
    title: '质点在重力下沿圆柱螺旋线运动的哈密顿正则方程',
    statement: '质点 $m$ 在重力下沿 $z = k\\theta,\\; r = a$ 的螺旋线运动（$k, a$ 为常数），求哈密顿正则方程。',
    feynmanIntuition:
      '螺旋线只有 1 个自由度 $\\theta$！每转 $\\delta\\theta$，质点水平走 $a\\delta\\theta$、竖直爬 $k\\delta\\theta$，合弧长就是 $\\sqrt{a^2+k^2}\\,\\delta\\theta$——所以等效质量（转动惯量）就是 $m(a^2+k^2)$，跟在倾角恒定的光滑斜坡上滑一模一样！',
    steps: [
      {
        label: '① 明确 $z$ 轴朝向并写拉格朗日量 $L(\\theta, \\dot{\\theta})$',
        hint: '务必在卷面写清“取 $z$ 轴竖直向上为正”，此时 $V = +mgz = +mgk\\theta$！',
        derivation:
          '柱坐标 $(r, \\theta, z)$ 下取 **$z$ 轴竖直向上**。由约束 $r = a,\\; z = k\\theta$ 得 $\\dot{r} = 0,\\; \\dot{z} = k\\dot{\\theta}$，速度平方 $v^2 = (a^2 + k^2)\\dot{\\theta}^2$。于是：$$L = T - V = \\frac{1}{2}m(a^2 + k^2)\\dot{\\theta}^2 - mgk\\theta.$$',
      },
      {
        label: '② 求广义动量 $p_\\theta$、哈密顿量 $H$ 与正则方程',
        hint: '定常约束且势能不含速度，所以 $H = T + V$，只需把 $\\dot{\\theta}$ 换成 $p_\\theta$！',
        derivation:
          '广义动量：$$p_\\theta = \\frac{\\partial L}{\\partial\\dot{\\theta}} = m(a^2 + k^2)\\dot{\\theta} \\implies \\dot{\\theta} = \\frac{p_\\theta}{m(a^2 + k^2)}.$$ ' +
          '哈密顿量：$$H(\\theta, p_\\theta) = p_\\theta\\dot{\\theta} - L = \\frac{p_\\theta^2}{2m(a^2 + k^2)} + mgk\\theta.$$ ' +
          '正则方程：$$\\dot{\\theta} = \\frac{\\partial H}{\\partial p_\\theta} = \\frac{p_\\theta}{m(a^2 + k^2)}, \\qquad \\dot{p}_\\theta = -\\frac{\\partial H}{\\partial\\theta} = -mgk.$$',
      },
    ],
    finalAnswer:
      '$H = \\frac{p_\\theta^2}{2m(a^2 + k^2)} + mgk\\theta, \\qquad \\dot{\\theta} = \\frac{p_\\theta}{m(a^2 + k^2)}, \\qquad \\dot{p}_\\theta = -mgk$（$z$ 轴向上）',
    examChecklist: '如果习惯取 $z$ 轴向下，则 $V = -mgk\\theta$、$\\dot{p}_\\theta = +mgk$——**无论选哪一种，卷面第一行一定要写明 $z$ 轴正方向**，否则符号无从评判！',
    checkSteps: [
      {
        prompt: '取 $z$ 轴竖直向上时，质点沿螺旋线 $r=a,\\; z=k\\theta$ 运动的哈密顿量 $H(\\theta, p_\\theta)$ 为？',
        choices: [
          '$\\frac{p_\\theta^2}{2ma^2} + mgk\\theta$',
          '$\\frac{1}{2}m(a^2+k^2)\\dot{\\theta}^2 + mgk\\theta$',
          '$\\frac{p_\\theta^2}{2m(a^2+k^2)} - mgk\\theta$',
          '$\\frac{p_\\theta^2}{2m(a^2+k^2)} + mgk\\theta$',
        ],
        correctIndex: 3,
        hint: '别漏掉竖直速度 $\\dot{z}^2 = k^2\\dot{\\theta}^2$，且不能残留 $\\dot{\\theta}$！',
        explanation: '水平圆周速度与竖直攀升速度垂直叠加得 $v^2 = (a^2+k^2)\\dot{\\theta}^2$，故分母是 $2m(a^2+k^2)$！',
      },
    ],
  },
  {
    id: 'hw5-3-12',
    hwSet: 5,
    code: '作业 5 · 3.12',
    sectionId: '5.5',
    sectionLabel: '§5.5 哈密顿正则方程',
    kind: '计算/证明大题',
    priority: '压轴拉分',
    title: '含循环坐标系统的劳斯函数降维与运动方程',
    statement:
      '一个力学体系的动能和势能分别为 $T = \\frac{1}{2}\\left(\\dot{q}_1^2 + \\frac{\\dot{q}_2^2}{a + bq_1^2}\\right)$ 和 $V = \\frac{1}{2}(k_1 q_1^2 + k_2)$（$a, b, k_1, k_2$ 均为常量），写出劳斯函数并给出运动方程。',
    feynmanIntuition:
      '这道题是检验你真懂劳斯函数的头号试金石！$q_2$ 是循环坐标（$p_2 = \\text{const}$），如果新手直接把 $\\dot{q}_2 = p_2(a+bq_1^2)$ 塞回拉氏量 $L$，就会算出**完全相反的错误负号**！只有老老实实构造劳斯函数 $R = p_2\\dot{q}_2 - L$，才能自动得出正确的恢复刚度 $k_1 + bp_2^2$！',
    steps: [
      {
        label: '① 识别循环坐标 $q_2$ 并求其守恒广义动量 $p_2$',
        hint: '扫一眼 $L = T - V$，缺了哪个不带点的位置坐标？',
        derivation:
          '$$L = \\frac{1}{2}\\left(\\dot{q}_1^2 + \\frac{\\dot{q}_2^2}{a + bq_1^2}\\right) - \\frac{1}{2}(k_1 q_1^2 + k_2).$$ 因 $L$ 不显含 $q_2$，$q_2$ 为循环坐标，广义动量守恒：$$p_2 = \\frac{\\partial L}{\\partial\\dot{q}_2} = \\frac{\\dot{q}_2}{a + bq_1^2} = \\text{const} \\implies \\dot{q}_2 = p_2(a + bq_1^2).$$',
      },
      {
        label: '② 构造劳斯函数 $R(q_1, \\dot{q}_1, p_2) = p_2\\dot{q}_2 - L$',
        hint: '把 $\\dot{q}_2 = p_2(a+bq_1^2)$ 代入 $p_2\\dot{q}_2 - L$，合并 $\\frac{1}{2}p_2^2(a+bq_1^2)$ 项！',
        derivation:
          '$$R = p_2\\dot{q}_2 - L = p_2^2(a+bq_1^2) - \\frac{1}{2}\\dot{q}_1^2 - \\frac{1}{2}p_2^2(a+bq_1^2) + \\frac{1}{2}(k_1 q_1^2 + k_2)$$ $$= \\frac{1}{2}p_2^2(a + bq_1^2) - \\frac{1}{2}\\dot{q}_1^2 + \\frac{1}{2}(k_1 q_1^2 + k_2).$$',
      },
      {
        label: '③ 分别写出循环坐标（正则方程）与非循环坐标（拉氏方程）',
        hint: '对 $q_1$ 套 $\\frac{d}{dt}\\frac{\\partial R}{\\partial\\dot{q}_1} - \\frac{\\partial R}{\\partial q_1} = 0$，留意两项都带负号！',
        derivation:
          '- 循环坐标 $q_2$（哈密顿形式）：$$\\dot{q}_2 = \\frac{\\partial R}{\\partial p_2} = p_2(a + bq_1^2), \\qquad \\dot{p}_2 = -\\frac{\\partial R}{\\partial q_2} = 0.$$\n- 非循环坐标 $q_1$（拉格朗日形式）：$$\\frac{d}{dt}(-\\dot{q}_1) - (b p_2^2 q_1 + k_1 q_1) = 0 \\implies \\ddot{q}_1 + (k_1 + b p_2^2)q_1 = 0.$$',
      },
    ],
    finalAnswer:
      '$R = \\frac{1}{2}p_2^2(a+bq_1^2) - \\frac{1}{2}\\dot{q}_1^2 + \\frac{1}{2}(k_1 q_1^2 + k_2),\\quad \\ddot{q}_1 + (k_1 + bp_2^2)q_1 = 0,\\quad \\dot{q}_2 = p_2(a+bq_1^2)$',
    examChecklist: '防踩坑自检：直接对原 $L$ 求 $\\frac{\\partial L}{\\partial q_1} = -\\frac{bq_1\\dot{q}_2^2}{(a+bq_1^2)^2} - k_1 q_1 = -(bp_2^2 + k_1)q_1$，立即验证了 $\\ddot{q}_1 + (k_1 + bp_2^2)q_1 = 0$ 中间是**加号**！',
    checkSteps: [
      {
        prompt: '消去循环坐标 $q_2$ 后，非循环坐标 $q_1$ 满足的运动方程是？（注意 $bp_2^2$ 的符号！）',
        choices: [
          '$\\ddot{q}_1 + (k_1 - bp_2^2)q_1 = 0$',
          '$\\ddot{q}_1 + (k_1 + bp_2^2)q_1 = 0$',
          '$\\ddot{q}_1 + k_1 q_1 = 0$',
          '$\\ddot{q}_1 + (k_1 + k_2)q_1 = 0$',
        ],
        correctIndex: 1,
        hint: '如果把 $\\dot{q}_2 = p_2(a+bq_1^2)$ 直接代进 $L$ 而不做劳斯变换，就会掉进选 A 的陷阱！',
        explanation: '通过劳斯函数 $R = p_2\\dot{q}_2 - L$，动能项变号成 $+\\frac{1}{2}bp_2^2 q_1^2$，等效增强了谐振子刚度为 $k_1 + bp_2^2$！',
      },
    ],
  },

  // =========================================================================
  // 第 6 次作业（泊松括号五条基本性质 + 复合 H 守恒证明 · 2 大题）
  // =========================================================================
  {
    id: 'hw6-1',
    hwSet: 6,
    code: '作业 6 · 第 1 题',
    sectionId: '5.6',
    sectionLabel: '§5.6 泊松括号与泊松定理',
    kind: '计算/证明大题',
    priority: '必考核心',
    title: '证明泊松括号的五个基本性质',
    statement:
      '证明泊松括号 $[u, v] = \\sum_{\\alpha=1}^s \\left(\\frac{\\partial u}{\\partial q_\\alpha}\\frac{\\partial v}{\\partial p_\\alpha} - \\frac{\\partial u}{\\partial p_\\alpha}\\frac{\\partial v}{\\partial q_\\alpha}\\right)$ 的五个基本性质：① 反对称性 $[u,v]=-[v,u]$；② 偏导性质 $\\frac{\\partial}{\\partial x}[u,v]=[\\frac{\\partial u}{\\partial x},v]+[u,\\frac{\\partial v}{\\partial x}]$；③ 分配律 $[u,v+w]=[u,v]+[u,w]$；④ 乘积律（莱布尼茨律）$[u,vw]=[u,v]w+v[u,w]$；⑤ 正则变量基本括号 $[q_\\alpha,q_\\beta]=0,\\;[p_\\alpha,p_\\beta]=0,\\;[q_\\alpha,p_\\beta]=\\delta_{\\alpha\\beta}$ 及 $[q_\\alpha,f]=\\frac{\\partial f}{\\partial p_\\alpha},\\;[p_\\alpha,f]=-\\frac{\\partial f}{\\partial q_\\alpha}$。',
    feynmanIntuition:
      '这 5 条证明全靠一个招数：把泊松括号按定义拆成一阶偏导，然后套微积分的加减法、乘积求导法则和克罗内克 $\\delta_{\\alpha\\gamma}$ 缩并，最后再拼回泊松括号！同时记住：试卷上的方括号 $[u,v]$ 和教材里的花括号 $\\{u,v\\}$ 完全是同一个东西。',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw: '原作业把第 4 条性质 $[u, vw] = [u, v]w + v[u, w]$ **错称为“结合律”**！数学上泊松括号**根本不满足结合律**（$[[u,v],w] \\neq [u,[v,w]]$，它满足的是雅可比恒等式）！',
      fixedNote: '已更正为规范名称 **“乘积律 / 莱布尼茨律（Leibniz rule）”**，并补齐 5 条全部严格证明步骤（注明 $[u,v]$ 与 $\\{u,v\\}$ 记号等价）。',
    },
    steps: [
      {
        label: '① 反对称性与 ③ 分配律',
        hint: '直接展开定义，交换相乘次序提取负号 / 拆分和的偏导。',
        derivation:
          '**反对称性**：$$[v, u] = \\sum_{\\alpha=1}^s\\left(\\frac{\\partial v}{\\partial q_\\alpha}\\frac{\\partial u}{\\partial p_\\alpha} - \\frac{\\partial v}{\\partial p_\\alpha}\\frac{\\partial u}{\\partial q_\\alpha}\\right) = -\\sum_{\\alpha=1}^s\\left(\\frac{\\partial u}{\\partial q_\\alpha}\\frac{\\partial v}{\\partial p_\\alpha} - \\frac{\\partial u}{\\partial p_\\alpha}\\frac{\\partial v}{\\partial q_\\alpha}\\right) = -[u, v].$$\n**分配律**：由偏导线性性 $\\frac{\\partial(v+w)}{\\partial p_\\alpha} = \\frac{\\partial v}{\\partial p_\\alpha}+\\frac{\\partial w}{\\partial p_\\alpha}$ 与 $\\frac{\\partial(v+w)}{\\partial q_\\alpha} = \\frac{\\partial v}{\\partial q_\\alpha}+\\frac{\\partial w}{\\partial q_\\alpha}$，拆成两个求和立得 $[u, v+w] = [u,v] + [u,w]$。',
      },
      {
        label: '② 偏导性质与 ④ 乘积律（莱布尼茨律，非结合律！）',
        hint: '两条都是直接对定义套乘积求导法则，② 还要用到二阶混合偏导可交换！',
        derivation:
          '**偏导性质**：设 $x$ 为任一独立变量（如 $t$ 或某坐标/参数），用乘积法则与混合偏导可交换（$\\frac{\\partial^2 u}{\\partial x\\partial q_\\alpha} = \\frac{\\partial}{\\partial q_\\alpha}(\\frac{\\partial u}{\\partial x})$）：' +
          '$$\\frac{\\partial}{\\partial x}[u,v] = \\sum_\\alpha\\left(\\frac{\\partial(\\partial_x u)}{\\partial q_\\alpha}\\frac{\\partial v}{\\partial p_\\alpha} - \\frac{\\partial(\\partial_x u)}{\\partial p_\\alpha}\\frac{\\partial v}{\\partial q_\\alpha}\\right) + \\sum_\\alpha\\left(\\frac{\\partial u}{\\partial q_\\alpha}\\frac{\\partial(\\partial_x v)}{\\partial p_\\alpha} - \\frac{\\partial u}{\\partial p_\\alpha}\\frac{\\partial(\\partial_x v)}{\\partial q_\\alpha}\\right) = \\left[\\frac{\\partial u}{\\partial x}, v\\right] + \\left[u, \\frac{\\partial v}{\\partial x}\\right].$$\n' +
          '**乘积律（莱布尼茨律）**：把 $\\frac{\\partial(vw)}{\\partial p_\\alpha} = \\frac{\\partial v}{\\partial p_\\alpha}w + v\\frac{\\partial w}{\\partial p_\\alpha}$ 与对 $q_\\alpha$ 同理代入定义，按 $w$ 和 $v$ 分组提公因子即得 $[u, vw] = [u, v]w + v[u, w]$。',
      },
      {
        label: '⑤ 正则变量基本括号与 $[q_\\alpha, f],\\; [p_\\alpha, f]$',
        hint: '引入哑指标 $\\gamma$ 求和，利用正则变量独立性 $\\frac{\\partial q_\\alpha}{\\partial q_\\gamma} = \\delta_{\\alpha\\gamma},\\; \\frac{\\partial q_\\alpha}{\\partial p_\\gamma} = 0$！',
        derivation:
          '由正则变量独立性 $\\frac{\\partial q_\\alpha}{\\partial q_\\gamma} = \\delta_{\\alpha\\gamma},\\; \\frac{\\partial p_\\alpha}{\\partial p_\\gamma} = \\delta_{\\alpha\\gamma},\\; \\frac{\\partial q_\\alpha}{\\partial p_\\gamma} = \\frac{\\partial p_\\alpha}{\\partial q_\\gamma} = 0$，代入求和得：\n' +
          '$$[q_\\alpha, q_\\beta] = 0, \\qquad [p_\\alpha, p_\\beta] = 0, \\qquad [q_\\alpha, p_\\beta] = \\sum_{\\gamma=1}^s \\delta_{\\alpha\\gamma}\\delta_{\\beta\\gamma} = \\delta_{\\alpha\\beta},$$ ' +
          '$$[q_\\alpha, f] = \\sum_{\\gamma=1}^s \\delta_{\\alpha\\gamma}\\frac{\\partial f}{\\partial p_\\gamma} = \\frac{\\partial f}{\\partial p_\\alpha}, \\qquad [p_\\alpha, f] = -\\sum_{\\gamma=1}^s \\delta_{\\alpha\\gamma}\\frac{\\partial f}{\\partial q_\\gamma} = -\\frac{\\partial f}{\\partial q_\\alpha}.$$',
      },
    ],
    finalAnswer:
      '5 条性质证毕（切记第 4 条 $[u,vw]=[u,v]w+v[u,w]$ 叫**乘积律 / 莱布尼茨律**，不是结合律！）',
    examChecklist: '证明第 5 条时务必换一个求和哑指标 $\\gamma$（不要和自由指标 $\\alpha, \\beta$ 重名！）；第 2 条务必说明用到了混合偏导数可交换。',
    checkSteps: [
      {
        prompt: '关于泊松括号恒等式 $[u, vw] = [u, v]w + v[u, w]$ 的准确名称以及结合律，哪项正确？',
        choices: [
          '它叫乘积律（莱布尼茨律）；泊松括号不满足结合律，而满足雅可比恒等式',
          '它叫结合律，泊松括号满足结合律',
          '它叫反对称性',
          '它叫雅可比恒等式',
        ],
        correctIndex: 0,
        hint: '原作业答案把这条性质的名字写错了！检验一下 $[[q, q], p] = 0$ 而 $[q, [q, p]] = 0$，再试 $[[q^2, p], p] = 2$ 与 $[q^2, [p, p]] = 0$！',
        explanation: '反例 $[[q^2, p], p] = [2q, p] = 2 \\neq 0 = [q^2, [p, p]]$ 一秒证明泊松括号**不满足结合律**！$[u, vw] = [u, v]w + v[u, w]$ 是莱布尼茨乘积律！',
      },
    ],
  },
  {
    id: 'hw6-2',
    hwSet: 6,
    code: '作业 6 · 第 2 题',
    sectionId: '5.6',
    sectionLabel: '§5.6 泊松括号与泊松定理',
    kind: '计算/证明大题',
    priority: '必考核心',
    title: '证明复合哈密顿量 H[f(q₁,p₁), q₂, p₂, t] 中 df/dt = 0',
    statement:
      '一个系统的哈密顿量为 $H = H[f(q_1, p_1), q_2, p_2, t]$，证明 $\\frac{df}{dt} = 0$。',
    feynmanIntuition:
      '因为 $H$ 对 $(q_1, p_1)$ 的全部依赖都只通过 $f(q_1, p_1)$ 这一条独木桥，在 $(q_1, p_1)$ 子相平面里 $\\nabla_1 H = \\frac{\\partial H}{\\partial f}\\nabla_1 f$ 永远平行于 $\\nabla_1 f$——张成的平行四边形面积瞬间压扁成 0，所以 $[f, H] = 0$，再配上 $f$ 不显含时间 $t$，$f$ 严格守恒！',
    auditAlert: {
      severity: '原答案纠错',
      originalFlaw: '原作业链式法则那一行把第二项 $\\frac{\\partial H}{\\partial p_1} = \\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial p_1}$ **错写成了 $\\frac{\\partial H}{\\partial q_1} = \\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial p_1}$**（连写了两个 $\\frac{\\partial H}{\\partial q_1}$！）',
      fixedNote: '已修正为正确的 $\\frac{\\partial H}{\\partial q_1} = \\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial q_1}$ 与 $\\frac{\\partial H}{\\partial p_1} = \\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial p_1}$，并明确写出 $\\frac{\\partial f}{\\partial t} = 0$。',
    },
    steps: [
      {
        label: '① 写出 $\\frac{df}{dt}$ 的泊松括号公式并消去 $q_2, p_2$ 与 $\\frac{\\partial f}{\\partial t}$ 项',
        hint: '别漏写 $\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + [f, H]$ 并说明因 $f=f(q_1, p_1)$ 不显含 $t, q_2, p_2$，故相关偏导全为零！',
        derivation:
          '因 $f = f(q_1, p_1)$ 不显含时间 $t$ 及坐标 $q_2, p_2$，有 $\\frac{\\partial f}{\\partial t} = 0,\\; \\frac{\\partial f}{\\partial q_2} = 0,\\; \\frac{\\partial f}{\\partial p_2} = 0$，因此：' +
          '$$\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + [f, H] = \\frac{\\partial f}{\\partial q_1}\\frac{\\partial H}{\\partial p_1} - \\frac{\\partial f}{\\partial p_1}\\frac{\\partial H}{\\partial q_1}.$$',
      },
      {
        label: '② 用多元复合函数链式法则求 $\\frac{\\partial H}{\\partial q_1}$ 与 $\\frac{\\partial H}{\\partial p_1}$',
        hint: '特别注意第二个是 $\\frac{\\partial H}{\\partial p_1}$，切勿抄错原答案！',
        derivation:
          '因 $H = H[f(q_1, p_1), q_2, p_2, t]$，由复合函数求导法则得：$$\\frac{\\partial H}{\\partial q_1} = \\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial q_1}, \\qquad \\frac{\\partial H}{\\partial p_1} = \\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial p_1}.$$',
      },
      {
        label: '③ 代回泊松括号正负抵消，证毕！',
        hint: '两项完全相同相减为零（几何上等价于 $\\frac{\\partial H}{\\partial f}[f, f] = 0$）。',
        derivation:
          '代入上式：$$\\frac{df}{dt} = \\frac{\\partial f}{\\partial q_1}\\left(\\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial p_1}\\right) - \\frac{\\partial f}{\\partial p_1}\\left(\\frac{\\partial H}{\\partial f}\\frac{\\partial f}{\\partial q_1}\\right) = 0.$$ 故 $f(q_1, p_1)$ 为该系统的运动积分（守恒量），哪怕 $H$ 显含时间 $t$ 也依然成立！',
      },
    ],
    finalAnswer:
      '$\\frac{df}{dt} = \\frac{\\partial H}{\\partial f}\\left(\\frac{\\partial f}{\\partial q_1}\\frac{\\partial f}{\\partial p_1} - \\frac{\\partial f}{\\partial p_1}\\frac{\\partial f}{\\partial q_1}\\right) = 0$',
    examChecklist: '① 务必把 $\\frac{\\partial f}{\\partial t} = 0$ 写出来（否则老师可能扣严谨分）；② 注意即使 $H$ 显含时间 $t$（此时总能量 $H$ 本身不守恒），只要 $f$ 不显含 $t$，依然有 $\\frac{df}{dt} = 0$！',
    checkSteps: [
      {
        prompt: '在 $H = H[f(q_1, p_1), q_2, p_2, t]$ 中，如果 $H$ 显含时间 $t$（例如 $H = t\\cdot f(q_1,p_1) + p_2^2$），那么 $f$ 还守恒吗？',
        choices: [
          '不守恒，因为 $H$ 显含时间 $t$',
          '只有 $q_2, p_2$ 守恒时才守恒',
          '依然严格守恒！因为 $\\frac{\\partial f}{\\partial t} = 0$ 且 $[f, H] = \\frac{\\partial H}{\\partial f}[f, f] \\equiv 0$',
          '无法判定',
        ],
        correctIndex: 2,
        hint: '计算 $\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + [f, H]$ 时，只要求 $f$ 自身不显含 $t$，不要求 $H$ 不含 $t$！',
        explanation: '绝佳的物理洞察！哪怕系统能量本身不守恒（$\\frac{\\partial H}{\\partial t} \\neq 0$），只要 $H$ 通过 $f(q_1,p_1)$ 依赖子系统 1，$f$ 依然铁打不动地守恒！',
      },
    ],
    linkedSim: {
      type: 'chapter-model',
      sectionId: '5.6',
      anchorId: 'model-5-6',
      label: '去 §5.6 看梯度平行面积归零的几何直觉',
    },
  },
];

export const EXAM_PROBLEMS_BY_ID: Record<string, ExamProblem> = Object.fromEntries(
  EXAM_PROBLEMS.map((p) => [p.id, p])
);

export const AUDIT_ALERT_COUNT = EXAM_PROBLEMS.filter((p) => Boolean(p.auditAlert)).length;

export function getExamProblemsByHw(hwSet: HwSetId): ExamProblem[] {
  return EXAM_PROBLEMS.filter((p) => p.hwSet === hwSet);
}

export function getExamProblemsBySection(sectionId: ExamProblemSection): ExamProblem[] {
  return EXAM_PROBLEMS.filter((p) => p.sectionId === sectionId);
}

/**
 * 专门针对 6 次作业 28 道期末原题设计的 14 道高频抽考选择题（无缝接入 10 题期末模拟考与错题本！）
 */
export const EXAM_TARGETED_QUESTIONS: ArenaQuestion[] = [
  {
    id: 'exq-hw1-2',
    sectionId: '5.1',
    kind: '快速手算',
    question: '【作业 1 原题】刚体欧拉角 $\\varphi = 4t,\\; \\theta = \\frac{\\pi}{3},\\; \\psi = \\frac{\\pi}{2} - 2t$，则本体系角速度分量 $(\\omega_x, \\omega_y, \\omega_z)$ 为？',
    options: [
      '$(2\\sqrt{3}\\cos 2t,\\; 2\\sqrt{3}\\sin 2t,\\; 0)$',
      '$(2\\sqrt{3}\\sin 2t,\\; 2\\sqrt{3}\\cos 2t,\\; 0)$',
      '$(2\\sqrt{3}\\cos 2t,\\; 2\\sqrt{3}\\sin 2t,\\; 2)$',
      '$(4\\cos 2t,\\; 4\\sin 2t,\\; 0)$',
    ],
    correctIndex: 0,
    explanation: '由 $\\omega_x = \\dot{\\varphi}\\sin\\theta\\sin\\psi = 2\\sqrt{3}\\cos 2t$，$\\omega_y = \\dot{\\varphi}\\sin\\theta\\cos\\psi = 2\\sqrt{3}\\sin 2t$，$\\omega_z = 4\\cdot\\frac{1}{2} - 2 = 0$！',
  },
  {
    id: 'exq-hw1-3',
    sectionId: '5.1',
    kind: '快速手算',
    question: '【作业 1 原题】三质点 $4m(a,-a,a),\\; 3m(-a,a,a),\\; 2m(a,a,a)$ 绕过原点方向为 $(1,1,0)$ 的轴的转动惯量 $I_u$ 等于？',
    options: ['$13ma^2$', '$18ma^2$', '$23ma^2$', '$46ma^2$'],
    correctIndex: 2,
    explanation: '$I_{xx}=I_{yy}=18ma^2,\\; I_{xy} = -\\sum m_i x_i y_i = +5ma^2$，故 $I_u = \\frac{1}{2}(18 + 2\\times 5 + 18)ma^2 = 23ma^2$！',
  },
  {
    id: 'exq-hw2-1-8',
    sectionId: '5.2',
    kind: '易错陷阱',
    question: '【作业 2 原题 1.8/1.13】长为 $l$、质量为 $m$ 的上端固定均匀细直棒与铅直方向成 $\\theta$ 角匀速圆锥转动，其周期 $T$ 为？',
    options: [
      '$2\\pi\\sqrt{\\frac{l\\cos\\theta}{g}}$',
      '$2\\pi\\sqrt{\\frac{l}{3g\\cos\\theta}}$',
      '$2\\pi\\sqrt{\\frac{3l\\cos\\theta}{2g}}$',
      '$2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}$',
    ],
    correctIndex: 3,
    explanation: '达朗贝尔原理 $(d\\mathbf{F} - dm\\,\\ddot{\\mathbf{r}})\\cdot\\delta\\mathbf{r} = 0$ 或拉氏方程均得 $\\omega^2 = \\frac{3g}{2l\\cos\\theta} \\implies T = 2\\pi\\sqrt{\\frac{2l\\cos\\theta}{3g}}$！',
  },
  {
    id: 'exq-hw2-1-9',
    sectionId: '5.2',
    kind: '快速手算',
    question: '【作业 2 原题 1.9】长 $l$ 均匀细棒下端靠光滑铅直墙、棒身搭在距墙 $d$ 的光滑钉子上，平衡时棒与竖直方向夹角 $\\theta$ 满足？',
    options: [
      '$\\sin^3\\theta = \\frac{d}{l}$',
      '$\\sin^3\\theta = \\frac{2d}{l}$',
      '$\\sin^2\\theta = \\frac{2d}{l}$',
      '$\\cos^3\\theta = \\frac{2d}{l}$',
    ],
    correctIndex: 1,
    explanation: '均匀棒质心高度 $y_C = -d\\cot\\theta + \\frac{l}{2}\\cos\\theta$，由 $\\delta y_C = 0$ 得 $\\sin^3\\theta = \\frac{2d}{l}$（若棒无质量而上端挂重物 $Q$，才是 $\\sin^3\\theta = \\frac{d}{l}$）。',
  },
  {
    id: 'exq-hw3-q1',
    sectionId: '5.3',
    kind: '直觉辨析',
    question: '【作业 3 原题问答】$s$ 自由度系统的 $2s$ 个独立运动积分对应牛顿力学中的什么量？且空间转动不变性对应哪条守恒律？',
    options: [
      '对应 $2s$ 个外力；空间转动不变性对应动量守恒',
      '对应 $2s$ 个约束方程；空间转动不变性对应能量守恒',
      '对应 $2s$ 个初始条件（初位置与初速度/动量）；空间转动不变性对应角动量守恒',
      '对应 $s$ 个质点质量；空间转动不变性对应角动量守恒',
    ],
    correctIndex: 2,
    explanation: '原作业漏答了前半问！$2s$ 个运动积分对应 $2s$ 个初始条件，空间转动不变性对应角动量守恒！',
  },
  {
    id: 'exq-hw3-1-25',
    sectionId: '5.3',
    kind: '易错陷阱',
    question: '【作业 3 原题 1.25】旋转光滑抛物面 $R^2 = 2pz$ 上质量 $m$ 的小环在半径 $R_0 > 0$ 处保持定圆运动，其角速度 $\\omega$ 必须等于？',
    options: [
      '$\\sqrt{\\frac{g}{p}}$（与半径 $R_0$ 无关！）',
      '$\\sqrt{\\frac{g}{2p}}$',
      '$\\sqrt{\\frac{gR_0}{p}}$',
      '$\\sqrt{\\frac{2g}{p}}$',
    ],
    correctIndex: 0,
    explanation: '径向方程 $(1+\\frac{R^2}{p^2})\\ddot{R} + \\frac{R}{p^2}\\dot{R}^2 - R\\dot{\\varphi}^2 + \\frac{gR}{p} = 0$，令 $\\dot{R}=\\ddot{R}=0$ 约去 $R_0$ 即得 $\\omega = \\sqrt{g/p}$！',
  },
  {
    id: 'exq-hw3-1-38',
    sectionId: '5.3',
    kind: '易错陷阱',
    question: '【作业 3 原题 1.38】对不显含时间 $t$ 的 $N$ 自由度保守完整系，能量积分 $h = \\sum \\dot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - L$ 的时间全导数 $\\frac{dh}{dt}$ 恒等于？',
    options: [
      '$\\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha}\\right]$',
      '$\\sum_{\\alpha=1}^N \\left[\\frac{d}{dt}\\!\\left(\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\right) - \\frac{\\partial L}{\\partial q_\\alpha}\\right]\\dot{q}_\\alpha$',
      '$\\sum_{\\alpha=1}^N \\frac{\\partial L}{\\partial\\dot{q}_\\alpha}\\ddot{q}_\\alpha$',
      '$-\\sum_{\\alpha=1}^N \\frac{\\partial L}{\\partial q_\\alpha}\\dot{q}_\\alpha$',
    ],
    correctIndex: 1,
    explanation: '直接求导展开后 $\\ddot{q}_\\alpha\\frac{\\partial L}{\\partial\\dot{q}_\\alpha}$ 项精确抵消，只剩各拉格朗日方程乘以 $\\dot{q}_\\alpha$ 后的求和！',
  },
  {
    id: 'exq-hw4-q2',
    sectionId: '5.4',
    kind: '直觉辨析',
    question: '【作业 4 原题问答】瑞利耗散函数 $\\mathcal{F} = \\frac{1}{2}\\sum c_{\\alpha\\beta}\\dot{q}_\\alpha\\dot{q}_\\beta$ 的两种物理意义是？',
    options: [
      '位置空间的势能；总机械能的 2 倍',
      '非完整约束乘子；熵增率',
      '系统总动能；动量变化率',
      '速度空间中阻尼力的广义势函数；系统机械能时间损耗率的一半（$\\frac{dE}{dt} = -2\\mathcal{F}$）',
    ],
    correctIndex: 3,
    explanation: '牢记两个公式：$Q_{\\alpha,\\text{damp}} = -\\frac{\\partial\\mathcal{F}}{\\partial\\dot{q}_\\alpha}$ 与 $\\frac{dE}{dt} = -2\\mathcal{F}$！',
  },
  {
    id: 'exq-hw4-2-8',
    sectionId: '5.4',
    kind: '快速手算',
    question: '【作业 4 原题 2.8】水平相距 $d$、摆长 $l$、质量 $m$ 的双单摆带等量异号电荷 $q, -q$，在弱库仑近似下（SI 制）两个本征频率平方为？',
    options: [
      '$\\omega_1^2 \\simeq \\frac{g}{l},\\; \\omega_2^2 \\simeq \\frac{g}{l} + \\frac{q^2}{\\pi\\varepsilon_0 md^3}$',
      '$\\omega_1^2 = \\omega_2^2 = \\frac{g}{l}$',
      '$\\omega_1^2 \\simeq \\frac{g}{l},\\; \\omega_2^2 \\simeq \\frac{g}{l} - \\frac{q^2}{4\\pi\\varepsilon_0 md^3}$',
      '$\\omega_1^2 \\simeq \\frac{g}{l},\\; \\omega_2^2 \\simeq \\frac{g}{l} - \\frac{q^2}{\\pi\\varepsilon_0 md^3}$',
    ],
    correctIndex: 3,
    explanation: '异号电荷相吸起“负刚度”作用，且反相摆动相对间距变化翻倍，给出 $-\\frac{4\\kappa}{md^3} = -\\frac{q^2}{\\pi\\varepsilon_0 md^3}$！',
  },
  {
    id: 'exq-hw4-2-9',
    sectionId: '5.4',
    kind: '直觉辨析',
    question: '【作业 4 原题 2.9】非对称线性三原子分子的 4 个真振动自由度如何分布？且横向弯曲频率可用哪条捷径一步算出？',
    options: [
      '3 个纵向 + 1 个横向；展开 $3\\times 3$ 行列式',
      '2 个纵向 + 2 个二重简并横向；因 $K_y$ 秩为 1，直接算 $\\omega_\\perp^2 = \\operatorname{Tr}(M^{-1}K_y)$',
      '1 个纵向 + 3 个横向；取 $K_y$ 行列式',
      '4 个全部简并',
    ],
    correctIndex: 1,
    explanation: '秩 1 矩阵的 3 个特征根含 2 个零根（平动与转动），唯一非零弯曲频率平方直接等于 $\\operatorname{Tr}(M^{-1}K_y)$！',
  },
  {
    id: 'exq-hw5-3-9',
    sectionId: '5.5',
    kind: '快速手算',
    question: '【作业 5 原题 3.9】取 $z$ 轴竖直向上，质点 $m$ 沿螺旋线 $r=a,\\; z=k\\theta$ 运动的哈密顿正则方程为？',
    options: [
      '$\\dot{\\theta} = \\frac{p_\\theta}{m(a^2+k^2)},\\; \\dot{p}_\\theta = -mgk$',
      '$\\dot{\\theta} = \\frac{p_\\theta}{ma^2},\\; \\dot{p}_\\theta = -mgk$',
      '$\\dot{\\theta} = \\frac{p_\\theta}{m(a^2+k^2)},\\; \\dot{p}_\\theta = +mgk$',
      '$\\dot{\\theta} = \\frac{p_\\theta}{m(a^2-k^2)},\\; \\dot{p}_\\theta = -mgk$',
    ],
    correctIndex: 0,
    explanation: '速度平方 $v^2 = (a^2+k^2)\\dot{\\theta}^2$，$H = \\frac{p_\\theta^2}{2m(a^2+k^2)} + mgk\\theta$，正则方程立得 $\\dot{\\theta} = \\frac{p_\\theta}{m(a^2+k^2)},\\; \\dot{p}_\\theta = -mgk$！',
  },
  {
    id: 'exq-hw5-3-12',
    sectionId: '5.5',
    kind: '易错陷阱',
    question: '【作业 5 原题 3.12】$T = \\frac{1}{2}(\\dot{q}_1^2 + \\frac{\\dot{q}_2^2}{a+bq_1^2}),\\; V = \\frac{1}{2}(k_1 q_1^2 + k_2)$，用劳斯函数消去循环坐标 $q_2$ 后，$q_1$ 的运动方程为？',
    options: [
      '$\\ddot{q}_1 + (k_1 - bp_2^2)q_1 = 0$',
      '$\\ddot{q}_1 + k_1 q_1 = 0$',
      '$\\ddot{q}_1 + (k_1 + bp_2^2)q_1 = 0$',
      '$\\ddot{q}_1 + (k_1 + ap_2^2)q_1 = 0$',
    ],
    correctIndex: 2,
    explanation: '劳斯函数 $R = p_2\\dot{q}_2 - L = \\frac{1}{2}p_2^2(a+bq_1^2) - \\frac{1}{2}\\dot{q}_1^2 + \\frac{1}{2}(k_1 q_1^2 + k_2)$，拉氏方程给出 $\\ddot{q}_1 + (k_1 + bp_2^2)q_1 = 0$！',
  },
  {
    id: 'exq-hw6-1',
    sectionId: '5.6',
    kind: '易错陷阱',
    question: '【作业 6 原题排雷】泊松括号恒等式 $[u, vw] = [u, v]w + v[u, w]$ 的准确数学名称是？',
    options: [
      '乘积律 / 莱布尼茨律（泊松括号不满足结合律！）',
      '结合律',
      '雅可比恒等式',
      '分配律',
    ],
    correctIndex: 0,
    explanation: '原作业答案误称其为“结合律”；泊松括号不满足结合律，它满足的是莱布尼茨乘积律与雅可比恒等式！',
  },
  {
    id: 'exq-hw3-1-15',
    sectionId: '5.7',
    kind: '快速手算',
    question: '【作业 3 原题 1.15】用变分法求半径为 $R$ 的圆柱面上任意两点间的短程线，一般解（非同母线）为？',
    options: [
      '抛物线 $z = C_1\\theta^2 + C_2$',
      '正弦曲线 $z = C_1\\sin\\theta + C_2$',
      '圆柱螺旋线 $z = C_1\\theta + C_2$（同母线特例为竖直直线 $\\theta = \\text{const}$）',
      '指数螺线 $z = C_1 e^\\theta$',
    ],
    correctIndex: 2,
    explanation: '圆柱面弧长泛函 $S = \\int \\sqrt{R^2\\dot{\\theta}^2 + \\dot{z}^2}\\,dt$ 不显含 $\\theta, z$，两首次积分相除立得 $dz/d\\theta = C_1 \\implies z = C_1\\theta + C_2$！',
  },
];
