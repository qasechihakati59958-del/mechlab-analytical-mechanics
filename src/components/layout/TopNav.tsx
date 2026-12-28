import React from 'react';
import {
  Compass,
  BookOpen,
  HelpCircle,
  LayoutGrid,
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

const NAV_ITEMS: {
  id: MainView;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'guide', label: '首页指引', mobileLabel: '指引', icon: Compass },
  { id: 'arena', label: '期末原题', mobileLabel: '原题', icon: Target },
  { id: 'knowledge', label: '知识库', mobileLabel: '知识库', icon: BookOpen },
  { id: 'overview', label: '交互模型', mobileLabel: '模型', icon: LayoutGrid },
  { id: 'symbols', label: '符号速查', mobileLabel: '符号', icon: Sigma },
];

/** 顶部极简学术导航栏（v0.3.1：聚焦 28 道期末原题，内置随时可呼出的使用教程按钮） */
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
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white/95 px-3 sm:px-5 backdrop-blur">
      {/* 左侧品牌与目录控制按钮 */}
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
          onClick={() => onViewChange('guide')}
          className="flex items-center gap-2 text-left cursor-pointer min-w-0"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
              <ellipse cx="12" cy="12" rx="8.5" ry="5" />
              <circle cx="17.8" cy="9.2" r="2" fill="#D99B26" stroke="none" />
              <path d="M12 4v16" strokeOpacity="0.45" strokeWidth="1.2" />
            </svg>
          </span>
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-[15px] font-semibold tracking-tight text-[#0F172A]">
              MechLab
            </span>
            <span className="hidden lg:inline rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4F6D9A]">
              v0.3.1
            </span>
            <span className="hidden xl:inline text-[#CBD5E1]">·</span>
            <span className="hidden xl:inline truncate text-[13px] font-medium text-[#475569]">
              理论力学期末原题定制版
            </span>
          </div>
        </button>
      </div>

      {/* 中间/右侧导航 + 使用教程 + 紧凑 XP 与静音开关（>= md 显示顶栏导航，< md 交由固定 5 格底栏） */}
      <div className="flex h-full shrink-0 items-center gap-1.5 lg:gap-4">
        <nav className="hidden md:flex h-full items-center gap-1.5 lg:gap-4" aria-label="主视图切换">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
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
            <span className="md:hidden xl:inline">教程</span>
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

/** 手机及窄平板固定底部导航栏（< md）：5 格大触控目标 + iOS 安全区适配 */
export const BottomNav: React.FC<BottomNavProps> = ({
  activeView,
  onViewChange,
  arenaAlertCount = 0,
}) => {
  return (
    <nav
      aria-label="移动端主导航"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-5">
        {NAV_ITEMS.map(({ id, mobileLabel, icon: Icon }) => {
          const isActive = activeView === id;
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
