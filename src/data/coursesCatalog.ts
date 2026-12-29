import { CourseId, SectionId } from '../types/curriculum';

export type CourseCategory = 'classical' | 'quantum-stat';

export interface CourseChapterOutline {
  code: string;
  title: string;
  keyFormula: string;
  summary: string;
  sectionId?: SectionId;
}

export interface PhysicsCourseMeta {
  id: CourseId;
  title: string;
  enTitle: string;
  category: CourseCategory;
  categoryLabel: string;
  status: 'ready' | 'preview';
  statusLabel: string;
  textbookRef: string;
  tagline: string;
  description: string;
  bridgeTitle: string;
  bridgeText: string;
  bridgeSectionId: SectionId;
  chapters: CourseChapterOutline[];
  palette: {
    bgFrom: string;
    bgTo: string;
    gridColor: string;
    titleColor: string;
    subtitleColor: string;
    badgeBg: string;
    badgeText: string;
    accentStroke: string;
    secondaryStroke: string;
    fillTint: string;
  };
}

export const PHYSICS_COURSES: PhysicsCourseMeta[] = [
  {
    id: 'mechanics',
    title: '理论力学',
    enTitle: 'Theoretical Mechanics',
    category: 'classical',
    categoryLabel: '经典力学',
    status: 'ready',
    statusLabel: '完整上线 · 28 原题 + 12 实验',
    textbookRef: '周衍柏《理论力学教程（第5版）》第五章 & 刚体专题',
    tagline: '从虚功与拉格朗日到哈密顿与泊松括号，打通分析力学的几何直觉',
    description:
      '完整覆盖 §5.1–§5.7 费曼直觉讲义、12 套高精 2D/3D 数值交互实验室，以及第 1–6 次作业全部 28 道期末原题精刷与 7 天艾宾浩斯保鲜引擎。',
    bridgeTitle: '分析力学是四大力学的统一母语',
    bridgeText:
      '拉格朗日变分原理、哈密顿正则方程与泊松括号直接孕育了量子力学与统计物理的核心数学架构。',
    bridgeSectionId: '5.5',
    chapters: [
      {
        code: '§5.1',
        title: '约束与广义坐标',
        keyFormula: 's = 3N - k',
        summary: '完整/非完整、定常/非定常约束与自由度降维几何',
        sectionId: '5.1',
      },
      {
        code: '§5.2',
        title: '虚功原理与达朗贝尔原理',
        keyFormula: '\\sum (\\mathbf{F}_i - m_i\\ddot{\\mathbf{r}}_i)\\cdot\\delta\\mathbf{r}_i = 0',
        summary: '冻结时间区分实位移与虚位移，消去理想约束反力',
        sectionId: '5.2',
      },
      {
        code: '§5.3',
        title: '拉格朗日方程',
        keyFormula: '\\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}_\\alpha} - \\frac{\\partial L}{\\partial q_\\alpha} = 0',
        summary: '纯标量建方程、循环坐标守恒与广义能量积分',
        sectionId: '5.3',
      },
      {
        code: '§5.4',
        title: '小振动与简正模式',
        keyFormula: '\\det(V_{\\alpha\\beta} - \\omega^2 T_{\\alpha\\beta}) = 0',
        summary: '耦合系统解耦为独立本征频率与简正坐标',
        sectionId: '5.4',
      },
      {
        code: '§5.5',
        title: '哈密顿正则方程',
        keyFormula: '\\dot{q}_\\alpha = \\frac{\\partial H}{\\partial p_\\alpha},\\; \\dot{p}_\\alpha = -\\frac{\\partial H}{\\partial q_\\alpha}',
        summary: '勒让德变换与相空间辛几何演化',
        sectionId: '5.5',
      },
      {
        code: '§5.6',
        title: '泊松括号与泊松定理',
        keyFormula: '\\frac{df}{dt} = \\frac{\\partial f}{\\partial t} + \\{f, H\\}',
        summary: '守恒量代数封闭性与通往量子力学的桥梁',
        sectionId: '5.6',
      },
      {
        code: '§5.7',
        title: '哈密顿变分原理',
        keyFormula: '\\delta S = \\delta\\int_{t_1}^{t_2} L\\,dt = 0',
        summary: '最小作用量原理与费曼路径积分前奏',
        sectionId: '5.7',
      },
    ],
    palette: {
      bgFrom: '#1C3454',
      bgTo: '#294872',
      gridColor: 'rgba(255,255,255,0.08)',
      titleColor: '#FFFFFF',
      subtitleColor: 'rgba(219,234,254,0.82)',
      badgeBg: 'rgba(13,148,136,0.28)',
      badgeText: '#99F6E4',
      accentStroke: '#E8B858',
      secondaryStroke: 'rgba(226,232,240,0.65)',
      fillTint: 'rgba(232,184,88,0.16)',
    },
  },
  {
    id: 'quantum',
    title: '量子力学',
    enTitle: 'Quantum Mechanics',
    category: 'quantum-stat',
    categoryLabel: '量子与统计',
    status: 'preview',
    statusLabel: '先导预览 · 含波函数实验',
    textbookRef: '曾谨言《量子力学教程》/ 周世勋《量子力学教程》规划大纲',
    tagline: '波函数演化、算符对易代数与微观态叠加——从经典相空间跃入希尔伯特空间',
    description:
      '已搭建本科量子力学 6 大核心模块与一维无限深势阱定态/叠加态实时交互先导实验。后续只需发来你的课程讲义或作业原题，即可按理论力学同等标准一键扩充完整精讲与题库。',
    bridgeTitle: '来自《理论力学》的血脉传承：正则量子化',
    bridgeText:
      '狄拉克把经典分析力学中的泊松括号 $\\{u, v\\}$ 直接提升为算符对易子 $\\frac{1}{i\\hbar}[\\hat{u}, \\hat{v}]$，哈密顿量 $H(q,p)$ 成为时间演化的生成元 $\\hat{H}$，最小作用量原理则在微观化身为费曼路径积分！',
    bridgeSectionId: '5.6',
    chapters: [
      {
        code: '第 1 章',
        title: '波函数与薛定谔方程',
        keyFormula: 'i\\hbar\\frac{\\partial\\Psi}{\\partial t} = \\hat{H}\\Psi',
        summary: '德布罗意物质波、玻恩概率诠释、概率流守恒与定态分离变量',
      },
      {
        code: '第 2 章',
        title: '一维定态与势垒隧穿',
        keyFormula: 'E_n = \\frac{n^2\\pi^2\\hbar^2}{2mL^2}',
        summary: '无限深势阱、谐振子升降算符、方势垒透射系数与量子隧穿效应',
      },
      {
        code: '第 3 章',
        title: '力学量算符与表象理论',
        keyFormula: '[\\hat{x}, \\hat{p}_x] = i\\hbar,\\; \\Delta x\\,\\Delta p_x \\ge \\frac{\\hbar}{2}',
        summary: '厄米算符本征谱、共同本征态、狄拉克左右矢与海森堡不确定关系',
      },
      {
        code: '第 4 章',
        title: '中心力场与氢原子能级',
        keyFormula: 'E_n = -\\frac{13.6\\,\\text{eV}}{n^2}',
        summary: '球谐函数 $Y_{lm}(\\theta,\\varphi)$、径向波函数与氢原子电子云概率分布',
      },
      {
        code: '第 5 章',
        title: '电子自旋与角动量耦合',
        keyFormula: '\\hat{S}_i = \\frac{\\hbar}{2}\\sigma_i,\\; [\\hat{J}_x,\\hat{J}_y] = i\\hbar\\hat{J}_z',
        summary: '泡利矩阵、施特恩-格拉赫实验、全同粒子泡利不相容原理与塞曼效应',
      },
      {
        code: '第 6 章',
        title: '微扰论、变分法与量子跃迁',
        keyFormula: 'E_n^{(1)} = \\langle n^{(0)}|\\hat{H}\'|n^{(0)}\\rangle',
        summary: '非简并/简并定态微扰、瑞利-里兹变分原理与费米黄金定则',
      },
    ],
    palette: {
      bgFrom: '#DBE7F3',
      bgTo: '#C7DAEE',
      gridColor: 'rgba(30,58,95,0.08)',
      titleColor: '#0F172A',
      subtitleColor: '#334155',
      badgeBg: 'rgba(30,58,95,0.10)',
      badgeText: '#1E3A5F',
      accentStroke: '#2563EB',
      secondaryStroke: '#4F6D9A',
      fillTint: 'rgba(37,99,235,0.14)',
    },
  },
  {
    id: 'thermo',
    title: '热力学与统计物理',
    enTitle: 'Thermodynamics & Statistical Physics',
    category: 'quantum-stat',
    categoryLabel: '量子与统计',
    status: 'preview',
    statusLabel: '先导预览 · 含热分布实验',
    textbookRef: '汪志诚《热力学·统计物理（第6版）》规划大纲',
    tagline: '从宏观熵增与热力学势，到微观配分函数与系综统计——架起宏观与微观的桥梁',
    description:
      '已搭建热力学与统计物理 6 大核心模块与麦克斯韦-玻尔兹曼速率分布实时交互先导实验。后续只需发来你的热统讲义或期末作业，即可按同等高精标准补齐精讲与原题库。',
    bridgeTitle: '来自《理论力学》的血脉传承：相空间与刘维尔定理',
    bridgeText:
      '统计物理把整个 $N$ 粒子系统看作 $6N$ 维哈密顿相空间里的一个代表点；正则方程保证相空间体积流不可压缩（刘维尔定理 $\\frac{d\\rho}{dt} = \\frac{\\partial\\rho}{\\partial t} + \\{\\rho, H\\} = 0$），这正是等概率原理与系综理论的基石！',
    bridgeSectionId: '5.5',
    chapters: [
      {
        code: '第 1 章',
        title: '热力学基本规律与熵',
        keyFormula: 'dU = TdS - pdV',
        summary: '热力学第零/一/二/三定律、卡诺循环效率与克劳修斯熵增原理',
      },
      {
        code: '第 2 章',
        title: '热力学函数与麦克斯韦关系',
        keyFormula: 'F = U - TS,\\; G = H - TS',
        summary: '勒让德变换构造 $U, H, F, G$、特性函数与麦克斯韦偏导对称关系',
      },
      {
        code: '第 3 章',
        title: '单元系相变与临界现象',
        keyFormula: '\\frac{dp}{dT} = \\frac{L}{T(v_2 - v_1)}',
        summary: '克拉珀龙方程、范德瓦尔斯气体、二级相变与朗道对称破缺理论',
      },
      {
        code: '第 4 章',
        title: '玻尔兹曼统计与能量均分',
        keyFormula: 'f(v) = 4\\pi\\left(\\frac{m}{2\\pi k_B T}\\right)^{3/2} v^2 e^{-mv^2/2k_B T}',
        summary: '最概然分布、麦克斯韦速率分布、理想气体配分函数与顺磁性',
      },
      {
        code: '第 5 章',
        title: '玻色统计与费米统计',
        keyFormula: '\\bar{n}_\\varepsilon = \\frac{1}{e^{(\\varepsilon-\\mu)/k_B T} \\mp 1}',
        summary: '黑体辐射普朗克公式、玻色-爱因斯坦凝聚（BEC）与金属自由电子费米面',
      },
      {
        code: '第 6 章',
        title: '系综理论与涨落',
        keyFormula: 'Z = \\sum_s e^{-\\beta E_s},\\; F = -k_B T\\ln Z',
        summary: '微正则、正则与巨正则系综、刘维尔定理、能涨落与布朗运动',
      },
    ],
    palette: {
      bgFrom: '#F2DDD1',
      bgTo: '#E7CBB9',
      gridColor: 'rgba(120,53,15,0.08)',
      titleColor: '#271C19',
      subtitleColor: '#5C4338',
      badgeBg: 'rgba(154,52,18,0.11)',
      badgeText: '#9A3412',
      accentStroke: '#C2410C',
      secondaryStroke: '#9A3412',
      fillTint: 'rgba(194,65,12,0.14)',
    },
  },
];

