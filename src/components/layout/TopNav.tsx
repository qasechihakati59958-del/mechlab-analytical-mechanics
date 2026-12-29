import React from 'react';
import {
  ArrowLeft,
  Compass,
  BookOpen,
  HelpCircle,
  LayoutGrid,
  Library,
  Sigma,
  Target,
  PanelLeftClose,
  PanelLeft,
  ListTree,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MainView } from '../../types/curriculum';

interface TopNavProps {
  activeView: MainView;
  onViewChange: (view: MainView) => void;
  onOpenGuide: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  mobileDrawerOpen: boolean;
  onToggleMobileDrawer: () => void;
  xp: number;
  arenaAlertCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const COURSE_NAV_ITEMS: {
  id: MainView;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'guide', label: '指引', mobileLabel: '指引', icon: Compass },
  { id: 'arena', label: '期末原题', mobileLabel: '原题', icon: Target },
  { id: 'knowledge', label: '知识库', mobileLabel: '知识库', icon: BookOpen },
  { id: 'overview', label: '交互模型', mobileLabel: '模型', icon: LayoutGrid },
  { id: 'symbols', label: '符号速查', mobileLabel: '符号', icon: Sigma },
];

const PORTAL_NAV_ITEMS: {
  id: MainView;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'shelf', label: '物理书架', mobileLabel: '书架', icon: Library },
  { id: 'guide', label: '理论力学指引', mobileLabel: '理论力学', icon: Compass },
  { id: 'arena', label: '期末原题', mobileLabel: '期末原题', icon: Target },
  { id: 'overview', label: '交互模型', mobileLabel: '交互模型', icon: LayoutGrid },
];

