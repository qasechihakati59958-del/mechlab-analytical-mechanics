import React from 'react';
import { FormulaAnatomyData } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';

interface FormulaAnatomyProps {
  data: FormulaAnatomyData;
}

/** 极简核心公式逐项拆解卡（每项一句人话，直对牛顿力学直觉） */
export const FormulaAnatomy: React.FC<FormulaAnatomyProps> = ({ data }) => {
  return (
    <div className="my-6 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[13px] font-semibold text-[#0F172A]">{data.title}</span>
        <span className="text-[12.5px] text-[#475569]">
          <MathText text={data.oneLineSummary} />
        </span>
      </div>

      <div className="my-3 rounded-md border border-[#E2E8F0]/80 bg-white px-4 py-2.5 text-center">
        <MathFormula latex={data.fullLatex} display />
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {data.parts.map((part, idx) => (
          <div
            key={idx}
            className="rounded-md border border-[#E2E8F0]/80 bg-white px-3 py-2.5 text-[13px]"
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
          </div>
        ))}
      </div>
    </div>
  );
};
