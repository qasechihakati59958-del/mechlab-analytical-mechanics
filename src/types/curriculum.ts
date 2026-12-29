export type CourseId = 'mechanics' | 'quantum' | 'thermo';

export type SectionId = '5.1' | '5.2' | '5.3' | '5.4' | '5.5' | '5.6' | '5.7';

export type HwSetId = 1 | 2 | 3 | 4 | 5 | 6;

export type ExamProblemSection = 'rigid' | SectionId;

export type MainView =
  | 'shelf'
  | 'course-preview'
  | 'guide'
  | 'knowledge'
  | 'arena'
  | 'overview'
  | 'symbols';

export interface ExamProblemStep {
  label: string;
  hint: string;
  derivation: string;
}

export interface ExamProblemCheckStep {
  prompt: string;
  choices: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface ExamProblem {
  id: string;
  hwSet: HwSetId;
  code: string;
  sectionId: ExamProblemSection;
  sectionLabel: string;
  kind: '计算/证明大题' | '概念简答题';
  priority: '必考核心' | '高频大题' | '压轴拉分';
  title: string;
  statement: string;
  feynmanIntuition: string;
  steps: ExamProblemStep[];
  finalAnswer: string;
  examChecklist: string;
  checkSteps: ExamProblemCheckStep[];
  linkedSim?: {
    type: 'exam-lab' | 'chapter-model';
    labTab?: 'rigid' | 'rod' | 'paraboloid';
    sectionId?: SectionId;
    anchorId?: string;
    label: string;
  };
}

export interface HwSetMeta {
  hwSet: HwSetId;
  label: string;
  topic: string;
  mappedSections: string;
  summary: string;
}

export interface ExperimentBetSpec {
  options: string[];
  correctIndex: number;
}

export interface GuidedDrillStep {
  prompt: string;
  choices: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface GuidedDrill {
  id: string;
  sectionId: SectionId;
  title: string;
  subtitle: string;
  difficulty: '基础' | '进阶' | '真题感';
  rewardXp: number;
  steps: GuidedDrillStep[];
}

export interface ArenaQuestion {
  id: string;
  sectionId: SectionId;
  kind: '直觉辨析' | '快速手算' | '易错陷阱';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FormulaMatchPair {
  id: string;
  sectionId: SectionId;
  prompt: string;
  formulaLatex: string;
}

export interface SectionBadgeMeta {
  sectionId: SectionId;
  code: string;
  badgeName: string;
  tagline: string;
}

export interface FormulaPart {
  latex: string;
  color: string;
  label: string;
  plainMeaning: string;
  newtonAnalogy?: string;
}

export interface FormulaAnatomyData {
  title: string;
  fullLatex: string;
  oneLineSummary: string;
  parts: FormulaPart[];
}

export interface GuidedExperimentStep {
  stepNumber: number;
  title: string;
  /** 费曼式“先猜一下”直觉押注问题（点击实验前先动脑，不剧透答案） */
  predictPrompt?: string;
  actionLabel: string;
  whatToWatch: string;
  takeaway: string;
  preset: ExamplePresetPayload;
}

export interface GuidedMissionData {
  modelId: string;
  goal: string;
  steps: GuidedExperimentStep[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FeynmanHookAnswerItem {
  /** 对应开场谜题中的具体子问题标签，如 "解开 ① · 侧方停车（不完整约束）" */
  label: string;
  /** 正面、直接回答该子问题的物理解释 */
  explanation: string;
}

export interface FeynmanHookData {
  /** 如 "费曼式开场谜题 · Vol. I Ch. 4" */
  badge: string;
  /** 让人坐不住的一个具体物理谜题（只抛现象与悬念，不提前泄底） */
  question: string;
  /** 两三句对话式情境铺垫，制造张力但不提前剧透答案 */
  setup: string;
  /** 逐一正面拆解开场谜题里抛出的每一个现象/问题 */
  directAnswers: FeynmanHookAnswerItem[];
  /** 自然承接：谜底如何引出本节接下来要学的核心概念与下方公式 */
  bridgeToSection: string;
}

export interface FeynmanDeepDiveData {
  /** 聪明学生一定会追问、普通教材却常回避的底层追问 */
  question: string;
  /** 诚实、直击本质的费曼式拆解 */
  answer: string;
}

export interface FeynmanTeachBackData {
  /** “合上书，试着给朋友讲明白……” */
  prompt: string;
  /** 对照检验的核心物理脉络 */
  keyInsight: string;
}

export interface SectionPedagogy {
  sectionId: SectionId;
  /** 费曼式开场谜题（先抛惊奇现象，再揭晓直觉） */
  feynmanHook: FeynmanHookData;
  /** 一句话大白话本质 */
  plainOneLiner: string;
  /** 日常生活直觉类比 */
  everydayAnalogy: string;
  /** 为什么学这节（和上一节的承接痛点） */
  whyLearnThis: string;
  /** 学完这一节你将掌握什么 */
  learningGoals: string[];
  /** 核心公式逐项白话拆解 */
  formulaAnatomy: FormulaAnatomyData;
  /** 配套交互模型的“先猜后验”手把手导学任务 */
  guidedMissions: GuidedMissionData[];
  /** 动手推导起手式 + 费曼极限特例自检 */
  solveTemplate: {
    title: string;
    steps: string[];
    /** 费曼最爱用的“代入极限特例检查公式对不对” */
    limitSanityCheck: string;
    pitfallWarning: string;
  };
  /** 费曼式底层追问（诚实面对直觉困惑与理论边界） */
  feynmanDeepDive: FeynmanDeepDiveData;
  /** 30秒防踩坑自测 */
  quizzes: QuizQuestion[];
  /** 费曼讲台自检：说得出来才算真懂 */
  feynmanTeachBack: FeynmanTeachBackData;
}

export interface SubsectionItem {
  id: string;
  label: string;
  title: string;
  optional?: boolean;
  anchorId: string;
}

export interface ExamplePresetPayload {
  modelId: string;
  tab?: string;
  params: Record<string, number | string | boolean>;
  label?: string;
}

export interface TextbookExample {
  id: string;
  number: string; // e.g. "例题 5.1"
  title: string;
  tags: string[];
  statement: string; // Supports inline $...$ and block $$...$$ LaTeX
  solutionSteps: string[];
  preset?: ExamplePresetPayload;
}

export interface TeachingTable {
  headers: string[];
  rows: string[][];
}

export interface DerivationBox {
  title: string;
  steps: string[];
  defaultOpen?: boolean;
}

export interface PrincipleBlock {
  subsectionId: string;
  heading: string;
  paragraphs: string[];
  /** 精炼核心要点（条理化短句，拒绝大段堆砌） */
  bullets?: string[];
  /** 清晰对比/分类/性质速查表 */
  table?: TeachingTable;
  keyFormula?: string;
  /** 教材关键定理的逐步严格推导（可折叠） */
  derivation?: DerivationBox;
  keyNote?: {
    title: string;
    body: string;
    tone?: 'info' | 'warning';
  };
  /** 紧跟在本子目后穿插渲染的交互模型 ID */
  embedModelId?: string;
}

export interface ChapterSection {
  id: SectionId;
  code: string; // e.g. "§5.1"
  title: string;
  shortDesc: string;
  keywords: string[];
  subsections: SubsectionItem[];
  principles: PrincipleBlock[];
  examples: TextbookExample[];
}

export interface ModelMeta {
  id: string;
  code: string; // e.g. "交互 5.1"
  title: string;
  sectionId: SectionId;
  sectionCode: string;
  anchorId: string;
  summary: string;
  tags: string[];
  is3D?: boolean;
  tabs?: string[];
}

export interface SymbolEntry {
  symbol: string; // LaTeX
  name: string;
  meaning: string;
  sectionId: SectionId;
  sectionCode: string;
  category: '坐标与约束' | '变分与虚功' | '拉格朗日体系' | '小振动' | '哈密顿与泊松';
}
