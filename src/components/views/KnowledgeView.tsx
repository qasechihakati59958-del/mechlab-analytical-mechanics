import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Info,
  CheckCircle2,
  ClipboardList,
  ChevronDown,
  ChevronRight,
  FileCheck2,
  Sigma,
  Compass,
  Target,
  CalendarClock,
} from 'lucide-react';
import {
  ChapterSection,
  DerivationBox,
  ExamProblem,
  ExamplePresetPayload,
  SectionId,
} from '../../types/curriculum';
import { SECTION_PEDAGOGY } from '../../data/beginnerGuide';
import { getExamProblemsBySection } from '../../data/examProblems';
import { SectionMasteryBreakdown } from '../../hooks/useMasteryStore';
import { MathFormula, MathText } from '../math/MathFormula';
import { ExampleCard } from '../interactive/ExampleCard';
import { ExamProblemCard } from '../learning/ExamProblemCard';
import { FormulaAnatomy } from '../learning/FormulaAnatomy';
import {
  FeynmanOpeningPuzzle,
  FeynmanDeepDiveCard,
} from '../learning/FeynmanBlocks';
import { SingleSimulation } from '../../simulations';
import { ArenaTab, ExamFilter } from './MasteryArenaView';
import { ExamLabTab } from '../../simulations/ExamOriginalsLab';

interface KnowledgeViewProps {
  section: ChapterSection;
  allSections: ChapterSection[];
  activePreset: { nonce: number; payload: ExamplePresetPayload } | null;
  sectionMastery: SectionMasteryBreakdown;
  experimentDone: Record<string, { betPicked?: number; correctBet?: boolean }>;
  examMastered: Record<string, boolean>;
  examCheckSolved: Record<string, boolean>;
  importNonce: number;
  sidebarOpen?: boolean;
  onActiveSubsectionChange?: (subsectionId: string) => void;
  onReadingProgressChange?: (progressPct: number) => void;
  onRecordExperimentStep: (
    modelId: string,
    stepNumber: number,
    betPicked?: number,
    correctBet?: boolean
  ) => void;
  onToggleComplete: (sectionId: SectionId, forceTrue?: boolean) => void;
  onToggleExamMastered: (problemId: string) => void;
  onAnswerExamCheckStep: (
    problemId: string,
    stepIdx: number,
    isCorrect: boolean,
    totalSteps: number
  ) => void;
  onApplyPreset: (preset: ExamplePresetPayload) => void;
  onSelectSection: (sectionId: SectionId, anchorId?: string) => void;
  onJumpToArena: (opts?: {
    sectionId?: SectionId;
    tab?: ArenaTab;
    hwFilter?: ExamFilter;
    labTab?: ExamLabTab;
  }) => void;
}

