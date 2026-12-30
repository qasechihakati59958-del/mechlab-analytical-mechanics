import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { ChapterSection, SectionId } from '../../types/curriculum';
import { SectionMasteryBreakdown } from '../../hooks/useMasteryStore';

interface SidebarTreeProps {
  sections: ChapterSection[];
  activeSectionId: SectionId;
  activeSubsectionId?: string;
  sectionBreakdowns: Record<SectionId, SectionMasteryBreakdown>;
  overallPercent: number;
  onSelectSection: (sectionId: SectionId, anchorId?: string) => void;
  open: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/**
 * 左侧固定目录树（桌面端 >= lg 宽 270px 可折叠；手机与平板端 < lg 为滑出式抽屉目录）
 * 严格对齐周衍柏第 5 版 §5.1–§5.7 及其全部 23 个原书子目，显示真实做题掌握度与艾宾浩斯到期提醒
 */
export const SidebarTree: React.FC<SidebarTreeProps> = ({
  sections,
  activeSectionId,
  activeSubsectionId,
  sectionBreakdowns,
  overallPercent,
  onSelectSection,
  open,
  mobileOpen,
  onCloseMobile,
}) => {
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => ({
    [activeSectionId]: true,
  }));

  useEffect(() => {
    setExpandedIds((prev) => (prev[activeSectionId] ? prev : { ...prev, [activeSectionId]: true }));
  }, [activeSectionId]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const normalizedQuery = query.trim().toLowerCase();
  const doneCount = sections.filter((s) => sectionBreakdowns[s.id]?.isMastered).length;

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return sections;
    return sections.filter((sec) => {
      const hay = [
        sec.code,
        sec.title,
        sec.shortDesc,
        ...sec.keywords,
        ...sec.subsections.map((s) => `${s.label} ${s.title}`),
        ...sec.examples.map((e) => `${e.number} ${e.title} ${e.tags.join(' ')}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [sections, normalizedQuery]);

  const toggleExpand = (id: SectionId) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (sectionId: SectionId, anchorId?: string, closeDrawer = false) => {
    onSelectSection(sectionId, anchorId);
    if (closeDrawer) onCloseMobile();
  };

  const renderTreeBody = (isDrawer: boolean) => (
    <>
      {/* 课程标题与真实做题掌握度条 */}
      <div className="mb-3 px-1">
        <div className="flex items-center justify-between text-[11px] font-medium text-[#94A3B8]">
          <span>周衍柏 · 第 5 版</span>
          <span className="font-mono text-[#0F766E]">
            掌握 {overallPercent}% ({doneCount}/{sections.length})
          </span>
        </div>
        <h2 className="mt-0.5 text-[15px] font-bold tracking-tight text-[#0F172A]">
          第五章 分析力学基础
        </h2>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* 搜索输入框 */}
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索知识点/公式/模型..."
          className="w-full rounded-md border border-[#E2E8F0] bg-white py-2 sm:py-1.5 pl-8 pr-7 text-[13px] sm:text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#4F6D9A] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="清空搜索"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* 章节树 */}
      <nav className="space-y-1">
        {filteredSections.length === 0 ? (
          <div className="px-2 py-6 text-center text-[12.5px] text-[#94A3B8]">
            未找到匹配 “{query}” 的知识点
          </div>
        ) : (
          filteredSections.map((sec) => {
            const isSectionActive = sec.id === activeSectionId;
            const isExpanded = normalizedQuery ? true : (expandedIds[sec.id] ?? isSectionActive);
            const b = sectionBreakdowns[sec.id];
            const isDone = Boolean(b?.isMastered);
            const isDue = Boolean(b?.isDueForReview);

            return (
              <div key={sec.id} className="select-none">
                <div
                  className={`group relative flex items-center rounded-md transition-colors ${
                    isSectionActive ? 'bg-[#F1F5F9]/85' : 'hover:bg-[#F1F5F9]/60'
                  }`}
                >
                  {isSectionActive && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#0F172A]" />
                  )}

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(sec.id)}
                    aria-label={isExpanded ? '折叠子目' : '展开子目'}
                    className="flex h-9 w-7 lg:h-8 lg:w-6 shrink-0 items-center justify-center pl-1 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setExpandedIds((prev) => ({ ...prev, [sec.id]: true }));
                      handleSelect(sec.id, undefined, isDrawer);
                    }}
                    className={`flex flex-1 items-center justify-between gap-1 py-2 lg:py-1.5 pr-2 text-left text-[13.5px] lg:text-[13px] cursor-pointer min-w-0 ${
                      isSectionActive
                        ? 'font-semibold text-[#0F172A]'
                        : 'font-medium text-[#334155] group-hover:text-[#0F172A]'
                    }`}
                  >
                    <span className="flex items-baseline gap-1.5 min-w-0">
                      <span className="font-mono text-[12px] text-[#4F6D9A] shrink-0">{sec.code}</span>
                      <span className="truncate">{sec.title}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {isDue ? (
                        <span
                          title="艾宾浩斯记忆保鲜已到期"
                          className="h-2 w-2 rounded-full bg-[#D99B26]"
                        />
                      ) : isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />
                      ) : b && b.percent > 0 ? (
                        <span className="font-mono text-[10.5px] text-[#64748B]">{b.percent}%</span>
                      ) : null}
                    </span>
                  </button>
                </div>

                {/* 原书子目层级 */}
                {isExpanded && (
                  <ul className="mt-0.5 ml-3 border-l border-[#E2E8F0] pl-2.5 space-y-0.5 pb-1.5">
                    {sec.subsections.map((sub) => {
                      const isSubActive = isSectionActive && activeSubsectionId === sub.id;
                      return (
                        <li key={sub.id}>
                          <button
                            type="button"
                            onClick={() => handleSelect(sec.id, sub.anchorId, isDrawer)}
                            className={`relative flex w-full items-baseline gap-1.5 rounded px-2 py-1.5 lg:py-1 text-left text-[12.5px] lg:text-[12px] leading-snug transition-colors cursor-pointer ${
                              isSubActive
                                ? 'bg-white font-medium text-[#0F172A] shadow-[inset_2px_0_0_#4F6D9A]'
                                : 'text-[#64748B] hover:bg-white/70 hover:text-[#1E293B]'
                            }`}
                          >
                            <span className="shrink-0 font-mono text-[11px] text-[#94A3B8]">
                              {sub.optional ? '*' : ''}
                              {sub.label}
                            </span>
                            <span className="truncate">{sub.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })
        )}
      </nav>
    </>
  );

  return (
    <>
      {/* 桌面端（>= lg）固定侧边栏 */}
      {open && (
        <aside
          aria-label="第五章目录"
          className="academic-scroll sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[270px] shrink-0 overflow-y-auto border-r border-[#E2E8F0] bg-[#FAFBFD] px-3.5 py-5 lg:block"
        >
          {renderTreeBody(false)}
        </aside>
      )}

      {/* 手机与平板端（< lg）滑出式目录抽屉 */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="第五章目录抽屉"
        >
          <div
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="academic-scroll relative z-10 flex h-full w-[84vw] max-w-[320px] flex-col overflow-y-auto border-r border-[#E2E8F0] bg-[#FAFBFD] px-4 py-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <span className="text-[13px] font-semibold text-[#0F172A]">章节与子目导航</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="关闭目录"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderTreeBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
