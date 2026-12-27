import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import { QuizQuestion } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface ConceptQuizProps {
  questions: QuizQuestion[];
  onAllCorrect?: () => void;
}

/** 30 秒防踩坑概念自测（每节 2 题，即点即评，解析简练直白） */
export const ConceptQuiz: React.FC<ConceptQuizProps> = ({ questions, onAllCorrect }) => {
  const [selected, setSelected] = useState<Record<string, number>>({});

  const handleChoose = (qId: string, optionIdx: number) => {
    const next = { ...selected, [qId]: optionIdx };
    setSelected(next);
    if (
      onAllCorrect &&
      questions.every((q) => next[q.id] === q.correctIndex)
    ) {
      onAllCorrect();
    }
  };

  return (
    <section className="mt-9 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-5 py-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[#0F172A]">
          <HelpCircle className="h-4 w-4 text-[#4F6D9A]" />
          <span>30 秒直觉检验：看看直觉有没有被悄悄骗到</span>
        </div>
        <span className="font-mono text-[12px] text-[#64748B]">
          已答对 {questions.filter((q) => selected[q.id] === q.correctIndex).length} / {questions.length}
        </span>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const picked = selected[q.id];
          const answered = picked !== undefined;
          const isRight = picked === q.correctIndex;

          return (
            <div key={q.id} className="rounded-md border border-[#E2E8F0] bg-white px-4 py-3.5">
              <div className="text-[14px] font-medium leading-relaxed text-[#0F172A]">
                <span className="mr-1.5 font-mono text-[12.5px] text-[#4F6D9A]">Q{qIdx + 1}.</span>
                <MathText text={q.question} />
              </div>

              <div className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isCorrectOpt = oIdx === q.correctIndex;
                  let style =
                    'border-[#E2E8F0] bg-[#FAFBFD] text-[#334155] hover:border-[#4F6D9A] hover:bg-white';
                  if (answered) {
                    if (isCorrectOpt) {
                      style = 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium';
                    } else if (isPicked && !isCorrectOpt) {
                      style = 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]';
                    } else {
                      style = 'border-[#E2E8F0] bg-white text-[#94A3B8]';
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => handleChoose(q.id, oIdx)}
                      className={`flex items-start gap-2 rounded-md border px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${style}`}
                    >
                      <span className="mt-0.5 font-mono text-[11.5px] opacity-75">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span className="leading-snug">
                        <MathText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div
                  className={`mt-2.5 flex items-start gap-2 rounded px-3 py-2 text-[12.5px] leading-relaxed ${
                    isRight
                      ? 'bg-[#F0FDFA] text-[#0F766E]'
                      : 'bg-[#FFF1F2] text-[#9F1239]'
                  }`}
                >
                  {isRight ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  )}
                  <div>
                    <span className="font-semibold">{isRight ? '答对了：' : '解析：'}</span>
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
