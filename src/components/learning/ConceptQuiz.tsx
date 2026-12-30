import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, Flame } from 'lucide-react';
import { QuizQuestion, SectionId } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface ConceptQuizProps {
  sectionId: SectionId;
  questions: QuizQuestion[];
  solvedMap?: Record<string, boolean>;
  combo?: number;
  onAnswer?: (sectionId: SectionId, quizId: string, isCorrect: boolean) => void;
  onAllCorrect?: () => void;
}

/** 概念直觉自测（持久化已答对状态 + 锁定已通关选项防刷连击 + 答错自动入错题本） */
export const ConceptQuiz: React.FC<ConceptQuizProps> = ({
  sectionId,
  questions,
  solvedMap = {},
  combo = 0,
  onAnswer,
  onAllCorrect,
}) => {
  const [selected, setSelected] = useState<Record<string, number>>({});

  const handleChoose = (q: QuizQuestion, optionIdx: number) => {
    if (solvedMap[q.id] || selected[q.id] === q.correctIndex) return;
    const isCorrect = optionIdx === q.correctIndex;
    const next = { ...selected, [q.id]: optionIdx };
    setSelected(next);
    onAnswer?.(sectionId, q.id, isCorrect);
    if (
      onAllCorrect &&
      questions.every((item) => next[item.id] === item.correctIndex || solvedMap[item.id])
    ) {
      onAllCorrect();
    }
  };

  const doneCount = questions.filter(
    (q) => Boolean(solvedMap[q.id]) || selected[q.id] === q.correctIndex
  ).length;

  return (
    <section className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-4 sm:px-5 py-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#0F172A]">
          <HelpCircle className="h-4 w-4 text-[#4F6D9A]" />
          <span>核心概念直觉自测（每题占本节掌握度 20%）</span>
        </div>
        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11.5px] font-semibold text-[#B45309]">
              <Flame className="h-3 w-3" /> {combo} 连击
            </span>
          )}
          <span className="font-mono text-[12px] font-medium text-[#0F766E]">
            已通关 {doneCount} / {questions.length}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const wasSolved = Boolean(solvedMap[q.id]);
          const picked = selected[q.id];
          // 持久化已通关状态优先，确保存档导入或错题本清零后立刻同步绿勾
          const effectivePicked = wasSolved ? q.correctIndex : picked;
          const answered = effectivePicked !== undefined;
          const isRight = effectivePicked === q.correctIndex;
          const isLocked = wasSolved || isRight;

          return (
            <div
              key={q.id}
              tabIndex={-1}
              onKeyDown={(e) => {
                const target = e.target as HTMLElement | null;
                if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
                  return;
                }
                if (!isLocked && e.key >= '1' && e.key <= '4') {
                  const idx = Number(e.key) - 1;
                  if (idx < q.options.length) {
                    e.preventDefault();
                    handleChoose(q, idx);
                  }
                }
              }}
              className="rounded-md border border-[#E2E8F0] bg-white px-4 py-3.5 focus:outline-none focus-within:border-[#CBD5E1]"
            >
              <div className="text-[14px] font-medium leading-relaxed text-[#0F172A]">
                <span className="mr-1.5 font-mono text-[12.5px] text-[#4F6D9A]">Q{qIdx + 1}.</span>
                <MathText text={q.question} />
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = effectivePicked === oIdx;
                  const isCorrectOpt = oIdx === q.correctIndex;
                  let style =
                    'border-[#E2E8F0] bg-[#FAFBFD] text-[#334155] hover:border-[#4F6D9A] hover:bg-white cursor-pointer';
                  if (answered) {
                    if (isCorrectOpt) {
                      style = `border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium ${isLocked ? 'cursor-default' : 'cursor-pointer'}`;
                    } else if (isPicked && !isCorrectOpt) {
                      style = 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C] cursor-pointer';
                    } else {
                      style = `border-[#E2E8F0] bg-white text-[#94A3B8] ${isLocked ? 'cursor-default' : 'cursor-pointer'}`;
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isLocked}
                      title={!isLocked ? `点击或按数字键 ${oIdx + 1} 选择` : undefined}
                      onClick={() => handleChoose(q, oIdx)}
                      className={`flex min-h-[42px] items-start gap-2 rounded-md border px-3 py-2 text-left text-[13px] transition-colors ${style}`}
                    >
                      <span className="mt-1 shrink-0 font-mono text-[11.5px] opacity-75">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1.5 leading-relaxed">
                        <MathText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div
                  className={`step-fade-in mt-2.5 flex items-start gap-2 rounded px-3 py-2 text-[12.5px] leading-relaxed ${
                    isRight ? 'bg-[#F0FDFA] text-[#0F766E]' : 'bg-[#FFF1F2] text-[#9F1239]'
                  }`}
                >
                  {isRight ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <div>
                    <span className="font-semibold">
                      {isRight ? '答对了：' : '已自动记入错题本（可直接重选正确答案）· 解析：'}
                    </span>
                    <MathText text={q.explanation} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
