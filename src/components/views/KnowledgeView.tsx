import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Info,
  Lightbulb,
  CheckCircle2,
  ClipboardList,
  BookOpenCheck,
  ChevronDown,
  ChevronRight,
  Sigma,
} from 'lucide-react';
import {
  ChapterSection,
  DerivationBox,
  ExamplePresetPayload,
  SectionId,
} from '../../types/curriculum';
import { SECTION_PEDAGOGY } from '../../data/beginnerGuide';
import { MathFormula, MathText } from '../math/MathFormula';
import { ExampleCard } from '../interactive/ExampleCard';
import { FormulaAnatomy } from '../learning/FormulaAnatomy';
import { ConceptQuiz } from '../learning/ConceptQuiz';
import { SingleSimulation } from '../../simulations';

interface KnowledgeViewProps {
  section: ChapterSection;
  allSections: ChapterSection[];
  activePreset: { nonce: number; payload: ExamplePresetPayload } | null;
  completedSections: Record<string, boolean>;
  onToggleComplete: (sectionId: SectionId, forceTrue?: boolean) => void;
  onApplyPreset: (preset: ExamplePresetPayload) => void;
  onSelectSection: (sectionId: SectionId, anchorId?: string) => void;
}

/** 可折叠的教材核心推导卡片（默认收起或展开，步骤编号清晰不挡速览） */
const CollapsibleDerivation: React.FC<{ derivation: DerivationBox }> = ({ derivation }) => {
  const [open, setOpen] = useState(Boolean(derivation.defaultOpen));

  return (
    <div className="my-3 rounded-md border border-[#E2E8F0] bg-[#FAFBFD]">
      <button
        type="button"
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
        <ol className="space-y-2 border-t border-[#E2E8F0] bg-white px-4 py-3 text-[13.5px] leading-[1.8] text-[#334155]">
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
 * 右侧主阅读区（最大宽 980px，居中大留白）
 * 完整覆盖周衍柏第 5 版第五章正则变换前（§5.1–§5.7）全部 23 个子目：
 * 一句话直觉 → 主公式拆解 → 逐子目系统教学（要点/对比表/严格推导/穿插交互实验）→ 做题模板 → 典型例题 → 30 秒自测
 */
export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  section,
  allSections,
  activePreset,
  completedSections,
  onToggleComplete,
  onApplyPreset,
  onSelectSection,
}) => {
  const [beginnerMode, setBeginnerMode] = useState(true);
  const pedagogy = SECTION_PEDAGOGY[section.id];
  const isCompleted = !!completedSections[section.id];

  const currentIdx = allSections.findIndex((s) => s.id === section.id);
  const prevSection = currentIdx > 0 ? allSections[currentIdx - 1] : null;
  const nextSection = currentIdx < allSections.length - 1 ? allSections[currentIdx + 1] : null;

  return (
    <article className="mx-auto w-full max-w-[980px] px-4 py-6 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
      {/* 移动端与平板快速切换章节条 */}
      <div className="no-scrollbar mb-5 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {allSections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => onSelectSection(sec.id)}
            className={`min-h-[34px] shrink-0 rounded-full border px-3 py-1 text-[12px] font-medium cursor-pointer ${
              sec.id === section.id
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            {sec.code} {sec.title}
          </button>
        ))}
      </div>

      {/* 章节页眉 + 模式切换 */}
      <header className="mb-7 border-b border-[#E2E8F0] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#4F6D9A]">
            <span className="font-mono font-semibold">{section.code}</span>
            <span className="text-[#CBD5E1]">/</span>
            <span>周衍柏《理论力学教程（第5版）》第五章</span>
          </div>

          <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px]">
            <button
              type="button"
              onClick={() => setBeginnerMode(true)}
              className={`rounded px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                beginnerMode ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              零基础导学
            </button>
            <button
              type="button"
              onClick={() => setBeginnerMode(false)}
              className={`rounded px-2.5 py-0.5 font-medium transition-colors cursor-pointer ${
                !beginnerMode ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              精简速览
            </button>
          </div>
        </div>

        <h1 className="mt-2 text-[27px] font-bold tracking-tight text-[#0F172A] sm:text-[30px]">
          {section.code} {section.title}
        </h1>

        {/* 零基础一句话直觉定位 */}
        {beginnerMode && pedagogy ? (
          <div className="mt-4 rounded-lg border border-[#FDE68A] bg-[#FFFDF5] px-4 py-3.5 text-[14px] leading-relaxed">
            <div className="flex items-start gap-2.5 text-[#0F172A]">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" />
              <div className="space-y-1.5">
                <p className="font-medium">
                  <span className="mr-1.5 rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[11.5px] font-semibold text-[#92400E]">
                    一句话看懂
                  </span>
                  <MathText text={pedagogy.plainOneLiner} />
                </p>
                <p className="text-[13.5px] text-[#475569]">
                  <strong className="text-[#334155]">直觉类比：</strong>
                  <MathText text={pedagogy.everydayAnalogy} />
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">{section.shortDesc}</p>
        )}

        {/* 本节原书全部子目快链 */}
        <div className="mt-4 flex flex-wrap gap-2">
          {section.subsections.map((sub) => (
            <a
              key={sub.id}
              href={`#${sub.anchorId}`}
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
      {beginnerMode && pedagogy && <FormulaAnatomy data={pedagogy.formulaAnatomy} />}

      {/* 完整教材子目系统教学（含对比表、可折叠严格推导与穿插交互实验） */}
      <section className="space-y-8">
        {section.principles.map((block) => {
          const anchorSub = section.subsections.find((s) => s.id === block.subsectionId);
          return (
            <div
              key={block.subsectionId}
              id={anchorSub?.anchorId}
              className="scroll-mt-20 space-y-3"
            >
              <h2 className="border-l-[3px] border-[#4F6D9A] pl-3 text-[18px] font-semibold tracking-tight text-[#0F172A]">
                {block.heading}
              </h2>

              {/* 正文精炼解说 */}
              <div className="space-y-2 text-[14.5px] leading-[1.82] text-[#1E293B]">
                {block.paragraphs.map((p, idx) => (
                  <p key={idx}>
                    <MathText text={p} />
                  </p>
                ))}
              </div>

              {/* 关键公式框 */}
              {block.keyFormula && (
                <div className="my-3 rounded-md border border-[#E2E8F0]/90 bg-[#FAFBFD] px-4 py-2.5 text-center">
                  <MathFormula latex={block.keyFormula} display />
                </div>
              )}

              {/* 条理化要点清单 */}
              {block.bullets && block.bullets.length > 0 && (
                <ul className="space-y-1.5 pl-1 text-[14px] leading-[1.78] text-[#334155]">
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

              {/* 对比/分类/性质表 */}
              {block.table && (
                <div className="my-3.5 overflow-x-auto rounded-lg border border-[#E2E8F0]">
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

              {/* 可折叠教材核心推导 */}
              {block.derivation && <CollapsibleDerivation derivation={block.derivation} />}

              {/* 关键易错提示 */}
              {block.keyNote && (
                <div
                  className={`mt-2.5 flex items-start gap-2.5 rounded-md border px-4 py-2.5 text-[13px] leading-[1.72] ${
                    block.keyNote.tone === 'warning'
                      ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]'
                      : 'border-[#DBEAFE] bg-[#F8FAFF] text-[#1E3A5F]'
                  }`}
                >
                  {block.keyNote.tone === 'warning' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6D9A]" />
                  )}
                  <div>
                    <span className="font-semibold">{block.keyNote.title}：</span>
                    <MathText text={block.keyNote.body} />
                  </div>
                </div>
              )}

              {/* 穿插渲染对应交互模型与分步导学条 */}
              {block.embedModelId && (
                <SingleSimulation
                  sectionId={section.id}
                  modelId={block.embedModelId}
                  activePreset={activePreset}
                  showGuidedMissions={beginnerMode}
                  onApplyPreset={onApplyPreset}
                />
              )}
            </div>
          );
        })}
      </section>

      {/* 做题万能步骤卡 */}
      {beginnerMode && pedagogy && (
        <section className="my-8 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-5 py-4">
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
          <div className="mt-3 rounded border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-[12.5px] text-[#9F1239]">
            <MathText text={pedagogy.solveTemplate.pitfallWarning} />
          </div>
        </section>
      )}

      {/* 典型例题区 */}
      {section.examples.length > 0 && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16.5px] font-semibold tracking-tight text-[#0F172A]">
              典型例题与手算演练
            </h2>
            <span className="text-[12px] text-[#94A3B8]">
              含解析折叠与模型参数联动
            </span>
          </div>
          {section.examples.map((ex) => (
            <ExampleCard key={ex.id} example={ex} onApplyPreset={onApplyPreset} />
          ))}
        </section>
      )}

      {/* 30 秒防踩坑自测 */}
      {pedagogy && (
        <ConceptQuiz
          key={section.id}
          questions={pedagogy.quizzes}
          onAllCorrect={() => onToggleComplete(section.id, true)}
        />
      )}

      {/* 掌握打卡 + 上下节衔接导航 */}
      <footer className="mt-10 space-y-5 border-t border-[#E2E8F0] pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-3">
          <div className="flex items-center gap-2 text-[13.5px] text-[#334155]">
            <BookOpenCheck className="h-4 w-4 text-[#0D9488]" />
            <span>
              {isCompleted
                ? `你已掌握 ${section.code} ${section.title}，可以进入下一节！`
                : `学完 ${section.code} 全部子目后可手动打卡，或答对上方自测自动点亮进度。`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onToggleComplete(section.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
              isCompleted
                ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0D9488]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isCompleted ? '已掌握 ✓' : '标记本节已掌握'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between">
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
