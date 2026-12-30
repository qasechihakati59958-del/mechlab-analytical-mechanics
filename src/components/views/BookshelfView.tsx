import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Compass,
  FlaskConical,
  LayoutGrid,
  List,
  Play,
  Search,
  Target,
} from 'lucide-react';
import {
  COMPANION_VOLUMES,
  CompanionVolumeMeta,
  PHYSICS_COURSES,
  PhysicsCourseMeta,
} from '../../data/coursesCatalog';
import { EXAM_PROBLEMS, HW_SETS_META } from '../../data/examProblems';
import { CourseId, HwSetId, SectionId } from '../../types/curriculum';
import { ArenaTab, ExamFilter } from './MasteryArenaView';
import { MathFormula, MathText } from '../math/MathFormula';

export type ShelfEntryMode = 'quick' | 'lecture' | 'problems';
type ShelfDisplayMode = 'bookshelf' | 'directory' | 'starmap';

const SVG_MATH_FONT = 'Georgia, "Times New Roman", serif';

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
  onOpenGuide?: () => void;
}

/** 封面专属学术矢量插画（纯矢量、零外部图片，遵循系统减弱动效偏好） */
const CourseCoverArt: React.FC<{ courseId: CourseId }> = ({ courseId }) => {
  if (courseId === 'mechanics') {
    return (
      <svg viewBox="0 0 180 116" className="book-art-animate h-full w-full" fill="none">
        <line x1="16" y1="98" x2="168" y2="98" stroke="rgba(255,255,255,0.38)" strokeWidth="1" />
        <line x1="22" y1="14" x2="22" y2="104" stroke="rgba(255,255,255,0.38)" strokeWidth="1" />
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
        <path
          d="M 22 96 C 46 28, 86 14, 116 54 C 134 78, 148 92, 162 96"
          stroke="#F8FAFC"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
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
    return (
      <svg viewBox="0 0 180 116" className="book-art-animate h-full w-full" fill="none">
        <path
          d="M 24 16 Q 90 192 156 16"
          stroke="#4F6D9A"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          opacity="0.7"
        />
        <line x1="36" y1="34" x2="144" y2="34" stroke="rgba(30,58,95,0.2)" strokeWidth="0.9" />
        <line x1="46" y1="62" x2="134" y2="62" stroke="rgba(30,58,95,0.2)" strokeWidth="0.9" />
        <line x1="58" y1="88" x2="122" y2="88" stroke="rgba(30,58,95,0.2)" strokeWidth="0.9" />
        <path
          d="M 38 34 Q 54 14 70 34 T 106 34 T 142 34"
          stroke="#1E3A5F"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M 48 62 Q 69 40 90 62 T 132 62 Z" fill="rgba(37,99,235,0.14)" />
        <path
          d="M 48 62 Q 69 40 90 62 T 132 62"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M 60 88 Q 90 66 120 88 Z" fill="rgba(13,148,136,0.18)" />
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

  return (
    <svg viewBox="0 0 180 116" className="book-art-animate h-full w-full" fill="none">
      <line x1="16" y1="98" x2="166" y2="98" stroke="rgba(92,67,56,0.45)" strokeWidth="1" />
      <line x1="22" y1="18" x2="22" y2="104" stroke="rgba(92,67,56,0.45)" strokeWidth="1" />
      <path
        d="M 22 98 C 38 96, 52 24, 68 24 C 84 24, 102 88, 152 97"
        stroke="rgba(154,52,18,0.45)"
        strokeWidth="1.3"
        strokeDasharray="3.5 2.5"
      />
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

const COMPANION_STYLE_MAP: Record<
  CompanionVolumeMeta['id'],
  { accent: string; iconBg: string; iconColor: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  'exam-bank': {
    accent: '#0D9488',
    iconBg: '#F0FDFA',
    iconColor: '#0F766E',
    Icon: ClipboardCheck,
  },
  models: {
    accent: '#4F6D9A',
    iconBg: '#EFF6FF',
    iconColor: '#1E3A5F',
    Icon: FlaskConical,
  },
  'mock-exam': {
    accent: '#D99B26',
    iconBg: '#FFFBEB',
    iconColor: '#B45309',
    Icon: Target,
  },
  symbols: {
    accent: '#4F46E5',
    iconBg: '#EEF2FF',
    iconColor: '#3730A3',
    Icon: BookMarked,
  },
};

/**
 * PhysicsLab 物理书架总入口（克制、清晰的学术画廊风格）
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
}) => {
  const [displayMode, setDisplayMode] = useState<ShelfDisplayMode>('bookshelf');
  const [query, setQuery] = useState('');
  const [activeStarNode, setActiveStarNode] = useState<CourseId>('mechanics');

  const nextMechanicsProblem = useMemo(
    () => EXAM_PROBLEMS.find((p) => !examMastered[p.id]) ?? null,
    [examMastered]
  );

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
      onOpenMechanics('lecture');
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

  const handleStarNodeKeyDown = (e: React.KeyboardEvent<SVGGElement>, courseId: CourseId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (activeStarNode === courseId) {
        if (courseId === 'mechanics') onOpenMechanics('lecture');
        else onOpenCoursePreview(courseId);
      } else {
        setActiveStarNode(courseId);
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#F7F8FA]">
      {/* ================= 合并后的单行画廊工具条 ================= */}
      <div className="border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-8">
          {/* 左：原题进度摘要 + 一键续刷 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#475569]">
              <span className="font-semibold text-[#0F172A]">《理论力学》</span>
              <span>原题</span>
              <strong className="font-mono tabular-nums text-[#0F766E]">
                {examMasteredCount}/{examTotalCount}
              </strong>
            </span>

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
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[#0F172A] px-2.5 py-1 text-[12px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>继续刷：{nextMechanicsProblem.code}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenMechanicsArena({ tab: 'exam' })}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-[#0F172A] px-2.5 py-1 text-[12px] font-medium text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
              >
                <span>28 题已全会 · 去模拟抽考</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenMechanics('quick')}
              className="hidden sm:inline-flex min-h-[32px] items-center rounded-md border border-[#E2E8F0] bg-[#FAFBFD] px-2.5 py-1 text-[12px] font-medium text-[#475569] transition-colors hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
            >
              学习指引
            </button>
          </div>

          {/* 中：搜索框 */}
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

          {/* 右：书架 / 目录 / 星图 */}
          <div
            className="order-2 inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[12px] md:order-3"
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
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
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
        </div>
      </div>

      {/* ================= 主画廊内容区 ================= */}
      <div className="mx-auto max-w-[1140px] px-4 py-6 sm:px-8 sm:py-9">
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
          <div className="space-y-9">
            {/* 主书架：核心理论物理课（理论力学 · 量子力学 · 热力学与统计物理） */}
            <section>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h1 className="text-[19px] font-bold tracking-tight text-[#0F172A]">
                    核心理论物理课
                  </h1>
                  <span className="text-[12.5px] text-[#64748B]">
                    点击《理论力学》翻开完整讲义，点击其余两卷体验交互预览
                  </span>
                </div>
                <span className="font-mono text-[11.5px] text-[#64748B]">
                  {PHYSICS_COURSES.length} 卷核心课程
                </span>
              </div>

              <div className="relative">
                <div className="book-stage mx-auto grid max-w-[920px] grid-cols-1 justify-items-center gap-8 px-2 pb-1 sm:grid-cols-3 sm:gap-7 md:gap-10">
                  {PHYSICS_COURSES.map((course) => {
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
                        className="group hardcover-book hardcover-book-animated flex aspect-[3/4] w-full max-w-[232px] flex-col justify-between overflow-visible text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F6D9A]"
                        style={{
                          backgroundImage: `linear-gradient(155deg, ${course.palette.bgFrom} 0%, ${course.palette.bgTo} 100%)`,
                        }}
                      >
                        <div
                          className="pointer-events-none absolute inset-0 rounded-[3px_8px_8px_3px]"
                          style={{
                            backgroundImage: `linear-gradient(${course.palette.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${course.palette.gridColor} 1px, transparent 1px)`,
                            backgroundSize: '18px 18px',
                          }}
                        />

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

                        <div className="relative z-10 mx-4 my-1 flex-1 pl-1">
                          <CourseCoverArt courseId={course.id} />
                        </div>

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
                              className="font-mono text-[10.5px] font-semibold tabular-nums"
                              style={{ color: course.palette.subtitleColor }}
                            >
                              {isMech ? `${examMasteredCount}/${examTotalCount} 题` : '6 章大纲'}
                            </span>
                          </div>
                          {isMech ? (
                            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/20">
                              <div
                                className="h-full rounded-full bg-[#5EEAD4] transition-all"
                                style={{ width: `${mechPct > 0 ? Math.max(6, mechPct) : 0}%` }}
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

                {/* 仅在横向排布（sm 及以上）展示雕塑感悬浮层板，避免移动端单列视觉突兀 */}
                <div className="bookshelf-plank mt-0.5 hidden w-full sm:block" aria-hidden="true" />
              </div>
            </section>

            {/* 理论力学快捷索引书签栏：轻盈、克制，不与上方精装主书争抢视觉重心 */}
            <section>
              <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="text-[15.5px] font-bold tracking-tight text-[#0F172A]">
                    《理论力学》快捷书签
                  </h2>
                  <span className="text-[12.5px] text-[#64748B]">
                    高频备考工具一键直达
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenMechanics('quick')}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#4F6D9A] hover:text-[#1E3A5F] cursor-pointer"
                >
                  <span>查看 6 次作业路线指引</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {COMPANION_VOLUMES.map((vol) => {
                  const cfg = COMPANION_STYLE_MAP[vol.id];
                  const Icon = cfg.Icon;
                  return (
                    <button
                      key={vol.id}
                      type="button"
                      onClick={() => handleCompanionClick(vol.id)}
                      className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 text-left transition-all hover:border-[#CBD5E1] hover:shadow-xs cursor-pointer"
                    >
                      <span
                        className="absolute inset-y-0 left-0 w-[3px]"
                        style={{ backgroundColor: cfg.accent }}
                        aria-hidden="true"
                      />
                      <span
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: cfg.iconBg, color: cfg.iconColor }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[14px] font-semibold text-[#0F172A] group-hover:text-[#1E3A5F]">
                            {vol.title}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F172A]" />
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-[#64748B]">
                          {vol.id === 'exam-bank'
                            ? `已掌握 ${examMasteredCount}/${examTotalCount} 题`
                            : vol.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ================= 视图 B：三门课程结构目录 ================= */}
        {displayMode === 'directory' && (
          <div className="space-y-5">
            {PHYSICS_COURSES.map((course) => {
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
                      <span>{isMech ? '进入讲义' : '打开预览与实验'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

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
                            className="rounded-full border border-[#DBEAFE] bg-[#F8FAFF] px-2.5 py-1 text-[11.5px] font-medium tabular-nums text-[#1E3A5F] hover:border-[#4F6D9A] cursor-pointer"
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
                  点击（或键盘 Tab + 回车）选中学科节点，双击或点下方按钮直达该课程
                </p>
              </div>
            </div>

            <div className="mb-1.5 text-right text-[11px] text-[#64748B] md:hidden">
              ← 左右滑动查看完整理论物理知识星图 →
            </div>
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-3">
              <svg viewBox="0 0 760 310" className="mx-auto h-auto w-full min-w-[540px] max-w-[760px]">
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
                <rect x="268" y="48" width="214" height="24" rx="12" fill="#EFF6FF" stroke="#BFDBFE" />
                <text x="375" y="64" textAnchor="middle" fill="#1E3A5F" fontSize="11.5" fontWeight="600">
                  正则量子化{' '}
                  <tspan fontFamily={SVG_MATH_FONT} fontStyle="italic" fontWeight="500">
                    {'{'}u, v{'}'} → [û, v̂] / iℏ
                  </tspan>
                </text>

                {/* 桥梁连线：理论力学 -> 热力学与统计物理 */}
                <path
                  d="M 185 178 Q 340 270 538 234"
                  fill="none"
                  stroke="#C2410C"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <rect x="268" y="236" width="214" height="24" rx="12" fill="#FFF7ED" stroke="#FED7AA" />
                <text x="375" y="252" textAnchor="middle" fill="#9A3412" fontSize="11.5" fontWeight="600">
                  相空间刘维尔定理{' '}
                  <tspan fontFamily={SVG_MATH_FONT} fontStyle="italic" fontWeight="500">
                    dρ/dt = 0
                  </tspan>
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
                  role="button"
                  tabIndex={0}
                  aria-label="选择理论力学节点"
                  aria-pressed={activeStarNode === 'mechanics'}
                  className="cursor-pointer focus:outline-none"
                  onClick={() => setActiveStarNode('mechanics')}
                  onDoubleClick={() => onOpenMechanics('lecture')}
                  onKeyDown={(e) => handleStarNodeKeyDown(e, 'mechanics')}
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
                  <text
                    x="148"
                    y="168"
                    textAnchor="middle"
                    fill="#BFDBFE"
                    fontSize="11"
                    fontFamily={SVG_MATH_FONT}
                    fontStyle="italic"
                  >
                    L · H · {'{'}u, v{'}'} · δS = 0
                  </text>
                  <text x="148" y="185" textAnchor="middle" fill="#5EEAD4" fontSize="10" fontWeight="600">
                    已上线 · {examMasteredCount}/{examTotalCount} 题
                  </text>
                </g>

                {/* 节点 2：量子力学 */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="选择量子力学节点"
                  aria-pressed={activeStarNode === 'quantum'}
                  className="cursor-pointer focus:outline-none"
                  onClick={() => setActiveStarNode('quantum')}
                  onDoubleClick={() => onOpenCoursePreview('quantum')}
                  onKeyDown={(e) => handleStarNodeKeyDown(e, 'quantum')}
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
                  <text
                    x="590"
                    y="98"
                    textAnchor="middle"
                    fill="#1E3A5F"
                    fontSize="11"
                    fontFamily={SVG_MATH_FONT}
                    fontStyle="italic"
                  >
                    iℏ ∂ₜΨ = ĤΨ
                  </text>
                </g>

                {/* 节点 3：热力学与统计物理 */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="选择热力学与统计物理节点"
                  aria-pressed={activeStarNode === 'thermo'}
                  className="cursor-pointer focus:outline-none"
                  onClick={() => setActiveStarNode('thermo')}
                  onDoubleClick={() => onOpenCoursePreview('thermo')}
                  onKeyDown={(e) => handleStarNodeKeyDown(e, 'thermo')}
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
                  <text
                    x="590"
                    y="260"
                    textAnchor="middle"
                    fill="#9A3412"
                    fontSize="9.8"
                    fontFamily={SVG_MATH_FONT}
                    fontStyle="italic"
                  >
                    S · Z · F = −kT ln Z
                  </text>
                </g>
              </svg>
            </div>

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
