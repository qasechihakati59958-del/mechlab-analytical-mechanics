import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Eye,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Sparkles,
  Target,
} from 'lucide-react';
import { ExamProblem } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface ExamProblemCardProps {
  problem: ExamProblem;
  isMastered: boolean;
  checkSolved: Record<string, boolean>;
  defaultOpen?: boolean;
  nextProblemCode?: string;
  onGoNextProblem?: () => void;
  onToggleMastered: (problemId: string) => void;
  onAnswerCheckStep: (
    problemId: string,
    stepIdx: number,
    isCorrect: boolean,
    totalSteps: number
  ) => void;
  onJumpToSim?: (sim: NonNullable<ExamProblem['linkedSim']>) => void;
}

/**
 * 期末原题精刷交互卡片（v0.3.1 强引导版）：
 * - 干净清爽呈现标准满分推导与考场防扣分红线
 * - 双模式无缝衔接：逐步防剧透推演 → 一键跳转原题拆步自测 → 全对自动打卡并引导进入下一题
 */
export const ExamProblemCard: React.FC<ExamProblemCardProps> = ({
  problem,
  isMastered,
  checkSolved,
  defaultOpen = false,
  nextProblemCode,
  onGoNextProblem,
  onToggleMastered,
  onAnswerCheckStep,
  onJumpToSim,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [mode, setMode] = useState<'steps' | 'check'>('steps');
  const [revealedCount, setRevealedCount] = useState(0);
  const [hintOpenIdx, setHintOpenIdx] = useState<number | null>(null);
  const [checkIdx, setCheckIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [wrongHint, setWrongHint] = useState(false);

  useEffect(() => {
    if (defaultOpen) setOpen(true);
  }, [defaultOpen]);

  const solvedStepsCount = problem.checkSteps.filter((_, i) =>
    Boolean(checkSolved[`${problem.id}#${i}`])
  ).length;
  const totalCheckSteps = problem.checkSteps.length;
  const allChecksSolved = totalCheckSteps > 0 && solvedStepsCount >= totalCheckSteps;

  const curCheck = problem.checkSteps[checkIdx];
  const curCheckSolved = Boolean(checkSolved[`${problem.id}#${checkIdx}`]);

  const handlePickCheck = (cIdx: number) => {
    if (!curCheck || curCheckSolved) return;
    const ok = cIdx === curCheck.correctIndex;
    setPickedChoice(cIdx);
    setWrongHint(!ok);
    onAnswerCheckStep(problem.id, checkIdx, ok, totalCheckSteps);
  };

  const priorityBadgeCls =
    problem.priority === '压轴拉分'
      ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
      : problem.priority === '高频大题'
        ? 'border-[#DBEAFE] bg-[#EFF6FF] text-[#1E3A5F]'
        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]';

  return (
    <article
      id={`exam-card-${problem.id}`}
      className={`scroll-mt-20 overflow-hidden rounded-xl border transition-colors ${
        isMastered
          ? 'border-[#99F6E4] bg-[#F0FDFA]/25'
          : open
            ? 'border-[#93C5FD] bg-white shadow-xs'
            : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
      }`}
    >
      {/* 折叠标题头 */}
      <div className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-2.5 text-left cursor-pointer"
        >
          <span className="mt-1 shrink-0 text-[#64748B]">
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                {problem.code}
              </span>
              <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${priorityBadgeCls}`}>
                {problem.priority}
              </span>
              <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#475569]">
                {problem.sectionLabel}
              </span>
              {totalCheckSteps > 0 && (
                <span className="font-mono text-[11px] text-[#64748B]">
                  自测 {solvedStepsCount}/{totalCheckSteps}
                </span>
              )}
              {!open && !isMastered && (
                <span className="text-[11px] font-medium text-[#4F6D9A]">
                  · 点击展开学习
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-[#0F172A]">
              {problem.title}
            </h3>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2 pl-6 sm:pl-2">
          <button
            type="button"
            aria-pressed={isMastered}
            onClick={() => onToggleMastered(problem.id)}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
              isMastered
                ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0D9488] hover:text-[#0F766E]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{isMastered ? '已会手推 ✓' : '标记已会'}</span>
          </button>
        </div>
      </div>

      {/* 展开主体 */}
      {open && (
        <div className="space-y-4 border-t border-[#E2E8F0] bg-[#FAFBFD]/60 px-4 py-4">
          {/* 原题干 */}
          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-[14px] leading-[1.82] text-[#0F172A]">
            <div className="mb-1 text-[11.5px] font-semibold uppercase tracking-wider text-[#4F6D9A]">
              期末原题题干
            </div>
            <MathText text={problem.statement} />
          </div>

          {/* 费曼一眼抓题眼 */}
          <div className="flex items-start gap-2.5 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#1E3A5F]">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6D9A]" />
            <div className="min-w-0 flex-1 overflow-x-auto">
              <span className="font-semibold">① 费曼一秒抓题眼：</span>
              <MathText text={problem.feynmanIntuition} />
            </div>
          </div>

          {/* 内部模式切换：逐步满分推演 vs 原题拆步自测 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="原题学习模式"
              className="flex max-w-full flex-wrap rounded-lg border border-[#E2E8F0] bg-white p-0.5 text-[12.5px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'steps'}
                onClick={() => setMode('steps')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                  mode === 'steps' ? 'bg-[#0F172A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>② 逐步满分推演（{problem.steps.length} 步）</span>
              </button>
              {totalCheckSteps > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'check'}
                  onClick={() => setMode('check')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                    mode === 'check' ? 'bg-[#0F172A] text-white' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Target className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    ③ 原题拆步自测 ({solvedStepsCount}/{totalCheckSteps})
                  </span>
                </button>
              )}
            </div>

            {problem.linkedSim && onJumpToSim && (
              <button
                type="button"
                onClick={() => onJumpToSim(problem.linkedSim!)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#DBEAFE] bg-white px-3 py-1 text-[12px] font-medium text-[#2E486E] hover:border-[#4F6D9A] hover:bg-[#F8FAFF] cursor-pointer"
              >
                <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
                <span>{problem.linkedSim.label}</span>
              </button>
            )}
          </div>

          {/* 模式 A：逐步防剧透推演 */}
          {mode === 'steps' && (
            <div className="space-y-2.5">
              {revealedCount === 0 && (
                <p className="text-[12.2px] text-[#64748B]">
                  💡 先自己在草稿纸或心里想一下第 1 步怎么起手；卡壳再点「思路提示」，想好了点「展开第 1 步推导」核对：
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {revealedCount < problem.steps.length ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={hintOpenIdx === revealedCount}
                      onClick={() =>
                        setHintOpenIdx((cur) => (cur === revealedCount ? null : revealedCount))
                      }
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#FDE68A] bg-[#FFFDF5] px-3 py-1 text-[12.5px] font-medium text-[#92400E] hover:bg-[#FEF3C7]/60 cursor-pointer"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-[#D99B26]" />
                      <span>先看第 {revealedCount + 1} 步思路提示</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevealedCount((c) => Math.min(problem.steps.length, c + 1));
                        setHintOpenIdx(null);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#4F6D9A] px-3 py-1 text-[12.5px] font-medium text-white hover:bg-[#3B557D] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>展开第 {revealedCount + 1} 步推导</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRevealedCount(problem.steps.length);
                        setHintOpenIdx(null);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] text-[#475569] hover:border-[#4F6D9A] cursor-pointer"
                    >
                      全部展开
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealedCount(0);
                      setHintOpenIdx(null);
                    }}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] text-[#475569] hover:border-[#4F6D9A] cursor-pointer"
                  >
                    收起步骤（再自己默推一遍）
                  </button>
                )}
              </div>

              {hintOpenIdx !== null && problem.steps[hintOpenIdx] && (
                <div className="flex items-start gap-2 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12.8px] leading-relaxed text-[#78350F]">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" />
                  <div className="min-w-0 flex-1 overflow-x-auto">
                    <strong>
                      <MathText text={problem.steps[hintOpenIdx].label} /> · 思路提示：
                    </strong>
                    <MathText text={problem.steps[hintOpenIdx].hint} />
                  </div>
                </div>
              )}

              {revealedCount > 0 && (
                <div className="space-y-2.5">
                  {problem.steps.slice(0, revealedCount).map((st, idx) => (
                    <div
                      key={idx}
                      className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-[13.5px] leading-[1.82] text-[#1E293B]"
                    >
                      <div className="mb-1 text-[12.5px] font-semibold text-[#2E486E]">
                        <MathText text={st.label} />
                      </div>
                      <div className="whitespace-pre-line">
                        <MathText text={st.derivation} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {revealedCount >= problem.steps.length && (
                <>
                  <div className="overflow-x-auto rounded-lg border border-[#99F6E4] bg-[#F0FDFA] px-4 py-3 text-[13.5px] leading-relaxed text-[#0F766E]">
                    <div className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>考场标准结论</span>
                    </div>
                    <MathText text={problem.finalAnswer} />
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-[#FDE68A] bg-[#FFFDF5] px-4 py-2.5 text-[12.8px] leading-relaxed text-[#78350F]">
                    <strong>考场防扣分红线：</strong>
                    <MathText text={problem.examChecklist} />
                  </div>

                  {/* 看完推导后的明确下一步引导 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-3.5 py-2.5">
                    <span className="text-[12.5px] text-[#334155]">
                      {allChecksSolved
                        ? '✓ 本题自测已全部通过，继续刷下一题保持手感！'
                        : '👉 推导看懂了吗？做 1–2 道拆步小自测检验一下，全对自动打卡 ✓'}
                    </span>
                    {!allChecksSolved && totalCheckSteps > 0 ? (
                      <button
                        type="button"
                        onClick={() => setMode('check')}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md bg-[#0F766E] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#115E59] cursor-pointer"
                      >
                        <Target className="h-3.5 w-3.5" />
                        <span>去做本原题拆步自测</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : onGoNextProblem ? (
                      <button
                        type="button"
                        onClick={onGoNextProblem}
                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                      >
                        <span>{nextProblemCode ? `继续下一题（${nextProblemCode}）` : '继续下一题'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 模式 B：原题拆步自测 */}
          {mode === 'check' && curCheck && (
            <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-4">
              {totalCheckSteps > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {problem.checkSteps.map((_, idx) => {
                    const done = Boolean(checkSolved[`${problem.id}#${idx}`]);
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-current={idx === checkIdx ? 'step' : undefined}
                        onClick={() => {
                          setCheckIdx(idx);
                          setPickedChoice(null);
                          setWrongHint(false);
                        }}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                          idx === checkIdx
                            ? 'border-[#0F172A] bg-[#0F172A] text-white'
                            : done
                              ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                              : 'border-[#E2E8F0] bg-[#FAFBFD] text-[#475569]'
                        }`}
                      >
                        <span>自测 {idx + 1}</span>
                        {done && <CheckCircle2 className="h-3 w-3" />}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="overflow-x-auto overflow-y-hidden py-1 text-[14px] font-medium leading-relaxed text-[#0F172A]">
                <MathText text={curCheck.prompt} />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {curCheck.choices.map((ch, cIdx) => {
                  const isCorrectOpt = cIdx === curCheck.correctIndex;
                  const isPicked = pickedChoice === cIdx;
                  let cls =
                    'border-[#E2E8F0] bg-[#FAFBFD] text-[#334155] hover:border-[#4F6D9A] hover:bg-[#F8FAFF] cursor-pointer';
                  if (curCheckSolved) {
                    if (isCorrectOpt) {
                      cls = 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium cursor-default';
                    } else {
                      cls = 'border-[#E2E8F0] bg-[#FAFBFD] text-[#94A3B8] cursor-default';
                    }
                  } else if (isPicked && !isCorrectOpt) {
                    cls = 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] cursor-pointer';
                  }

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={curCheckSolved}
                      onClick={() => handlePickCheck(cIdx)}
                      className={`flex min-h-[42px] items-start gap-2 rounded-md border px-3 py-2 text-left text-[13px] transition-colors ${cls}`}
                    >
                      <span className="mt-1 shrink-0 font-mono text-[11.5px] opacity-75">
                        {String.fromCharCode(65 + cIdx)}.
                      </span>
                      <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1.5 leading-relaxed">
                        <MathText text={ch} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {wrongHint && !curCheckSolved && (
                <div
                  role="status"
                  aria-live="polite"
                  className="overflow-x-auto overflow-y-hidden rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2.5 text-[12.5px] leading-relaxed text-[#92400E]"
                >
                  <strong>提示：</strong>
                  <MathText text={curCheck.hint} />
                </div>
              )}

              {curCheckSolved && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#99F6E4] bg-[#F0FDFA] px-3.5 py-2.5 text-[12.8px] leading-relaxed text-[#0F766E]"
                >
                  <div className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-0.5">
                    <strong>✓ 正确！</strong>
                    <MathText text={curCheck.explanation} />
                  </div>
                  {checkIdx < totalCheckSteps - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCheckIdx((i) => i + 1);
                        setPickedChoice(null);
                        setWrongHint(false);
                      }}
                      className="shrink-0 rounded-md bg-[#0F766E] px-3 py-1 text-[12px] font-medium text-white hover:bg-[#115E59] cursor-pointer"
                    >
                      下一小题 →
                    </button>
                  ) : allChecksSolved && onGoNextProblem ? (
                    <button
                      type="button"
                      onClick={onGoNextProblem}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#0F172A] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                    >
                      <span>{nextProblemCode ? `已掌握！下一题 (${nextProblemCode})` : '已掌握！继续下一题'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default ExamProblemCard;
