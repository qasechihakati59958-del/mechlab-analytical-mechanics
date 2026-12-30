import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FlaskConical,
  Play,
  Quote,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { CHAPTER_ROADMAP, MATH_REFRESHER } from '../../data/beginnerGuide';
import {
  EXAM_PROBLEMS,
  HW_SETS_META,
  getExamProblemsBySection,
} from '../../data/examProblems';
import { SectionMasteryBreakdown } from '../../hooks/useMasteryStore';
import { HwSetId, SectionId } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';
import { ArenaTab, ExamFilter } from './MasteryArenaView';
import { ExamLabTab } from '../../simulations/ExamOriginalsLab';

interface StartHereViewProps {
  sectionBreakdowns: Record<SectionId, SectionMasteryBreakdown>;
  overallPercent: number;
  masteredCount: number;
  examMastered: Record<string, boolean>;
  examMasteredCount: number;
  examTotalCount: number;
  examOverallPercent: number;
  hwSetStats: Record<HwSetId, { done: number; total: number }>;
  rankTitle: string;
  dueCount: number;
  onStartSection: (sectionId: SectionId) => void;
  onOpenGuide?: () => void;
  onOpenArena: (opts?: {
    sectionId?: SectionId;
    tab?: ArenaTab;
    hwFilter?: ExamFilter;
    labTab?: ExamLabTab;
    focusProblemId?: string;
  }) => void;
}

/**
 * 首页指引（轻盈聚焦版）：
 * - 首屏动态行动卡直指下一道未掌握原题
 * - 6 次作业 28 题进度一目了然
 * - 黑板符号扫盲默认对新手展开、开刷后自动收起，含易错避坑提示
 */
