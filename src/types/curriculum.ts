export type SectionId = '5.1' | '5.2' | '5.3' | '5.4' | '5.5' | '5.6' | '5.7';

export type MainView = 'knowledge' | 'overview' | 'symbols';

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

export interface PrincipleBlock {
  subsectionId: string;
  heading: string;
  paragraphs: string[];
  keyFormula?: string;
  keyNote?: {
    title: string;
    body: string;
    tone?: 'info' | 'warning';
  };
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
