import React, { useState } from 'react';
import { FlaskConical, Eye, CheckCircle2 } from 'lucide-react';
import { ExamplePresetPayload, GuidedMissionData } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface GuidedMissionBoxProps {
  mission: GuidedMissionData;
  onApplyPreset: (preset: ExamplePresetPayload) => void;
}

/**
 * 紧贴交互图上方的“手把手实验导学条”
 * 让零基础学习者点击步骤按钮直接驱动下方画布，并用一句简练提示指出观察重点与结论
 */
export const GuidedMissionBox: React.FC<GuidedMissionBoxProps> = ({
  mission,
  onApplyPreset,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [doneSteps, setDoneSteps] = useState<Record<number, boolean>>({});

  const currentStep = mission.steps[activeIdx];

  const triggerStep = (idx: number) => {
    setActiveIdx(idx);
    setDoneSteps((prev) => ({ ...prev, [idx]: true }));
    onApplyPreset(mission.steps[idx].preset);
  };

  return (
    <div className="mt-7 mb-2 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1E3A5F]">
          <FlaskConical className="h-4 w-4 text-[#4F6D9A]" />
          <span>动手看懂（点击步骤自动调好下方参数）</span>
        </div>
        <span className="text-[12px] text-[#64748B]">{mission.goal}</span>
      </div>

      {/* 步骤切换按钮行 */}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {mission.steps.map((step, idx) => {
          const isCurrent = idx === activeIdx;
          const isDone = !!doneSteps[idx];
          return (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => triggerStep(idx)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                isCurrent
                  ? 'border-[#4F6D9A] bg-[#4F6D9A] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#4F6D9A] hover:text-[#0F172A]'
              }`}
            >
              {isDone && !isCurrent ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
              ) : (
                <span className="font-mono text-[11.5px] opacity-85">#{step.stepNumber}</span>
              )}
              <span>{step.actionLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 当前步骤精炼观察提示 + 结论 */}
      {currentStep && (
        <div className="mt-3 grid grid-cols-1 gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[13px] leading-relaxed sm:grid-cols-12">
          <div className="flex items-start gap-2 text-[#1E293B] sm:col-span-7">
            <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
            <div>
              <span className="font-semibold text-[#0F172A]">观察点：</span>
              <MathText text={currentStep.whatToWatch} />
            </div>
          </div>
          <div className="border-t border-[#F1F5F9] pt-2 text-[#0F766E] sm:col-span-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
            <span className="font-semibold">结论：</span>
            <MathText text={currentStep.takeaway} />
          </div>
        </div>
      )}
    </div>
  );
};
