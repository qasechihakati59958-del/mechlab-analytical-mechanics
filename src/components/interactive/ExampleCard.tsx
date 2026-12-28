import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, SlidersHorizontal, Check } from 'lucide-react';
import { TextbookExample, ExamplePresetPayload } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface ExampleCardProps {
  example: TextbookExample;
  onApplyPreset?: (preset: ExamplePresetPayload) => void;
}

const TAG_PALETTES = [
  'bg-[#EFF6FF] text-[#3B5998] border-[#DBEAFE]',
  'bg-[#FEF9EC] text-[#A16207] border-[#FDE68A]',
  'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  'bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]',
];

/** 教材风格例题卡片（知识点胶囊 + 渐进逐步提示 + 一键载入本题参数） */
export const ExampleCard: React.FC<ExampleCardProps> = ({ example, onApplyPreset }) => {
  const [revealedSteps, setRevealedSteps] = useState(0);
  const [justLoaded, setJustLoaded] = useState(false);
  const timerRef = useRef<number | null>(null);
  const totalSteps = example.solutionSteps.length;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleLoadPreset = () => {
    if (!example.preset || !onApplyPreset) return;
    onApplyPreset(example.preset);
    setJustLoaded(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJustLoaded(false), 1800);
  };

  return (
    <div className="my-5 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] transition-colors hover:border-[#CBD5E1]">
      <div className="px-4 sm:px-5 py-4">
        {/* 标题与一键载入按钮 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[14.5px] font-semibold text-[#0F172A]">{example.number}</span>
            <span className="text-[14px] font-medium text-[#334155]">
              <MathText text={example.title} />
            </span>
          </div>

          {example.preset && onApplyPreset && (
            <button
              type="button"
              onClick={handleLoadPreset}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition-all cursor-pointer ${
                justLoaded
                  ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#4F6D9A] hover:text-[#4F6D9A]'
              }`}
            >
              {justLoaded ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>已载入上方模型</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{example.preset.label || '一键载入本题参数'}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* 知识点胶囊标签 */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {example.tags.map((tag, idx) => (
            <span
              key={tag}
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${
                TAG_PALETTES[idx % TAG_PALETTES.length]
              }`}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* 题目正文 */}
        <div className="mt-3 text-[14.5px] leading-[1.8] text-[#1E293B]">
          <MathText text={example.statement} />
        </div>

        {/* 渐进式逐步提示 / 一键展开全部 */}
        <div className="mt-3.5 border-t border-[#E2E8F0]/80 pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {revealedSteps < totalSteps && (
                <button
                  type="button"
                  onClick={() => setRevealedSteps((n) => Math.min(totalSteps, n + 1))}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#DBEAFE] bg-white px-2.5 py-1 text-[12.5px] font-medium text-[#2E486E] transition-colors hover:border-[#4F6D9A] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                  <span>
                    {revealedSteps === 0
                      ? '先看第 1 步思路提示'
                      : `再看第 ${revealedSteps + 1} 步（${revealedSteps}/${totalSteps}）`}
                  </span>
                </button>
              )}

              {revealedSteps < totalSteps ? (
                <button
                  type="button"
                  onClick={() => setRevealedSteps(totalSteps)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#64748B] transition-colors hover:text-[#0F172A] cursor-pointer"
                >
                  <span>展开全部解析</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setRevealedSteps(0)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#4F6D9A] transition-colors hover:text-[#0F172A] cursor-pointer"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>收起解析与推导</span>
                </button>
              )}
            </div>

            {revealedSteps > 0 && revealedSteps < totalSteps && (
              <span className="font-mono text-[11.5px] text-[#94A3B8]">
                已展开 {revealedSteps}/{totalSteps} 步
              </span>
            )}
          </div>

          {revealedSteps > 0 && (
            <div className="mt-3 space-y-2.5 rounded-md border border-[#E2E8F0]/80 bg-white px-4 py-3.5 text-[14px] leading-[1.8] text-[#334155]">
              {example.solutionSteps.slice(0, revealedSteps).map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] font-mono text-[11px] font-semibold text-[#475569]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <MathText text={step} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
