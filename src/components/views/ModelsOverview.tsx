import React, { useState } from 'react';
import { ArrowUpRight, Box, Search } from 'lucide-react';
import { MODELS_REGISTRY } from '../../data/modelsRegistry';
import { SectionId } from '../../types/curriculum';
import { MathText } from '../math/MathFormula';

interface ModelsOverviewProps {
  onJumpToModel: (sectionId: SectionId, anchorId: string) => void;
}

const SECTION_FILTERS: { id: 'all' | SectionId; label: string }[] = [
  { id: 'all', label: '全部模型 (11)' },
  { id: '5.1', label: '§5.1 约束' },
  { id: '5.2', label: '§5.2 虚功' },
  { id: '5.3', label: '§5.3 拉格朗日' },
  { id: '5.4', label: '§5.4 小振动' },
  { id: '5.5', label: '§5.5 哈密顿' },
  { id: '5.6', label: '§5.6 泊松' },
  { id: '5.7', label: '§5.7 变分原理' },
];

export const ModelsOverview: React.FC<ModelsOverviewProps> = ({ onJumpToModel }) => {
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
          Interactive Atlas · §5.1–§5.7
        </div>
        <h1 className="mt-1.5 text-[26px] font-bold tracking-tight text-[#0F172A]">
          全部交互模型总览
        </h1>
        <p className="mt-2 max-w-[700px] text-[14.5px] text-[#475569]">
          覆盖周衍柏《理论力学教程（第5版）》第五章正则变换前全部 7 节、11 个真实数值求解的交互实验模型（包含 4 个 Three.js 三维空间几何模型），点击任意卡片直达对应章节交互区。
        </p>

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
