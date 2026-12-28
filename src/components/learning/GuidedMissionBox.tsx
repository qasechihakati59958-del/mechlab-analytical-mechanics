import React, { useState } from 'react';
import {
  FlaskConical,
  Eye,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Trophy,
  Lightbulb,
} from 'lucide-react';
import { ExamplePresetPayload, GuidedMissionData } from '../../types/curriculum';
import { EXPERIMENT_BETS } from '../../data/masteryData';
import { MathText } from '../math/MathFormula';

interface GuidedMissionBoxProps {
  mission: GuidedMissionData;
  onApplyPreset: (preset: ExamplePresetPayload) => void;
  /** 持久化完成的实验押注状态，key: `${modelId}#${stepNumber}` */
  experimentDone?: Record<string, { betPicked?: number; correctBet?: boolean }>;
  onRecordExperimentStep?: (
    modelId: string,
    stepNumber: number,
    betPicked?: number,
    correctBet?: boolean
  ) => void;
}

/**
 * 紧贴交互图上方的“费曼式先下注后验证实验条”（v0.2.0 审校增强版）
 * - 切到未下注步骤时不会提前跑预设剧透现象；点击下注后立刻开跑实验并锁定该步下注
 * - 跳过押注的持久化状态刷新后仍保留物理真相展开
 */
