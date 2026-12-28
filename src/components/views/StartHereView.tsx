import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  Quote,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { CHAPTER_ROADMAP, MATH_REFRESHER } from '../../data/beginnerGuide';
import {
  AUDIT_ALERT_COUNT,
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
  examMasteredCount: number;
  examTotalCount: number;
  examOverallPercent: number;
  hwSetStats: Record<HwSetId, { done: number; total: number; auditCount: number }>;
  rankTitle: string;
  dueCount: number;
  onStartSection: (sectionId: SectionId) => void;
  onOpenArena: (opts?: {
    sectionId?: SectionId;
    tab?: ArenaTab;
    hwFilter?: ExamFilter;
    labTab?: ExamLabTab;
  }) => void;
}

/**
 * 首页备考总览（v0.3.0 期末原题定制版）：
 * 置顶 6 次作业 · 28 道期末抽考原题直达作战地图 + 12 处原答案纠错排雷，
 * 保留费曼式零基础符号扫盲与 §5.1–§5.7 知识主线。
 */
export const StartHereView: React.FC<StartHereViewProps> = ({
  sectionBreakdowns,
  overallPercent,
  masteredCount,
  examMasteredCount,
  examTotalCount,
  examOverallPercent,
  hwSetStats,
  rankTitle,
  dueCount,
  onStartSection,
  onOpenArena,
}) => {
  return (
    <div className="mx-auto max-w-[980px] px-4 py-7 sm:px-8 sm:py-9 lg:px-10">
      {/* 顶部：期末原题定制总控台 */}
      <header className="border-b border-[#E2E8F0] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-widest text-[#4F6D9A]">
          <Compass className="h-3.5 w-3.5" />
          <span>MechLab v0.3.0 · 期末抽考原题 7 天稳过总控台</span>
          <span className="rounded-full border border-[#DBEAFE] bg-[#F8FAFF] px-2 py-0.5 text-[11px] font-semibold normal-case text-[#2E486E]">
            当前头衔：{rankTitle}
          </span>
        </div>
        <h1 className="mt-2 text-[24px] sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
          直击期末原题：6 次作业 28 题全量核验 + 费曼直觉拆解
        </h1>
        <p className="mt-2.5 text-[14.5px] leading-[1.8] text-[#475569]">
          已将你上传的 <strong>第 1–6 次作业全部 {examTotalCount} 道期末抽考原题</strong>（含第 1 次作业刚体 3 题与分析力学 25 题）逐题独立验算，并揪出原作业文档中的{' '}
          <strong className="text-[#BE123C]">{AUDIT_ALERT_COUNT} 处错误、漏答与逻辑硬伤</strong>。整站保留费曼直觉课、互动实验与 7 天记忆保鲜，但把全部火力集中到让你<strong>独立手推这 28 道原题不丢分</strong>！
        </p>

        {/* 三步冲刺节奏条 */}
        <div className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-[#FDE68A]/80 bg-[#FFFDF5] px-4 py-3 text-[12.8px] text-[#78350F] sm:grid-cols-3">
          <div>
            <strong className="text-[#92400E]">① 先看原题 + 避坑纠错：</strong>重点先排雷 {AUDIT_ALERT_COUNT} 处原答案错处，防考场照抄扣分
          </div>
          <div>
            <strong className="text-[#92400E]">② 拆步自测 + 动图直观验：</strong>每道原题配“不剧透提示 + 触控自测 + 专属实验”
          </div>
          <div>
            <strong className="text-[#92400E]">③ 7 天 6h→1d→2d→4d 保鲜：</strong>考前跑 10 题原题抽考模拟 & 30 秒闪电配对
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenArena({ tab: 'exam-bank', hwFilter: 'all' })}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            <Target className="h-4 w-4" />
            <span>直刷 {examTotalCount} 道期末原题（已会 {examMasteredCount}/{examTotalCount}）</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenArena({ tab: 'exam-bank', hwFilter: 'audit' })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2 text-[13px] font-medium text-[#BE123C] transition-colors hover:bg-[#FFE4E6] cursor-pointer"
          >
            <AlertTriangle className="h-4 w-4" />
            <span>专看 {AUDIT_ALERT_COUNT} 处原答案排雷</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenArena({ tab: 'exam-bank', labTab: 'rigid' })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#4F6D9A] bg-[#F8FAFF] px-3.5 py-2 text-[13px] font-medium text-[#1E3A5F] transition-colors hover:bg-[#EFF6FF] cursor-pointer"
          >
            <FlaskConical className="h-4 w-4 text-[#4F6D9A]" />
            <span>原题专属实验室</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenArena({ tab: dueCount > 0 ? 'review' : 'match' })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#FDE68A] bg-[#FFFDF5] px-3.5 py-2 text-[13px] font-medium text-[#92400E] transition-colors hover:bg-[#FEF3C7]/60 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 text-[#D99B26]" />
            <span>{dueCount > 0 ? `${dueCount} 节到期保鲜` : '30 秒原题公式配对'}</span>
          </button>
        </div>
      </header>

      {/* 核心优先区：6 次作业 · 28 道期末原题作战地图 */}
      <section className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16.5px] font-bold text-[#0F172A]">
            一、6 次作业 · {examTotalCount} 道期末抽考原题直达地图
          </h2>
          <span className="font-mono text-[12px] text-[#475569]">
            原题总掌握：<strong className="text-[#0F766E]">{examOverallPercent}%</strong>（{examMasteredCount}/{examTotalCount} 题）
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HW_SETS_META.map((hw) => {
            const st = hwSetStats[hw.hwSet];
            const pct = st.total > 0 ? Math.round((st.done / st.total) * 100) : 0;
            const allDone = st.done >= st.total && st.total > 0;
            return (
              <button
                key={hw.hwSet}
                type="button"
                onClick={() => onOpenArena({ tab: 'exam-bank', hwFilter: hw.hwSet })}
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  allDone
                    ? 'border-[#99F6E4] bg-[#F0FDFA]/50 hover:border-[#0D9488]'
                    : 'border-[#E2E8F0] bg-white hover:border-[#4F6D9A] hover:bg-[#FAFBFD]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {hw.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {st.auditCount > 0 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-[#FECDD3] bg-[#FFF1F2] px-2 py-0.5 text-[10.5px] font-semibold text-[#BE123C]">
                          <AlertTriangle className="h-3 w-3" /> {st.auditCount} 处排雷
                        </span>
                      )}
                      {allDone ? (
                        <CheckCircle2 className="h-4 w-4 text-[#0D9488]" />
                      ) : (
                        <span className="font-mono text-[11.5px] font-semibold text-[#475569]">
                          {st.done}/{st.total}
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
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#4F6D9A]">
                    <span>点击逐题精刷 & 拆步自测</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 二、费曼黑板符号扫盲（保留零基础友好入口） */}
      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#D99B26]" />
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            二、做原题前 3 分钟黑板扫盲：先把 4 个高频记号看成画面
          </h2>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MATH_REFRESHER.map((item, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-3.5 text-[13px]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                <span className="font-semibold text-[#0F172A]">{item.title}</span>
                <span className="rounded bg-[#F8FAFC] px-2 py-0.5 text-[#4F6D9A]">
                  <MathFormula latex={item.symbolLatex} />
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-[#334155]">
                <MathText text={item.plainRule} />
              </p>
              <p className="mt-1.5 rounded bg-[#FAFBFD] px-2.5 py-1.5 text-[12.5px] text-[#475569]">
                <strong className="text-[#0F172A]">具体画面：</strong>
                <MathText text={item.miniExample} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 三、第五章 §5.1–§5.7 费曼原理地图（标注每节对应的期末原题数） */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            三、配套知识库（§5.1–§5.7）：卡壳时回来看费曼直觉与互动实验
          </h2>
          <span className="text-[12.5px] text-[#64748B]">
            章节理论掌握：<strong className="font-mono text-[#0F172A]">{overallPercent}%</strong>（{masteredCount}/7 节达标）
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
                        含 {mappedExams.length} 道期末原题
                      </span>
                    )}
                    {b?.isDueForReview ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]">
                        ⏰ 待保鲜（记忆 {b.freshnessPct}%）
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
                      <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-medium text-[#475569]">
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
          期末冲刺的秘诀不是死背整页答案，而是把这 28 道原题的每一道“第 1 步起手式”和“原答案易错红线”亲手推顺一遍——考场上抽到原题直接条件反射拿满分！
        </p>
      </footer>
    </div>
  );
};

export default StartHereView;
