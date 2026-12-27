import React from 'react';
import { Compass, BookOpen, LayoutGrid, Sigma, PanelLeftClose, PanelLeft } from 'lucide-react';
import { MainView } from '../../types/curriculum';

interface TopNavProps {
  activeView: MainView;
  onViewChange: (view: MainView) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const NAV_ITEMS: { id: MainView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'guide', label: '零基础入门', icon: Compass },
  { id: 'knowledge', label: '知识库', icon: BookOpen },
  { id: 'overview', label: '全部模型', icon: LayoutGrid },
  { id: 'symbols', label: '符号速查', icon: Sigma },
];

/** 顶部极简学术导航栏：纯白底 #FFFFFF + 1px 淡灰底边 #E2E8F0 */
export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onViewChange,
  sidebarOpen,
  onToggleSidebar,
}) => {
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
      {/* 左侧品牌与侧栏折叠按钮 */}
      <div className="flex items-center gap-3 min-w-0">
        {activeView === 'knowledge' && (
          <button
            type="button"
            onClick={onToggleSidebar}
            title={sidebarOpen ? '收起章节目录' : '展开章节目录'}
            aria-label={sidebarOpen ? '收起章节目录' : '展开章节目录'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeft className="h-4 w-4" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => onViewChange('knowledge')}
          className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
        >
          {/* 极简几何学术徽标（相空间轨迹意象） */}
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
              <ellipse cx="12" cy="12" rx="8.5" ry="5" />
              <circle cx="17.8" cy="9.2" r="2" fill="#D99B26" stroke="none" />
              <path d="M12 4v16" strokeOpacity="0.45" strokeWidth="1.2" />
            </svg>
          </span>
          <div className="truncate">
            <span className="text-[15px] font-semibold tracking-tight text-[#0F172A]">
              MechLab
            </span>
            <span className="mx-2 text-[#CBD5E1]">·</span>
            <span className="hidden text-[14px] font-medium text-[#475569] sm:inline">
              周衍柏《理论力学》第五章
            </span>
          </div>
        </button>
      </div>

      {/* 右侧视图切换（下划线式极简标签） */}
      <nav className="flex h-full items-center gap-1 sm:gap-6" aria-label="主视图切换">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onViewChange(id)}
              className={`relative flex h-full items-center gap-1.5 px-2 text-[13.5px] transition-colors cursor-pointer ${
                isActive
                  ? 'font-semibold text-[#0F172A]'
                  : 'font-normal text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 hidden sm:block" />
              <span>{label}</span>
              {isActive && (
                <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#0F172A]" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