/** 可折叠的教材核心推导卡片 */
const CollapsibleDerivation: React.FC<{ derivation: DerivationBox }> = ({ derivation }) => {
  const [open, setOpen] = useState(Boolean(derivation.defaultOpen));

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FAFBFD]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-[13px] font-medium text-[#2E486E] transition-colors hover:bg-[#F1F5F9]/60 cursor-pointer"
      >
        <span className="flex items-center gap-2">
          <Sigma className="h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
          <span>{derivation.title}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[12px] text-[#64748B]">
          <span>{open ? '收起' : '展开推导'}</span>
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <ol className="step-fade-in space-y-2 border-t border-[#E2E8F0] bg-white px-4 py-3 text-[13.5px] leading-[1.82] text-[#334155]">
          {derivation.steps.map((st, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] font-mono text-[11px] font-semibold text-[#4F6D9A]">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <MathText text={st} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

/**
 * 右侧清爽主阅读区（Distill.pub 双栏节奏：正文 740px 舒适栏宽，交互模型与图表 920px 宽画幅）
 * - 支持实时滚动追踪当前子目（同步左侧目录高亮）与顶部 2px 细阅读进度条
 */
export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  section,
  allSections,
  activePreset,
  sectionMastery,
  experimentDone,
  examMastered,
  examCheckSolved,
  importNonce,
  sidebarOpen = true,
  onActiveSubsectionChange,
  onReadingProgressChange,
  onRecordExperimentStep,
  onToggleComplete,
  onToggleExamMastered,
  onAnswerExamCheckStep,
  onApplyPreset,
  onSelectSection,
  onJumpToArena,
}) => {
  const [beginnerMode, setBeginnerMode] = useState(true);
  const pedagogy = SECTION_PEDAGOGY[section.id];
  const isCompleted = sectionMastery.isMastered;
  const mappedExamProblems = getExamProblemsBySection(section.id);
  const mappedExamDone = mappedExamProblems.filter((p) => Boolean(examMastered[p.id])).length;

  // 滚动追踪当前阅读子目 + 顶部 2px 阅读进度条（rAF 节流，兼顾超长子目）
  useEffect(() => {
    let rafId = 0;

    const updateScrollTracking = () => {
      rafId = 0;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.round(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
      onReadingProgressChange?.(pct);

      const threshold = 135;
      let currentSubId = section.subsections[0]?.id;
      for (const sub of section.subsections) {
        const el = document.getElementById(sub.anchorId);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentSubId = sub.id;
        }
      }
      if (currentSubId) {
        onActiveSubsectionChange?.(currentSubId);
      }
    };

    const schedule = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateScrollTracking);
      }
    };

    updateScrollTracking();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [section, onActiveSubsectionChange, onReadingProgressChange]);

  const handleJumpFromExamSim = (sim: NonNullable<ExamProblem['linkedSim']>) => {
    if (sim.type === 'exam-lab') {
      onJumpToArena({ tab: 'exam-bank', labTab: sim.labTab ?? 'rigid' });
    } else if (sim.sectionId) {
      onSelectSection(sim.sectionId, sim.anchorId);
    }
  };

  const currentIdx = allSections.findIndex((s) => s.id === section.id);
  const prevSection = currentIdx > 0 ? allSections[currentIdx - 1] : null;
  const nextSection = currentIdx < allSections.length - 1 ? allSections[currentIdx + 1] : null;

  return (
    <article className="mx-auto w-full max-w-[920px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
      {/* 移动端与平板快速切换章节条 */}
      <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {allSections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => onSelectSection(sec.id)}
            className={`min-h-[34px] shrink-0 touch-manipulation rounded-full border px-3 py-1 text-[12px] font-medium transition-colors active:scale-[0.97] cursor-pointer ${
              sec.id === section.id
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569] active:bg-[#F1F5F9]'
            }`}
          >
            {sec.code} {sec.title}
          </button>
        ))}
      </div>

      {/* 章节页眉 + 模式切换 + 实时掌握度胶囊 */}
      <header className="mb-7 max-w-[740px] border-b border-[#E2E8F0] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#4F6D9A]">
            <span className="font-mono font-semibold">{section.code}</span>
            <span className="text-[#CBD5E1]">/</span>
            <span>周衍柏《理论力学教程（第5版）》第五章</span>
            {mappedExamProblems.length > 0 && (
              <a
                href={`#section-exam-spotlight-${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById(`section-exam-spotlight-${section.id}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#FECDD3] bg-[#FFF1F2] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#BE123C] hover:bg-[#FFE4E6]"
              >
                <FileCheck2 className="h-3 w-3 shrink-0" />
                <span>
                  本节含 {mappedExamProblems.length} 道期末原题（已会 {mappedExamDone}/{mappedExamProblems.length}）
                </span>
              </a>
            )}
            <button
              type="button"
              onClick={() =>
                onJumpToArena({
                  sectionId: section.id,
                  tab: sectionMastery.isDueForReview ? 'review' : 'section',
                })
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                sectionMastery.isDueForReview
                  ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
                  : isCompleted
                    ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                    : 'border-[#E2E8F0] bg-[#FAFBFD] text-[#475569] hover:border-[#4F6D9A]'
              }`}
            >
              {sectionMastery.isDueForReview ? (
                <>
                  <CalendarClock className="h-3 w-3" />
                  <span>到期保鲜 · 记忆 {sectionMastery.freshnessPct}%</span>
                </>
              ) : (
                <>
                  <Target className="h-3 w-3" />
                  <span>做题掌握 {sectionMastery.percent}%</span>
                </>
              )}
            </button>
          </div>

          <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => setBeginnerMode(true)}
              className={`rounded px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                beginnerMode ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              费曼直觉课
            </button>
            <button
              type="button"
              onClick={() => setBeginnerMode(false)}
              className={`rounded px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                !beginnerMode ? 'bg-white text-[#0F172A] shadow-2xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              教材速览
            </button>
          </div>
        </div>

        <h1 className="mt-2.5 text-[27px] font-bold tracking-tight text-[#0F172A] sm:text-[30px]">
          {section.code} {section.title}
        </h1>

        {beginnerMode && pedagogy ? (
          <FeynmanOpeningPuzzle
            key={`hook-${section.id}`}
            hook={pedagogy.feynmanHook}
          />
        ) : (
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">{section.shortDesc}</p>
        )}

        {/* 本节原书全部子目快链（桌面端左侧目录展开时隐藏，避免与侧边栏重复） */}
        <div className={sidebarOpen ? 'mt-4 flex flex-wrap gap-2 lg:hidden' : 'mt-4 flex flex-wrap gap-2'}>
          {section.subsections.map((sub) => (
            <a
              key={sub.id}
              href={`#${sub.anchorId}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectSection(section.id, sub.anchorId);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[12px] text-[#475569] transition-colors hover:border-[#CBD5E1] hover:text-[#0F172A]"
            >
              <span className="font-mono text-[11px] text-[#94A3B8]">
                {sub.optional ? '*' : ''}
                {sub.label}
              </span>
              <span>{sub.title}</span>
            </a>
          ))}
        </div>
      </header>

      {/* 核心公式逐项翻译 */}
      {beginnerMode && pedagogy && (
        <div className="max-w-[820px]">
          <FormulaAnatomy data={pedagogy.formulaAnatomy} />
        </div>
      )}

      {/* 完整教材子目系统教学 + 穿插“先下注再看实验”交互模型 */}
      <section className="space-y-9">
        {section.principles.map((block) => {
          const anchorSub = section.subsections.find((s) => s.id === block.subsectionId);
          return (
            <div
              key={block.subsectionId}
              id={anchorSub?.anchorId}
              data-subsection-id={block.subsectionId}
              className="scroll-mt-20 space-y-3"
            >
              {/* 正文、公式、列表、推导与提示均采用 740px 舒适阅读栏宽 */}
              <div className="max-w-[740px] space-y-3">
                <h2 className="border-l-[3px] border-[#4F6D9A] pl-3 text-[18px] font-semibold tracking-tight text-[#0F172A]">
                  {block.heading}
                </h2>

                <div className="space-y-2.5 text-[14.5px] leading-[1.84] text-[#1E293B]">
                  {block.paragraphs.map((p, idx) => (
                    <p key={idx}>
                      <MathText text={p} />
                    </p>
                  ))}
                </div>

                {block.keyFormula && (
                  <div className="my-3.5 rounded-lg border border-[#E2E8F0]/90 bg-[#FAFBFD] px-4 py-2.5 text-center">
                    <MathFormula latex={block.keyFormula} display />
                  </div>
                )}

                {block.bullets && block.bullets.length > 0 && (
                  <ul className="space-y-1.5 pl-1 text-[14px] leading-[1.8] text-[#334155]">
                    {block.bullets.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F6D9A]" />
                        <div className="min-w-0 flex-1">
                          <MathText text={item} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* 对比表允许宽至 880px，避免多列挤压 */}
              {block.table && (
                <div className="my-3.5 max-w-[880px] overflow-x-auto rounded-lg border border-[#E2E8F0]">
                  <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-semibold text-[#475569]">
                        {block.table.headers.map((h, hIdx) => (
                          <th key={hIdx} className="px-3.5 py-2.5 whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] bg-white">
                      {block.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#FAFBFD]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-3.5 py-2.5 leading-relaxed text-[#334155]"
                            >
                              <MathText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="max-w-[740px] space-y-3">
                {block.derivation && <CollapsibleDerivation derivation={block.derivation} />}

                {block.keyNote && (
                  <div
                    className={`mt-2.5 flex items-start gap-2.5 rounded-r-lg border-l-[3px] px-4 py-2.5 text-[13px] leading-[1.76] ${
                      block.keyNote.tone === 'warning'
                        ? 'border-[#D99B26] bg-[#FFFBEB]/80 text-[#78350F]'
                        : 'border-[#4F6D9A] bg-[#F8FAFF] text-[#1E3A5F]'
                    }`}
                  >
                    {block.keyNote.tone === 'warning' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6D9A]" />
                    )}
                    <div className="min-w-0 flex-1 overflow-x-auto">
                      <span className="font-semibold">{block.keyNote.title}：</span>
                      <MathText text={block.keyNote.body} />
                    </div>
                  </div>
                )}
              </div>

              {/* 交互模型占满 920px 宽画幅，保持清晰视野 */}
              {block.embedModelId && (
                <SingleSimulation
                  sectionId={section.id}
                  modelId={block.embedModelId}
                  activePreset={activePreset}
                  showGuidedMissions={beginnerMode}
                  onApplyPreset={onApplyPreset}
                  experimentDone={experimentDone}
                  onRecordExperimentStep={onRecordExperimentStep}
                />
              )}
            </div>
          );
        })}
      </section>

      {/* 动手推一遍 + 费曼极限特例自检 */}
      {beginnerMode && pedagogy && (
        <section className="my-8 max-w-[740px] rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#0F172A]">
            <ClipboardList className="h-4 w-4 text-[#4F6D9A]" />
            <span>{pedagogy.solveTemplate.title}</span>
          </div>
          <ol className="mt-2.5 space-y-1.5 text-[13.5px] leading-relaxed text-[#334155]">
            {pedagogy.solveTemplate.steps.map((st, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#E2E8F0] font-mono text-[11px] font-semibold text-[#334155]">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <MathText text={st} />
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-3 flex items-start gap-2 rounded-r-md border-l-[3px] border-[#0D9488] bg-[#F0FDFA] px-3 py-2 text-[12.5px] leading-relaxed text-[#0F766E]">
            <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <div className="min-w-0 flex-1 overflow-x-auto">
              <MathText text={pedagogy.solveTemplate.limitSanityCheck} />
            </div>
          </div>

          <div className="mt-2 overflow-x-auto rounded-r-md border-l-[3px] border-[#D99B26] bg-[#FFFBEB] px-3 py-2 text-[12.5px] leading-relaxed text-[#78350F]">
            <MathText text={pedagogy.solveTemplate.pitfallWarning} />
          </div>
        </section>
      )}

      {/* 费曼式底层诚实追问 */}
      {beginnerMode && pedagogy && (
        <div className="max-w-[740px]">
          <FeynmanDeepDiveCard key={`deep-${section.id}`} data={pedagogy.feynmanDeepDive} />
        </div>
      )}

      {/* 本节对应的期末抽考原题精讲 */}
      {mappedExamProblems.length > 0 && (
        <section
          id={`section-exam-spotlight-${section.id}`}
          className="mt-8 scroll-mt-20 rounded-xl border border-[#DBEAFE] bg-[#F8FAFF]/60 p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#4F6D9A]">
                Exam Originals · 本节配套期末原题
              </div>
              <h2 className="mt-0.5 flex items-center gap-1.5 text-[16.5px] font-bold tracking-tight text-[#0F172A]">
                <FileCheck2 className="h-4.5 w-4.5 shrink-0 text-[#4F6D9A]" />
                <span>
                  {section.code} 对应的期末作业原题（已会 {mappedExamDone}/{mappedExamProblems.length} 题）
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onJumpToArena({ tab: 'exam-bank', hwFilter: 'all' })}
              className="inline-flex items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] font-medium text-[#2E486E] hover:border-[#4F6D9A] hover:bg-[#EFF6FF] cursor-pointer"
            >
              <span>查看全部 28 道原题</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {mappedExamProblems.map((prob) => (
              <ExamProblemCard
                key={`${prob.id}-${importNonce}`}
                problem={prob}
                isMastered={Boolean(examMastered[prob.id])}
                checkSolved={examCheckSolved}
                onToggleMastered={onToggleExamMastered}
                onAnswerCheckStep={onAnswerExamCheckStep}
                onJumpToSim={handleJumpFromExamSim}
              />
            ))}
          </div>
        </section>
      )}

      {/* 典型例题区（支持渐进式逐步提示） */}
      {section.examples.length > 0 && (
        <section className="mt-8 max-w-[780px]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16.5px] font-semibold tracking-tight text-[#0F172A]">
              教材典型例题与逐步推演
            </h2>
            <span className="text-[12px] text-[#94A3B8]">
              可先看第 1 步思路提示再自己算 · 支持参数联动上方模型
            </span>
          </div>
          {section.examples.map((ex) => (
            <ExampleCard key={ex.id} example={ex} onApplyPreset={onApplyPreset} />
          ))}
        </section>
      )}

      {/* 页底：清爽的闯关中心直达卡 + 上下节衔接导航 */}
      <footer className="mt-10 space-y-5 border-t border-[#E2E8F0] pt-6">
        <div className="rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[14.5px] font-semibold text-[#0F172A]">
                <Target className="h-4 w-4 text-[#4F6D9A]" />
                <span>
                  读完 {section.code} {section.title} 了？去闯关中心刷原题并检验真掌握
                </span>
              </div>
              <p className="text-[12.5px] text-[#475569]">
                本节做题掌握度：
                <strong className="font-mono tabular-nums text-[#0F172A]"> {sectionMastery.percent}% </strong>
                （概念自测 {sectionMastery.quizDone}/{sectionMastery.quizTotal} · 期末手算微练兵{' '}
                {sectionMastery.drillStepsDone}/{sectionMastery.drillStepsTotal} 步；达 80% 自动开启 7 天记忆保鲜）
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onJumpToArena({ sectionId: section.id, tab: 'section' })}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
              >
                <Target className="h-3.5 w-3.5" />
                <span>去闯关中心通关 {section.code}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {sectionMastery.percent >= 80 ? (
                <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#99F6E4] bg-[#F0FDFA] px-3 py-1.5 text-[12px] font-semibold text-[#0F766E]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>做题已达标 ✓</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleComplete(section.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                    sectionMastery.isManualOnly
                      ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                      : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0D9488]'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{sectionMastery.isManualOnly ? '已手动标记（点此取消）' : '手动标记'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {prevSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(prevSection.id)}
              className="group flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-left transition-colors hover:border-[#4F6D9A] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-[#94A3B8] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#4F6D9A]" />
              <div>
                <div className="text-[11px] text-[#94A3B8]">上一节</div>
                <div className="text-[13.5px] font-medium text-[#0F172A]">
                  {prevSection.code} {prevSection.title}
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextSection ? (
            <button
              type="button"
              onClick={() => onSelectSection(nextSection.id)}
              className="group flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-right transition-colors hover:border-[#4F6D9A] cursor-pointer"
            >
              <div>
                <div className="text-[11px] text-[#94A3B8]">下一节</div>
                <div className="text-[13.5px] font-medium text-[#0F172A]">
                  {nextSection.code} {nextSection.title}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#4F6D9A]" />
            </button>
          ) : (
            <div />
          )}
        </div>
      </footer>
    </article>
  );
};
