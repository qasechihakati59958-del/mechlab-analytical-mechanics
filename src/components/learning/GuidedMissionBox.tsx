import React, { useState } from 'react';
import { FlaskConical, Eye, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { ExamplePresetPayload, GuidedMissionData } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface GuidedMissionBoxProps {
  mission: GuidedMissionData;
  onApplyPreset: (preset: ExamplePresetPayload) => void;
}

/**
 * 紧贴交互图上方的“费曼式先猜后验实验条”
 * 第 1 步先抛出直觉猜测（不提前剧透结论）→ 第 2 步点击驱动画布亲眼观察 → 第 3 步一键揭晓物理真相
 */
export const GuidedMissionBox: React.FC<GuidedMissionBoxProps> = ({
  mission,
  onApplyPreset,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [testedSteps, setTestedSteps] = useState<Record<number, boolean>>({});
  const [revealedSteps, setRevealedSteps] = useState<Record<number, boolean>>({});

  const currentStep = mission.steps[activeIdx];
  const isRevealed = !!revealedSteps[activeIdx];
  const isTested = !!testedSteps[activeIdx];

  const triggerStep = (idx: number) => {
    setActiveIdx(idx);
    setTestedSteps((prev) => ({ ...prev, [idx]: true }));
    onApplyPreset(mission.steps[idx].preset);
  };

  const toggleReveal = (idx: number) => {
    setRevealedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="mt-7 mb-2 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-3.5 sm:px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1E3A5F]">
          <FlaskConical className="h-4 w-4 text-[#4F6D9A]" />
          <span>先猜后验 · 动手做实验</span>
        </div>
        <span className="text-[12px] text-[#64748B]">{mission.goal}</span>
      </div>

      {/* 步骤切换按钮行 */}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {mission.steps.map((step, idx) => {
          const isCurrent = idx === activeIdx;
          const isDone = !!testedSteps[idx];
          return (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => triggerStep(idx)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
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

      {/* 当前步骤：先猜一猜 → 观察提示 → 按需揭晓费曼结论（不再提前剧透！） */}
      {currentStep && (
        <div className="mt-3 space-y-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-3 text-[13px] leading-relaxed">
          {currentStep.predictPrompt && (
            <div className="flex items-start gap-2 rounded bg-[#FFFDF5] border border-[#FDE68A]/70 px-2.5 py-2 text-[#78350F]">
              <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D99B26]" />
              <div>
                <span className="font-semibold text-[#92400E]">先凭直觉猜一下：</span>
                <MathText text={currentStep.predictPrompt} />
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 text-[#1E293B]">
            <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
            <div>
              <span className="font-semibold text-[#0F172A]">
                {isTested ? '盯着画布看这里：' : '点上方按钮后看这里：'}
              </span>
              <MathText text={currentStep.whatToWatch} />
            </div>
          </div>

          <div className="border-t border-[#F1F5F9] pt-2">
            {!isRevealed ? (
              <button
                type="button"
                onClick={() => toggleReveal(activeIdx)}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#0D9488]/35 bg-[#F0FDFA]/70 px-2.5 py-1 text-[12px] font-medium text-[#0F766E] transition-colors hover:bg-[#CCFBF1]/60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>我看完现象了，揭晓背后的物理真相</span>
              </button>
            ) : (
              <div className="flex items-start justify-between gap-2 text-[#0F766E]">
                <div>
                  <span className="font-semibold">物理真相：</span>
                  <MathText text={currentStep.takeaway} />
                </div>
                <button
                  type="button"
                  onClick={() => toggleReveal(activeIdx)}
                  className="shrink-0 text-[11.5px] text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                >
                  收起
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