export const GuidedMissionBox: React.FC<GuidedMissionBoxProps> = ({
  mission,
  onApplyPreset,
  experimentDone = {},
  onRecordExperimentStep,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [localPicked, setLocalPicked] = useState<Record<number, number>>({});
  const [localRevealed, setLocalRevealed] = useState<Record<number, boolean>>({});

  const currentStep = mission.steps[activeIdx];
  const stepKey = currentStep ? `${mission.modelId}#${currentStep.stepNumber}` : '';
  const betSpec = stepKey ? EXPERIMENT_BETS[stepKey] : undefined;
  const savedRecord = stepKey ? experimentDone[stepKey] : undefined;

  const pickedBet = savedRecord?.betPicked ?? localPicked[activeIdx];
  const hasBet = pickedBet !== undefined;
  const isCompletedStep = Boolean(savedRecord || hasBet);
  const betIsCorrect = betSpec && hasBet ? pickedBet === betSpec.correctIndex : undefined;
  const isRevealed = Boolean(localRevealed[activeIdx] || hasBet || savedRecord);

  const handleSelectStepTab = (idx: number) => {
    const targetStep = mission.steps[idx];
    const targetKey = `${mission.modelId}#${targetStep.stepNumber}`;
    const alreadyDone = Boolean(experimentDone[targetKey] || localRevealed[idx]);
    const isSameTab = idx === activeIdx;
    setActiveIdx(idx);
    // 已完成的步骤或再次点击当前步骤直接重跑预设；未下注的新步骤先让用户看题下注再跑
    if (alreadyDone || isSameTab || !EXPERIMENT_BETS[targetKey]) {
      onApplyPreset(targetStep.preset);
    }
  };

  const handleSelectBet = (optIdx: number) => {
    if (!currentStep || !betSpec || isCompletedStep) return;
    const isCorrect = optIdx === betSpec.correctIndex;
    setLocalPicked((prev) => ({ ...prev, [activeIdx]: optIdx }));
    setLocalRevealed((prev) => ({ ...prev, [activeIdx]: true }));
    onApplyPreset(currentStep.preset);
    onRecordExperimentStep?.(mission.modelId, currentStep.stepNumber, optIdx, isCorrect);
  };

  const completedCount = mission.steps.filter(
    (st) => Boolean(experimentDone[`${mission.modelId}#${st.stepNumber}`])
  ).length;

  return (
    <div className="mt-7 mb-2 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-3.5 sm:px-4 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1E3A5F]">
          <FlaskConical className="h-4 w-4 text-[#4F6D9A]" />
          <span>先下注 · 再看实验</span>
          <span className="rounded-full bg-white border border-[#DBEAFE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#4F6D9A]">
            已完成 {completedCount}/{mission.steps.length}
          </span>
        </div>
        <span className="text-[12px] text-[#64748B]">{mission.goal}</span>
      </div>

      {/* 步骤切换按钮行 */}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {mission.steps.map((step, idx) => {
          const isCurrent = idx === activeIdx;
          const doneRec = experimentDone[`${mission.modelId}#${step.stepNumber}`];
          return (
            <button
              key={step.stepNumber}
              type="button"
              onClick={() => handleSelectStepTab(idx)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                isCurrent
                  ? 'border-[#4F6D9A] bg-[#4F6D9A] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#4F6D9A] hover:text-[#0F172A]'
              }`}
            >
              {doneRec && !isCurrent ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
              ) : (
                <span className="font-mono text-[11.5px] opacity-85">#{step.stepNumber}</span>
              )}
              <span>{step.actionLabel}</span>
            </button>
          );
        })}
      </div>

      {/* 当前步骤：押注猜结果 → 自动开跑实验 + 观察提示 → 物理真相 */}
      {currentStep && (
        <div className="mt-3 space-y-2.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-3 text-[13px] leading-relaxed">
          {currentStep.predictPrompt && (
            <div className="rounded-md border border-[#FDE68A]/80 bg-[#FFFDF5] px-3 py-2.5">
              <div className="flex items-start gap-2 text-[#78350F]">
                <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D99B26]" />
                <div>
                  <span className="font-semibold text-[#92400E]">先下注猜一下（选完立刻开跑实验）：</span>
                  <MathText text={currentStep.predictPrompt} />
                </div>
              </div>

              {betSpec && (
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {betSpec.options.map((opt, oIdx) => {
                    const isPicked = pickedBet === oIdx;
                    const isRightOpt = oIdx === betSpec.correctIndex;
                    let cls =
                      'border-[#FDE68A] bg-white text-[#334155] hover:border-[#D99B26] hover:bg-[#FEFCE8] cursor-pointer';
                    if (isCompletedStep) {
                      if (isRightOpt) {
                        cls = 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium cursor-default';
                      } else if (isPicked && !isRightOpt) {
                        cls = 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E] cursor-default';
                      } else {
                        cls = 'border-[#E2E8F0] bg-[#FAFBFD] text-[#94A3B8] cursor-default';
                      }
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={isCompletedStep}
                        onClick={() => handleSelectBet(oIdx)}
                        className={`flex min-h-[38px] items-start gap-2 rounded-md border px-3 py-2 text-left text-[12.5px] transition-colors ${cls}`}
                      >
                        <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold opacity-75">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-0.5 leading-relaxed">
                          <MathText text={opt} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {hasBet && (
                <div
                  className={`mt-2 flex items-center gap-1.5 text-[12px] font-semibold ${
                    betIsCorrect ? 'text-[#0F766E]' : 'text-[#B45309]'
                  }`}
                >
                  {betIsCorrect ? (
                    <>
                      <Trophy className="h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                      <span>物理直觉神准！+20 XP — 快看下方画布亲自验证：</span>
                    </>
                  ) : (
                    <>
                      <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[#D99B26]" />
                      <span>反转惊喜！直觉被大自然刷新了（+12 XP）— 盯紧下方画布：</span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-start justify-between gap-2 text-[#1E293B]">
            <div className="flex items-start gap-2">
              <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
              <div>
                <span className="font-semibold text-[#0F172A]">
                  {isRevealed ? '盯着下方画布看这里：' : '点击下注后看这里：'}
                </span>
                <MathText text={currentStep.whatToWatch} />
              </div>
            </div>
            {isRevealed && (
              <button
                type="button"
                onClick={() => onApplyPreset(currentStep.preset)}
                className="shrink-0 rounded border border-[#DBEAFE] bg-[#F8FAFF] px-2 py-0.5 text-[11.5px] font-medium text-[#2E486E] hover:border-[#4F6D9A] cursor-pointer"
              >
                重跑实验
              </button>
            )}
          </div>

          <div className="border-t border-[#F1F5F9] pt-2">
            {!isRevealed ? (
              <button
                type="button"
                onClick={() => {
                  setLocalRevealed((prev) => ({ ...prev, [activeIdx]: true }));
                  onApplyPreset(currentStep.preset);
                  onRecordExperimentStep?.(mission.modelId, currentStep.stepNumber);
                }}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#0D9488]/35 bg-[#F0FDFA]/70 px-2.5 py-1 text-[12px] font-medium text-[#0F766E] transition-colors hover:bg-[#CCFBF1]/60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>跳过押注，直接跑实验并看物理真相</span>
              </button>
            ) : (
              <div className="rounded bg-[#F0FDFA]/65 px-3 py-2 text-[#0F766E]">
                <span className="font-semibold">物理真相：</span>
                <MathText text={currentStep.takeaway} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
