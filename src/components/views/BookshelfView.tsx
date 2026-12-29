import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Edit3,
  HelpCircle,
  LayoutGrid,
  List,
  Play,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  COMPANION_VOLUMES,
  CompanionVolumeMeta,
  CourseCategory,
  PHYSICS_COURSES,
  PhysicsCourseMeta,
} from '../../data/coursesCatalog';
import { EXAM_PROBLEMS, HW_SETS_META } from '../../data/examProblems';
import { CourseId, HwSetId, SectionId } from '../../types/curriculum';
import { ArenaTab, ExamFilter } from './MasteryArenaView';
import { MathFormula, MathText } from '../math/MathFormula';

export type ShelfEntryMode = 'quick' | 'lecture' | 'problems';
type ShelfDisplayMode = 'bookshelf' | 'directory' | 'starmap';

interface BookshelfViewProps {
  examMastered: Record<string, boolean>;
  examMasteredCount: number;
  examTotalCount: number;
  hwSetStats: Record<HwSetId, { done: number; total: number }>;
  onOpenMechanics: (mode: ShelfEntryMode) => void;
  onOpenMechanicsSection: (sectionId: SectionId) => void;
  onOpenMechanicsArena: (opts?: {
    tab?: ArenaTab;
    hwFilter?: ExamFilter;
    focusProblemId?: string;
  }) => void;
  onOpenMechanicsModels: () => void;
  onOpenMechanicsSymbols: () => void;
  onOpenCoursePreview: (courseId: 'quantum' | 'thermo') => void;
  onOpenGuide: () => void;
}

/** 封面专属学术矢量插画（纯矢量、零外部图片，支持悬停微动效） */
const CourseCoverArt: React.FC<{ courseId: CourseId; animated: boolean }> = ({
  courseId,
  animated,
}) => {
  const animCls = animated ? 'book-art-animate' : '';

  if (courseId === 'mechanics') {
    // 深海蓝封面：金色微积分/相空间作用量曲线与能量积分条（致敬经典学术封面）
    return (
      <svg viewBox="0 0 180 116" className={`h-full w-full ${animCls}`} fill="none">
        {/* 坐标轴 */}
        <line x1="16" y1="98" x2="168" y2="98" stroke="rgba(255,255,255,0.38)" strokeWidth="1" />
        <line x1="22" y1="14" x2="22" y2="104" stroke="rgba(255,255,255,0.38)" strokeWidth="1" />
        {/* 作用量积分竖条 */}
        {[28, 36, 44, 52, 60, 68, 76, 84, 92, 100, 108, 116, 124, 132, 140].map((x) => {
          const u = (x - 22) / 136;
          const y = 98 - 70 * Math.pow(Math.sin(Math.PI * u), 1.35) * (1 - 0.18 * u);
          return (
            <rect
              key={x}
              x={x - 2.2}
              y={y}
              width="4.4"
              height={Math.max(2, 98 - y)}
              fill="rgba(232,184,88,0.22)"
              stroke="rgba(232,184,88,0.52)"
              strokeWidth="0.65"
            />
          );
        })}
        {/* 光滑主轨线 */}
        <path
          d="M 22 96 C 46 28, 86 14, 116 54 C 134 78, 148 92, 162 96"
          stroke="#F8FAFC"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* 虚线相空间等能椭圆 */}
        <ellipse
          cx="94"
          cy="62"
          rx="44"
          ry="18"
          stroke="rgba(232,184,88,0.65)"
          strokeWidth="1.1"
          strokeDasharray="3.5 3"
        />
        <circle cx="88" cy="36" r="3.4" fill="#E8B858" stroke="#FFFFFF" strokeWidth="1.2" />
        <circle cx="130" cy="72" r="2.6" fill="#5EEAD4" />
      </svg>
    );
  }

  if (courseId === 'quantum') {
    // 冰川蓝封面：量子谐振子/深势阱波函数 ψ_n(x) 与径向相干波纹
    return (
      <svg viewBox="0 0 180 116" className={`h-full w-full ${animCls}`} fill="none">
        {/* 抛物势阱轮廓 */}
        <path
          d="M 24 16 Q 90 192 156 16"
          stroke="#4F6D9A"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          opacity="0.7"
        />
        {/* 三条能级基线 */}
        <line x1="36" y1="34" x2="144" y2="34" stroke="rgba(30,58,95,0.2)" strokeWidth="0.9" />
        <line x1="46" y1="62" x2="134" y2="62" stroke="rgba(30,58,95,0.2)" strokeWidth="0.9" />
        <line x1="58" y1="88" x2="122" y2="88" stroke="rgba(30,58,95,0.2)" strokeWidth="0.9" />
        {/* n=3 激发态波函数 */}
        <path
          d="M 38 34 Q 54 14 70 34 T 106 34 T 142 34"
          stroke="#1E3A5F"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* n=2 激发态填充与曲线 */}
        <path
          d="M 48 62 Q 69 40 90 62 T 132 62 Z"
          fill="rgba(37,99,235,0.14)"
        />
        <path
          d="M 48 62 Q 69 40 90 62 T 132 62"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* n=1 基态高斯波包 */}
        <path
          d="M 60 88 Q 90 66 120 88 Z"
          fill="rgba(13,148,136,0.18)"
        />
        <path
          d="M 60 88 Q 90 66 120 88"
          stroke="#0F766E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="90" cy="62" r="2.8" fill="#2563EB" />
      </svg>
    );
  }

  // 暖杏陶封面：热力学与统计物理 — 麦克斯韦-玻尔兹曼分布与 3D 态曲面网格
  return (
    <svg viewBox="0 0 180 116" className={`h-full w-full ${animCls}`} fill="none">
      {/* 坐标基线 */}
      <line x1="16" y1="98" x2="166" y2="98" stroke="rgba(92,67,56,0.45)" strokeWidth="1" />
      <line x1="22" y1="18" x2="22" y2="104" stroke="rgba(92,67,56,0.45)" strokeWidth="1" />
      {/* 低温高窄分布（背景参考） */}
      <path
        d="M 22 98 C 38 96, 52 24, 68 24 C 84 24, 102 88, 152 97"
        stroke="rgba(154,52,18,0.45)"
        strokeWidth="1.3"
        strokeDasharray="3.5 2.5"
      />
      {/* 阴影面积与主麦克斯韦分布 */}
      <path
        d="M 22 98 C 46 96, 68 38, 92 38 C 116 38, 134 86, 162 97 L 162 98 Z"
        fill="rgba(194,65,12,0.16)"
      />
      <path
        d="M 22 98 C 46 96, 68 38, 92 38 C 116 38, 134 86, 162 97"
        stroke="#9A3412"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* 中心最概然速率竖线与卡诺循环微环 */}
      <line x1="92" y1="38" x2="92" y2="98" stroke="#C2410C" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
      <path
        d="M 114 26 Q 134 22 146 34 Q 140 50 122 52 Q 112 40 114 26 Z"
        fill="rgba(217,155,38,0.22)"
        stroke="#B45309"
        strokeWidth="1.2"
      />
      <circle cx="92" cy="38" r="3" fill="#C2410C" stroke="#FFFBEB" strokeWidth="1.2" />
    </svg>
  );
};

