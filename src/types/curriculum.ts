export type SectionId = '5.1' | '5.2' | '5.3' | '5.4' | '5.5' | '5.6' | '5.7';

export type MainView = 'guide' | 'knowledge' | 'overview' | 'symbols';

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

export interface SectionPedagogy {
  sectionId: SectionId;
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
  /** 配套交互模型的 3 步手把手导学任务 */
  guidedMissions: GuidedMissionData[];
  /** 做题万能四步模板 */
  solveTemplate: {
    title: string;
    steps: string[];
    pitfallWarning: string;
  };
  /** 30秒防踩坑自测 */
  quizzes: QuizQuestion[];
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
