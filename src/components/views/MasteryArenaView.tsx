import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileCheck2,
  Flame,
  FlaskConical,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Upload,
  Zap,
  XCircle,
  ChevronDown,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { CHAPTER_SECTIONS } from '../../data/curriculum';
import { SECTION_PEDAGOGY } from '../../data/beginnerGuide';
import {
  ARENA_QUESTIONS,
  FORMULA_MATCH_POOL,
  GUIDED_DRILLS,
  SECTION_BADGES,
  SEVEN_DAY_PLAN,
  TEACHBACK_CHECKPOINTS,
} from '../../data/masteryData';
import {
  EXAM_PROBLEMS,
  EXAM_TARGETED_QUESTIONS,
  HW_SETS_META,
} from '../../data/examProblems';
import { MasteryStore, REVIEW_INTERVALS_HOURS } from '../../hooks/useMasteryStore';
import { ArenaQuestion, ExamProblem, FormulaMatchPair, HwSetId, SectionId } from '../../types/curriculum';
import { MathFormula, MathText } from '../math/MathFormula';
import { ConceptQuiz } from '../learning/ConceptQuiz';
import { GuidedDrillCard } from '../learning/GuidedDrillCard';
import { FeynmanTeachBackCard } from '../learning/FeynmanBlocks';
import { ExamProblemCard } from '../learning/ExamProblemCard';
import { ExamLabTab, ExamOriginalsLab } from '../../simulations/ExamOriginalsLab';
import { playCorrectSound, playWrongSound } from '../../utils/soundFx';

export type ArenaTab = 'exam-bank' | 'section' | 'review' | 'exam' | 'match';
export type ExamFilter = 'all' | 'todo' | HwSetId;

interface MasteryArenaViewProps {
  mastery: MasteryStore;
  initialSectionId?: SectionId;
  initialTab?: ArenaTab;
  initialHwFilter?: ExamFilter;
  initialLabTab?: ExamLabTab;
  initialFocusProblemId?: string;
  navNonce?: number;
  onOpenGuide?: () => void;
  onJumpToKnowledge: (sectionId: SectionId, anchorId?: string) => void;
}