export const StartHereView: React.FC<StartHereViewProps> = ({
  sectionBreakdowns,
  overallPercent,
  masteredCount,
  examMastered,
  examMasteredCount,
  examTotalCount,
  examOverallPercent,
  hwSetStats,
  rankTitle,
  dueCount,
  onStartSection,
  onOpenArena,
}) => {
  const [refresherOpen, setRefresherOpen] = useState(examMasteredCount === 0);

  const nextProblem = EXAM_PROBLEMS.find((p) => !examMastered[p.id]) ?? null;

  return (
    <div className="mx-auto max-w-[980px] px-4 py-7 sm:px-8 sm:py-9 lg:px-10">
      {/* 顶部：「下一步直接点这里」动态行动向导卡 */}
      <header className="rounded-2xl border border-[#DBEAFE] bg-gradient-to-b from-[#F8FAFF] to-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#4F6D9A]">
          <Compass className="h-3.5 w-3.5 shrink-0" />
          <span>理论力学期末原题学习向导</span>
          <span className="rounded-full border border-[#DBEAFE] bg-white px-2 py-0.5 text-[11px] font-medium text-[#2E486E]">
            {rankTitle}
          </span>
        </div>

        <h1 className="mt-2.5 flex items-center gap-2 text-[22px] sm:text-[26px] font-bold tracking-tight text-[#0F172A]">
          {!nextProblem && <Trophy className="h-6 w-6 shrink-0 text-[#D99B26]" />}
          <span>
            {examMasteredCount === 0
              ? '跟着作业顺序走，轻松拿下 6 次作业全部 28 道期末原题'
              : nextProblem
                ? `已完成 ${examMasteredCount}/${examTotalCount} 题，继续攻克下一道原题`
                : '全部 28 道期末原题已掌握，随时模拟抽考稳稳上场'}
          </span>
        </h1>

        <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
          {nextProblem ? (
            <>
              当前推荐任务：
              <strong className="text-[#0F172A]">
                「{nextProblem.code} · {nextProblem.title}」
              </strong>
              ——点下方主按钮直接展开本题，先看 20 秒费曼抓题眼，再逐步手推核对。
            </>
          ) : (
            <>
              全部 6 次作业 28 道原题均已打卡「已会手推」，建议跑一局 10 题抽考模拟或 30 秒公式配对保持考前手感。
            </>
          )}
        </p>

        {/* 清晰总进度条 */}
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-[#0D9488] transition-all"
              style={{ width: `${examMasteredCount > 0 ? Math.max(4, examOverallPercent) : 0}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-[12.5px] font-semibold tabular-nums text-[#0F766E]">
            已会 {examMasteredCount}/{examTotalCount} 题 ({examOverallPercent}%)
          </span>
        </div>

        {/* 主行动按钮区 */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {nextProblem ? (
            <button
              type="button"
              onClick={() =>
                onOpenArena({
                  tab: 'exam-bank',
                  hwFilter: nextProblem.hwSet,
                  focusProblemId: nextProblem.id,
                })
              }
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1E293B] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {examMasteredCount === 0
                  ? `开始第 1 题：${nextProblem.code}`
                  : `继续下一题：${nextProblem.code}`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenArena({ tab: 'exam' })}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2 text-[14px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1E293B] cursor-pointer"
            >
              <Trophy className="h-4 w-4 text-[#FCD34D]" />
              <span>开始 10 题期末模拟抽考</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {dueCount > 0 ? (
            <button
              type="button"
              onClick={() => onOpenArena({ tab: 'review' })}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F59E0B] bg-[#FFFBEB] px-3.5 py-2 text-[13px] font-medium text-[#B45309] hover:bg-[#FEF3C7] cursor-pointer"
            >
              <CalendarClock className="h-4 w-4" />
              <span>有 {dueCount} 节到期 · 先花 2 分钟保鲜</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenArena({ tab: 'exam-bank', labTab: 'rigid' })}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-[13px] font-medium text-[#334155] hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
            >
              <FlaskConical className="h-4 w-4 text-[#4F6D9A]" />
              <span>打开原题互动实验</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenArena({ tab: 'exam' })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#475569] hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
          >
            <Target className="h-4 w-4 text-[#4F6D9A]" />
            <span>10 题模拟抽考</span>
          </button>
        </div>
      </header>

      {/* 一、按作业选战场：6 次作业 · 28 道期末原题地图 */}
      <section className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16.5px] font-bold text-[#0F172A]">
              一、按作业顺序攻克：6 次作业 · {examTotalCount} 道期末原题
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              点任意一张作业卡片，立刻进入该次作业的逐题推演与拆步自测
            </p>
          </div>
          <span className="font-mono text-[12px] tabular-nums text-[#475569]">
            总进度：<strong className="text-[#0F766E]">{examMasteredCount}/{examTotalCount} 题</strong>
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HW_SETS_META.map((hw) => {
            const st = hwSetStats[hw.hwSet];
            const pct = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0;
            const allDone = st.done >= st.total && st.total > 0;
            const isNextHw = !allDone && nextProblem?.hwSet === hw.hwSet;
            return (
              <button
                key={hw.hwSet}
                type="button"
                onClick={() =>
                  onOpenArena({
                    tab: 'exam-bank',
                    hwFilter: hw.hwSet,
                    focusProblemId: isNextHw && nextProblem ? nextProblem.id : undefined,
                  })
                }
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  allDone
                    ? 'border-[#99F6E4] bg-[#F0FDFA]/50 hover:border-[#0D9488]'
                    : isNextHw
                      ? 'border-[#4F6D9A] bg-[#F8FAFF] shadow-xs hover:bg-[#EFF6FF]/60'
                      : 'border-[#E2E8F0] bg-white hover:border-[#4F6D9A] hover:bg-[#FAFBFD]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {hw.label}
                      </span>
                      {isNextHw && (
                        <span className="rounded-full bg-[#4F6D9A] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                          当前推荐
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {allDone ? (
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0F766E]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> 已完成
                        </span>
                      ) : (
                        <span className="font-mono text-[11.5px] font-semibold tabular-nums text-[#475569]">
                          {st.done}/{st.total} 题
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 text-[14.5px] font-semibold text-[#0F172A] group-hover:text-[#2E486E]">
                    {hw.topic}
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-medium text-[#4F6D9A]">
                    对应：{hw.mappedSections}
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#64748B]">
                    {hw.summary}
                  </p>
                </div>

                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        allDone ? 'bg-[#0D9488]' : 'bg-[#4F6D9A]'
                      }`}
                      style={{ width: `${pct > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] font-medium text-[#4F6D9A]">
                    <span>{allDone ? '点击回顾复习' : isNextHw ? '点击继续刷这组题' : '进入这组原题'}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 二、费曼黑板符号扫盲（可折叠：新手默认展开，开刷后自动收起省空间） */}
      <section className="mt-8 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FAFBFD]">
        <button
          type="button"
          aria-expanded={refresherOpen}
          onClick={() => setRefresherOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left transition-colors hover:bg-[#F1F5F9]/70 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#D99B26]" />
            <div>
              <h2 className="text-[15px] font-semibold text-[#0F172A]">
                二、做原题前 3 分钟黑板扫盲：先把 4 个高频记号看成画面
              </h2>
              <p className="text-[12px] text-[#64748B]">
                涵括点导数、偏导数、虚变分与矢量算符的核心直觉与易错避坑
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#4F6D9A]">
            <span>{refresherOpen ? '收起' : '展开扫盲'}</span>
            {refresherOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {refresherOpen && (
          <div className="step-fade-in grid grid-cols-1 gap-3 border-t border-[#E2E8F0] bg-white p-4 sm:grid-cols-2">
            {MATH_REFRESHER.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#FAFBFD]/60 px-4 py-3.5 text-[13px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                    <span className="font-semibold text-[#0F172A]">{item.title}</span>
                    <span className="rounded bg-white px-2 py-0.5 text-[#4F6D9A] border border-[#E2E8F0]">
                      <MathFormula latex={item.symbolLatex} />
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-[#334155]">
                    <MathText text={item.plainRule} />
                  </p>
                  <p className="mt-1.5 rounded bg-white px-2.5 py-1.5 text-[12.5px] text-[#475569] border border-[#F1F5F9]">
                    <strong className="text-[#0F172A]">具体画面：</strong>
                    <MathText text={item.miniExample} />
                  </p>
                </div>
                {item.commonTrap && (
                  <p className="mt-2 flex items-start gap-1.5 rounded border border-[#FDE68A]/80 bg-[#FFFBEB]/80 px-2.5 py-1.5 text-[12px] leading-relaxed text-[#92400E]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                    <span>
                      <strong className="font-semibold">易错避坑：</strong>
                      <MathText text={item.commonTrap} />
                    </span>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 三、第五章 §5.1–§5.7 配套知识库（做题卡壳时回来看原理与动画） */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            三、配套知识库（§5.1–§5.7）：刷题卡壳时回来看费曼直觉与互动实验
          </h2>
          <span className="text-[12.5px] text-[#64748B]">
            章节理论掌握：<strong className="font-mono tabular-nums text-[#0F172A]">{overallPercent}%</strong>（{masteredCount}/7 节达标）
          </span>
        </div>
        <div className="mt-3 divide-y divide-[#E2E8F0] overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
          {CHAPTER_ROADMAP.map((item) => {
            const b = sectionBreakdowns[item.sectionId];
            const mappedExams = getExamProblemsBySection(item.sectionId);
            return (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => onStartSection(item.sectionId)}
                className="group flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors hover:bg-[#FAFBFD] sm:flex-row sm:items-center sm:justify-between cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#4F6D9A]">
                      {item.code}
                    </span>
                    <span className="text-[14.5px] font-semibold text-[#0F172A] group-hover:text-[#2E486E]">
                      {item.title}
                    </span>
                    {mappedExams.length > 0 && (
                      <span className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A5F]">
                        对应 {mappedExams.length} 道原题
                      </span>
                    )}
                    {b?.isDueForReview ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                        <Clock className="h-3 w-3" />
                        <span>待保鲜（记忆 {b.freshnessPct}%）</span>
                      </span>
                    ) : b?.percent >= 80 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                        <CheckCircle2 className="h-3 w-3" /> 已达标 ({b.percent}%)
                      </span>
                    ) : b?.isManualOnly ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2E486E]">
                        <CheckCircle2 className="h-3 w-3" /> 已手动标记
                      </span>
                    ) : b && b.percent > 0 ? (
                      <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#475569]">
                        做题 {b.percent}%
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#334155]">
                    <span className="font-medium text-[#0F172A]">谜题：</span>
                    <MathText text={item.puzzle} />
                  </p>
                  <p className="text-[12.5px] text-[#64748B]">
                    <span className="font-medium text-[#0F766E]">破局直觉：</span>
                    <MathText text={item.intuition} />
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-[12px] font-medium text-[#4F6D9A] sm:pl-4">
                  <span>约 {item.estMinutes} 分钟</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 底部费曼黑板名言 */}
      <footer className="mt-8 flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-3 text-[13px] text-[#475569]">
        <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
        <p className="leading-relaxed">
          <span className="font-medium text-[#0F172A]">
            “What I cannot create, I do not understand.”
          </span>
          <span className="mx-1.5 text-[#CBD5E1]">—</span>
          期末冲刺的秘诀不是死背整页答案，而是把这 28 道原题每一道的“第 1 步起手式”和关键推导亲手推顺一遍——考场上抽到原题就能条件反射稳拿满分！
        </p>
      </footer>
    </div>
  );
};

export default StartHereView;