/** 顶部极简学术导航栏（PhysicsLab v0.4.0：书架总入口 + 课程内清爽导航） */
export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onViewChange,
  onOpenGuide,
  sidebarOpen,
  onToggleSidebar,
  mobileDrawerOpen,
  onToggleMobileDrawer,
  xp,
  arenaAlertCount,
  soundEnabled,
  onToggleSound,
}) => {
  const isPortalMode = activeView === 'shelf' || activeView === 'course-preview';
  const activeNavList = isPortalMode ? PORTAL_NAV_ITEMS : COURSE_NAV_ITEMS;

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white/95 px-3 sm:px-5 backdrop-blur">
      {/* 左侧品牌 + 返回书架 / 目录控制 */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        {activeView === 'knowledge' && (
          <>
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

            <button
              type="button"
              onClick={onToggleMobileDrawer}
              aria-expanded={mobileDrawerOpen}
              aria-label="打开章节目录"
              className={`inline-flex lg:hidden h-8 shrink-0 items-center gap-1 rounded-md border px-2 text-[12px] font-medium transition-colors cursor-pointer ${
                mobileDrawerOpen
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              <ListTree className="h-3.5 w-3.5" />
              <span>目录</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => onViewChange('shelf')}
          title="返回 PhysicsLab 物理书架"
          className="flex items-center gap-2 text-left cursor-pointer min-w-0"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
              <ellipse cx="12" cy="12" rx="9" ry="4.3" transform="rotate(-28 12 12)" />
              <ellipse cx="12" cy="12" rx="9" ry="4.3" transform="rotate(28 12 12)" strokeOpacity="0.65" />
              <circle cx="12" cy="12" r="2.1" fill="#E8B858" stroke="none" />
            </svg>
          </span>
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={`${
                isPortalMode
                  ? 'inline'
                  : activeView === 'knowledge'
                    ? 'hidden lg:inline'
                    : 'hidden sm:inline'
              } text-[15px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap`}
            >
              PhysicsLab
            </span>
            <span className="hidden lg:inline rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4F6D9A]">
              v0.4.0
            </span>
            {isPortalMode && (
              <>
                <span className="hidden xl:inline text-[#CBD5E1]">·</span>
                <span className="hidden xl:inline truncate text-[12.5px] font-medium text-[#64748B]">
                  理论物理交互书架
                </span>
              </>
            )}
          </div>
        </button>

        {/* 进入理论力学后提供醒目的一键回书架胶囊 */}
        {!isPortalMode && (
          <button
            type="button"
            onClick={() => onViewChange('shelf')}
            title="切换其他物理课程（返回书架）"
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-[11.5px] font-medium text-[#475569] transition-colors hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="h-3 w-3 shrink-0" />
            <span>书架</span>
          </button>
        )}
      </div>

      {/* 中间/右侧导航 + 使用教程 + 紧凑 XP 与静音开关 */}
      <div className="flex h-full shrink-0 items-center gap-1.5 lg:gap-4">
        <nav className="hidden md:flex h-full items-center gap-1.5 lg:gap-4" aria-label="主视图切换">
          {activeNavList.map(({ id, label, icon: Icon }) => {
            const isActive =
              activeView === id || (id === 'shelf' && activeView === 'course-preview');
            const showAlert = id === 'arena' && arenaAlertCount > 0;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onViewChange(id)}
                className={`relative flex h-full items-center gap-1 lg:gap-1.5 px-1 lg:px-1.5 text-[12.5px] lg:text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'font-semibold text-[#0F172A]'
                    : 'font-normal text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="hidden lg:inline h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
                {showAlert && (
                  <span className="rounded-full bg-[#FEF3C7] px-1.5 py-[1px] font-mono text-[10px] font-bold text-[#B45309]">
                    {arenaAlertCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#0F172A]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 md:border-l md:border-[#E2E8F0] md:pl-2">
          <button
            type="button"
            onClick={onOpenGuide}
            title="查看网页使用教程"
            aria-label="查看网页使用教程"
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-[#DBEAFE] bg-[#F8FAFF] px-2 text-[12px] font-medium text-[#2E486E] hover:border-[#4F6D9A] hover:bg-[#EFF6FF] cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
            <span
              className={
                activeView === 'knowledge'
                  ? 'hidden sm:inline md:hidden xl:inline'
                  : 'md:hidden xl:inline'
              }
            >
              教程
            </span>
          </button>
          <button
            type="button"
            onClick={() => onViewChange('arena')}
            title="查看 XP 与期末原题进度"
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#FDE68A] bg-[#FFFDF5] px-2.5 font-mono text-[11.5px] font-semibold text-[#A16207] hover:bg-[#FEF3C7]/60 cursor-pointer"
          >
            <span>{xp} XP</span>
          </button>
          <button
            type="button"
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
            title={soundEnabled ? '关闭交互提示音' : '开启柔和交互提示音'}
            aria-label={soundEnabled ? '关闭交互提示音' : '开启柔和交互提示音'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A] cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-[#94A3B8]" />}
          </button>
        </div>
      </div>
    </header>
  );
};

interface BottomNavProps {
  activeView: MainView;
  onViewChange: (view: MainView) => void;
  arenaAlertCount?: number;
}

/** 手机及窄平板固定底部导航栏（< md）：门户态 4 格、课程内 5 格大触控目标 */
export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  onViewChange,
  arenaAlertCount = 0,
}) => {
  const isPortalMode = activeView === 'shelf' || activeView === 'course-preview';
  const items = isPortalMode ? PORTAL_NAV_ITEMS : COURSE_NAV_ITEMS;

  return (
    <nav
      aria-label="移动端主导航"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur md:hidden"
    >
      <div className={`grid ${isPortalMode ? 'grid-cols-4' : 'grid-cols-5'}`}>
        {items.map(({ id, mobileLabel, icon: Icon }) => {
          const isActive =
            activeView === id || (id === 'shelf' && activeView === 'course-preview');
          const showAlert = id === 'arena' && arenaAlertCount > 0;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onViewChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10.5px] transition-colors cursor-pointer ${
                isActive ? 'font-semibold text-[#0F172A]' : 'font-normal text-[#64748B]'
              }`}
            >
              {isActive && (
                <span className="absolute inset-x-3 top-0 h-[2px] rounded-b bg-[#0F172A]" />
              )}
              <span className="relative">
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#0F172A]' : 'text-[#64748B]'}`} />
                {showAlert && (
                  <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#D99B26] px-1 font-mono text-[9px] font-bold text-white">
                    {arenaAlertCount}
                  </span>
                )}
              </span>
              <span>{mobileLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