function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildAllQuestionsIndex(): Record<string, ArenaQuestion> {
  const map: Record<string, ArenaQuestion> = {};
  for (const q of EXAM_TARGETED_QUESTIONS) {
    map[q.id] = q;
  }
  for (const q of ARENA_QUESTIONS) {
    map[q.id] = q;
  }
  for (const sec of CHAPTER_SECTIONS) {
    const quizzes = SECTION_PEDAGOGY[sec.id]?.quizzes ?? [];
    for (const q of quizzes) {
      map[q.id] = {
        id: q.id,
        sectionId: sec.id,
        kind: '直觉辨析',
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    }
  }
  return map;
}

const ALL_QUESTIONS_MAP = buildAllQuestionsIndex();

/**
 * PhysicsLab v0.4.0 核心视图：「🎯 理论力学 · 期末原题与 7 天通关中心」
 */
export const MasteryArenaView: React.FC<MasteryArenaViewProps> = ({
  mastery,
  initialSectionId = '5.1',
  initialTab = 'exam-bank',
  initialHwFilter = 'all',
  initialLabTab,
  initialFocusProblemId,
  navNonce = 0,
  onOpenGuide,
  onJumpToKnowledge,
}) => {
  const [tab, setTab] = useState<ArenaTab>(initialTab);
  const [selectedSec, setSelectedSec] = useState<SectionId>(initialSectionId);
  const [examFilter, setExamFilter] = useState<ExamFilter>(initialHwFilter);
  const [focusedProblemId, setFocusedProblemId] = useState<string | null>(
    initialFocusProblemId ?? null
  );
  const [showExamLab, setShowExamLab] = useState<boolean>(Boolean(initialLabTab));
  const labNonceRef = useRef(0);
  const [labOverride, setLabOverride] = useState<{ nonce: number; tab: ExamLabTab } | null>(
    initialLabTab ? { nonce: 0, tab: initialLabTab } : null
  );
  const examLabRef = useRef<HTMLDivElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const [showSprintPlan, setShowSprintPlan] = useState(false);
  const [showSyncBox, setShowSyncBox] = useState(false);
  const [showTeachBackBonus, setShowTeachBackBonus] = useState(false);

  useEffect(() => {
    setSelectedSec(initialSectionId);
  }, [initialSectionId, navNonce]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, navNonce]);

  useEffect(() => {
    setExamFilter(initialHwFilter);
  }, [initialHwFilter, navNonce]);

  useEffect(() => {
    setFocusedProblemId(initialFocusProblemId ?? null);
    if (initialFocusProblemId) {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        document
          .getElementById(`exam-card-${initialFocusProblemId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 70);
      return () => {
        if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      };
    }
    return undefined;
  }, [initialFocusProblemId, navNonce]);

  useEffect(() => {
    if (initialLabTab) {
      labNonceRef.current += 1;
      setShowExamLab(true);
      setLabOverride({ nonce: labNonceRef.current, tab: initialLabTab });
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        examLabRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => {
        if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      };
    }
    return undefined;
  }, [initialLabTab, navNonce]);

  // 存档导出/导入状态
  const [copiedCode, setCopiedCode] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const freshReviewRef = useRef<HTMLDivElement | null>(null);

  // ============ Tab 2: 2 分钟艾宾浩斯保鲜速测状态 ============
  const [freshSession, setFreshSession] = useState<{
    sectionId: SectionId;
    questions: ArenaQuestion[];
    idx: number;
    answers: Record<string, number>;
    finished: boolean;
    outcome?: { passed: boolean; stageAdvanced: boolean; nextHours: number; gainedXp: number };
  } | null>(null);
  const [mistakeSelection, setMistakeSelection] = useState<Record<string, number>>({});

  // ============ Tab 3: 10 题期末模拟诊断状态 ============
  const [examSession, setExamSession] = useState<{
    questions: ArenaQuestion[];
    idx: number;
    answers: Record<string, number>;
    finished: boolean;
  } | null>(null);

  // 存档导入/重置后清空进行中的会话，防止残留旧题目或旧状态
  useEffect(() => {
    setFreshSession(null);
    setExamSession(null);
    setMistakeSelection({});
  }, [mastery.importNonce]);

  // ============ Tab 4: 30 秒公式闪电配对小游戏状态 ============
  const [matchGame, setMatchGame] = useState<{
    leftCards: FormulaMatchPair[];
    rightCards: FormulaMatchPair[];
    matchedIds: Record<string, boolean>;
    pickedLeftId: string | null;
    pickedRightId: string | null;
    mismatchPair: [string, string] | null;
    startedAt: number | null;
    elapsedSec: number;
    wrongTries: number;
    won: boolean;
  }>(() => {
    const picked = shuffleArray(FORMULA_MATCH_POOL).slice(0, 6);
    return {
      leftCards: shuffleArray(picked),
      rightCards: shuffleArray(picked),
      matchedIds: {},
      pickedLeftId: null,
      pickedRightId: null,
      mismatchPair: null,
      startedAt: null,
      elapsedSec: 0,
      wrongTries: 0,
      won: false,
    };
  });
  const mismatchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (tab !== 'match' || !matchGame.startedAt || matchGame.won) return;
    const id = window.setInterval(() => {
      setMatchGame((prev) =>
        prev.startedAt && !prev.won
          ? { ...prev, elapsedSec: Number(((Date.now() - prev.startedAt) / 1000).toFixed(1)) }
          : prev
      );
    }, 100);
    return () => window.clearInterval(id);
  }, [tab, matchGame.startedAt, matchGame.won]);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) window.clearTimeout(mismatchTimerRef.current);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const startNewMatchRound = () => {
    if (mismatchTimerRef.current !== null) window.clearTimeout(mismatchTimerRef.current);
    const picked = shuffleArray(FORMULA_MATCH_POOL).slice(0, 6);
    setMatchGame({
      leftCards: shuffleArray(picked),
      rightCards: shuffleArray(picked),
      matchedIds: {},
      pickedLeftId: null,
      pickedRightId: null,
      mismatchPair: null,
      startedAt: null,
      elapsedSec: 0,
      wrongTries: 0,
      won: false,
    });
  };

  /** 纯更新器 + 外部触发音效与父级记录，彻底兼容 React.StrictMode 无双次加分 */
  const evaluateMatchPair = (leftId: string, rightId: string, curStartedAt: number) => {
    if (matchGame.won || matchGame.matchedIds[leftId] || matchGame.matchedIds[rightId]) return;

    if (leftId === rightId) {
      const nextMatched = { ...matchGame.matchedIds, [leftId]: true };
      const matchedCount = Object.keys(nextMatched).length;
      const allCleared = matchGame.leftCards.every((c) => nextMatched[c.id]);
      const finalSec = Number(((Date.now() - curStartedAt) / 1000).toFixed(1));

      setMatchGame((prev) => ({
        ...prev,
        startedAt: prev.startedAt ?? curStartedAt,
        matchedIds: { ...prev.matchedIds, [leftId]: true },
        pickedLeftId: null,
        pickedRightId: null,
        mismatchPair: null,
        elapsedSec: allCleared ? finalSec : prev.elapsedSec,
        won: allCleared,
      }));

      if (allCleared) {
        mastery.recordMatchWin(finalSec);
      } else {
        playCorrectSound(mastery.state.soundEnabled, matchedCount);
      }
    } else {
      playWrongSound(mastery.state.soundEnabled);
      setMatchGame((prev) => ({
        ...prev,
        startedAt: prev.startedAt ?? curStartedAt,
        pickedLeftId: null,
        pickedRightId: null,
        mismatchPair: [leftId, rightId],
        wrongTries: prev.wrongTries + 1,
      }));
      if (mismatchTimerRef.current !== null) window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = window.setTimeout(() => {
        setMatchGame((prev) => ({ ...prev, mismatchPair: null }));
      }, 550);
    }
  };

  const handleMatchPick = (side: 'left' | 'right', id: string) => {
    if (matchGame.won || matchGame.matchedIds[id]) return;
    const now = Date.now();
    const startedAt = matchGame.startedAt ?? now;

    if (side === 'left') {
      if (matchGame.pickedRightId) {
        evaluateMatchPair(id, matchGame.pickedRightId, startedAt);
      } else {
        setMatchGame((prev) => ({
          ...prev,
          startedAt,
          pickedLeftId: prev.pickedLeftId === id ? null : id,
          mismatchPair: null,
        }));
      }
    } else {
      if (matchGame.pickedLeftId) {
        evaluateMatchPair(matchGame.pickedLeftId, id, startedAt);
      } else {
        setMatchGame((prev) => ({
          ...prev,
          startedAt,
          pickedRightId: prev.pickedRightId === id ? null : id,
          mismatchPair: null,
        }));
      }
    }
  };

  const startFreshnessReview = (secId: SectionId) => {
    const pool = Object.values(ALL_QUESTIONS_MAP).filter((q) => q.sectionId === secId);
    const chosen = shuffleArray(pool).slice(0, Math.min(4, pool.length));
    setFreshSession({
      sectionId: secId,
      questions: chosen,
      idx: 0,
      answers: {},
      finished: false,
    });
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      freshReviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 40);
  };

  const startFinalExam = () => {
    const picked: ArenaQuestion[] = [];
    const usedIds = new Set<string>();

    // 第一阶段：按 §5.1–§5.7 全 7 节分层抽题，每节优先抽 1 道作业原题（确保每节必有题，诊断条绝不虚报 0/0）
    for (const sec of CHAPTER_SECTIONS) {
      const targeted = shuffleArray(
        EXAM_TARGETED_QUESTIONS.filter((q) => q.sectionId === sec.id && !usedIds.has(q.id))
      )[0];
      const fallback =
        targeted ??
        shuffleArray(ARENA_QUESTIONS.filter((q) => q.sectionId === sec.id && !usedIds.has(q.id)))[0];
      if (fallback) {
        picked.push(fallback);
        usedIds.add(fallback.id);
      }
    }

    // 第二阶段：从最薄弱章节补齐至 10 题（仍优先选尚未抽到的作业原题，再补普通题）
    const sortedWeak = [...CHAPTER_SECTIONS].sort(
      (a, b) => mastery.sectionBreakdowns[a.id].percent - mastery.sectionBreakdowns[b.id].percent
    );
    for (const sec of sortedWeak) {
      if (picked.length >= 10) break;
      const extra =
        shuffleArray(
          EXAM_TARGETED_QUESTIONS.filter((q) => q.sectionId === sec.id && !usedIds.has(q.id))
        )[0] ??
        shuffleArray(ARENA_QUESTIONS.filter((q) => q.sectionId === sec.id && !usedIds.has(q.id)))[0];
      if (extra) {
        picked.push(extra);
        usedIds.add(extra.id);
      }
    }

    setExamSession({
      questions: shuffleArray(picked),
      idx: 0,
      answers: {},
      finished: false,
    });
  };

  const filteredExamProblems = useMemo(() => {
    if (examFilter === 'all') return EXAM_PROBLEMS;
    if (examFilter === 'todo') return EXAM_PROBLEMS.filter((p) => !mastery.state.examMastered[p.id]);
    return EXAM_PROBLEMS.filter((p) => p.hwSet === examFilter);
  }, [examFilter, mastery.state.examMastered]);

  const getNextProblem = (currentId: string): ExamProblem | null => {
    const curIdx = EXAM_PROBLEMS.findIndex((p) => p.id === currentId);
    if (curIdx < 0) return null;
    for (let i = curIdx + 1; i < EXAM_PROBLEMS.length; i++) {
      if (!mastery.state.examMastered[EXAM_PROBLEMS[i].id]) return EXAM_PROBLEMS[i];
    }
    for (let i = 0; i < curIdx; i++) {
      if (!mastery.state.examMastered[EXAM_PROBLEMS[i].id]) return EXAM_PROBLEMS[i];
    }
    return EXAM_PROBLEMS[curIdx + 1] ?? null;
  };

  const handleGoNextProblem = (nextProb: ExamProblem) => {
    if (typeof examFilter === 'number' && examFilter !== nextProb.hwSet) {
      setExamFilter(nextProb.hwSet);
    } else if (examFilter === 'todo' && mastery.state.examMastered[nextProb.id]) {
      setExamFilter(nextProb.hwSet);
    }
    setFocusedProblemId(nextProb.id);
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      document
        .getElementById(`exam-card-${nextProb.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleJumpExamSim = (sim: NonNullable<ExamProblem['linkedSim']>) => {
    if (sim.type === 'exam-lab') {
      labNonceRef.current += 1;
      setShowExamLab(true);
      setLabOverride({ nonce: labNonceRef.current, tab: sim.labTab ?? 'rigid' });
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        examLabRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    } else if (sim.sectionId) {
      onJumpToKnowledge(sim.sectionId, sim.anchorId);
    }
  };

  const activeSecBreakdown = mastery.sectionBreakdowns[selectedSec];
  const activeSecMeta = CHAPTER_SECTIONS.find((s) => s.id === selectedSec) ?? CHAPTER_SECTIONS[0];
  const activeSecPed = SECTION_PEDAGOGY[selectedSec];
  const activeSecDrills = useMemo(
    () => GUIDED_DRILLS.filter((d) => d.sectionId === selectedSec),
    [selectedSec]
  );

  const resolvedMistakes = useMemo(
    () =>
      mastery.mistakeList
        .map((m) => ({ entry: m, question: ALL_QUESTIONS_MAP[m.id] }))
        .filter((item): item is { entry: (typeof mastery.mistakeList)[0]; question: ArenaQuestion } =>
          Boolean(item.question)
        ),
    [mastery.mistakeList]
  );

  const handleCopySaveCode = async () => {
    const code = mastery.exportSaveCode();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setImportInput(code);
      setImportFeedback({ ok: true, message: '已把存档码填入下方输入框，请全选复制保存。' });
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-7 sm:px-8 sm:py-9">
      {/* ================= 顶部精简指挥台 ================= */}
      <header className="rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 sm:flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-widest text-[#4F6D9A]">
              <Target className="h-3.5 w-3.5 shrink-0" />
              <span>期末原题精刷与 7 天通关中心</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
              <h1 className="text-[21px] sm:text-[25px] font-bold tracking-tight text-[#0F172A]">
                {mastery.rankInfo.current.title}
              </h1>
              <span className="rounded-full border border-[#FDE68A] bg-[#FEF9EC] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-[#A16207]">
                {mastery.state.xp} XP
              </span>
              {mastery.state.bestCombo >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 text-[11.5px] font-semibold text-[#C2410C]">
                  <Flame className="h-3 w-3 shrink-0" /> 最高 {mastery.state.bestCombo} 连击
                </span>
              )}
            </div>
            <p className="mt-1 text-[13px] text-[#64748B]">
              {mastery.rankInfo.current.subtitle}
              {mastery.rankInfo.next
                ? ` · 距下一头衔「${mastery.rankInfo.next.title}」还差 ${mastery.rankInfo.next.minXp - mastery.state.xp} XP`
                : ' · 已登顶最高物理头衔！'}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#DBEAFE] bg-[#F8FAFF] px-3 py-1.5 text-[12.5px] font-medium text-[#2E486E] hover:border-[#4F6D9A] cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#4F6D9A]" />
                <span>怎么用？</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSprintPlan((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                showSprintPlan
                  ? 'border-[#4F6D9A] bg-[#EFF6FF] text-[#1E3A5F]'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#4F6D9A]'
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5 shrink-0" />
              <span>7 天复习日程</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSyncBox((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                showSyncBox
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#4F6D9A]'
              }`}
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>同步存档</span>
            </button>
          </div>
        </div>

        {/* 4 格核心数据概览 */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-[#DBEAFE] bg-white px-3.5 py-2.5">
            <div className="text-[11.5px] font-medium text-[#2E486E]">期末原题掌握</div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="font-mono text-[20px] font-bold text-[#0F172A]">
                {mastery.examMasteredCount}/{mastery.examTotalCount}
              </span>
              <span className="text-[11.5px] text-[#0F766E]">
                ({mastery.examOverallPercent}% 已会手推)
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5">
            <div className="text-[11.5px] text-[#64748B]">第五章理论掌握度</div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="font-mono text-[20px] font-bold text-[#0F172A]">
                {mastery.overallPercent}%
              </span>
              <span className="text-[11.5px] text-[#0F766E]">
                ({mastery.masteredCount}/7 节达标)
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5">
            <div className="text-[11.5px] text-[#64748B]">保鲜到期 / 错题清零</div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span
                className={`font-mono text-[20px] font-bold ${
                  mastery.dueSections.length + resolvedMistakes.length > 0
                    ? 'text-[#D99B26]'
                    : 'text-[#0F766E]'
                }`}
              >
                {mastery.dueSections.length} / {resolvedMistakes.length}
              </span>
              <span className="text-[11px] text-[#64748B]">6h→1d→2d→4d</span>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5">
            <div className="text-[11.5px] text-[#64748B]">闪电配对最快纪录</div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="font-mono text-[20px] font-bold text-[#4F6D9A]">
                {mastery.state.bestMatchTimeSec !== null ? `${mastery.state.bestMatchTimeSec}s` : '—'}
              </span>
              <span className="text-[11.5px] text-[#64748B]">
                已通关 {mastery.state.matchGamesWon} 局
              </span>
            </div>
          </div>
        </div>

        {/* 可展开：7 天期末原题速通日程规划 */}
        {showSprintPlan && (
          <div className="mt-4 rounded-lg border border-[#DBEAFE] bg-white p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] font-semibold text-[#1E3A5F]">
              <span>📅 7 天 28 题期末稳过路线（点击任意一天直达对应作业）</span>
              <span className="text-[11.5px] font-normal text-[#64748B]">
                保鲜节奏：6 小时 → 1 天 → 2 天 → 4 天
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {SEVEN_DAY_PLAN.map((plan) => {
                const allHwDone = plan.targetHwSets.every(
                  (hw) => mastery.hwSetStats[hw].done >= mastery.hwSetStats[hw].total
                );
                return (
                  <button
                    key={plan.day}
                    type="button"
                    onClick={() => {
                      if (plan.day <= 5) {
                        const firstTodoHw =
                          plan.targetHwSets.find(
                            (hw) => mastery.hwSetStats[hw].done < mastery.hwSetStats[hw].total
                          ) ?? plan.targetHwSets[0];
                        setExamFilter(firstTodoHw);
                        setFocusedProblemId(null);
                        setTab('exam-bank');
                      } else if (plan.day === 6) {
                        setTab('exam');
                      } else {
                        setTab('review');
                      }
                    }}
                    className={`rounded-md border p-2.5 text-left transition-colors cursor-pointer ${
                      allHwDone
                        ? 'border-[#99F6E4] bg-[#F0FDFA]/70'
                        : 'border-[#E2E8F0] bg-[#FAFBFD] hover:border-[#4F6D9A]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11.5px] font-bold text-[#4F6D9A]">
                        {plan.label}
                      </span>
                      {allHwDone && <CheckCircle2 className="h-3.5 w-3.5 text-[#0D9488]" />}
                    </div>
                    <div className="mt-1 text-[12.5px] font-semibold text-[#0F172A]">
                      {plan.focusTitle}
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#64748B]">
                      {plan.reviewNote}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 可展开：跨设备一键复制/导入存档码 */}
        {showSyncBox && (
          <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-3 text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-[#0F172A]">跨设备学习存档同步（纯离线、免登录）</div>
                <p className="text-[12px] text-[#64748B]">
                  复制存档码发到微信/备忘录，在手机、平板或电脑上粘贴导入即可无缝续学！
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySaveCode}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <ClipboardCheck className="h-3.5 w-3.5 text-[#5EEAD4]" />
                    <span>已复制存档码！</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>一键复制当前存档码</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1">
              <div className="text-[11.5px] font-medium text-[#64748B]">
                当前设备存档码（点击自动全选，微信/Safari 也可手动长按复制）：
              </div>
              <input
                type="text"
                readOnly
                aria-label="当前设备存档码"
                value={mastery.exportSaveCode()}
                onFocus={(e) => e.currentTarget.select()}
                onClick={(e) => e.currentTarget.select()}
                className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-mono text-[11.5px] text-[#475569] focus:border-[#4F6D9A] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={importInput}
                onChange={(e) => setImportInput(e.target.value)}
                placeholder="在此粘贴另一台设备导出的 PL2:...（兼容旧版 ML2:...）存档码"
                className="flex-1 rounded-md border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2 font-mono text-[12px] text-[#0F172A] focus:border-[#4F6D9A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const res = mastery.importSaveCode(importInput);
                  setImportFeedback(res);
                  if (res.ok) setImportInput('');
                }}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md border border-[#0D9488] bg-[#F0FDFA] px-3.5 py-1.5 text-[12.5px] font-medium text-[#0F766E] hover:bg-[#CCFBF1]/60 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>导入覆盖进度</span>
              </button>
            </div>

            {importFeedback && (
              <div
                className={`rounded px-3 py-2 text-[12px] ${
                  importFeedback.ok
                    ? 'bg-[#F0FDFA] text-[#0F766E]'
                    : 'bg-[#FFF1F2] text-[#BE123C]'
                }`}
              >
                {importFeedback.message}
              </div>
            )}
          </div>
        )}
      </header>

      {/* ================= 5 大实战功能切换 Tab ================= */}
      <div className="mt-5 flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {(
          [
            {
              id: 'exam-bank',
              label: `期末原题精刷 (${mastery.examMasteredCount}/${mastery.examTotalCount})`,
              icon: FileCheck2,
              badge: mastery.examTotalCount - mastery.examMasteredCount,
            },
            { id: 'exam', label: '原题抽考模拟 (10题)', icon: Trophy, badge: null },
            {
              id: 'review',
              label: '记忆保鲜 & 错题本',
              icon: CalendarClock,
              badge: mastery.dueSections.length + resolvedMistakes.length,
            },
            { id: 'match', label: '公式闪电配对 (30秒)', icon: Zap, badge: null },
            { id: 'section', label: '分节理论补充练', icon: Target, badge: null },
          ] as {
            id: ArenaTab;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
            badge: number | null;
          }[]
        ).map(({ id, label, icon: Icon, badge }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {badge !== null && badge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-[1px] font-mono text-[10.5px] font-semibold ${
                    active
                      ? 'bg-white/20 text-white'
                      : id === 'exam-bank'
                        ? 'bg-[#EFF6FF] text-[#2E486E]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 0: 期末原题精刷（第 1–6 次作业 · 28 题） ================= */}
      {tab === 'exam-bank' && (
        <div className="mt-5 space-y-4">
          {/* 顶部进度与 3 步刷题引导条 */}
          <div className="rounded-xl border border-[#DBEAFE] bg-[#F8FAFF] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    期末抽考原题库
                  </span>
                  <h2 className="text-[16px] font-bold text-[#0F172A]">
                    第 1–6 次作业全部 {mastery.examTotalCount} 道期末原题
                  </h2>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#475569]">
                  <strong className="text-[#1E3A5F]">本页 3 步刷法：</strong>
                  ① 点开原题先读「费曼抓题眼」 → ② 点「思路提示」并逐步展开推导 → ③ 切「原题拆步自测」全对自动打卡 ✓
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowExamLab((v) => !v)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    showExamLab
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#4F6D9A] bg-white text-[#1E3A5F] hover:bg-[#EFF6FF]'
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                  <span>{showExamLab ? '收起原题交互实验室' : '展开原题交互实验室'}</span>
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#0D9488] transition-all"
                  style={{ width: `${Math.max(mastery.examMasteredCount > 0 ? 4 : 0, mastery.examOverallPercent)}%` }}
                />
              </div>
              <span className="shrink-0 font-mono text-[12px] font-semibold text-[#0F766E]">
                {mastery.examMasteredCount}/{mastery.examTotalCount} ({mastery.examOverallPercent}%)
              </span>
            </div>
          </div>

          {/* 期末原题专属 3-Tab 交互可视化实验室 */}
          {showExamLab && (
            <div ref={examLabRef} className="scroll-mt-16">
              <ExamOriginalsLab
                initialTab={labOverride?.tab ?? 'rigid'}
                activeTabOverride={labOverride}
              />
            </div>
          )}

          {/* 筛选胶囊栏：全部 / 还没掌握 / 第 1–6 次作业 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setExamFilter('all');
                setFocusedProblemId(null);
              }}
              className={`min-h-[34px] sm:min-h-0 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                examFilter === 'all'
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
              }`}
            >
              全部原题 ({mastery.examTotalCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setExamFilter('todo');
                setFocusedProblemId(null);
              }}
              className={`min-h-[34px] sm:min-h-0 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                examFilter === 'todo'
                  ? 'border-[#D99B26] bg-[#D99B26] text-white'
                  : 'border-[#FDE68A] bg-[#FFFDF5] text-[#92400E] hover:bg-[#FEF3C7]/70'
              }`}
            >
              还没掌握 ({mastery.examTotalCount - mastery.examMasteredCount})
            </button>

            {HW_SETS_META.map((hw) => {
              const st = mastery.hwSetStats[hw.hwSet];
              const active = examFilter === hw.hwSet;
              return (
                <button
                  key={hw.hwSet}
                  type="button"
                  onClick={() => {
                    setExamFilter(hw.hwSet);
                    setFocusedProblemId(null);
                  }}
                  className={`min-h-[34px] sm:min-h-0 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#4F6D9A] bg-[#4F6D9A] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#4F6D9A]'
                  }`}
                >
                  {hw.label} ({st.done}/{st.total})
                </button>
              );
            })}
          </div>

          {/* 当前筛选的作业主题说明条 */}
          {typeof examFilter === 'number' && (() => {
            const meta = HW_SETS_META.find((h) => h.hwSet === examFilter);
            if (!meta) return null;
            return (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-2.5 text-[12.5px] text-[#475569]">
                <strong className="text-[#0F172A]">
                  {meta.label} · {meta.topic}
                </strong>
                （{meta.mappedSections}）：{meta.summary}
              </div>
            );
          })()}

          {/* 原题卡片列表 */}
          {filteredExamProblems.length === 0 ? (
            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] p-6 text-center text-[13.5px] text-[#0F766E]">
              太棒了！当前筛选下的全部期末原题均已掌握！快去跑一局「原题抽考模拟 (10题)」检验闭卷实战水平吧！
            </div>
          ) : (
            <div className="space-y-3">
              {filteredExamProblems.map((prob, idx) => {
                const nextProb = getNextProblem(prob.id);
                const shouldOpen = focusedProblemId
                  ? prob.id === focusedProblemId
                  : typeof examFilter === 'number' && idx === 0;
                return (
                  <ExamProblemCard
                    key={`${prob.id}-${mastery.importNonce}`}
                    problem={prob}
                    defaultOpen={shouldOpen}
                    isMastered={Boolean(mastery.state.examMastered[prob.id])}
                    checkSolved={mastery.state.examCheckSolved}
                    nextProblemCode={nextProb?.code}
                    onGoNextProblem={nextProb ? () => handleGoNextProblem(nextProb) : undefined}
                    onToggleMastered={mastery.toggleExamMastered}
                    onAnswerCheckStep={mastery.recordExamCheckStep}
                    onJumpToSim={handleJumpExamSim}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 1: 分节理论补充练（仅在本 Tab 显示 7 节选择条，减少全局视觉负担） ================= */}
      {tab === 'section' && activeSecPed && (
        <div className="mt-5 space-y-5">
          <div>
            <div className="mb-2 text-[12.5px] font-medium text-[#64748B]">
              点选下方任意一节（§5.1–§5.7），刷该节的概念自测与手算微练兵：
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {SECTION_BADGES.map((badge) => {
                const b = mastery.sectionBreakdowns[badge.sectionId];
                const isSelected = selectedSec === badge.sectionId;
                return (
                  <button
                    key={badge.sectionId}
                    type="button"
                    onClick={() => setSelectedSec(badge.sectionId)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#0F172A] bg-white shadow-xs ring-1 ring-[#0F172A]'
                        : b.isDueForReview
                          ? 'border-[#F59E0B] bg-[#FFFBEB]/80 hover:border-[#D97706]'
                          : b.isMastered
                            ? 'border-[#99F6E4] bg-[#F0FDFA]/65 hover:border-[#0D9488]'
                            : 'border-[#E2E8F0] bg-white hover:border-[#4F6D9A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-bold text-[#4F6D9A]">
                        {badge.code}
                      </span>
                      {b.isDueForReview ? (
                        <span className="rounded bg-[#FEF3C7] px-1 py-[1px] text-[10px] font-semibold text-[#B45309]">
                          待保鲜
                        </span>
                      ) : b.isMastered ? (
                        <Award className="h-3.5 w-3.5 text-[#0D9488]" />
                      ) : (
                        <span className="font-mono text-[10.5px] text-[#64748B]">{b.percent}%</span>
                      )}
                    </div>
                    <div className="mt-1 truncate text-[12px] font-semibold text-[#0F172A]">
                      {badge.badgeName}
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          b.isDueForReview
                            ? 'bg-[#D99B26]'
                            : b.isMastered
                              ? 'bg-[#0D9488]'
                              : 'bg-[#4F6D9A]'
                        }`}
                        style={{ width: `${Math.max(4, b.percent)}%` }}
                      />
                    </div>
                    <div className="mt-1 truncate text-[10px] text-[#64748B]">
                      {b.freshnessPct !== null
                        ? `记忆 ${b.freshnessPct}% · ${b.nextReviewLabel}`
                        : `做题 ${b.percent}% / 80%`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DBEAFE] bg-[#F8FAFF] px-4 py-3.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#4F6D9A] px-2 py-0.5 font-mono text-[12px] font-semibold text-white">
                  {activeSecMeta.code}
                </span>
                <h2 className="text-[17px] font-bold text-[#0F172A]">{activeSecMeta.title}</h2>
                {activeSecBreakdown.percent >= 80 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] border border-[#99F6E4] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0F766E]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> 做题已达期末过关线（{activeSecBreakdown.percent}%）
                  </span>
                ) : activeSecBreakdown.isManualOnly ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#2E486E]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> 已手动标记（做题 {activeSecBreakdown.percent}%）
                  </span>
                ) : (
                  <span className="rounded-full bg-white border border-[#CBD5E1] px-2.5 py-0.5 font-mono text-[11.5px] font-medium text-[#475569]">
                    做题掌握度 {activeSecBreakdown.percent}% / 80% 过关线
                  </span>
                )}
              </div>
              <p className="text-[12.5px] text-[#475569]">
                概念自测 {activeSecBreakdown.quizDone}/{activeSecBreakdown.quizTotal}（占 40%）· 期末手算微练兵{' '}
                {activeSecBreakdown.drillStepsDone}/{activeSecBreakdown.drillStepsTotal} 步（占 60%）
                {activeSecBreakdown.freshnessPct !== null && (
                  <span className="ml-2 text-[#0F766E]">
                    · 7 天保鲜：{activeSecBreakdown.nextReviewLabel}
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onJumpToKnowledge(selectedSec)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#334155] hover:border-[#4F6D9A] hover:text-[#0F172A] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>回 {activeSecMeta.code} 看教材与实验</span>
            </button>
          </div>

          <ConceptQuiz
            key={`arena-quiz-${selectedSec}-${mastery.importNonce}`}
            sectionId={selectedSec}
            questions={activeSecPed.quizzes}
            solvedMap={mastery.state.quizSolved}
            combo={mastery.state.combo}
            onAnswer={mastery.recordQuizAnswer}
          />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15.5px] font-semibold text-[#0F172A]">
                期末高频分步手算微练兵（共 {activeSecDrills.length} 套，每步 +10% 掌握度）
              </h3>
              <span className="text-[12px] text-[#64748B]">
                答错不扣进度，会先亮起费曼思路提示再让你重选
              </span>
            </div>

            {activeSecDrills.map((drill) => (
              <GuidedDrillCard
                key={`${drill.id}-${mastery.importNonce}`}
                drill={drill}
                solvedStepsMap={mastery.state.drillStepsSolved}
                isDrillCompleted={Boolean(mastery.state.drillSolved[drill.id])}
                onStepAttempt={(stepIdx, ok, suppressSound) =>
                  mastery.recordDrillStep(selectedSec, drill.id, stepIdx, ok, suppressSound)
                }
                onDrillComplete={() =>
                  mastery.completeDrill(selectedSec, drill.id, drill.rewardXp, drill.steps.length)
                }
              />
            ))}
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-white">
            <button
              type="button"
              aria-expanded={showTeachBackBonus}
              onClick={() => setShowTeachBackBonus((v) => !v)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-[13.5px] font-medium text-[#0F766E] hover:bg-[#F0FDFA]/50 cursor-pointer"
            >
              <span>🎤 可选趣味加分：用费曼讲台复述检验 {activeSecMeta.code}（+25 XP，不卡过关）</span>
              {showTeachBackBonus ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
            {showTeachBackBonus && (
              <div className="border-t border-[#E2E8F0] p-3">
                <FeynmanTeachBackCard
                  key={`teach-${selectedSec}-${mastery.importNonce}`}
                  data={activeSecPed.feynmanTeachBack}
                  checkPoints={TEACHBACK_CHECKPOINTS[selectedSec]}
                  completed={Boolean(mastery.state.teachBackDone[selectedSec])}
                  onComplete={() => mastery.completeTeachBack(selectedSec)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: 7 天艾宾浩斯记忆保鲜 & 自动错题本 ================= */}
      {tab === 'review' && (
        <div className="mt-6 space-y-7">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4.5 w-4.5 text-[#D99B26]" />
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  7 天期末艾宾浩斯记忆保鲜（6 小时 → 1 天 → 2 天 → 4 天）
                </h2>
              </div>
              <span className="text-[12px] text-[#64748B]">
                每节做题达 80% 自动开启保鲜时钟；到期通过才升下一轮，也可随时提前保鲜
              </span>
            </div>

            <div ref={freshReviewRef} className="scroll-mt-20">
              {freshSession && (
                <div className="rounded-lg border-2 border-[#D99B26]/60 bg-[#FFFDF5] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FDE68A] pb-2.5">
                    <span className="text-[14px] font-bold text-[#92400E]">
                      ⏰ §{freshSession.sectionId} 2 分钟记忆保鲜速测（答对 ≥ 3 题即刷新记忆至 100%）
                    </span>
                    <button
                      type="button"
                      onClick={() => setFreshSession(null)}
                      className="text-[12px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    >
                      退出速测
                    </button>
                  </div>

                  {!freshSession.finished ? (
                    (() => {
                      const q = freshSession.questions[freshSession.idx];
                      const picked = freshSession.answers[q.id];
                      const answered = picked !== undefined;
                      const isRight = picked === q.correctIndex;
                      return (
                        <div className="mt-3 space-y-3">
                          <div className="text-[12px] font-mono text-[#92400E]">
                            第 {freshSession.idx + 1} / {freshSession.questions.length} 题 · {q.kind}
                          </div>
                          <div className="text-[14.5px] font-medium leading-relaxed text-[#0F172A]">
                            <MathText text={q.question} />
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {q.options.map((opt, oIdx) => {
                              let cls =
                                'border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#D99B26]';
                              if (answered) {
                                if (oIdx === q.correctIndex) {
                                  cls = 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium';
                                } else if (oIdx === picked) {
                                  cls = 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]';
                                } else {
                                  cls = 'border-[#E2E8F0] bg-white/70 text-[#94A3B8]';
                                }
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  disabled={answered}
                                  onClick={() => {
                                    const ok = oIdx === q.correctIndex;
                                    mastery.recordArenaAnswer(q.sectionId, q.id, ok, true);
                                    setFreshSession((prev) =>
                                      prev
                                        ? { ...prev, answers: { ...prev.answers, [q.id]: oIdx } }
                                        : null
                                    );
                                  }}
                                  className={`flex min-h-[42px] items-start gap-2 rounded-md border px-3 py-2 text-left text-[13px] transition-colors ${
                                    answered ? 'cursor-default' : 'cursor-pointer'
                                  } ${cls}`}
                                >
                                  <span className="mt-1 shrink-0 font-mono text-[11.5px] opacity-75">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1.5 leading-relaxed">
                                    <MathText text={opt} />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {answered && (
                            <div className="space-y-2.5">
                              <div
                                className={`rounded px-3 py-2 text-[12.5px] leading-relaxed ${
                                  isRight
                                    ? 'bg-[#F0FDFA] text-[#0F766E]'
                                    : 'bg-[#FFF1F2] text-[#9F1239]'
                                }`}
                              >
                                <span className="font-semibold">
                                  {isRight ? '记牢了！' : '已记入错题本 · '}
                                </span>
                                <MathText text={q.explanation} />
                              </div>
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (freshSession.idx + 1 < freshSession.questions.length) {
                                      setFreshSession((p) => (p ? { ...p, idx: p.idx + 1 } : null));
                                    } else {
                                      const rightCount = freshSession.questions.filter(
                                        (item) => freshSession.answers[item.id] === item.correctIndex
                                      ).length;
                                      const passed =
                                        rightCount >= Math.ceil(freshSession.questions.length * 0.75);
                                      const outcome = mastery.completeFreshnessReview(
                                        freshSession.sectionId,
                                        passed
                                      );
                                      setFreshSession((p) =>
                                        p
                                          ? {
                                              ...p,
                                              finished: true,
                                              outcome: { passed, ...outcome },
                                            }
                                          : null
                                      );
                                    }
                                  }}
                                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#0F172A] px-3.5 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                                >
                                  <span>
                                    {freshSession.idx + 1 < freshSession.questions.length
                                      ? '下一题'
                                      : '完成保鲜结算'}
                                  </span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    (() => {
                      const rightCount = freshSession.questions.filter(
                        (item) => freshSession.answers[item.id] === item.correctIndex
                      ).length;
                      const out = freshSession.outcome ?? {
                        passed: false,
                        stageAdvanced: false,
                        nextHours: 6,
                        gainedXp: 8,
                      };
                      const nextStr =
                        out.nextHours >= 24 ? `${out.nextHours / 24} 天后` : `${out.nextHours} 小时后`;
                      return (
                        <div className="mt-3 space-y-2 text-[13.5px]">
                          <div className="font-bold text-[#0F172A]">
                            保鲜速测得分：{rightCount} / {freshSession.questions.length}（
                            {out.passed
                              ? out.stageAdvanced
                                ? `记忆满血恢复至 100%，并升入下一巩固周期！+${out.gainedXp} XP`
                                : `提前保鲜成功！记忆已回满至 100%（未到期不跳级，+${out.gainedXp} XP）`
                              : `这节略有遗忘（当前记忆度降至 55%），已安排 6 小时后回炉保鲜（+${out.gainedXp} XP）`}
                            ）
                          </div>
                          <p className="text-[12.5px] text-[#475569]">
                            下次建议复习节点：<strong>{nextStr}</strong>。
                          </p>
                          <button
                            type="button"
                            onClick={() => setFreshSession(null)}
                            className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#0F172A] px-3 py-1.5 text-[12.5px] font-medium text-white cursor-pointer"
                          >
                            返回复习队列
                          </button>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {CHAPTER_SECTIONS.map((sec) => {
                const b = mastery.sectionBreakdowns[sec.id];
                const stageLabel =
                  b.reviewStage !== null
                    ? `第 ${b.reviewStage + 1}/4 轮（间隔 ${
                        REVIEW_INTERVALS_HOURS[Math.min(b.reviewStage, 3)] >= 24
                          ? `${REVIEW_INTERVALS_HOURS[Math.min(b.reviewStage, 3)] / 24}天`
                          : `${REVIEW_INTERVALS_HOURS[Math.min(b.reviewStage, 3)]}小时`
                      }）`
                    : '尚未开启（做题达 80% 自动启动）';

                return (
                  <div
                    key={sec.id}
                    className={`rounded-lg border p-3.5 ${
                      b.isDueForReview
                        ? 'border-[#F59E0B] bg-[#FFFDF5]'
                        : 'border-[#E2E8F0] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0 text-[13.5px] font-semibold text-[#0F172A]">
                        {sec.code} {sec.title}
                      </span>
                      {b.freshnessPct !== null ? (
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            b.isDueForReview || b.freshnessPct < 65
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#F0FDFA] text-[#0F766E]'
                          }`}
                        >
                          记忆 {b.freshnessPct}%
                        </span>
                      ) : (
                        <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-[#94A3B8]">
                          做题 {b.percent}%
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[11.5px] text-[#64748B]">{stageLabel}</div>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-medium text-[#475569]">
                        {b.nextReviewLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => startFreshnessReview(sec.id)}
                        className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                          b.isDueForReview
                            ? 'bg-[#D99B26] text-white hover:bg-[#B45309]'
                            : 'border border-[#CBD5E1] bg-[#FAFBFD] text-[#334155] hover:border-[#4F6D9A]'
                        }`}
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>{b.isDueForReview ? '立刻 2 分钟保鲜' : '提前保鲜速测'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 2. 自动错题本 */}
          <section className="space-y-3 border-t border-[#E2E8F0] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5 text-[#E11D48]" />
                <h2 className="text-[16px] font-semibold text-[#0F172A]">
                  自动错题本（答对 1 次自动清零并同步掌握度）
                </h2>
              </div>
              <span className="font-mono text-[12px] text-[#64748B]">
                待攻克：{resolvedMistakes.length} 题
              </span>
            </div>

            {resolvedMistakes.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#99F6E4] bg-[#F0FDFA]/50 px-5 py-7 text-center text-[13.5px] text-[#0F766E]">
                🎉 错题本空空如也！你目前没有遗留错题——去刷一套「期末模拟通关考」检验一下有没有隐藏漏洞吧。
              </div>
            ) : (
              <div className="space-y-3">
                {resolvedMistakes.map(({ entry, question }) => {
                  const picked = mistakeSelection[question.id];
                  const answered = picked !== undefined;
                  const isRight = picked === question.correctIndex;
                  const isRigidHw1 = question.id.startsWith('exq-hw1-');
                  return (
                    <div
                      key={question.id}
                      className="rounded-lg border border-[#FECDD3] bg-white p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="rounded bg-[#FFF1F2] px-2 py-0.5 font-mono font-semibold text-[#BE123C]">
                          {isRigidHw1 ? '作业 1 (刚体)' : `§${entry.sectionId}`} · 曾答错 {entry.wrongCount} 次
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (isRigidHw1) {
                              setExamFilter(1);
                              setTab('exam-bank');
                            } else {
                              onJumpToKnowledge(entry.sectionId);
                            }
                          }}
                          className="text-[#4F6D9A] hover:underline cursor-pointer"
                        >
                          {isRigidHw1 ? '去作业 1 原题精讲 →' : `回 §${entry.sectionId} 复习原理 →`}
                        </button>
                      </div>
                      <div className="text-[14px] font-medium leading-relaxed text-[#0F172A]">
                        <MathText text={question.question} />
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {question.options.map((opt, oIdx) => {
                          const isPicked = picked === oIdx;
                          let cls =
                            'border-[#E2E8F0] bg-[#FAFBFD] text-[#334155] hover:border-[#4F6D9A] hover:bg-white';
                          if (answered && isPicked && !isRight) {
                            cls = 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]';
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                const ok = oIdx === question.correctIndex;
                                if (ok) {
                                  setMistakeSelection((prev) => {
                                    const copy = { ...prev };
                                    delete copy[question.id];
                                    return copy;
                                  });
                                } else {
                                  setMistakeSelection((prev) => ({ ...prev, [question.id]: oIdx }));
                                }
                                mastery.recordArenaAnswer(question.sectionId, question.id, ok, true);
                              }}
                              className={`flex min-h-[40px] items-start gap-2 rounded-md border px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${cls}`}
                            >
                              <span className="mt-1 shrink-0 font-mono text-[11.5px] opacity-75">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1.5 leading-relaxed">
                                <MathText text={opt} />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {answered && !isRight && (
                        <div className="flex items-start gap-2 rounded bg-[#FFF1F2] px-3 py-2 text-[12.5px] text-[#9F1239]">
                          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <div className="min-w-0 flex-1 overflow-x-auto">
                            <span className="font-semibold">解析提示：</span>
                            <MathText text={question.explanation} />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= TAB 3: 10 题期末模拟通关考 ================= */}
      {tab === 'exam' && (
        <div className="mt-6 space-y-5">
          {!examSession ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-6 text-center space-y-3">
              <Trophy className="mx-auto h-9 w-9 text-[#D99B26]" />
              <h2 className="text-[18px] font-bold text-[#0F172A]">
                第五章（§5.1–§5.7）期末模拟通关考 · 10 题智能组卷
              </h2>
              <p className="mx-auto max-w-[560px] text-[13.5px] leading-relaxed text-[#475569]">
                紧扣本科期末 80% 核心高频考点：覆盖全 7 节并自动加权抽取你当前薄弱章节。交卷立刻输出
                <strong> §5.1–§5.7 逐节诊断条</strong>，答错题自动收进错题本！
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={startFinalExam}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0F172A] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#1E293B] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#FCD34D]" />
                  <span>立刻开始 10 题模拟诊断</span>
                </button>
              </div>

              {mastery.state.examHistory.length > 0 && (
                <div className="mx-auto mt-4 max-w-[520px] rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-left">
                  <div className="mb-2 text-[12px] font-semibold text-[#64748B]">最近摸底成绩</div>
                  <div className="space-y-1.5">
                    {mastery.state.examHistory.slice(0, 4).map((rec, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-[12.5px] text-[#334155]"
                      >
                        <span>{new Date(rec.date).toLocaleString()}</span>
                        <span className="font-mono font-semibold text-[#0F172A]">
                          {rec.score} / {rec.total}（
                          {Math.round((rec.score / Math.max(1, rec.total)) * 100)}分）
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : !examSession.finished ? (
            (() => {
              const q = examSession.questions[examSession.idx];
              const picked = examSession.answers[q.id];
              const answered = picked !== undefined;
              const isRight = picked === q.correctIndex;
              return (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[12px] font-semibold text-white">
                        第 {examSession.idx + 1} / {examSession.questions.length} 题
                      </span>
                      <span className="rounded bg-[#EFF6FF] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[#2E486E]">
                        §{q.sectionId}
                      </span>
                      <span className="rounded bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 text-[11.5px] text-[#475569]">
                        {q.kind}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExamSession(null)}
                      className="text-[12px] text-[#94A3B8] hover:text-[#475569] cursor-pointer"
                    >
                      放弃本卷
                    </button>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                    <div
                      className="h-full rounded-full bg-[#4F6D9A] transition-all"
                      style={{
                        width: `${((examSession.idx + (answered ? 1 : 0)) / examSession.questions.length) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="text-[15px] font-medium leading-relaxed text-[#0F172A]">
                    <MathText text={q.question} />
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      let cls =
                        'border-[#E2E8F0] bg-[#FAFBFD] text-[#1E293B] hover:border-[#4F6D9A] hover:bg-white';
                      if (answered) {
                        if (oIdx === q.correctIndex) {
                          cls = 'border-[#0D9488] bg-[#F0FDFA] text-[#0F766E] font-medium';
                        } else if (oIdx === picked) {
                          cls = 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C]';
                        } else {
                          cls = 'border-[#E2E8F0] bg-white text-[#94A3B8]';
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            const ok = oIdx === q.correctIndex;
                            mastery.recordArenaAnswer(q.sectionId, q.id, ok, true);
                            setExamSession((prev) =>
                              prev
                                ? { ...prev, answers: { ...prev.answers, [q.id]: oIdx } }
                                : null
                            );
                          }}
                          className={`flex min-h-[46px] items-start gap-2 rounded-md border px-3.5 py-2.5 text-left text-[13.5px] transition-colors ${
                            answered ? 'cursor-default' : 'cursor-pointer'
                          } ${cls}`}
                        >
                          <span className="mt-1 shrink-0 font-mono text-[11.5px] opacity-75">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-1.5 leading-relaxed">
                            <MathText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div className="space-y-3">
                      <div
                        className={`rounded-md px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isRight ? 'bg-[#F0FDFA] text-[#0F766E]' : 'bg-[#FFF1F2] text-[#9F1239]'
                        }`}
                      >
                        <span className="font-semibold">
                          {isRight ? '回答正确！' : '已收入错题本 · 解析：'}
                        </span>
                        <MathText text={q.explanation} />
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            if (examSession.idx + 1 < examSession.questions.length) {
                              setExamSession((p) => (p ? { ...p, idx: p.idx + 1 } : null));
                            } else {
                              const perSec = {} as Record<
                                SectionId,
                                { right: number; total: number }
                              >;
                              CHAPTER_SECTIONS.forEach((s) => {
                                perSec[s.id] = { right: 0, total: 0 };
                              });
                              let score = 0;
                              for (const item of examSession.questions) {
                                perSec[item.sectionId].total += 1;
                                if (examSession.answers[item.id] === item.correctIndex) {
                                  score += 1;
                                  perSec[item.sectionId].right += 1;
                                }
                              }
                              mastery.recordExamAttempt({
                                date: Date.now(),
                                score,
                                total: examSession.questions.length,
                                perSection: perSec,
                              });
                              setExamSession((p) => (p ? { ...p, finished: true } : null));
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                        >
                          <span>
                            {examSession.idx + 1 < examSession.questions.length
                              ? '下一题'
                              : '交卷生成诊断报告'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            (() => {
              const score = examSession.questions.filter(
                (q) => examSession.answers[q.id] === q.correctIndex
              ).length;
              const pct = Math.round((score / examSession.questions.length) * 100);
              const perSec = CHAPTER_SECTIONS.map((sec) => {
                const qs = examSession.questions.filter((q) => q.sectionId === sec.id);
                const ok = qs.filter((q) => examSession.answers[q.id] === q.correctIndex).length;
                return { sec, total: qs.length, ok };
              });
              return (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                    <div>
                      <div className="text-[12px] font-semibold uppercase tracking-wide text-[#4F6D9A]">
                        第五章期末诊断报告
                      </div>
                      <h2 className="mt-1 text-[22px] font-bold text-[#0F172A]">
                        本卷得分：{score} / {examSession.questions.length}（{pct} 分）
                      </h2>
                      <p className="mt-0.5 text-[13px] text-[#475569]">
                        {pct >= 80
                          ? '🎉 已经稳达本科期末优良线！按 7 天艾宾浩斯保鲜节奏保持手感即可。'
                          : '💡 已精准锁定下方标红的薄弱章节，点击直达回炉后再刷一套新卷！'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={startFinalExam}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>再来一套新卷</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {perSec.map(({ sec, total, ok }) => {
                      const ratio = total > 0 ? Math.round((ok / total) * 100) : 0;
                      const weak = total > 0 && ratio < 80;
                      const untested = total === 0;
                      return (
                        <div
                          key={sec.id}
                          className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
                            untested
                              ? 'border-[#E2E8F0] bg-[#F8FAFC]'
                              : weak
                                ? 'border-[#FECDD3] bg-[#FFF1F2]/50'
                                : 'border-[#CCFBF1] bg-[#F0FDFA]/45'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold text-[#0F172A]">
                              {sec.code} {sec.title}
                            </div>
                            <div className="text-[11.5px] text-[#64748B]">
                              {untested ? '本卷未抽到该节题目' : `本卷答对 ${ok}/${total}（${ratio}%）`}
                            </div>
                          </div>
                          {untested ? (
                            <span className="shrink-0 text-[12px] font-medium text-[#64748B]">
                              未抽到
                            </span>
                          ) : weak ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSec(sec.id);
                                setTab('section');
                              }}
                              className="shrink-0 rounded-md bg-[#E11D48] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[#BE123C] cursor-pointer"
                            >
                              去补强 →
                            </button>
                          ) : (
                            <span className="shrink-0 text-[12px] font-semibold text-[#0F766E]">
                              稳过 ✓
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* ================= TAB 4: ⚡ 30 秒公式闪电配对小游戏 ================= */}
      {tab === 'match' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFDF5] px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#92400E]">
                <Zap className="h-4 w-4 text-[#D99B26]" />
                <span>公式闪电配对</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded bg-white border border-[#FDE68A] px-2 py-0.5 font-mono text-[13px] font-semibold text-[#0F172A]">
                <Timer className="h-3.5 w-3.5 text-[#4F6D9A]" />
                {matchGame.elapsedSec.toFixed(1)}s
              </span>
              <span className="text-[12px] text-[#78350F]">
                已消除 {Object.keys(matchGame.matchedIds).length} / 6 · 失误 {matchGame.wrongTries} 次
              </span>
            </div>

            <button
              type="button"
              onClick={startNewMatchRound}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#D99B26]/50 bg-white px-3 py-1 text-[12.5px] font-medium text-[#92400E] hover:bg-[#FEF3C7]/60 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>换一组新牌（6 对）</span>
            </button>
          </div>

          {matchGame.won ? (
            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] p-6 text-center space-y-2.5">
              <Sparkles className="mx-auto h-8 w-8 text-[#0D9488]" />
              <h3 className="text-[18px] font-bold text-[#0F172A]">
                ⚡ 全部 6 对公式配对通关！用时 {matchGame.elapsedSec.toFixed(1)} 秒（+30 XP）
              </h3>
              <p className="text-[13px] text-[#0F766E]">
                本局失误 {matchGame.wrongTries} 次 · 你的历史最快纪录：
                <strong>
                  {mastery.state.bestMatchTimeSec ?? matchGame.elapsedSec.toFixed(1)}s
                </strong>
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={startNewMatchRound}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#1E293B] cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5 text-[#FCD34D]" />
                  <span>刷新 6 对继续刷纪录</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <div className="text-[12px] font-semibold text-[#64748B]">① 点击左侧物理含义：</div>
                {matchGame.leftCards.map((card) => {
                  const matched = Boolean(matchGame.matchedIds[card.id]);
                  const picked = matchGame.pickedLeftId === card.id;
                  const wrong = matchGame.mismatchPair?.[0] === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleMatchPick('left', card.id)}
                      className={`flex min-h-[54px] w-full items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-[13px] transition-all ${
                        matched
                          ? 'border-[#CCFBF1] bg-[#F0FDFA]/50 text-[#0F766E] opacity-55 cursor-default'
                          : wrong
                            ? 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C] cursor-pointer'
                            : picked
                              ? 'border-[#0F172A] bg-[#0F172A] text-white font-medium cursor-pointer'
                              : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:border-[#4F6D9A] cursor-pointer'
                      }`}
                    >
                      <span>{card.prompt}</span>
                      <span className="shrink-0 font-mono text-[11px] opacity-70">
                        §{card.sectionId}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[12px] font-semibold text-[#64748B]">② 配对右侧核心公式：</div>
                {matchGame.rightCards.map((card) => {
                  const matched = Boolean(matchGame.matchedIds[card.id]);
                  const picked = matchGame.pickedRightId === card.id;
                  const wrong = matchGame.mismatchPair?.[1] === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={matched}
                      onClick={() => handleMatchPick('right', card.id)}
                      className={`flex min-h-[54px] w-full items-center justify-start overflow-x-auto overflow-y-hidden rounded-lg border px-3.5 py-2.5 transition-all ${
                        matched
                          ? 'border-[#CCFBF1] bg-[#F0FDFA]/50 text-[#0F766E] opacity-55 cursor-default'
                          : wrong
                            ? 'border-[#E11D48] bg-[#FFF1F2] text-[#BE123C] cursor-pointer'
                            : picked
                              ? 'border-[#4F6D9A] bg-[#EFF6FF] text-[#0F172A] ring-2 ring-[#4F6D9A]/40 cursor-pointer'
                              : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#4F6D9A] cursor-pointer'
                      }`}
                    >
                      <span className="mx-auto">
                        <MathFormula latex={card.formulaLatex} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MasteryArenaView;