/** 第二排快捷分册封面矢量插画 */
const CompanionCoverArt: React.FC<{ id: CompanionVolumeMeta['id']; animated: boolean }> = ({
  id,
  animated,
}) => {
  const animCls = animated ? 'book-art-animate' : '';

  if (id === 'exam-bank') {
    return (
      <svg viewBox="0 0 160 96" className={`h-full w-full ${animCls}`} fill="none">
        <path d="M 20 78 Q 52 18 82 54 T 144 26" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
        <path d="M 20 78 Q 52 18 82 54 T 144 26 L 144 82 L 20 82 Z" fill="rgba(13,148,136,0.14)" />
        <circle cx="54" cy="40" r="3.2" fill="#0D9488" />
        <circle cx="114" cy="54" r="3.2" fill="#0F766E" />
        <line x1="20" y1="82" x2="146" y2="82" stroke="rgba(15,118,110,0.4)" strokeWidth="1" />
      </svg>
    );
  }
  if (id === 'models') {
    return (
      <svg viewBox="0 0 160 96" className={`h-full w-full ${animCls}`} fill="none">
        <ellipse cx="80" cy="50" rx="52" ry="26" stroke="#4F6D9A" strokeWidth="1.5" />
        <ellipse cx="80" cy="50" rx="34" ry="15" stroke="#4F6D9A" strokeWidth="1.1" strokeDasharray="3 3" />
        <ellipse cx="80" cy="50" rx="18" ry="26" stroke="#1E3A5F" strokeWidth="1.2" opacity="0.65" />
        <circle cx="122" cy="36" r="4" fill="#D99B26" />
        <line x1="80" y1="16" x2="80" y2="84" stroke="rgba(30,58,95,0.3)" strokeWidth="1" />
      </svg>
    );
  }
  if (id === 'mock-exam') {
    return (
      <svg viewBox="0 0 160 96" className={`h-full w-full ${animCls}`} fill="none">
        {[28, 48, 68, 88, 108, 128].map((x, i) => {
          const h = [26, 48, 38, 62, 44, 54][i];
          return (
            <rect
              key={x}
              x={x - 6}
              y={80 - h}
              width="12"
              height={h}
              rx="2"
              fill={i === 3 ? 'rgba(180,83,9,0.34)' : 'rgba(217,155,38,0.22)'}
              stroke="#B45309"
              strokeWidth="1.1"
            />
          );
        })}
        <line x1="18" y1="80" x2="144" y2="80" stroke="rgba(120,53,15,0.45)" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 96" className={`h-full w-full ${animCls}`} fill="none">
      <path d="M 22 70 C 44 26, 72 26, 80 50 C 88 74, 116 74, 138 28" stroke="#4F46E5" strokeWidth="1.8" />
      <circle cx="80" cy="50" r="22" stroke="rgba(79,70,229,0.32)" strokeWidth="1.2" strokeDasharray="3 3" />
      <text
        x="22"
        y="24"
        fill="#312E81"
        fontSize="13.5"
        fontFamily='"YouYuan", "幼圆", "Yuanti SC", "STYuanti", "Hiragino Maru Gothic ProN", "SF Pro Rounded", ui-rounded, "PingFang SC", "Microsoft YaHei", sans-serif'
        fontStyle="italic"
      >
        L, H
      </text>
      <text
        x="104"
        y="86"
        fill="#4338CA"
        fontSize="12.5"
        fontFamily='"YouYuan", "幼圆", "Yuanti SC", "STYuanti", "Hiragino Maru Gothic ProN", "SF Pro Rounded", ui-rounded, "PingFang SC", "Microsoft YaHei", sans-serif'
        fontStyle="italic"
      >
        [u, v]
      </text>
    </svg>
  );
};

/**
 * PhysicsLab v0.4.0 物理书架总入口（参考 Unimathity 3D 精装学术书架美学）
 */
export const BookshelfView: React.FC<BookshelfViewProps> = ({
  examMastered,
  examMasteredCount,
  examTotalCount,
  hwSetStats,
  onOpenMechanics,
  onOpenMechanicsSection,
  onOpenMechanicsArena,
  onOpenMechanicsModels,
  onOpenMechanicsSymbols,
  onOpenCoursePreview,
  onOpenGuide,
}) => {
  const [entryMode, setEntryMode] = useState<ShelfEntryMode>('lecture');
  const [displayMode, setDisplayMode] = useState<ShelfDisplayMode>('bookshelf');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CourseCategory>('all');
  const [hoverMotion, setHoverMotion] = useState(true);
  const [query, setQuery] = useState('');
  const [activeStarNode, setActiveStarNode] = useState<CourseId>('mechanics');

  const nextMechanicsProblem = useMemo(
    () => EXAM_PROBLEMS.find((p) => !examMastered[p.id]) ?? null,
    [examMastered]
  );

  const visibleCourses = useMemo(() => {
    if (categoryFilter === 'all') return PHYSICS_COURSES;
    return PHYSICS_COURSES.filter((c) => c.category === categoryFilter);
  }, [categoryFilter]);

  const trimmedQ = query.trim().toLowerCase();

  // 全局实时搜索（匹配 3 门物理课程、各章大纲、28 道理论力学期末原题）
  const searchResults = useMemo(() => {
    if (!trimmedQ) return null;
    const matchedCourses = PHYSICS_COURSES.filter((c) =>
      [c.title, c.enTitle, c.tagline, c.textbookRef, ...c.chapters.map((ch) => `${ch.code} ${ch.title} ${ch.summary}`)]
        .join(' ')
        .toLowerCase()
        .includes(trimmedQ)
    );
    const matchedProblems = EXAM_PROBLEMS.filter((p) =>
      [p.code, p.title, p.sectionLabel, p.statement, p.feynmanIntuition]
        .join(' ')
        .toLowerCase()
        .includes(trimmedQ)
    ).slice(0, 8);
    return { matchedCourses, matchedProblems };
  }, [trimmedQ]);

  const handleBookClick = (course: PhysicsCourseMeta) => {
    if (course.id === 'mechanics') {
      onOpenMechanics(entryMode);
    } else {
      onOpenCoursePreview(course.id);
    }
  };

  const handleCompanionClick = (id: CompanionVolumeMeta['id']) => {
    if (id === 'exam-bank') onOpenMechanicsArena({ tab: 'exam-bank', hwFilter: 'all' });
    else if (id === 'models') onOpenMechanicsModels();
    else if (id === 'mock-exam') onOpenMechanicsArena({ tab: 'exam' });
    else onOpenMechanicsSymbols();
  };

  const entryHintText =
    entryMode === 'quick'
      ? '点《理论力学》将直接进入「首页指引 & 下一步原题向导」'
      : entryMode === 'lecture'
        ? '点《理论力学》将直接翻开「§5.1–§5.7 费曼讲义知识库」'
        : '点《理论力学》将直接进入「28 道期末抽考原题精刷库」';

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#F7F9FC]">
      {/* ================= 顶部学术书架控制栏（还原速览/讲义/题集 + 搜索 + 学科 + 书架/目录/星图 + 悬停动画） ================= */}
      <div className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8">
          {/* 左：速览 / 讲义 / 题集 */}
          <div className="flex items-center gap-1 sm:gap-2" role="tablist" aria-label="课程打开模式">
            {(
              [
                { id: 'quick', label: '速览', icon: Zap },
                { id: 'lecture', label: '讲义', icon: BookOpen },
                { id: 'problems', label: '题集', icon: Edit3 },
              ] as { id: ShelfEntryMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map(({ id, label, icon: Icon }) => {
              const active = entryMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEntryMode(id)}
                  className={`relative inline-flex min-h-[34px] items-center gap-1.5 px-2.5 py-1 text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'font-semibold text-[#0F172A]'
                      : 'font-normal text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#0F172A]' : 'text-[#94A3B8]'}`} />
                  <span>{label}</span>
                  {active && (
                    <span className="absolute inset-x-2 -bottom-2.5 h-[2px] rounded-full bg-[#0F172A]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* 中：搜索课程、章节或期末原题 */}
          <div className="relative order-3 w-full md:order-2 md:w-64 lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索课程、章节或期末原题..."
              aria-label="搜索课程、章节或期末原题"
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 pl-8 pr-3 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#4F6D9A] focus:bg-white focus:outline-none"
            />
          </div>

          {/* 右：学科筛选 + 书架/目录/星图 + 悬停动画 */}
          <div className="order-2 flex flex-wrap items-center gap-2 md:order-3">
            <select
              aria-label="按物理学科筛选"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | CourseCategory)}
              className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-[12px] font-medium text-[#475569] focus:border-[#4F6D9A] focus:outline-none cursor-pointer"
            >
              <option value="all">全部学科</option>
              <option value="classical">经典力学</option>
              <option value="quantum-stat">量子与统计</option>
            </select>

            <div
              className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px]"
              role="group"
              aria-label="视图切换"
            >
              {(
                [
                  { id: 'bookshelf', label: '书架', icon: LayoutGrid },
                  { id: 'directory', label: '目录', icon: List },
                  { id: 'starmap', label: '星图', icon: Compass },
                ] as { id: ShelfDisplayMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
              ).map(({ id, label, icon: Icon }) => {
                const active = displayMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDisplayMode(id)}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#0F172A] shadow-2xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={hoverMotion}
              onClick={() => setHoverMotion((v) => !v)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[12px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              title="开启或关闭书本悬停 3D 动效"
            >
              <span>悬停动画</span>
              <span
                className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                  hoverMotion ? 'bg-[#0F172A]' : 'bg-[#CBD5E1]'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    hoverMotion ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= 主画廊内容区 ================= */}
      <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-8 sm:py-8">
        {/* 顶部轻盈导引条：始终告诉你“当前正在学哪题”，一键续学零迷茫 */}
        <div className="mb-6 flex flex-col gap-2.5 rounded-xl border border-[#DBEAFE] bg-white px-4 py-3 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5 text-[13px] text-[#334155]">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2E486E]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <span className="font-semibold text-[#0F172A]">PhysicsLab 物理书架</span>
              <span className="mx-1.5 text-[#CBD5E1]">·</span>
              <span>
                《理论力学》原题进度 <strong className="font-mono text-[#0F766E]">{examMasteredCount}/{examTotalCount}</strong>，
                {entryHintText}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {nextMechanicsProblem ? (
              <button
                type="button"
                onClick={() =>
                  onOpenMechanicsArena({
                    tab: 'exam-bank',
                    hwFilter: nextMechanicsProblem.hwSet,
                    focusProblemId: nextMechanicsProblem.id,
                  })
                }
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>继续刷：{nextMechanicsProblem.code}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenMechanicsArena({ tab: 'exam' })}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
              >
                <span>28 题已全会 · 去模拟抽考</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FAFBFD] px-2.5 py-1 text-[12px] font-medium text-[#475569] hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#4F6D9A]" />
              <span>使用教程</span>
            </button>
          </div>
        </div>

        {/* 搜索结果浮层（输入关键词时实时展示） */}
        {searchResults && (
          <section className="mb-7 rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold text-[#0F172A]">
                搜索 “{query.trim()}” 的结果（课程 {searchResults.matchedCourses.length} 门 · 原题 {searchResults.matchedProblems.length} 题）
              </h2>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[12px] text-[#4F6D9A] hover:underline cursor-pointer"
              >
                清空搜索
              </button>
            </div>

            {searchResults.matchedCourses.length === 0 && searchResults.matchedProblems.length === 0 ? (
              <p className="text-[13px] text-[#64748B]">
                未找到匹配的课程或原题，试试搜「泊松」「拉格朗日」「抛物面」「薛定谔」「系综」或「1.8」。
              </p>
            ) : (
              <div className="space-y-3">
                {searchResults.matchedCourses.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {searchResults.matchedCourses.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleBookClick(c)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-3 py-2 text-left text-[12.5px] hover:border-[#4F6D9A] cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#4F6D9A]" />
                        <span className="font-semibold text-[#0F172A]">《{c.title}》</span>
                        <span className="text-[#64748B]">{c.statusLabel}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.matchedProblems.length > 0 && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {searchResults.matchedProblems.map((prob) => (
                      <button
                        key={prob.id}
                        type="button"
                        onClick={() =>
                          onOpenMechanicsArena({
                            tab: 'exam-bank',
                            hwFilter: prob.hwSet,
                            focusProblemId: prob.id,
                          })
                        }
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-3 py-2 text-left text-[12.5px] hover:border-[#4F6D9A] cursor-pointer"
                      >
                        <div className="min-w-0 flex-1 truncate">
                          <span className="mr-1.5 rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10.5px] text-white">
                            {prob.code}
                          </span>
                          <span className="font-medium text-[#0F172A]">{prob.title}</span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ================= 视图 A：3D 精装教材书架（默认主视图） ================= */}
        {displayMode === 'bookshelf' && (
          <div className="space-y-10">
            {/* 第一排书架：核心主修课（理论力学 · 量子力学 · 热力学与统计物理） */}
            <section>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <h1 className="text-[18px] font-bold tracking-tight text-[#0F172A]">
                    核心理论物理课
                  </h1>
                  <span className="text-[12.5px] text-[#64748B]">
                    点任意一本精装教材进入学习或交互预览
                  </span>
                </div>
                <span className="font-mono text-[11.5px] text-[#64748B]">
                  共 {visibleCourses.length} 门课程 · 持续扩充
                </span>
              </div>

              <div className="relative">
                <div className="book-stage mx-auto grid max-w-[920px] grid-cols-1 justify-items-center gap-8 px-2 pb-1 sm:grid-cols-3 sm:gap-7 md:gap-10">
                  {visibleCourses.map((course) => {
                    const isMech = course.id === 'mechanics';
                    const mechPct =
                      examTotalCount > 0
                        ? Math.round((examMasteredCount / examTotalCount) * 100)
                        : 0;
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => handleBookClick(course)}
                        className={`group hardcover-book flex aspect-[3/4] w-full max-w-[228px] flex-col justify-between overflow-visible text-left cursor-pointer focus:outline-none ${
                          hoverMotion ? 'hardcover-book-animated' : 'hardcover-book-static'
                        }`}
                        style={{
                          backgroundImage: `linear-gradient(155deg, ${course.palette.bgFrom} 0%, ${course.palette.bgTo} 100%)`,
                        }}
                      >
                        {/* 封面细网格底纹 */}
                        <div
                          className="pointer-events-none absolute inset-0 rounded-[3px_8px_8px_3px]"
                          style={{
                            backgroundImage: `linear-gradient(${course.palette.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${course.palette.gridColor} 1px, transparent 1px)`,
                            backgroundSize: '18px 18px',
                          }}
                        />

                        {/* 封面顶部：书名 + 英文副标题 + 右上角小书本符号 */}
                        <div className="relative z-10 px-5 pt-5 pl-6">
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="min-w-0">
                              <h2
                                className={`font-academic-serif font-bold leading-snug tracking-tight ${
                                  course.title.length > 5
                                    ? 'text-[15.5px] lg:text-[17.5px]'
                                    : 'text-[19px] lg:text-[21px]'
                                }`}
                                style={{ color: course.palette.titleColor }}
                              >
                                {course.title}
                              </h2>
                              <p
                                className="mt-0.5 text-[10.5px] font-medium leading-tight"
                                style={{ color: course.palette.subtitleColor }}
                              >
                                {course.enTitle}
                              </p>
                            </div>
                            <BookOpen
                              className="mt-1 h-4 w-4 shrink-0 opacity-75"
                              style={{ color: course.palette.titleColor }}
                            />
                          </div>
                        </div>

                        {/* 封面中央：专属数学物理矢量图 */}
                        <div className="relative z-10 mx-4 my-1 flex-1 pl-1">
                          <CourseCoverArt courseId={course.id} animated={hoverMotion} />
                        </div>

                        {/* 封面底部：状态徽章与实时学习进度 */}
                        <div className="relative z-10 px-5 pb-4 pl-6">
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className="inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                              style={{
                                backgroundColor: course.palette.badgeBg,
                                color: course.palette.badgeText,
                              }}
                            >
                              {isMech ? '已完整上线' : '先导预览'}
                            </span>
                            <span
                              className="font-mono text-[10.5px] font-semibold"
                              style={{ color: course.palette.subtitleColor }}
                            >
                              {isMech ? `${examMasteredCount}/${examTotalCount} 题` : '6 章大纲'}
                            </span>
                          </div>
                          {isMech ? (
                            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/20">
                              <div
                                className="h-full rounded-full bg-[#5EEAD4] transition-all"
                                style={{ width: `${Math.max(8, mechPct)}%` }}
                              />
                            </div>
                          ) : (
                            <div
                              className="mt-1.5 text-[10.5px] font-medium opacity-85"
                              style={{ color: course.palette.subtitleColor }}
                            >
                              含实时交互实验 · 点击体验 →
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 纯白雕塑感悬浮书架层板 */}
                <div className="bookshelf-plank mt-0.5 w-full" aria-hidden="true" />
              </div>
            </section>

            {/* 第二排书架：理论力学 · 期末实战快捷分册（立刻可用） */}
            {(categoryFilter === 'all' || categoryFilter === 'classical') && (
              <section>
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="text-[17px] font-bold tracking-tight text-[#0F172A]">
                      理论力学 · 备考专题分册
                    </h2>
                    <span className="text-[12.5px] text-[#64748B]">
                      高频功能一键直达，不用层层找菜单
                    </span>
                  </div>
                </div>

                <div className="relative">
                  <div className="book-stage mx-auto grid max-w-[980px] grid-cols-2 justify-items-center gap-6 px-2 pb-1 sm:grid-cols-4 sm:gap-6 md:gap-8">
                    {COMPANION_VOLUMES.map((vol) => (
                      <button
                        key={vol.id}
                        type="button"
                        onClick={() => handleCompanionClick(vol.id)}
                        className={`group hardcover-book flex aspect-[3/3.8] w-full max-w-[196px] flex-col justify-between overflow-visible text-left cursor-pointer focus:outline-none ${
                          hoverMotion ? 'hardcover-book-animated' : 'hardcover-book-static'
                        }`}
                        style={{
                          backgroundImage: `linear-gradient(155deg, ${vol.palette.bgFrom} 0%, ${vol.palette.bgTo} 100%)`,
                        }}
                      >
                        <div
                          className="pointer-events-none absolute inset-0 rounded-[3px_8px_8px_3px]"
                          style={{
                            backgroundImage: `linear-gradient(${vol.palette.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${vol.palette.gridColor} 1px, transparent 1px)`,
                            backgroundSize: '16px 16px',
                          }}
                        />

                        <div className="relative z-10 px-4 pt-4 pl-5">
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="min-w-0">
                              <h3
                                className="font-academic-serif text-[17px] font-bold leading-snug"
                                style={{ color: vol.palette.titleColor }}
                              >
                                {vol.title}
                              </h3>
                              <p
                                className="mt-0.5 truncate text-[10px] font-medium"
                                style={{ color: vol.palette.subtitleColor }}
                              >
                                {vol.enTitle}
                              </p>
                            </div>
                            <BookOpen
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70"
                              style={{ color: vol.palette.titleColor }}
                            />
                          </div>
                        </div>

                        <div className="relative z-10 mx-3 my-1 flex-1 pl-1">
                          <CompanionCoverArt id={vol.id} animated={hoverMotion} />
                        </div>

                        <div className="relative z-10 px-4 pb-3.5 pl-5">
                          <div
                            className="truncate text-[10.5px] font-medium"
                            style={{ color: vol.palette.subtitleColor }}
                          >
                            {vol.id === 'exam-bank'
                              ? `已会 ${examMasteredCount}/${examTotalCount} 题 →`
                              : `${vol.subtitle} →`}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* 第二排悬浮书架层板 */}
                  <div className="bookshelf-plank mt-0.5 w-full" aria-hidden="true" />
                </div>
              </section>
            )}
          </div>
        )}

        {/* ================= 视图 B：三门课程结构目录 ================= */}
        {displayMode === 'directory' && (
          <div className="space-y-5">
            {visibleCourses.map((course) => {
              const isMech = course.id === 'mechanics';
              return (
                <section
                  key={course.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[18px] font-bold text-[#0F172A]">《{course.title}》</h2>
                        <span className="text-[12.5px] text-[#64748B]">{course.enTitle}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isMech
                              ? 'bg-[#F0FDFA] text-[#0F766E]'
                              : 'bg-[#EFF6FF] text-[#1E3A5F]'
                          }`}
                        >
                          {course.statusLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] text-[#64748B]">{course.textbookRef}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookClick(course)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                    >
                      <span>{isMech ? '进入课程' : '打开预览与实验'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* 理论力学附加 6 次作业直达条 */}
                  {isMech && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] font-semibold text-[#475569]">期末作业原题直达：</span>
                      {HW_SETS_META.map((hw) => {
                        const st = hwSetStats[hw.hwSet];
                        return (
                          <button
                            key={hw.hwSet}
                            type="button"
                            onClick={() =>
                              onOpenMechanicsArena({ tab: 'exam-bank', hwFilter: hw.hwSet })
                            }
                            className="rounded-full border border-[#DBEAFE] bg-[#F8FAFF] px-2.5 py-1 text-[11.5px] font-medium text-[#1E3A5F] hover:border-[#4F6D9A] cursor-pointer"
                          >
                            {hw.label} ({st.done}/{st.total})
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {course.chapters.map((ch) => (
                      <button
                        key={ch.code}
                        type="button"
                        onClick={() => {
                          if (isMech && ch.sectionId) onOpenMechanicsSection(ch.sectionId);
                          else if (course.id === 'quantum' || course.id === 'thermo') {
                            onOpenCoursePreview(course.id);
                          }
                        }}
                        className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] p-3 text-left transition-colors hover:border-[#4F6D9A] hover:bg-white cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11.5px] font-semibold text-[#4F6D9A]">
                              {ch.code}
                            </span>
                            <ArrowRight className="h-3 w-3 text-[#94A3B8]" />
                          </div>
                          <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                            {ch.title}
                          </div>
                          <p className="mt-0.5 text-[12px] leading-snug text-[#64748B]">
                            <MathText text={ch.summary} />
                          </p>
                        </div>
                        <div className="mt-2 overflow-x-auto overflow-y-hidden text-[12px] text-[#334155]">
                          <MathFormula latex={ch.keyFormula} />
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* ================= 视图 C：理论物理知识星图 ================= */}
        {displayMode === 'starmap' && (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-bold text-[#0F172A]">
                  理论物理知识星图：三门课程如何用同一套数学语言相连？
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#64748B]">
                  点击星图上的任意学科节点，查看核心桥梁并一键直达该课程
                </p>
              </div>
            </div>

            <div className="mb-1.5 text-right text-[11px] text-[#64748B] md:hidden">
              ← 左右滑动查看完整理论物理知识星图 →
            </div>
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-3">
              <svg viewBox="0 0 760 310" className="mx-auto h-auto w-full min-w-[540px] max-w-[760px]">
                {/* 柔和背景轨道环 */}
                <ellipse cx="380" cy="155" rx="300" ry="122" fill="none" stroke="#E2E8F0" strokeDasharray="4 5" />
                <ellipse cx="380" cy="155" rx="190" ry="86" fill="none" stroke="#E2E8F0" strokeDasharray="3 4" />

                {/* 桥梁连线：理论力学 -> 量子力学 */}
                <path
                  d="M 185 138 Q 340 42 538 84"
                  fill="none"
                  stroke="#4F6D9A"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <rect x="277" y="48" width="196" height="24" rx="12" fill="#EFF6FF" stroke="#BFDBFE" />
                <text x="375" y="64" textAnchor="middle" fill="#1E3A5F" fontSize="11.5" fontWeight="600">
                  正则量子化 {'{'}u,v{'}'} → [û,v̂]/iℏ
                </text>

                {/* 桥梁连线：理论力学 -> 热力学与统计物理 */}
                <path
                  d="M 185 178 Q 340 270 538 234"
                  fill="none"
                  stroke="#C2410C"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <rect x="272" y="236" width="206" height="24" rx="12" fill="#FFF7ED" stroke="#FED7AA" />
                <text x="375" y="252" textAnchor="middle" fill="#9A3412" fontSize="11.5" fontWeight="600">
                  相空间刘维尔定理 dρ/dt = 0
                </text>

                {/* 桥梁连线：量子力学 <-> 热力学与统计物理 */}
                <line
                  x1="590"
                  y1="132"
                  x2="590"
                  y2="188"
                  stroke="#0D9488"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <rect x="524" y="149" width="132" height="22" rx="11" fill="#F0FDFA" stroke="#99F6E4" />
                <text x="590" y="164" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="600">
                  玻色 / 费米量子统计
                </text>

                {/* 节点 1：理论力学 */}
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveStarNode('mechanics')}
                  onDoubleClick={() => onOpenMechanics(entryMode)}
                >
                  <circle
                    cx="148"
                    cy="158"
                    r={activeStarNode === 'mechanics' ? 62 : 56}
                    fill="#1C3454"
                    stroke={activeStarNode === 'mechanics' ? '#E8B858' : '#94A3B8'}
                    strokeWidth={activeStarNode === 'mechanics' ? 3.5 : 1.5}
                  />
                  <text x="148" y="150" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">
                    理论力学
                  </text>
                  <text x="148" y="168" textAnchor="middle" fill="#BFDBFE" fontSize="10.5">
                    L · H · [u, v] · δS=0
                  </text>
                  <text x="148" y="185" textAnchor="middle" fill="#5EEAD4" fontSize="10" fontWeight="600">
                    已上线 · {examMasteredCount}/{examTotalCount} 题
                  </text>
                </g>

                {/* 节点 2：量子力学 */}
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveStarNode('quantum')}
                  onDoubleClick={() => onOpenCoursePreview('quantum')}
                >
                  <circle
                    cx="590"
                    cy="84"
                    r={activeStarNode === 'quantum' ? 54 : 48}
                    fill="#DBE7F3"
                    stroke={activeStarNode === 'quantum' ? '#2563EB' : '#94A3B8'}
                    strokeWidth={activeStarNode === 'quantum' ? 3 : 1.5}
                  />
                  <text x="590" y="80" textAnchor="middle" fill="#0F172A" fontSize="15" fontWeight="700">
                    量子力学
                  </text>
                  <text x="590" y="98" textAnchor="middle" fill="#1E3A5F" fontSize="10.5">
                    iℏ∂tΨ = ĤΨ
                  </text>
                </g>

                {/* 节点 3：热力学与统计物理 */}
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveStarNode('thermo')}
                  onDoubleClick={() => onOpenCoursePreview('thermo')}
                >
                  <circle
                    cx="590"
                    cy="236"
                    r={activeStarNode === 'thermo' ? 54 : 48}
                    fill="#F2DDD1"
                    stroke={activeStarNode === 'thermo' ? '#C2410C' : '#94A3B8'}
                    strokeWidth={activeStarNode === 'thermo' ? 3 : 1.5}
                  />
                  <text x="590" y="228" textAnchor="middle" fill="#271C19" fontSize="13.5" fontWeight="700">
                    热力学与
                  </text>
                  <text x="590" y="244" textAnchor="middle" fill="#271C19" fontSize="13.5" fontWeight="700">
                    统计物理
                  </text>
                  <text x="590" y="260" textAnchor="middle" fill="#9A3412" fontSize="9.2">
                    S · Z · F = −kT lnZ
                  </text>
                </g>
              </svg>
            </div>

            {/* 选中星图节点的详情与直达按钮 */}
            {(() => {
              const sel = PHYSICS_COURSES.find((c) => c.id === activeStarNode) ?? PHYSICS_COURSES[0];
              return (
                <div className="flex flex-col gap-3 rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-bold text-[#0F172A]">《{sel.title}》</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#4F6D9A] border border-[#DBEAFE]">
                        {sel.statusLabel}
                      </span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#334155]">
                      <MathText text={sel.bridgeText} />
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookClick(sel)}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                  >
                    <span>{sel.id === 'mechanics' ? '进入《理论力学》' : `体验《${sel.title}》先导实验`}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })()}
          </section>
        )}
      </div>
    </div>
  );
};

export default BookshelfView;
