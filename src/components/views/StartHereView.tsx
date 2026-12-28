import React from 'react';
import { ArrowRight, CheckCircle2, Compass, Sparkles, Quote, Target, Zap } from 'lucide-react';
import { CHAPTER_ROADMAP, MATH_REFRESHER } from '../../data/beginnerGuide';
import { SectionMasteryBreakdown } from '../../hooks/useMasteryStore';
import { SectionId } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';
import { ArenaTab } from './MasteryArenaView';

interface StartHereViewProps {
  sectionBreakdowns: Record<SectionId, SectionMasteryBreakdown>;
  overallPercent: number;
  masteredCount: number;
  rankTitle: string;
  dueCount: number;
  onStartSection: (sectionId: SectionId) => void;
  onOpenArena: (sectionId?: SectionId, tab?: ArenaTab) => void;
}

/**
 * 费曼式零基础第一课（v0.2.0 7 天期末速通入口）
 */
export const StartHereView: React.FC<StartHereViewProps> = ({
  sectionBreakdowns,
  overallPercent,
  masteredCount,
  rankTitle,
  dueCount,
  onStartSection,
  onOpenArena,
}) => {
  return (
    <div className="mx-auto max-w-[980px] px-4 py-7 sm:px-8 sm:py-9 lg:px-10">
      {/* 顶部费曼式开场：大自然下的一盘棋 */}
      <header className="border-b border-[#E2E8F0] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-widest text-[#4F6D9A]">
          <Compass className="h-3.5 w-3.5" />
          <span>Feynman-Style First Lesson · 7 天期末稳过计划</span>
          <span className="rounded-full border border-[#DBEAFE] bg-[#F8FAFF] px-2 py-0.5 text-[11px] font-semibold normal-case text-[#2E486E]">
            当前头衔：{rankTitle}
          </span>
        </div>
        <h1 className="mt-2 text-[25px] sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
          别把分析力学当成更难的微积分——它是看清“大自然棋局规则”的新眼镜
        </h1>
        <p className="mt-2.5 text-[14.5px] leading-[1.8] text-[#475569]">
          理查德·费曼在《物理学讲义》里说，研究物理就像旁观诸神下一盘巨大的象棋：我们不知道规则，只能通过观察棋步猜出规律。牛顿力学是蹲在棋盘边，盯紧每颗棋子这一步受了什么推力；而<strong>分析力学是站起身退后十步</strong>——只用能量、对称性和整条路径的极值，把整盘棋一眼看穿。
        </p>

        {/* v0.2.0 7 天三步闭环条 */}
        <div className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-[#FDE68A]/80 bg-[#FFFDF5] px-4 py-3 text-[12.8px] text-[#78350F] sm:grid-cols-3">
          <div>
            <strong className="text-[#92400E]">① 清爽看课 + 下注实验：</strong>每节先押注猜结果，再开跑实验亲眼验证
          </div>
          <div>
            <strong className="text-[#92400E]">② 闯关做题 ≥ 80%：</strong>去闯关中心刷期末高频分步微练兵 & 闪电配对
          </div>
          <div>
            <strong className="text-[#92400E]">③ 7 天记忆保鲜：</strong>6h → 1天 → 2天 → 4天到期 2 分钟速测，考前绝不遗忘
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onStartSection('5.1')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            <span>从 §5.1 第一个谜题出发</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenArena('5.1', dueCount > 0 ? 'review' : 'section')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#4F6D9A] bg-[#F8FAFF] px-3.5 py-2 text-[13px] font-medium text-[#1E3A5F] transition-colors hover:bg-[#EFF6FF] cursor-pointer"
          >
            <Target className="h-4 w-4 text-[#4F6D9A]" />
            <span>{dueCount > 0 ? `进入闯关中心（${dueCount} 节待保鲜）` : '进入 7 天期末闯关中心'}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenArena('5.1', 'match')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#FDE68A] bg-[#FFFDF5] px-3.5 py-2 text-[13px] font-medium text-[#92400E] transition-colors hover:bg-[#FEF3C7]/60 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5 text-[#D99B26]" />
            <span>30 秒公式闪电配对</span>
          </button>
          <span className="text-[12.5px] text-[#64748B]">
            第五章做题掌握：<strong className="font-mono text-[#0F172A]">{overallPercent}%</strong>（{masteredCount}/7 节达标）
          </span>
        </div>
      </header>

      {/* 1. 两种看待世界的方式 */}
      <section className="mt-7">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">
          一、已经会 <MathFormula latex="F = ma" /> 了，为什么还要换一套眼镜？（以双摆与抛球为例）
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-3.5 text-[13.5px]">
            <div className="font-semibold text-[#BE123C]">局部推力视角：牛顿力学（步步盯紧受力）</div>
            <ul className="mt-2 space-y-1.5 text-[#475569] leading-relaxed">
              <li>
                • 算双摆要设 4 个坐标 <MathFormula latex="(x_1,y_1,x_2,y_2)" /> 外加 2 个根本不想知道的杆子拉力 <MathFormula latex="T_1, T_2" />。
              </li>
              <li>
                • 每次换个斜面或旋转圆环，都得重新画箭头、分解牵连加速度和科里奥利力，一不留神就晕头转向。
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-4 py-3.5 text-[13.5px]">
            <div className="font-semibold text-[#2E486E]">全局能量视角：分析力学（抓对称性与路径）</div>
            <ul className="mt-2 space-y-1.5 text-[#334155] leading-relaxed">
              <li>
                • 只留 2 个独立角度 <MathFormula latex="(\theta_1, \theta_2)" />，<strong>所有未知杆拉力自动蒸发</strong>。
              </li>
              <li>
                • 只算动能 <MathFormula latex="T" /> 和势能 <MathFormula latex="V" /> 两个纯数字，就能导出运动方程、一眼抓出守恒律，还一路直通<strong>量子力学与相对论</strong>！
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. 费曼黑板符号扫盲 */}
      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#D99B26]" />
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            二、黑板前的 4 个记号：先看到画面，再看符号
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

      {/* 3. 第五章 7 个让人好奇的物理谜题（带真实做题掌握度与复习提示） */}
      <section className="mt-8">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">
          三、第五章 §5.1–§5.7 探索地图：每一节破解一个反直觉谜题
        </h2>
        <div className="mt-3 divide-y divide-[#E2E8F0] overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
          {CHAPTER_ROADMAP.map((item) => {
            const b = sectionBreakdowns[item.sectionId];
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
                    <span className="text-[12px] font-medium text-[#D99B26]">
                      {item.nickname}
                    </span>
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
          理查德·费曼去世前留在黑板上的话。学完每一节，别只记结论——动手拧一拧参数、代一个极限特例，再用自己的话讲一遍，它才真正属于你。
        </p>
      </footer>
    </div>
  );
};

export default StartHereView;
