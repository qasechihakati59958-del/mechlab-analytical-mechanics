import React, { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  HelpCircle,
  LayoutGrid,
  Sigma,
  Smartphone,
  Target,
  X,
} from 'lucide-react';

interface UsageGuideModalProps {
  open: boolean;
  nextProblemLabel?: string;
  onClose: () => void;
  onStartNext: () => void;
}

const FOUR_STEPS = [
  {
    step: '01',
    title: '点大按钮进原题，先读「费曼抓题眼」',
    desc: '点开任意一道作业原题，先花 20 秒看蓝色「费曼一秒抓题眼」，瞬间看清这题的核心物理套路，不用一上来硬啃长公式。',
  },
  {
    step: '02',
    title: '先想思路，再按「提示 → 逐步展开」推演',
    desc: '在心里先想第 1 步怎么起手；卡壳点黄色「先看思路提示」，再点蓝色「展开第 N 步推导」逐行核对，最后看「考场防扣分红线」。',
  },
  {
    step: '03',
    title: '切到「原题拆步自测」，全对自动打卡 ✓',
    desc: '推完后切换到「③ 原题拆步自测」标签（或点推导底部的自测引导按钮），答对 1–2 道关键步选择题即可自动标记「已会手推 ✓」并计入 7 天复习保鲜计划。',
  },
  {
    step: '04',
    title: '抽象就看动图，考前刷保鲜 & 10 题模考',
    desc: '哪步太抽象就点题卡里的「看对应实验」拖滑块亲眼验证；刷完几套后，去「保鲜 & 错题本」和「10 题模拟抽考」查漏补缺。',
  },
];

const NAV_MAP = [
  {
    icon: Compass,
    name: '指引（学习路线）',
    role: '动态定位你当前该刷的下一道期末原题，一屏查看 6 次作业 28 题进度、符号扫盲与第五章目录；随时点左上角「← PhysicsLab」返回物理书架切换学科。',
  },
  {
    icon: Target,
    name: '期末原题（主战场）',
    role: '集中了全部 28 道理论力学期末原题、原题专属实验、10 题模拟抽考、保鲜 & 错题本、公式闪电配对。',
  },
  {
    icon: BookOpen,
    name: '知识库',
    role: '第五章 §5.1–§5.7 费曼直觉讲义与 11 套互动实验；刷原题卡壳时回来看原理。',
  },
  {
    icon: LayoutGrid,
    name: '交互模型',
    role: '11 套章节动画实验室总目录（另有 1 套期末原题专属 3D 实验室内置在「期末原题」页），想单独把玩某个模型时直接进。',
  },
  {
    icon: Sigma,
    name: '符号速查',
    role: '忘了 δq、p_α、L、H、{u, v} 等符号含义时，一秒检索对照。',
  },
];

/**
 * 随时可呼出的极简使用教程弹窗（点击顶栏「? 教程」打开）
 */
export const UsageGuideModal: React.FC<UsageGuideModalProps> = ({
  open,
  nextProblemLabel,
  onClose,
  onStartNext,
}) => {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="usage-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-3 sm:p-5 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-[680px] overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶栏 */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 px-5 py-4 backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2E486E]">
              <HelpCircle className="h-4 w-4" />
            </span>
            <div>
              <h2 id="usage-guide-title" className="text-[16px] font-bold text-[#0F172A]">
                PhysicsLab 使用教程（1 分钟看懂书架与刷题流程）
              </h2>
              <p className="text-[11.5px] text-[#64748B]">
                任何时候在页面里迷路，都可以点右上角「教程」重新打开这份指引
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭使用教程"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* 一、4 步刷题闭环 */}
          <section>
            <h3 className="text-[13.5px] font-bold text-[#0F172A]">
              一、每道期末原题怎么学？（照着这 4 步点就行）
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FOUR_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                      {item.step}
                    </span>
                    <span className="text-[13px] font-semibold text-[#0F172A]">{item.title}</span>
                  </div>
                  <p className="mt-1.5 text-[12.2px] leading-relaxed text-[#475569]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 二、课程内 5 个导航页速览 */}
          <section>
            <h3 className="text-[13.5px] font-bold text-[#0F172A]">
              二、课程内 5 个导航页分别用来干嘛？
            </h3>
            <div className="mt-2 divide-y divide-[#F1F5F9] rounded-lg border border-[#E2E8F0] bg-white">
              {NAV_MAP.map(({ icon: Icon, name, role }) => (
                <div key={name} className="flex items-start gap-2.5 px-3.5 py-2.5 text-[12.5px]">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6D9A]" />
                  <div className="min-w-0 flex-1 leading-relaxed text-[#475569]">
                    <strong className="text-[#0F172A]">{name}：</strong>
                    {role}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 三、两个小技巧 */}
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] p-3 text-[12.2px] leading-relaxed text-[#1E3A5F]">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#4F6D9A]" />
              <div>
                <strong>交互动画可调速：</strong>所有物理实验都支持切换「0.2× / 0.5× / 1× / 2×」倍速放慢细看；手机/平板默认开启防误触滚屏锁，点 3D 视口右上角「开启 3D 旋转」即可自由拖转视角。
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] p-3 text-[12.2px] leading-relaxed text-[#0F766E]">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
              <div>
                <strong>换设备同步进度：</strong>进度纯离线自动保存；点「期末原题」右上角「同步存档」复制 <code className="font-mono">PL2:...</code>（兼容旧版 <code className="font-mono">ML2:...</code>）存档码发微信即可在手机/电脑无缝续学。
              </div>
            </div>
          </section>
        </div>

        {/* 底部直达主按钮 */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#FAFBFD] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#CBD5E1] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            先留在当前页
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartNext();
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
          >
            <span>{nextProblemLabel ? `知道了，带我学：${nextProblemLabel}` : '知道了，去刷期末原题'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UsageGuideModal;