export interface CompanionVolumeMeta {
  id: 'exam-bank' | 'models' | 'mock-exam' | 'symbols';
  title: string;
  enTitle: string;
  subtitle: string;
  palette: {
    bgFrom: string;
    bgTo: string;
    gridColor: string;
    titleColor: string;
    subtitleColor: string;
    accentStroke: string;
    fillTint: string;
  };
}

/** 书架第二排：理论力学立刻可用的 4 本实战分册 */
export const COMPANION_VOLUMES: CompanionVolumeMeta[] = [
  {
    id: 'exam-bank',
    title: '期末原题集',
    enTitle: '28 Verbatim Problems',
    subtitle: '第 1–6 次作业精刷与自测',
    palette: {
      bgFrom: '#D6E9E3',
      bgTo: '#C2DDD5',
      gridColor: 'rgba(15,118,110,0.08)',
      titleColor: '#0F172A',
      subtitleColor: '#115E59',
      accentStroke: '#0D9488',
      fillTint: 'rgba(13,148,136,0.16)',
    },
  },
  {
    id: 'models',
    title: '交互实验图集',
    enTitle: '12 Interactive Labs',
    subtitle: '2D/3D 数值求解与可调倍速',
    palette: {
      bgFrom: '#E3E8F0',
      bgTo: '#D2DBE8',
      gridColor: 'rgba(30,58,95,0.08)',
      titleColor: '#0F172A',
      subtitleColor: '#334155',
      accentStroke: '#4F6D9A',
      fillTint: 'rgba(79,109,154,0.14)',
    },
  },
  {
    id: 'mock-exam',
    title: '抽考模拟卷',
    enTitle: 'Mock Exam & Spaced Review',
    subtitle: '10 题智能抽考与 7 天保鲜',
    palette: {
      bgFrom: '#F5E9D1',
      bgTo: '#EAD7B2',
      gridColor: 'rgba(146,64,14,0.08)',
      titleColor: '#271C19',
      subtitleColor: '#78350F',
      accentStroke: '#B45309',
      fillTint: 'rgba(217,155,38,0.18)',
    },
  },
  {
    id: 'symbols',
    title: '分析力学符号册',
    enTitle: 'Symbols & Notation',
    subtitle: '高频公式记号一秒速查',
    palette: {
      bgFrom: '#E6E2F3',
      bgTo: '#D6D0EB',
      gridColor: 'rgba(67,56,202,0.08)',
      titleColor: '#1E1B4B',
      subtitleColor: '#4338CA',
      accentStroke: '#4F46E5',
      fillTint: 'rgba(79,70,229,0.12)',
    },
  },
];
