import React, { useState } from 'react';
import {
  FlaskConical,
  Eye,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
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
 * 紧贴交互图上方的“费曼式先下注后验证实验条”：
 * - 未下注步骤不提前剧透现象；点击下注后立刻开跑实验并锁定该步下注
 * - 全部步骤已完成且再次回到本节时自动收起为单行清爽条，随时可一键展开重温
 */
export const GuidedMissionBox: React.FC<GuidedMissionBoxProps> = ({
  mission,
  onApplyPreset,
  experimentDone = {},
  onRecordExperimentStep,
}) => {
  const initialAllDone =
    mission.steps.length > 0 &&
    mission.steps.every((st) => Boolean(experimentDone[`${mission.modelId}#${st.stepNumber}`]));

  const [collapsed, setCollapsed] = useState<boolean>(initialAllDone);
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

  const completedCount = mission.steps.filter((st) =>
    Boolean(experimentDone[`${mission.modelId}#${st.stepNumber}`])
  ).length;
  const allCompleted = completedCount >= mission.steps.length && mission.steps.length > 0;

  return (
    <div className="mt-6 mb-2 overflow-hidden rounded-xl border border-[#DBEAFE] bg-[#F8FAFF]">
      {/* 紧凑单行顶栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4">
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
        >
          <FlaskConical className="h-4 w-4 shrink-0 text-[#4F6D9A]" />
          <span className="text-[13px] font-semibold text-[#1E3A5F]">先下注 · 再看实验</span>
          {/* 步骤完成进度点 */}
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            {mission.steps.map((st) => {
              const done = Boolean(experimentDone[`${mission.modelId}#${st.stepNumber}`]);
              return (
                <span
                  key={st.stepNumber}
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    done ? 'bg-[#0D9488]' : 'bg-[#CBD5E1]'
                  }`}
                />
              );
            })}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
              allCompleted
                ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#DBEAFE] bg-white text-[#4F6D9A]'
            }`}
          >
            {completedCount}/{mission.steps.length}
          </span>
          {!collapsed && (
            <span className="hidden truncate text-[12px] text-[#64748B] md:inline">
              · {mission.goal}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] font-medium text-[#4F6D9A] hover:bg-[#EFF6FF] cursor-pointer"
        >
          <span>{collapsed ? '展开实验引导' : '收起'}</span>
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="step-fade-in border-t border-[#DBEAFE]/80 px-3.5 pb-3.5 pt-2.5 sm:px-4">
          <p className="mb-2 text-[12px] text-[#64748B] md:hidden">{mission.goal}</p>

          {/* 步骤切换按钮行 */}
          <div className="flex flex-wrap gap-1.5">
            {mission.steps.map((step, idx) => {
              const isCurrent = idx === activeIdx;
              const doneRec = experimentDone[`${mission.modelId}#${step.stepNumber}`];
              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => handleSelectStepTab(idx)}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#4F6D9A] bg-[#4F6D9A] text-white'
                      : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#4F6D9A] hover:text-[#0F172A]'
                  }`}
                >
                  {doneRec && !isCurrent ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                  ) : (
                    <span className="font-mono text-[11px] opacity-85">#{step.stepNumber}</span>
                  )}
                  <span>{step.actionLabel}</span>
                </button>
              );
            })}
          </div>

          {/* 当前步骤：押注猜结果 → 自动开跑实验 + 观察提示 → 物理真相 */}
          {currentStep && (
            <div
              key={`${mission.modelId}-${currentStep.stepNumber}`}
              className="step-fade-in mt-2.5 space-y-2.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-3 text-[13px] leading-relaxed"
            >
              {currentStep.predictPrompt && (
                <div className="rounded-md border-l-2 border-[#D99B26] bg-[#FFFDF5] px-3 py-2.5">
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
                            <span className="mt-1 shrink-0 font-mono text-[11px] font-semibold opacity-75">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1 leading-relaxed">
                              <MathText text={opt} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {hasBet && (
                    <div
                      className={`step-fade-in mt-2 flex items-center gap-1.5 text-[12px] font-semibold ${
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
                  <div className="step-fade-in rounded-md border-l-2 border-[#0D9488] bg-[#F0FDFA]/70 px-3 py-2 text-[#0F766E]">
                    <span className="font-semibold">物理真相：</span>
                    <MathText text={currentStep.takeaway} />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
