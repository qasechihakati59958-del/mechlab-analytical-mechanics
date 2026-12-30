import React, { useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  Sparkles,
  PenTool,
} from 'lucide-react';
import { GuidedDrill } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface GuidedDrillCardProps {
  drill: GuidedDrill;
  /** 本套练兵哪些单步已完成：key `${drill.id}#${stepIdx}` */
  solvedStepsMap: Record<string, boolean>;
  isDrillCompleted: boolean;
  onStepAttempt: (stepIdx: number, isCorrect: boolean, suppressSound?: boolean) => void;
  onDrillComplete: () => void;
}

/**
 * 期末高频分步交互手算微练兵卡片（3 步拆解，触屏友好）
 * - 必须全部 3 步均答对才算整套通关（禁止跳步作弊）
 * - 支持真正完整的“重练”模式（可完整重做第 1→2→3 步）
 * - 实时同步外部存档导入状态
 */
export const GuidedDrillCard: React.FC<GuidedDrillCardProps> = ({
  drill,
  solvedStepsMap,
  isDrillCompleted,
  onStepAttempt,
  onDrillComplete,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [pickedWrongIdx, setPickedWrongIdx] = useState<number | null>(null);
  const [isRepracticing, setIsRepracticing] = useState(false);
  const [localSolved, setLocalSolved] = useState<Record<number, boolean>>({});
  const [finishedBanner, setFinishedBanner] = useState(false);

  const step = drill.steps[stepIdx];
  const totalSteps = drill.steps.length;

  const isStepSolved = (idx: number) =>
    isRepracticing
      ? Boolean(localSolved[idx])
      : Boolean(isDrillCompleted || solvedStepsMap[`${drill.id}#${idx}`] || localSolved[idx]);

  const solvedCurrent = isStepSolved(stepIdx);
  const firstUnsolvedIdx = drill.steps.findIndex((_, idx) => !isStepSolved(idx));

  const goToStep = (nextIdx: number) => {
    setStepIdx(nextIdx);
    setPickedWrongIdx(null);
    setFinishedBanner(false);
  };

  const handleChoice = (choiceIdx: number) => {
    if (solvedCurrent) return;
    if (choiceIdx === step.correctIndex) {
      setPickedWrongIdx(null);
      const nextLocal = { ...localSolved, [stepIdx]: true };
      setLocalSolved(nextLocal);

      const allNowSolved = drill.steps.every((_, idx) =>
        isRepracticing
          ? Boolean(nextLocal[idx])
          : Boolean(idx === stepIdx || isDrillCompleted || solvedStepsMap[`${drill.id}#${idx}`] || nextLocal[idx])
      );

      // 最后一步通关时由 onDrillComplete 播放里程碑和弦，避免与单步提示音同时重叠
      onStepAttempt(stepIdx, true, allNowSolved);

      if (allNowSolved) {
        onDrillComplete();
        setFinishedBanner(true);
        setIsRepracticing(false);
      }
    } else {
      setPickedWrongIdx(choiceIdx);
      onStepAttempt(stepIdx, false);
    }
  };

  const handleRestart = () => {
    setIsRepracticing(true);
    setLocalSolved({});
    setStepIdx(0);
    setPickedWrongIdx(null);
    setFinishedBanner(false);
  };

  const diffTone =
    drill.difficulty === '基础'
      ? 'bg-[#F0FDFA] text-[#0F766E] border-[#CCFBF1]'
      : drill.difficulty === '进阶'
        ? 'bg-[#EFF6FF] text-[#2E486E] border-[#DBEAFE]'
        : 'bg-[#FEF9EC] text-[#A16207] border-[#FDE68A]';

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (!solvedCurrent && e.key >= '1' && e.key <= '4') {
      const idx = Number(e.key) - 1;
      if (idx < step.choices.length) {
        e.preventDefault();
        handleChoice(idx);
      }
    } else if (solvedCurrent && e.key === 'Enter') {
      if (stepIdx < totalSteps - 1) {
        e.preventDefault();
        goToStep(stepIdx + 1);
      } else if (firstUnsolvedIdx !== -1) {
        e.preventDefault();
        goToStep(firstUnsolvedIdx);
      }
    }
  };

  return (
    <div
      tabIndex={-1}
      onKeyDown={handleCardKeyDown}
      className="rounded-lg border border-[#E2E8F0] bg-white overflow-hidden focus:outline-none focus-within:border-[#CBD5E1]"
    >
      {/* 卡片顶栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] bg-[#FAFBFD] px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <PenTool className="h-4 w-4 shrink-0 text-[#4F6D9A]" />
            <h3 className="text-[14.5px] font-semibold text-[#0F172A]">{drill.title}</h3>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${diffTone}`}>
              {drill.difficulty}
            </span>
            {isDrillCompleted && !isRepracticing && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                <CheckCircle2 className="h-3 w-3" /> 已通关
              </span>
            )}
            {isRepracticing && (
              <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2E486E]">
                重练模式
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[12.5px] text-[#64748B]">{drill.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11.5px] font-semibold tabular-nums text-[#D99B26]">
            +{drill.rewardXp} XP
          </span>
          <button
            type="button"
            onClick={handleRestart}
            title="从第 1 步完整重新演练本题"
            className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2 py-1 text-[11.5px] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>重练</span>
          </button>
        </div>
      </div>

      {/* 步骤进度指示器 */}
      <div className="flex items-center gap-1.5 border-b border-[#F1F5F9] px-4 py-2 bg-white">
        {drill.steps.map((_, idx) => {
          const done = isStepSolved(idx);
          const isCurrent = idx === stepIdx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => goToStep(idx)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-[#0F172A] text-white'
                  : done
                    ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]'
                    : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#F1F5F9]'
              }`}
            >
              {done && !isCurrent && <CheckCircle2 className="h-3 w-3" />}
              <span>第 {idx + 1} 步</span>
            </button>
          );
        })}
      </div>

      {/* 当前微步题目与触控选项 */}
      <div className="px-4 py-4 space-y-3">
        <div className="text-[14px] font-medium leading-[1.75] text-[#0F172A]">
          <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EFF6FF] font-mono text-[11px] font-semibold text-[#4F6D9A]">
            {stepIdx + 1}
          </span>
          <MathText text={step.prompt} />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {step.choices.map((choice, cIdx) => {
            const isCorrectOpt = cIdx === step.correctIndex;
            const isWrongTry = pickedWrongIdx === cIdx;
            let style =
              'border-[#E2E8F0] bg-[#FAFBFD] text-[#1E293B] hover:border-[#4F6D9A] hover:bg-white cursor-pointer';
            if (solvedCurrent) {
              style = isCorrectOpt
                ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium cursor-default'
                : 'border-[#E2E8F0] bg-white text-[#94A3B8] cursor-default';
            } else if (isWrongTry) {
              style = 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C] cursor-pointer';
            }

            return (
              <button
                key={cIdx}
                type="button"
                disabled={solvedCurrent}
                title={!solvedCurrent ? `点击或按数字键 ${cIdx + 1} 选择` : undefined}
                onClick={() => handleChoice(cIdx)}
                className={`flex min-h-[44px] items-start gap-2 rounded-md border px-3 py-2 text-left text-[13px] transition-colors ${style}`}
              >
                <span className="mt-1 shrink-0 font-mono text-[11.5px] opacity-75">
                  {String.fromCharCode(65 + cIdx)}.
                </span>
                <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1.5 leading-relaxed">
                  <MathText text={choice} />
                </span>
              </button>
            );
          })}
        </div>

        {/* 答错先给费曼思路提示，不直接剧透答案 */}
        {pickedWrongIdx !== null && !solvedCurrent && (
          <div className="step-fade-in flex items-start gap-2 rounded-md border border-[#FDE68A] bg-[#FFFDF5] px-3 py-2.5 text-[12.8px] leading-relaxed text-[#92400E]">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" />
            <div>
              <span className="font-semibold">费曼思路提示（再试一次）：</span>
              <MathText text={step.hint} />
            </div>
          </div>
        )}

        {/* 答对展示解析 + 引导下一步或补完未做步骤 */}
        {solvedCurrent && (
          <div className="step-fade-in rounded-md border border-[#CCFBF1] bg-[#F0FDFA]/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#0F766E]">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <span className="font-semibold">推导正确！</span>
                <MathText text={step.explanation} />
              </div>
            </div>

            {stepIdx < totalSteps - 1 ? (
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(stepIdx + 1)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                >
                  <span>进入第 {stepIdx + 2} 步</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : firstUnsolvedIdx !== -1 ? (
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(firstUnsolvedIdx)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#4F6D9A] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#2E486E] cursor-pointer"
                >
                  <span>补完第 {firstUnsolvedIdx + 1} 步以通关本题</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              finishedBanner && (
                <div className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-[#0F766E]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D99B26]" />
                  <span>整套手算微练兵已全部通关！已自动计入本节期末掌握度。</span>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};
