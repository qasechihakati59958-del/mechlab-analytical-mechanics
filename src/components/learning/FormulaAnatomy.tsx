import React, { useState } from 'react';
import { FormulaAnatomyData } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';

interface FormulaAnatomyProps {
  data: FormulaAnatomyData;
}

/** 核心公式逐项拆解卡（支持点击/悬停聚焦单个符号项，直对牛顿力学直觉） */
export const FormulaAnatomy: React.FC<FormulaAnatomyProps> = ({ data }) => {
  const [lockedIdx, setLockedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeIdx = lockedIdx ?? hoveredIdx;

  return (
    <div className="my-6 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[13.5px] font-semibold text-[#0F172A]">{data.title}</span>
        <span className="text-[12.5px] text-[#475569]">
          <MathText text={data.oneLineSummary} />
        </span>
      </div>

      <div className="my-3 rounded-lg border border-[#E2E8F0]/90 bg-white px-4 py-2.5 text-center">
        <MathFormula latex={data.fullLatex} display />
      </div>

      {/* 交互符号聚焦胶囊条 */}
      {data.parts.length > 1 && (
        <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="聚焦公式符号项">
          <span className="text-[11.5px] text-[#64748B]">点选聚焦一项：</span>
          {data.parts.map((part, idx) => {
            const isSelected = lockedIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => setLockedIdx((cur) => (cur === idx ? null : idx))}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white font-semibold text-[#0F172A] shadow-2xs'
                    : 'border-[#E2E8F0] bg-white/80 text-[#475569] hover:border-[#CBD5E1] hover:bg-white'
                }`}
                style={isSelected ? { borderColor: part.color } : undefined}
              >
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: part.color }}
                />
                <MathFormula latex={part.latex} />
              </button>
            );
          })}
          {lockedIdx !== null && (
            <button
              type="button"
              onClick={() => setLockedIdx(null)}
              className="text-[11.5px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              全部显示
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {data.parts.map((part, idx) => {
          const isFocused = activeIdx === idx;
          const isDimmed = activeIdx !== null && !isFocused;
          return (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setLockedIdx((cur) => (cur === idx ? null : idx))}
              className={`rounded-lg border bg-white px-3.5 py-2.5 text-left text-[13px] transition-all cursor-pointer ${
                isFocused
                  ? 'shadow-xs'
                  : isDimmed
                    ? 'border-[#E2E8F0]/70 opacity-55 hover:opacity-90'
                    : 'border-[#E2E8F0]/90 hover:border-[#CBD5E1]'
              }`}
              style={
                isFocused
                  ? {
                      borderColor: part.color,
                      boxShadow: `inset 3px 0 0 ${part.color}`,
                    }
                  : { boxShadow: `inset 2px 0 0 ${part.color}55` }
              }
            >
              <div className="flex items-center gap-2">
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: part.color }}
                />
                <span className="font-semibold text-[#0F172A]">
                  <MathFormula latex={part.latex} />
                </span>
                <span className="text-[12px] text-[#64748B]">{part.label}</span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[#334155]">
                <MathText text={part.plainMeaning} />
              </p>
              {part.newtonAnalogy && (
                <div className="mt-1.5 text-[11.5px] font-medium text-[#4F6D9A]">
                  <MathText text={part.newtonAnalogy} />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
