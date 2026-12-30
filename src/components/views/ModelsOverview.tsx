import React, { useState } from 'react';
import { ArrowUpRight, Box, FlaskConical, Search } from 'lucide-react';
import { MODELS_REGISTRY } from '../../data/modelsRegistry';
import { SectionId } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';
import { ExamLabTab } from '../../simulations/ExamOriginalsLab';

interface ModelsOverviewProps {
  onJumpToModel: (sectionId: SectionId, anchorId: string) => void;
  onOpenExamLab: (tab?: ExamLabTab) => void;
}

const CHAPTER_MODEL_COUNT = MODELS_REGISTRY.length;
const TOTAL_LABS_COUNT = CHAPTER_MODEL_COUNT + 1;

const SECTION_FILTERS: { id: 'all' | SectionId; label: string }[] = [
  { id: 'all', label: `章节模型 (${CHAPTER_MODEL_COUNT})` },
  { id: '5.1', label: '§5.1 约束' },
  { id: '5.2', label: '§5.2 虚功' },
  { id: '5.3', label: '§5.3 拉格朗日' },
  { id: '5.4', label: '§5.4 小振动' },
  { id: '5.5', label: '§5.5 哈密顿' },
  { id: '5.6', label: '§5.6 泊松' },
  { id: '5.7', label: '§5.7 变分原理' },
];

export const ModelsOverview: React.FC<ModelsOverviewProps> = ({ onJumpToModel, onOpenExamLab }) => {
  const [filterSec, setFilterSec] = useState<'all' | SectionId>('all');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const list = MODELS_REGISTRY.filter((m) => {
    if (filterSec !== 'all' && m.sectionId !== filterSec) return false;
    if (!q) return true;
    return [m.code, m.title, m.summary, m.sectionCode, ...m.tags, ...(m.tabs || [])]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-8">
      <div className="mb-8 border-b border-[#E2E8F0] pb-6">
        <div className="text-[12px] font-semibold uppercase tracking-widest text-[#4F6D9A]">
          Interactive Atlas · 期末原题实验室 & §5.1–§5.7
        </div>
        <h1 className="mt-1.5 text-[26px] font-bold tracking-tight text-[#0F172A]">
          全部交互模型总览（共 {TOTAL_LABS_COUNT} 套数值实验室）
        </h1>
        <p className="mt-2 max-w-[740px] text-[14.5px] text-[#475569]">
          包含 1 套专为 6 次作业打造的 <strong>「期末原题专属实验室」</strong>，以及第五章全部 7 节、共 {CHAPTER_MODEL_COUNT} 套真实数值求解的章节实验模型。
        </p>

        {/* 置顶：期末原题专属实验室快捷入口 */}
        <div className="mt-5 rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded bg-[#0F172A] px-2 py-0.5 text-[11px] font-semibold text-white">
                  <FlaskConical className="h-3 w-3" /> 1 套 · 作业原题专属
                </span>
                <span className="text-[12px] font-semibold text-[#2E486E]">覆盖作业 1–4 六大核心原题</span>
              </div>
              <h2 className="mt-1.5 text-[16px] font-bold text-[#0F172A]">
                期末原题交互实验室：欧拉角 · 三质点惯量张量 · 圆锥棒 · 钉墙棒 · 旋转抛物面 · 带电双摆
              </h2>
              <p className="mt-1 text-[13px] text-[#475569]">
                直观验证 <MathText text={'$\\omega_z \\equiv 0$、$I_u = 23ma^2$、1.8 周期公式、1.9 势能峰、1.25 光滑面 vs 强迫丝稳定性与 2.8 异号电荷反相减速！'} />
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onOpenExamLab('rigid')}
                className="rounded-md bg-[#0F172A] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
              >
                作业 1 刚体 →
              </button>
              <button
                type="button"
                onClick={() => onOpenExamLab('rod')}
                className="rounded-md border border-[#4F6D9A] bg-white px-3 py-1.5 text-[12px] font-medium text-[#1E3A5F] hover:bg-[#EFF6FF] cursor-pointer"
              >
                作业 2 直棒 →
              </button>
              <button
                type="button"
                onClick={() => onOpenExamLab('paraboloid')}
                className="rounded-md border border-[#4F6D9A] bg-white px-3 py-1.5 text-[12px] font-medium text-[#1E3A5F] hover:bg-[#EFF6FF] cursor-pointer"
              >
                作业 3/4 抛物面 & 双摆 →
              </button>
            </div>
          </div>
        </div>

        {/* 筛选与搜索 */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {SECTION_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterSec(f.id)}
                className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                  filterSec === f.id
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="筛选模型或物理概念..."
              className="w-full rounded-md border border-[#E2E8F0] bg-white py-1.5 pl-8 pr-3 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#4F6D9A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 模型卡片网格 */}
      {list.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-6 py-10 text-center text-[13.5px] text-[#64748B]">
          未找到匹配的交互模型，请清空搜索词或切换上方章节筛选。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {list.map((model) => (
            <article
              key={model.id}
              role="button"
              tabIndex={0}
              onClick={() => onJumpToModel(model.sectionId, model.anchorId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onJumpToModel(model.sectionId, model.anchorId);
                }
              }}
              className="group flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-5 text-left transition-all hover:border-[#4F6D9A]/60 hover:bg-[#FAFBFD] focus:outline-none focus:ring-2 focus:ring-[#4F6D9A]/40 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[#4F6D9A]">
                      {model.sectionCode}
                    </span>
                    <span className="text-[12.5px] font-semibold text-[#0F172A]">
                      {model.code}
                    </span>
                    {model.is3D && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEF9EC] px-2 py-0.5 text-[10.5px] font-medium text-[#A16207]">
                        <Box className="h-3 w-3" />
                        3D 交互
                      </span>
                    )}
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F172A]" />
                </div>

                <h2 className="mt-2.5 text-[15.5px] font-semibold text-[#0F172A] group-hover:text-[#2E486E]">
                  {model.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569]">
                  <MathText text={model.summary} />
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F1F5F9] pt-3">
                {model.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] text-[#475569]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
