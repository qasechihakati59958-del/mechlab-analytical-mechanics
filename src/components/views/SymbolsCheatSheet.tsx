import React, { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SYMBOL_ENTRIES } from '../../data/curriculum';
import { SectionId, SymbolEntry } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';

interface SymbolsCheatSheetProps {
  onJumpToSection: (sectionId: SectionId) => void;
}

const CATEGORIES: ('全部' | SymbolEntry['category'])[] = [
  '全部',
  '坐标与约束',
  '变分与虚功',
  '拉格朗日体系',
  '小振动',
  '哈密顿与泊松',
];

export const SymbolsCheatSheet: React.FC<SymbolsCheatSheetProps> = ({ onJumpToSection }) => {
  const [category, setCategory] = useState<'全部' | SymbolEntry['category']>('全部');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const rows = SYMBOL_ENTRIES.filter((entry) => {
    if (category !== '全部' && entry.category !== category) return false;
    if (!q) return true;
    return [entry.name, entry.meaning, entry.symbol, entry.sectionCode, entry.category]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="mx-auto max-w-[980px] px-5 py-10 sm:px-8">
      <div className="mb-8 border-b border-[#E2E8F0] pb-6">
        <div className="text-[12px] font-semibold uppercase tracking-widest text-[#4F6D9A]">
          Notation Reference · Analytical Mechanics
        </div>
        <h1 className="mt-1.5 text-[26px] font-bold tracking-tight text-[#0F172A]">
          第五章核心符号速查表
        </h1>
        <p className="mt-2 text-[14.5px] text-[#475569]">
          严格遵循周衍柏《理论力学教程（第5版）》符号约定，汇总广义坐标、变分算符、拉格朗日量、广义能量、简正坐标与泊松括号的物理含义及出处章节。
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                  category === c
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="检索符号名称或含义..."
              className="w-full rounded-md border border-[#E2E8F0] bg-white py-1.5 pl-8 pr-3 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#4F6D9A] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 移动端响应卡片视图（免横向滚动） */}
      <div className="space-y-2.5 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#FAFBFD] px-4 py-8 text-center text-[13px] text-[#64748B]">
            未检索到匹配符号，请尝试更换关键词或切换分类标签。
          </div>
        ) : (
          rows.map((row, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-[#E2E8F0] bg-white p-3.5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="overflow-x-auto overflow-y-hidden text-[15px] text-[#0F172A]">
                    <MathFormula latex={row.symbol} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-[13.5px] font-semibold text-[#0F172A]">{row.name}</span>
                    <span className="rounded bg-[#F8FAFC] px-1.5 py-0.5 text-[10.5px] text-[#64748B] border border-[#E2E8F0]">
                      {row.category}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToSection(row.sectionId)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[11px] font-medium text-[#4F6D9A] hover:border-[#4F6D9A] hover:bg-white cursor-pointer"
                >
                  <span>{row.sectionCode}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <p className="mt-2 border-t border-[#F1F5F9] pt-2 text-[12.5px] leading-relaxed text-[#475569]">
                <MathText text={row.meaning} />
              </p>
            </div>
          ))
        )}
      </div>

      {/* 桌面端学术表格视图 */}
      <div className="hidden overflow-x-auto rounded-lg border border-[#E2E8F0] md:block">
        <table className="w-full border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[12px] font-semibold uppercase tracking-wide text-[#475569]">
              <th className="px-4 py-3 w-[230px]">符号表达式</th>
              <th className="px-4 py-3 w-[170px]">名称</th>
              <th className="px-4 py-3">物理含义与辨析</th>
              <th className="px-4 py-3 w-[90px] text-right">章节</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] bg-white">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-[#64748B]">
                  未检索到匹配符号，请尝试更换关键词或切换分类标签。
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx} className="transition-colors hover:bg-[#FAFBFD]">
                  <td className="px-4 py-3.5 text-[#0F172A] whitespace-nowrap">
                    <MathFormula latex={row.symbol} />
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                    <div>{row.name}</div>
                    <span className="mt-0.5 inline-block text-[11px] font-normal text-[#94A3B8]">
                      {row.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 leading-relaxed text-[#475569]">
                    <MathText text={row.meaning} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onJumpToSection(row.sectionId)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[11.5px] font-medium text-[#4F6D9A] transition-colors hover:border-[#4F6D9A] hover:bg-white cursor-pointer"
                    >
                      <span>{row.sectionCode}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
