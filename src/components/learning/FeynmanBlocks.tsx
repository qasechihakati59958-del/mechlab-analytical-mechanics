import React, { useState } from 'react';
import {
  Sparkles,
  Lightbulb,
  MessageCircleQuestion,
  ChevronDown,
  ChevronRight,
  Mic,
  Eye,
} from 'lucide-react';
import {
  FeynmanDeepDiveData,
  FeynmanHookData,
  FeynmanTeachBackData,
} from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface FeynmanOpeningPuzzleProps {
  hook: FeynmanHookData;
}

/**
 * 费曼式开场谜题卡片：
 * 不一上来就甩定义和结论，而是先抛出让人坐不住的具体物理现象（不剧透），
 * 点击后逐一正面揭晓上面每一个问题的谜底，再自然引出本节核心概念与下方公式。
 */
export const FeynmanOpeningPuzzle: React.FC<FeynmanOpeningPuzzleProps> = ({
  hook,
}) => {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="mt-4 rounded-lg border border-[#FDE68A] bg-[#FFFDF5] px-4 py-4 text-[14px] leading-relaxed">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded bg-[#FEF3C7] px-2 py-0.5 text-[11.5px] font-semibold text-[#92400E]">
          <Sparkles className="h-3.5 w-3.5 text-[#D99B26]" />
          <span>{hook.badge}</span>
        </span>
        <span className="text-[11.5px] text-[#9A6B0E]">先别急着看公式，先花 3 秒想想</span>
      </div>

      <p className="mt-2.5 text-[15.5px] font-semibold leading-snug text-[#0F172A]">
        <MathText text={hook.question} />
      </p>

      <p className="mt-1.5 text-[13.5px] leading-[1.78] text-[#475569]">
        <MathText text={hook.setup} />
      </p>

      <div className="mt-3">
        {!revealed ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D99B26]/50 bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#92400E] transition-colors hover:bg-[#FEF3C7]/60 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[#D99B26]" />
            <span>我想好了，揭晓谜底与本节主线</span>
          </button>
        ) : (
          <div className="space-y-3 rounded-md border border-[#FDE68A]/80 bg-white px-3.5 py-3 text-[13.5px]">
            <div className="flex items-center justify-between gap-2 border-b border-[#FEF3C7] pb-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F766E]">
                <Lightbulb className="h-3.5 w-3.5 text-[#0D9488]" />
                <span>谜底直解（逐一回答上面的问题）</span>
              </span>
              <button
                type="button"
                onClick={() => setRevealed(false)}
                className="shrink-0 text-[11.5px] text-[#94A3B8] hover:text-[#475569] cursor-pointer"
              >
                收起
              </button>
            </div>

            <div className="space-y-2.5">
              {hook.directAnswers.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="inline-block rounded bg-[#F0FDFA] px-2 py-0.5 text-[11.5px] font-semibold text-[#0F766E]">
                    <MathText text={item.label} />
                  </div>
                  <p className="leading-[1.76] text-[#1E293B]">
                    <MathText text={item.explanation} />
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-[#DBEAFE]/80 bg-[#F8FAFF] px-3 py-2.5 text-[13px] leading-[1.74] text-[#334155]">
              <span className="mr-1.5 inline-block rounded bg-[#E0ECFF] px-1.5 py-0.5 text-[11px] font-semibold text-[#2E486E]">
                引出本节主线
              </span>
              <MathText text={hook.bridgeToSection} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface FeynmanDeepDiveCardProps {
  data: FeynmanDeepDiveData;
}

/**
 * 费曼式诚实追问卡片：
 * 专门回答“聪明学生心里都在嘀咕、但普通教材常常一笔带过”的底层困惑。
 */
export const FeynmanDeepDiveCard: React.FC<FeynmanDeepDiveCardProps> = ({ data }) => {
  const [open, setOpen] = useState(false);

  return (
    <section className="my-7 overflow-hidden rounded-lg border border-[#DBEAFE] bg-[#F8FAFF]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#EFF6FF]/70 cursor-pointer"
      >
        <div className="flex items-start gap-2.5">
          <MessageCircleQuestion className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#4F6D9A]" />
          <div>
            <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[#4F6D9A]">
              费曼式诚实追问 · 别被术语糊弄过去
            </div>
            <div className="mt-0.5 text-[14px] font-semibold leading-snug text-[#0F172A]">
              <MathText text={data.question} />
            </div>
          </div>
        </div>
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#4F6D9A]">
          <span>{open ? '收起' : '听费曼怎么说'}</span>
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-[#DBEAFE] bg-white px-4 py-3.5 text-[13.8px] leading-[1.82] text-[#334155]">
          <MathText text={data.answer} />
        </div>
      )}
    </section>
  );
};

interface FeynmanTeachBackCardProps {
  data: FeynmanTeachBackData;
  checkPoints?: string[];
  completed?: boolean;
  onComplete?: () => void;
}

/**
 * 费曼讲台自检卡片（v0.2.0 升级版）：
 * “凡是我不能用简单的话讲明白的，我就还没有真正理解。”
 * 附带 3 条核心要点自查勾选项，确认讲到位可领 +25 XP 趣味加分（不卡做题掌握度）。
 */
export const FeynmanTeachBackCard: React.FC<FeynmanTeachBackCardProps> = ({
  data,
  checkPoints = [],
  completed = false,
  onComplete,
}) => {
  const [showKey, setShowKey] = useState(completed);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const isKeyOpen = completed || showKey;
  const allChecked =
    completed || checkPoints.length === 0 || checkPoints.every((_, idx) => Boolean(checked[idx]));

  const togglePoint = (idx: number) => {
    if (completed) return;
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section className="rounded-lg border border-[#CCFBF1] bg-[#F0FDFA]/55 px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[#0F766E]">
          <Mic className="h-4 w-4 shrink-0" />
          <span>费曼讲台自检 · 趣味加分挑战</span>
        </div>
        <span className="rounded-full bg-white border border-[#99F6E4] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
          {completed ? '已完成 +25 XP ✓' : '可选加分 +25 XP'}
        </span>
      </div>

      <p className="mt-2 text-[13.8px] leading-relaxed text-[#1E293B]">
        <MathText text={data.prompt} />
      </p>

      <div className="mt-3">
        {!isKeyOpen ? (
          <button
            type="button"
            onClick={() => setShowKey(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#0D9488]/40 bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#0F766E] transition-colors hover:bg-[#CCFBF1]/40 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>我试着讲完了，对照费曼核心要点自查</span>
          </button>
        ) : (
          <div className="space-y-3 rounded-md border border-[#99F6E4] bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-[#334155]">
            <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#0F766E]">
              <span>核心讲法参考（意思到位即可勾选下方要点）</span>
              {!completed && (
                <button
                  type="button"
                  onClick={() => setShowKey(false)}
                  className="font-normal text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                >
                  收起
                </button>
              )}
            </div>
            <MathText text={data.keyInsight} />

            {checkPoints.length > 0 && (
              <div className="space-y-1.5 border-t border-[#F1F5F9] pt-2.5">
                <div className="text-[12px] font-medium text-[#64748B]">
                  勾选你刚才口头/心里讲清楚的要点：
                </div>
                {checkPoints.map((pt, idx) => {
                  const isOn = completed || Boolean(checked[idx]);
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-2 rounded border px-2.5 py-2 text-[12.5px] transition-colors ${
                        completed ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        isOn
                          ? 'border-[#0D9488]/50 bg-[#F0FDFA] text-[#0F766E]'
                          : 'border-[#E2E8F0] bg-[#FAFBFD] text-[#475569]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isOn}
                        disabled={completed}
                        onChange={() => togglePoint(idx)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#0D9488]"
                      />
                      <span>
                        <MathText text={pt} />
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {onComplete && !completed && (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={!allChecked}
                  onClick={onComplete}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
                    allChecked
                      ? 'bg-[#0D9488] text-white hover:bg-[#0F766E] cursor-pointer'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                >
                  <span>确认讲明白了，领取 +25 XP</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
