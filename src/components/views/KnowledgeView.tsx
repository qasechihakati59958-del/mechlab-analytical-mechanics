import React from 'react';
import { ArrowLeft, ArrowRight, AlertTriangle, Info } from 'lucide-react';
import { ChapterSection, ExamplePresetPayload, SectionId } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';
import { ExampleCard } from '../interactive/ExampleCard';
import { SectionSimulations } from '../../simulations';

interface KnowledgeViewProps {
  section: ChapterSection;
  allSections: ChapterSection[];
  activePreset: { nonce: number; payload: ExamplePresetPayload } | null;
  onApplyPreset: (preset: ExamplePresetPayload) => void;
  onSelectSection: (sectionId: SectionId, anchorId?: string) => void;
}

/**
 * 右侧主阅读区（最大宽 980px，居中大留白）
 * 节奏排版：章节引言与原书子目 → 精炼原理解说 → 嵌入式交互模型卡片 → 典型例题卡片 → 上下节导航
 */
export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  section,
  allSections,
  activePreset,
  onApplyPreset,
  onSelectSection,
}) => {
  const currentIdx = allSections.findIndex((s) => s.id === section.id);
  const prevSection = currentIdx > 0 ? allSections[currentIdx - 1] : null;
  const nextSection = currentIdx < allSections.length - 1 ? allSections[currentIdx + 1] : null;

  return (
    <article className="mx-auto w-full max-w-[980px] px-5 py-9 sm:px-10 sm:py-11">
      {/* 移动端快速切换章节条 */}
      <div className="mb-6 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {allSections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => onSelectSection(sec.id)}
            className={`shrink-0 rounded-full border px-3 py-1 text-[12px] font-medium cursor-pointer ${
              sec.id === section.id
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569]'
            }`}
          >
            {sec.code} {sec.title}
          </button>
        ))}
      </div>

      {/* 章节页眉 */}
      <header className="mb-8 border-b border-[#E2E8F0] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#4F6D9A]">
          <span className="font-mono font-semibold">{section.code}</span>
          <span className="text-[#CBD5E1]">/</span>
          <span>周衍柏《理论力学教程（第5版）》第五章</span>
        </div>
        <h1 className="mt-2 text-[28px] font-bold tracking-tight text-[#0F172A] sm:text-[31px]">
          {section.code} {section.title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">{section.shortDesc}</p>

        {/* 本节原书子目快链 */}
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

      {/* 精炼原理解说 */}
      <section className="space-y-7">
        {section.principles.map((block) => {
          const anchorSub = section.subsections.find((s) => s.id === block.subsectionId);
          return (
            <div
              key={block.subsectionId}
              id={anchorSub?.anchorId}
              className="scroll-mt-20 space-y-3"
            >
              <h2 className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
                {block.heading}
              </h2>

              <div className="space-y-2.5 text-[15px] leading-[1.85] text-[#1E293B]">
                {block.paragraphs.map((p, idx) => (
                  <p key={idx}>
                    {p.split(/(\*\*[^*]+\*\*)/g).map((seg, sIdx) => {
                      if (seg.startsWith('**') && seg.endsWith('**')) {
                        return (
                          <strong key={sIdx} className="font-semibold text-[#0F172A]">
                            <MathText text={seg.slice(2, -2)} />
                          </strong>
                        );
                      }
                      return <MathText key={sIdx} text={seg} />;
                    })}
                  </p>
                ))}
              </div>

              {block.keyFormula && (
                <div className="my-3.5 rounded-md border border-[#E2E8F0]/90 bg-[#FAFBFD] px-4 py-3 text-center">
                  <MathFormula latex={block.keyFormula} display />
                </div>
              )}

              {block.keyNote && (
                <div
                  className={`mt-3 flex items-start gap-3 rounded-md border px-4 py-3 text-[13.5px] leading-[1.75] ${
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
                    <div className="font-semibold">{block.keyNote.title}</div>
                    <div className="mt-0.5 opacity-95">
                      <MathText text={block.keyNote.body} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* 嵌入式交互模型区 */}
      <section className="mt-2">
        <SectionSimulations sectionId={section.id} activePreset={activePreset} />
      </section>

      {/* 典型例题区 */}
      {section.examples.length > 0 && (
        <section className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold tracking-tight text-[#0F172A]">
              典型例题与参数联动
            </h2>
            <span className="text-[12px] text-[#94A3B8]">
              点击“一键载入”可在上方模型实时复现本题物理工况
            </span>
          </div>
          {section.examples.map((ex) => (
            <ExampleCard key={ex.id} example={ex} onApplyPreset={onApplyPreset} />
          ))}
        </section>
      )}

      {/* 上下节衔接导航 */}
      <footer className="mt-12 flex items-center justify-between border-t border-[#E2E8F0] pt-6">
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
      </footer>
    </article>
  );
};
