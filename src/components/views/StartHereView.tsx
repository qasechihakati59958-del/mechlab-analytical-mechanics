import React from 'react';
import { ArrowRight, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { CHAPTER_ROADMAP, MATH_REFRESHER } from '../../data/beginnerGuide';
import { SectionId } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';

interface StartHereViewProps {
  completedSections: Record<string, boolean>;
  onStartSection: (sectionId: SectionId) => void;
}

/**
 * 零基础入门导学页（极简高效，一屏建立直觉与逻辑主线，拒绝堆砌废话）
 */
export const StartHereView: React.FC<StartHereViewProps> = ({
  completedSections,
  onStartSection,
}) => {
  const doneCount = CHAPTER_ROADMAP.filter((r) => completedSections[r.sectionId]).length;

  return (
    <div className="mx-auto max-w-[980px] px-5 py-9 sm:px-10">
      {/* 顶部直觉切入 */}
      <header className="border-b border-[#E2E8F0] pb-6">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-widest text-[#4F6D9A]">
          <Compass className="h-3.5 w-3.5" />
          <span>Zero-to-Hero · 零基础入门导学</span>
        </div>
        <h1 className="mt-2 text-[27px] font-bold tracking-tight text-[#0F172A]">
          3 分钟搞懂：为什么学分析力学，以及怎么按顺序学完第五章？
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">
          不需要死背抽象名词。分析力学只做一件事：<strong>用“能量”和“独立坐标”替代繁琐的画图受力分析</strong>。看完下面 3 个模块，即可从 §5.1 顺畅入门。
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onStartSection('5.1')}
            className="inline-flex items-center gap-2 rounded-md bg-[#0F172A] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
          >
            <span>从 §5.1 开始第一步</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <span className="text-[12.5px] text-[#64748B]">
            当前学习进度：<strong className="font-mono text-[#0F172A]">{doneCount} / 7</strong> 节已掌握
          </span>
        </div>
      </header>

      {/* 1. 一张对比看懂核心价值 */}
      <section className="mt-7">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">
          一、为什么已经会 <MathFormula latex="F = ma" /> 了还要学分析力学？（以双摆为例）
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-3.5 text-[13.5px]">
            <div className="font-semibold text-[#BE123C]">传统牛顿力学（画图消元易崩）</div>
            <ul className="mt-2 space-y-1.5 text-[#475569]">
              <li>
                • 要设 4 个直角坐标 <MathFormula latex="(x_1,y_1,x_2,y_2)" /> 和 2 个未知杆张力{' '}
                <MathFormula latex="T_1, T_2" />。
              </li>
              <li>
                • 反复做矢量正交分解、求二阶导并联立消掉 <MathFormula latex="T_1, T_2" />，极易算错符号。
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-4 py-3.5 text-[13.5px]">
            <div className="font-semibold text-[#2E486E]">分析力学（拉格朗日流水线）</div>
            <ul className="mt-2 space-y-1.5 text-[#334155]">
              <li>
                • 只选 2 个角度 <MathFormula latex="(\theta_1, \theta_2)" />，<strong>完全不管杆的拉力</strong>。
              </li>
              <li>
                • 只写出动能 <MathFormula latex="T" /> 和势能 <MathFormula latex="V" /> 两个标量，代一次偏导公式直接出全部运动方程！
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. 零基础 4 个必备符号扫盲 */}
      <section className="mt-8">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#D99B26]" />
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            二、前置符号急救包（看懂这 4 个记号，公式不再天书）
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
                <strong className="text-[#0F172A]">例：</strong>
                <MathText text={item.miniExample} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 第五章 7 节通俗逻辑主线 */}
      <section className="mt-8">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">
          三、第五章 §5.1–§5.7 通关逻辑主线（每节解决一个具体痛点）
        </h2>
        <div className="mt-3 divide-y divide-[#E2E8F0] overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
          {CHAPTER_ROADMAP.map((item) => {
            const done = !!completedSections[item.sectionId];
            return (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => onStartSection(item.sectionId)}
                className="group flex w-full flex-col gap-1.5 px-4 py-3.5 text-left transition-colors hover:bg-[#FAFBFD] sm:flex-row sm:items-center sm:justify-between cursor-pointer"
              >
                <div className="min-w-0 flex-1">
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
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                        <CheckCircle2 className="h-3 w-3" /> 已掌握
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[13px] text-[#475569]">
                    <span className="font-medium text-[#0F172A]">武器：{item.weapon}</span>
                    <span className="mx-1.5 text-[#CBD5E1]">|</span>
                    <span>{item.outcome}</span>
                  </div>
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
    </div>
  );
};
