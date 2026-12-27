import React from 'react';
import {
  Compass,
  BookOpen,
  LayoutGrid,
  Sigma,
  PanelLeftClose,
  PanelLeft,
  ListTree,
} from 'lucide-react';
import { MainView } from '../../types/curriculum';

interface TopNavProps {
  activeView: MainView;
  onViewChange: (view: MainView) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  mobileDrawerOpen: boolean;
  onToggleMobileDrawer: () => void;
}

const NAV_ITEMS: {
  id: MainView;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'guide', label: '零基础入门', mobileLabel: '入门', icon: Compass },
  { id: 'knowledge', label: '知识库', mobileLabel: '知识库', icon: BookOpen },
  { id: 'overview', label: '全部模型', mobileLabel: '模型', icon: LayoutGrid },
  { id: 'symbols', label: '符号速查', mobileLabel: '符号', icon: Sigma },
];

/** 顶部极简学术导航栏：纯白底 #FFFFFF + 1px 淡灰底边 #E2E8F0，适配桌面/平板/手机 */
export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onViewChange,
  sidebarOpen,
  onToggleSidebar,
  mobileDrawerOpen,
  onToggleMobileDrawer,
}) => {
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[#E2E8F0] bg-white/95 px-3.5 backdrop-blur sm:px-6">
      {/* 左侧品牌与目录控制按钮 */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {activeView === 'knowledge' && (
          <>
            {/* 桌面端（>= lg）侧栏折叠按钮 */}
            <button
              type="button"
              onClick={onToggleSidebar}
              title={sidebarOpen ? '收起章节目录' : '展开章节目录'}
              aria-label={sidebarOpen ? '收起章节目录' : '展开章节目录'}
              className="hidden lg:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" />
              ) : (
                <PanelLeft className="h-4 w-4" />
              )}
            </button>

            {/* 手机与平板端（< lg）抽屉目录按钮 */}
            <button
              type="button"
              onClick={onToggleMobileDrawer}
              aria-expanded={mobileDrawerOpen}
              aria-label="打开第五章目录"
              className={`inline-flex lg:hidden h-9 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                mobileDrawerOpen
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              <ListTree className="h-4 w-4" />
              <span>目录</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => onViewChange('knowledge')}
          className="flex items-center gap-2 text-left cursor-pointer min-w-0"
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
            <span className="mx-1.5 text-[#CBD5E1] sm:mx-2">·</span>
            <span className="text-[13px] font-medium text-[#475569] sm:text-[14px]">
              <span className="sm:hidden">分析力学 第五章</span>
              <span className="hidden sm:inline">周衍柏《理论力学》第五章</span>
            </span>
          </div>
        </button>
      </div>

      {/* 平板及桌面端顶部视图切换（>= sm）；手机端由固定底部导航栏承接 */}
      <nav className="hidden sm:flex h-full items-center gap-3 md:gap-6" aria-label="主视图切换">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onViewChange(id)}
              className={`relative flex h-full items-center gap-1.5 px-2 text-[13.5px] whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'font-semibold text-[#0F172A]'
                  : 'font-normal text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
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

interface BottomNavProps {
  activeView: MainView;
  onViewChange: (view: MainView) => void;
}

/** 手机端固定底部导航栏（< sm）：大触控目标 + iOS 安全区适配 */
export const BottomNav: React.FC<BottomNavProps> = ({ activeView, onViewChange }) => {
  return (
    <nav
      aria-label="移动端主导航"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur sm:hidden"
    >
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map(({ id, mobileLabel, icon: Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onViewChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] transition-colors cursor-pointer ${
                isActive ? 'font-semibold text-[#0F172A]' : 'font-normal text-[#64748B]'
              }`}
            >
              {isActive && (
                <span className="absolute inset-x-5 top-0 h-[2px] rounded-b bg-[#0F172A]" />
              )}
              <Icon className={`h-4 w-4 ${isActive ? 'text-[#0F172A]' : 'text-[#64748B]'}`} />
              <span>{mobileLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
