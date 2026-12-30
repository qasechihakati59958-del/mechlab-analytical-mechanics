import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTER_SECTIONS } from '../data/curriculum';
import { SECTION_PEDAGOGY } from '../data/beginnerGuide';
import { ARENA_QUESTIONS, GUIDED_DRILLS, getRankForXp } from '../data/masteryData';
import { EXAM_PROBLEMS, EXAM_TARGETED_QUESTIONS } from '../data/examProblems';
import { HwSetId, SectionId } from '../types/curriculum';
import { playCorrectSound, playMilestoneSound, playWrongSound } from '../utils/soundFx';

const V2_STORAGE_KEY = 'mechlab_mastery_v2';
const LEGACY_V1_KEY = 'mechlab_ch5_completed_v1';

/**
 * 7 天期末冲刺定制艾宾浩斯间隔阶梯（小时）：6h → 24h (1天) → 48h (2天) → 96h (4天)
 * 7 天内刚好覆盖完整 4 轮黄金巩固周期！
 */
export const REVIEW_INTERVALS_HOURS = [6, 24, 48, 96] as const;

const VALID_SECTION_IDS = new Set<SectionId>(CHAPTER_SECTIONS.map((s) => s.id));
const SECTION_QUIZ_IDS = new Set<string>(
  CHAPTER_SECTIONS.flatMap((s) => (SECTION_PEDAGOGY[s.id]?.quizzes ?? []).map((q) => q.id))
);
const VALID_EXPERIMENT_KEYS = new Set<string>(
  CHAPTER_SECTIONS.flatMap((s) =>
    (SECTION_PEDAGOGY[s.id]?.guidedMissions ?? []).flatMap((m) =>
      m.steps.map((st) => `${m.modelId}#${st.stepNumber}`)
    )
  )
);
const VALID_DRILL_IDS = new Set<string>(GUIDED_DRILLS.map((d) => d.id));
const VALID_DRILL_STEP_KEYS = new Set<string>(
  GUIDED_DRILLS.flatMap((d) => d.steps.map((_, idx) => `${d.id}#${idx}`))
);
const VALID_QUESTION_IDS = new Set<string>([
  ...ARENA_QUESTIONS.map((q) => q.id),
  ...EXAM_TARGETED_QUESTIONS.map((q) => q.id),
  ...Array.from(SECTION_QUIZ_IDS),
]);
const VALID_EXAM_PROBLEM_IDS = new Set<string>(EXAM_PROBLEMS.map((p) => p.id));
const VALID_EXAM_CHECK_KEYS = new Set<string>(
  EXAM_PROBLEMS.flatMap((p) => p.checkSteps.map((_, i) => `${p.id}#${i}`))
);
const FORBIDDEN_OBJECT_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

function isSafeKey(key: string): boolean {
  return !FORBIDDEN_OBJECT_KEYS.has(key);
}

export interface MistakeEntry {
  id: string;
  sectionId: SectionId;
  wrongCount: number;
  lastSeen: number;
}

export interface ReviewScheduleEntry {
  /** 0 -> 6h, 1 -> 1天, 2 -> 2天, 3 -> 4天 */
  stage: number;
  lastReviewedAt: number;
  nextReviewAt: number;
  /** 最近一次保鲜速测后的基础记忆度（通过=100，未通过=55，避免未通过仍假显 100%） */
  baseFreshness?: number;
}

export interface ExamAttemptRecord {
  date: number;
  score: number;
  total: number;
  perSection: Record<SectionId, { right: number; total: number }>;
}

export interface MasteryPersistedState {
  xp: number;
  combo: number;
  bestCombo: number;
  soundEnabled: boolean;
  /** 实验押注完成记录（趣味与 XP 加分），key: `${modelId}#${stepNumber}` */
  experimentDone: Record<string, { betPicked?: number; correctBet?: boolean }>;
  /** 章节概念自测通过记录，key: quiz.id */
  quizSolved: Record<string, boolean>;
  /** 分步手算微练兵单步通过记录，key: `${drill.id}#${stepIdx}` */
  drillStepsSolved: Record<string, boolean>;
  /** 分步手算微练兵整套完成记录，key: drill.id */
  drillSolved: Record<string, boolean>;
  /** 28 道期末原题独立手推掌握记录，key: ExamProblem.id */
  examMastered: Record<string, boolean>;
  /** 28 道期末原题拆步自测单步记录，key: `${problem.id}#${stepIdx}` */
  examCheckSolved: Record<string, boolean>;
  /** 费曼讲台复述自检（趣味加分），key: SectionId */
  teachBackDone: Record<string, boolean>;
  /** 自动错题本，key: questionId */
  mistakeBank: Record<string, MistakeEntry>;
  /** 7 天艾宾浩斯记忆保鲜计划，key: SectionId */
  reviewSchedule: Record<string, ReviewScheduleEntry>;
  bestMatchTimeSec: number | null;
  matchGamesWon: number;
  examHistory: ExamAttemptRecord[];
  manualCompleted: Record<string, boolean>;
}

export interface SectionMasteryBreakdown {
  sectionId: SectionId;
  expDone: number;
  expTotal: number;
  quizDone: number;
  quizTotal: number;
  drillStepsDone: number;
  drillStepsTotal: number;
  drillsDone: number;
  drillsTotal: number;
  teachDone: boolean;
  /** 做题掌握度 0–100（概念自测 40% + 期末手算分步练兵 60%，≥80% 即达标） */
  percent: number;
  /** 达到 >= 80%（或手动打卡）视为已掌握 */
  isMastered: boolean;
  /** 是否仅由手动标记完成（做题未达 80%） */
  isManualOnly: boolean;
  /** 7 天艾宾浩斯记忆保鲜信息 */
  reviewStage: number | null;
  freshnessPct: number | null;
  isDueForReview: boolean;
  nextReviewLabel: string;
}

const DEFAULT_STATE: MasteryPersistedState = {
  xp: 0,
  combo: 0,
  bestCombo: 0,
  soundEnabled: true,
  experimentDone: {},
  quizSolved: {},
  drillStepsSolved: {},
  drillSolved: {},
  examMastered: {},
  examCheckSolved: {},
  teachBackDone: {},
  mistakeBank: {},
  reviewSchedule: {},
  bestMatchTimeSec: null,
  matchGamesWon: 0,
  examHistory: [],
  manualCompleted: {},
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function finiteNonNeg(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
}

function sanitizeBoolMap(
  v: unknown,
  allowedKeys?: ReadonlySet<string>
): Record<string, boolean> {
  if (!isPlainObject(v)) return {};
  const out: Record<string, boolean> = {};
  for (const k of Object.keys(v)) {
    if (!isSafeKey(k)) continue;
    if (allowedKeys && !allowedKeys.has(k)) continue;
    if (Object.prototype.hasOwnProperty.call(v, k) && v[k] === true) {
      out[k] = true;
    }
  }
  return out;
}

function sanitizePersistedState(raw: unknown): MasteryPersistedState | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.xp !== 'number' || !Number.isFinite(raw.xp) || raw.xp < 0) return null;

  const experimentDone: MasteryPersistedState['experimentDone'] = {};
  if (isPlainObject(raw.experimentDone)) {
    for (const k of Object.keys(raw.experimentDone)) {
      if (!isSafeKey(k) || !VALID_EXPERIMENT_KEYS.has(k)) continue;
      const val = raw.experimentDone[k];
      if (isPlainObject(val)) {
        experimentDone[k] = {
          betPicked:
            typeof val.betPicked === 'number' && Number.isInteger(val.betPicked) && val.betPicked >= 0
              ? val.betPicked
              : undefined,
          correctBet: typeof val.correctBet === 'boolean' ? val.correctBet : undefined,
        };
      }
    }
  }

  const mistakeBank: Record<string, MistakeEntry> = {};
  if (isPlainObject(raw.mistakeBank)) {
    for (const k of Object.keys(raw.mistakeBank)) {
      if (!isSafeKey(k) || !VALID_QUESTION_IDS.has(k)) continue;
      const val = raw.mistakeBank[k];
      if (
        isPlainObject(val) &&
        typeof val.sectionId === 'string' &&
        VALID_SECTION_IDS.has(val.sectionId as SectionId)
      ) {
        mistakeBank[k] = {
          id: k,
          sectionId: val.sectionId as SectionId,
          wrongCount: Math.max(1, Math.floor(finiteNonNeg(val.wrongCount, 1))),
          lastSeen: finiteNonNeg(val.lastSeen, Date.now()),
        };
      }
    }
  }

  const reviewSchedule: Record<string, ReviewScheduleEntry> = {};
  if (isPlainObject(raw.reviewSchedule)) {
    for (const k of Object.keys(raw.reviewSchedule)) {
      if (!isSafeKey(k) || !VALID_SECTION_IDS.has(k as SectionId)) continue;
      const val = raw.reviewSchedule[k];
      if (isPlainObject(val)) {
        const stageRaw = finiteNonNeg(val.stage, 0);
        const stage = Math.max(0, Math.min(Math.floor(stageRaw), REVIEW_INTERVALS_HOURS.length - 1));
        const lastReviewedAt = finiteNonNeg(val.lastReviewedAt, Date.now());
        const nextReviewAt = Math.max(
          lastReviewedAt,
          finiteNonNeg(
            val.nextReviewAt,
            lastReviewedAt + REVIEW_INTERVALS_HOURS[stage] * 3600 * 1000
          )
        );
        const baseFreshness =
          typeof val.baseFreshness === 'number' &&
          Number.isFinite(val.baseFreshness) &&
          val.baseFreshness >= 15 &&
          val.baseFreshness <= 100
            ? val.baseFreshness
            : 100;
        reviewSchedule[k] = { stage, lastReviewedAt, nextReviewAt, baseFreshness };
      }
    }
  }

  const examHistory: ExamAttemptRecord[] = [];
  if (Array.isArray(raw.examHistory)) {
    for (const item of raw.examHistory.slice(0, 10)) {
      if (
        isPlainObject(item) &&
        typeof item.date === 'number' &&
        Number.isFinite(item.date) &&
        item.date >= 0 &&
        typeof item.score === 'number' &&
        Number.isFinite(item.score) &&
        typeof item.total === 'number' &&
        Number.isFinite(item.total) &&
        Math.floor(item.total) >= 1
      ) {
        const total = Math.floor(item.total);
        const perSection = {} as Record<SectionId, { right: number; total: number }>;
        const rawPer = isPlainObject(item.perSection) ? item.perSection : {};
        for (const sec of CHAPTER_SECTIONS) {
          const entry = Object.prototype.hasOwnProperty.call(rawPer, sec.id)
            ? rawPer[sec.id]
            : undefined;
          if (isPlainObject(entry)) {
            const secTotal = Math.floor(finiteNonNeg(entry.total, 0));
            const secRight = Math.min(secTotal, Math.floor(finiteNonNeg(entry.right, 0)));
            perSection[sec.id] = { right: secRight, total: secTotal };
          } else {
            perSection[sec.id] = { right: 0, total: 0 };
          }
        }
        examHistory.push({
          date: item.date,
          score: Math.min(Math.floor(finiteNonNeg(item.score, 0)), total),
          total,
          perSection,
        });
      }
    }
  }

  const bestMatchTimeSec =
    typeof raw.bestMatchTimeSec === 'number' &&
    Number.isFinite(raw.bestMatchTimeSec) &&
    raw.bestMatchTimeSec > 0
      ? Math.max(0.1, Number(raw.bestMatchTimeSec.toFixed(1)))
      : null;

  const combo = Math.floor(finiteNonNeg(raw.combo, 0));
  const bestCombo = Math.max(combo, Math.floor(finiteNonNeg(raw.bestCombo, 0)));

  return {
    xp: Math.floor(finiteNonNeg(raw.xp, 0)),
    combo,
    bestCombo,
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    experimentDone,
    quizSolved: sanitizeBoolMap(raw.quizSolved, SECTION_QUIZ_IDS),
    drillStepsSolved: sanitizeBoolMap(raw.drillStepsSolved, VALID_DRILL_STEP_KEYS),
    drillSolved: sanitizeBoolMap(raw.drillSolved, VALID_DRILL_IDS),
    examMastered: sanitizeBoolMap(raw.examMastered, VALID_EXAM_PROBLEM_IDS),
    examCheckSolved: sanitizeBoolMap(raw.examCheckSolved, VALID_EXAM_CHECK_KEYS),
    teachBackDone: sanitizeBoolMap(raw.teachBackDone, VALID_SECTION_IDS),
    mistakeBank,
    reviewSchedule,
    bestMatchTimeSec,
    matchGamesWon: Math.floor(finiteNonNeg(raw.matchGamesWon, 0)),
    examHistory,
    manualCompleted: sanitizeBoolMap(raw.manualCompleted, VALID_SECTION_IDS),
  };
}

function loadInitialState(): MasteryPersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const rawV2 = window.localStorage.getItem(V2_STORAGE_KEY);
    if (rawV2) {
      const sanitized = sanitizePersistedState(JSON.parse(rawV2));
      if (sanitized) return sanitized;
    }
  } catch {
    // ignore corrupted V2 payload and try legacy V1 fallback
  }
  try {
    const rawV1 = window.localStorage.getItem(LEGACY_V1_KEY);
    if (rawV1) {
      const legacy = sanitizeBoolMap(JSON.parse(rawV1), VALID_SECTION_IDS);
      let migrated: MasteryPersistedState = { ...DEFAULT_STATE, manualCompleted: legacy };
      for (const secId of Object.keys(legacy)) {
        if (VALID_SECTION_IDS.has(secId as SectionId)) {
          migrated = ensureReviewClock(migrated, secId as SectionId);
        }
      }
      return migrated;
    }
  } catch {
    // ignore legacy storage errors
  }
  return DEFAULT_STATE;
}

function formatRemainingTime(ms: number): string {
  if (ms <= 0) return '现在可保鲜';
  const totalMin = Math.ceil(ms / 60000);
  if (totalMin < 60) return `${totalMin} 分钟后`;
  const hours = Math.floor(totalMin / 60);
  if (hours < 24) return `${hours} 小时后`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days} 天 ${remHours} 小时后` : `${days} 天后`;
}

function computePracticePercent(sectionId: SectionId, state: MasteryPersistedState) {
  const ped = SECTION_PEDAGOGY[sectionId];
  const quizzes = ped?.quizzes ?? [];
  const quizTotal = quizzes.length;
  const quizDone = quizzes.filter((q) => Boolean(state.quizSolved[q.id])).length;

  const drills = GUIDED_DRILLS.filter((d) => d.sectionId === sectionId);
  const drillsTotal = drills.length;
  const drillsDone = drills.filter((d) => Boolean(state.drillSolved[d.id])).length;

  let drillStepsTotal = 0;
  let drillStepsDone = 0;
  for (const d of drills) {
    drillStepsTotal += d.steps.length;
    if (state.drillSolved[d.id]) {
      drillStepsDone += d.steps.length;
    } else {
      d.steps.forEach((_, idx) => {
        if (state.drillStepsSolved[`${d.id}#${idx}`]) drillStepsDone += 1;
      });
    }
  }

  const quizRatio = quizTotal > 0 ? quizDone / quizTotal : 1;
  const stepRatio = drillStepsTotal > 0 ? drillStepsDone / drillStepsTotal : 1;
  const percent = Math.round(quizRatio * 40 + stepRatio * 60);

  return { quizDone, quizTotal, drillStepsDone, drillStepsTotal, drillsDone, drillsTotal, percent };
}

function computeSectionBreakdown(
  sectionId: SectionId,
  state: MasteryPersistedState,
  nowTs: number
): SectionMasteryBreakdown {
  const ped = SECTION_PEDAGOGY[sectionId];
  const missionKeys: string[] = [];
  if (ped) {
    for (const m of ped.guidedMissions) {
      for (const st of m.steps) {
        missionKeys.push(`${m.modelId}#${st.stepNumber}`);
      }
    }
  }
  const expTotal = missionKeys.length;
  const expDone = missionKeys.filter((k) => Boolean(state.experimentDone[k])).length;

  const practice = computePracticePercent(sectionId, state);
  const teachDone = Boolean(state.teachBackDone[sectionId]);
  const isManualOnly = practice.percent < 80 && Boolean(state.manualCompleted[sectionId]);
  const isMastered = practice.percent >= 80 || isManualOnly;

  const sched = state.reviewSchedule[sectionId];
  let reviewStage: number | null = null;
  let freshnessPct: number | null = null;
  let isDueForReview = false;
  let nextReviewLabel = isMastered ? '待开启保鲜' : '做题达 80% 自动启动';

  if (sched) {
    const safeStage = Math.max(
      0,
      Math.min(Math.floor(sched.stage), REVIEW_INTERVALS_HOURS.length - 1)
    );
    reviewStage = safeStage;
    const intervalMs = REVIEW_INTERVALS_HOURS[safeStage] * 3600 * 1000;
    const elapsed = Math.max(0, nowTs - sched.lastReviewedAt);
    const base = typeof sched.baseFreshness === 'number' ? sched.baseFreshness : 100;
    freshnessPct = Math.round(Math.max(15, base * Math.exp(-0.45 * (elapsed / intervalMs))));
    isDueForReview = nowTs >= sched.nextReviewAt;
    nextReviewLabel = isDueForReview
      ? '已到期 · 建议 2 分钟保鲜'
      : formatRemainingTime(sched.nextReviewAt - nowTs);
  }

  return {
    sectionId,
    expDone,
    expTotal,
    ...practice,
    teachDone,
    isMastered,
    isManualOnly,
    reviewStage,
    freshnessPct,
    isDueForReview,
    nextReviewLabel,
  };
}

function ensureReviewClock(
  next: MasteryPersistedState,
  sectionId: SectionId,
  force = false
): MasteryPersistedState {
  if (next.reviewSchedule[sectionId]) return next;
  const { percent } = computePracticePercent(sectionId, next);
  if (force || percent >= 80 || next.manualCompleted[sectionId]) {
    const now = Date.now();
    return {
      ...next,
      reviewSchedule: {
        ...next.reviewSchedule,
        [sectionId]: {
          stage: 0,
          lastReviewedAt: now,
          nextReviewAt: now + REVIEW_INTERVALS_HOURS[0] * 3600 * 1000,
          baseFreshness: 100,
        },
      },
    };
  }
  return next;
}

export function useMasteryStore() {
  const [state, setState] = useState<MasteryPersistedState>(loadInitialState);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const [importNonce, setImportNonce] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const id = window.setInterval(() => setNowTs(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const sectionBreakdowns = useMemo(() => {
    const map = {} as Record<SectionId, SectionMasteryBreakdown>;
    for (const sec of CHAPTER_SECTIONS) {
      map[sec.id] = computeSectionBreakdown(sec.id, state, nowTs);
    }
    return map;
  }, [state, nowTs]);

  const overallPercent = useMemo(() => {
    const list = Object.values(sectionBreakdowns);
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, item) => acc + item.percent, 0);
    return Math.round(sum / list.length);
  }, [sectionBreakdowns]);

  const masteredCount = useMemo(
    () => Object.values(sectionBreakdowns).filter((b) => b.isMastered).length,
    [sectionBreakdowns]
  );

  const dueSections = useMemo(
    () => Object.values(sectionBreakdowns).filter((b) => b.isDueForReview),
    [sectionBreakdowns]
  );

  const completedSections = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const [id, b] of Object.entries(sectionBreakdowns)) {
      out[id] = b.isMastered;
    }
    return out;
  }, [sectionBreakdowns]);

  /** 仅返回合法题库中的错题，确保顶部角标数字与错题本列表严格一致 */
  const mistakeList = useMemo(
    () =>
      Object.values(state.mistakeBank)
        .filter((m) => VALID_QUESTION_IDS.has(m.id))
        .sort((a, b) => b.wrongCount - a.wrongCount || b.lastSeen - a.lastSeen),
    [state.mistakeBank]
  );

  const rankInfo = useMemo(() => getRankForXp(state.xp), [state.xp]);

  /** 记录实验押注（纯 updater + 外部触发音效，禁止重复刷连击） */
  const recordExperimentStep = useCallback(
    (modelId: string, stepNumber: number, betPicked?: number, correctBet?: boolean) => {
      const key = `${modelId}#${stepNumber}`;
      const cur = stateRef.current;
      if (cur.experimentDone[key]) return;

      const nextCombo =
        correctBet === true ? cur.combo + 1 : correctBet === false ? 0 : cur.combo;
      if (correctBet === false) playWrongSound(cur.soundEnabled);
      else playCorrectSound(cur.soundEnabled, nextCombo || 1);

      setState((prev) => {
        if (prev.experimentDone[key]) return prev;
        const c =
          correctBet === true ? prev.combo + 1 : correctBet === false ? 0 : prev.combo;
        const gainedXp = correctBet ? 20 : 12;
        return {
          ...prev,
          xp: prev.xp + gainedXp,
          combo: c,
          bestCombo: Math.max(prev.bestCombo, c),
          experimentDone: {
            ...prev.experimentDone,
            [key]: { betPicked, correctBet },
          },
        };
      });
    },
    []
  );

  /** 记录章节概念自测答题 */
  const recordQuizAnswer = useCallback(
    (sectionId: SectionId, quizId: string, isCorrect: boolean) => {
      if (!SECTION_QUIZ_IDS.has(quizId)) return;
      const cur = stateRef.current;
      if (cur.quizSolved[quizId]) return;

      if (isCorrect) {
        playCorrectSound(cur.soundEnabled, cur.combo + 1);
      } else {
        playWrongSound(cur.soundEnabled);
      }

      setState((prev) => {
        if (prev.quizSolved[quizId]) return prev;
        if (isCorrect) {
          const nextCombo = prev.combo + 1;
          const nextMistakes = { ...prev.mistakeBank };
          delete nextMistakes[quizId];
          const next: MasteryPersistedState = {
            ...prev,
            xp: prev.xp + 15,
            combo: nextCombo,
            bestCombo: Math.max(prev.bestCombo, nextCombo),
            quizSolved: { ...prev.quizSolved, [quizId]: true },
            mistakeBank: nextMistakes,
          };
          return ensureReviewClock(next, sectionId);
        }
        const existing = prev.mistakeBank[quizId];
        return {
          ...prev,
          combo: 0,
          mistakeBank: VALID_QUESTION_IDS.has(quizId)
            ? {
                ...prev.mistakeBank,
                [quizId]: {
                  id: quizId,
                  sectionId,
                  wrongCount: (existing?.wrongCount ?? 0) + 1,
                  lastSeen: Date.now(),
                },
              }
            : prev.mistakeBank,
        };
      });
    },
    []
  );

  /** 记录分步手算微练兵单步正误（suppressSound 用于最后一步与整套通关音效不重叠） */
  const recordDrillStep = useCallback(
    (
      sectionId: SectionId,
      drillId: string,
      stepIdx: number,
      isCorrect: boolean,
      suppressSound = false
    ) => {
      const stepKey = `${drillId}#${stepIdx}`;
      const cur = stateRef.current;
      const already = Boolean(cur.drillSolved[drillId] || cur.drillStepsSolved[stepKey]);

      if (!suppressSound) {
        if (isCorrect) playCorrectSound(cur.soundEnabled, already ? 1 : cur.combo + 1);
        else playWrongSound(cur.soundEnabled);
      }

      setState((prev) => {
        const isAlready = Boolean(prev.drillSolved[drillId] || prev.drillStepsSolved[stepKey]);
        if (isCorrect) {
          if (isAlready) return prev;
          const nextCombo = prev.combo + 1;
          const next: MasteryPersistedState = {
            ...prev,
            xp: prev.xp + 10,
            combo: nextCombo,
            bestCombo: Math.max(prev.bestCombo, nextCombo),
            drillStepsSolved: { ...prev.drillStepsSolved, [stepKey]: true },
          };
          return ensureReviewClock(next, sectionId);
        }
        return { ...prev, combo: 0 };
      });
    },
    []
  );

  /** 完成整套微练兵额外奖励（步分 + 尾款 = 严格等于 rewardXp） */
  const completeDrill = useCallback(
    (sectionId: SectionId, drillId: string, rewardXp: number, stepCount = 3) => {
      const cur = stateRef.current;
      playMilestoneSound(cur.soundEnabled);

      setState((prev) => {
        if (prev.drillSolved[drillId]) return prev;
        const bonus = Math.max(5, rewardXp - stepCount * 10);
        const next: MasteryPersistedState = {
          ...prev,
          xp: prev.xp + bonus,
          drillSolved: { ...prev.drillSolved, [drillId]: true },
        };
        return ensureReviewClock(next, sectionId);
      });
    },
    []
  );

  /** 记录费曼讲台复述完成（趣味加分） */
  const completeTeachBack = useCallback((sectionId: SectionId) => {
    const cur = stateRef.current;
    if (!cur.teachBackDone[sectionId]) {
      playMilestoneSound(cur.soundEnabled);
    }
    setState((prev) => {
      if (prev.teachBackDone[sectionId]) return prev;
      return {
        ...prev,
        xp: prev.xp + 25,
        teachBackDone: { ...prev.teachBackDone, [sectionId]: true },
      };
    });
  }, []);

  /** 记录闯关中心答题（同步清错题、同步补记概念题 quizSolved；skipEnsureClock 避免保鲜速测中途提前建钟） */
  const recordArenaAnswer = useCallback(
    (
      sectionId: SectionId,
      qId: string,
      isCorrect: boolean,
      awardXp = true,
      skipEnsureClock = false
    ) => {
      const cur = stateRef.current;
      if (isCorrect) playCorrectSound(cur.soundEnabled, cur.combo + 1);
      else playWrongSound(cur.soundEnabled);

      setState((prev) => {
        if (isCorrect) {
          const nextCombo = prev.combo + 1;
          const nextMistakes = { ...prev.mistakeBank };
          delete nextMistakes[qId];
          const isSectionQuiz = SECTION_QUIZ_IDS.has(qId);
          const nextQuizSolved = isSectionQuiz
            ? { ...prev.quizSolved, [qId]: true }
            : prev.quizSolved;
          const next: MasteryPersistedState = {
            ...prev,
            xp: prev.xp + (awardXp ? 12 : 0),
            combo: nextCombo,
            bestCombo: Math.max(prev.bestCombo, nextCombo),
            quizSolved: nextQuizSolved,
            mistakeBank: nextMistakes,
          };
          return isSectionQuiz && !skipEnsureClock ? ensureReviewClock(next, sectionId) : next;
        }
        const existing = prev.mistakeBank[qId];
        return {
          ...prev,
          combo: 0,
          mistakeBank: VALID_QUESTION_IDS.has(qId)
            ? {
                ...prev.mistakeBank,
                [qId]: {
                  id: qId,
                  sectionId,
                  wrongCount: (existing?.wrongCount ?? 0) + 1,
                  lastSeen: Date.now(),
                },
              }
            : prev.mistakeBank,
        };
      });
    },
    []
  );

  /**
   * 完成一次 2 分钟艾宾浩斯记忆保鲜速测（区分 5 种显式结果）：
   * - initialized: 首次开启该节保鲜时钟（+25 XP，第 1 轮 6h）
   * - advanced: 到期/过半周期通过，升入下一阶梯（+30 XP）
   * - maintained_max: 已达最高 4 天阶梯并按期通过，继续巩固（+30 XP）
   * - early_refresh: 提前复刷通过，新鲜度回 100% 但不跳级（+10 XP）
   * - reset: 未通过（+8 XP）；若已有保鲜时钟则回落 stage 0 且 baseFreshness=55；若尚未开启则不新建时钟
   */
  const completeFreshnessReview = useCallback(
    (
      sectionId: SectionId,
      passed: boolean
    ): {
      outcome: 'initialized' | 'advanced' | 'maintained_max' | 'early_refresh' | 'reset';
      stageAdvanced: boolean;
      nextHours: number;
      gainedXp: number;
      clockActive: boolean;
    } => {
      const now = Date.now();
      const evalTransition = (curSched: ReviewScheduleEntry | undefined) => {
        if (passed) {
          if (!curSched) {
            return {
              outcome: 'initialized' as const,
              nextStage: 0,
              stageAdvanced: true,
              gainedXp: 25,
              writeSchedule: true,
              baseFreshness: 100,
            };
          }
          const safeStage = Math.max(
            0,
            Math.min(Math.floor(curSched.stage), REVIEW_INTERVALS_HOURS.length - 1)
          );
          const intervalMs = REVIEW_INTERVALS_HOURS[safeStage] * 3600 * 1000;
          const elapsed = now - curSched.lastReviewedAt;
          if (now >= curSched.nextReviewAt || elapsed >= intervalMs * 0.5) {
            if (safeStage < REVIEW_INTERVALS_HOURS.length - 1) {
              return {
                outcome: 'advanced' as const,
                nextStage: safeStage + 1,
                stageAdvanced: true,
                gainedXp: 30,
                writeSchedule: true,
                baseFreshness: 100,
              };
            }
            return {
              outcome: 'maintained_max' as const,
              nextStage: safeStage,
              stageAdvanced: false,
              gainedXp: 30,
              writeSchedule: true,
              baseFreshness: 100,
            };
          }
          return {
            outcome: 'early_refresh' as const,
            nextStage: safeStage,
            stageAdvanced: false,
            gainedXp: 10,
            writeSchedule: true,
            baseFreshness: 100,
          };
        }
        return {
          outcome: 'reset' as const,
          nextStage: 0,
          stageAdvanced: false,
          gainedXp: 8,
          writeSchedule: Boolean(curSched),
          baseFreshness: 55,
        };
      };

      const curState = stateRef.current;
      const preview = evalTransition(curState.reviewSchedule[sectionId]);
      if (passed) playMilestoneSound(curState.soundEnabled);
      else playWrongSound(curState.soundEnabled);

      setNowTs(now);
      setState((prev) => {
        const res = evalTransition(prev.reviewSchedule[sectionId]);
        const hours = REVIEW_INTERVALS_HOURS[res.nextStage];
        return {
          ...prev,
          xp: prev.xp + res.gainedXp,
          reviewSchedule: res.writeSchedule
            ? {
                ...prev.reviewSchedule,
                [sectionId]: {
                  stage: res.nextStage,
                  lastReviewedAt: now,
                  nextReviewAt: now + hours * 3600 * 1000,
                  baseFreshness: res.baseFreshness,
                },
              }
            : prev.reviewSchedule,
        };
      });

      const nextHours = REVIEW_INTERVALS_HOURS[preview.nextStage];
      return {
        outcome: preview.outcome,
        stageAdvanced: preview.stageAdvanced,
        nextHours,
        gainedXp: preview.gainedXp,
        clockActive: preview.writeSchedule,
      };
    },
    []
  );

  /** 记录公式闪电配对通关 */
  const recordMatchWin = useCallback((elapsedSec: number) => {
    const safeElapsed = Math.max(0.1, Number.isFinite(elapsedSec) ? elapsedSec : 0.1);
    playMilestoneSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const best =
        prev.bestMatchTimeSec === null
          ? safeElapsed
          : Math.min(prev.bestMatchTimeSec, safeElapsed);
      return {
        ...prev,
        xp: prev.xp + 30,
        bestMatchTimeSec: Number(best.toFixed(1)),
        matchGamesWon: prev.matchGamesWon + 1,
      };
    });
  }, []);

  /** 记录一次期末综合模拟考成绩 */
  const recordExamAttempt = useCallback((record: ExamAttemptRecord) => {
    playMilestoneSound(stateRef.current.soundEnabled);
    setState((prev) => {
      const bonus = Math.round((record.score / Math.max(1, record.total)) * 50);
      return {
        ...prev,
        xp: prev.xp + bonus,
        examHistory: [record, ...prev.examHistory].slice(0, 10),
      };
    });
  }, []);

  /** 手动标记/取消（仅在既未达做题 80%、也无该节已掌握期末原题时才清理孤立复习计划） */
  const toggleManualComplete = useCallback((sectionId: SectionId, forceTrue?: boolean) => {
    setState((prev) => {
      const nextVal = forceTrue ? true : !prev.manualCompleted[sectionId];
      const nextManual = { ...prev.manualCompleted, [sectionId]: nextVal };
      let nextSched = prev.reviewSchedule;
      const hasExamMasteredInSec = EXAM_PROBLEMS.some(
        (p) => p.sectionId === sectionId && Boolean(prev.examMastered[p.id])
      );
      if (!nextVal && computePracticePercent(sectionId, prev).percent < 80 && !hasExamMasteredInSec) {
        const copy = { ...prev.reviewSchedule };
        delete copy[sectionId];
        nextSched = copy;
      }
      const next: MasteryPersistedState = {
        ...prev,
        manualCompleted: nextManual,
        reviewSchedule: nextSched,
      };
      return nextVal ? ensureReviewClock(next, sectionId) : next;
    });
  }, []);

  const examTotalCount = EXAM_PROBLEMS.length;

  const examMasteredCount = useMemo(
    () => EXAM_PROBLEMS.filter((p) => Boolean(state.examMastered[p.id])).length,
    [state.examMastered]
  );

  const examOverallPercent = useMemo(
    () => (examTotalCount > 0 ? Math.round((examMasteredCount / examTotalCount) * 100) : 0),
    [examMasteredCount, examTotalCount]
  );

  const hwSetStats = useMemo(() => {
    const out = {} as Record<HwSetId, { done: number; total: number }>;
    ([1, 2, 3, 4, 5, 6] as HwSetId[]).forEach((hw) => {
      const list = EXAM_PROBLEMS.filter((p) => p.hwSet === hw);
      out[hw] = {
        done: list.filter((p) => Boolean(state.examMastered[p.id])).length,
        total: list.length,
      };
    });
    return out;
  }, [state.examMastered]);

  /** 手动标记/取消单道期末原题“已会独立手推”（不重复刷 XP） */
  const toggleExamMastered = useCallback((problemId: string, forceTrue?: boolean) => {
    if (!VALID_EXAM_PROBLEM_IDS.has(problemId)) return;
    const cur = stateRef.current;
    const nextVal = forceTrue ? true : !cur.examMastered[problemId];
    if (nextVal && !cur.examMastered[problemId]) {
      playCorrectSound(cur.soundEnabled, 2);
    }
    setState((prev) => {
      const target = forceTrue ? true : !prev.examMastered[problemId];
      if (target) {
        return {
          ...prev,
          examMastered: { ...prev.examMastered, [problemId]: true },
        };
      }
      const copy = { ...prev.examMastered };
      delete copy[problemId];
      return { ...prev, examMastered: copy };
    });
  }, []);

  /** 记录期末原题的拆步自测单步正误（全部自测步通过时自动标记该原题已掌握 + 启动对应节保鲜时钟） */
  const recordExamCheckStep = useCallback(
    (problemId: string, stepIdx: number, isCorrect: boolean, _totalSteps?: number) => {
      const problem = EXAM_PROBLEMS.find((p) => p.id === problemId);
      if (!problem) return;
      const total = problem.checkSteps.length;
      if (!Number.isInteger(stepIdx) || stepIdx < 0 || stepIdx >= total) return;

      const key = `${problemId}#${stepIdx}`;
      const cur = stateRef.current;
      if (cur.examCheckSolved[key]) return;

      if (isCorrect) {
        let solvedAfter = 0;
        for (let i = 0; i < total; i++) {
          if (i === stepIdx || cur.examCheckSolved[`${problemId}#${i}`]) solvedAfter += 1;
        }
        const justFinishedAll = solvedAfter >= total;
        if (justFinishedAll) playMilestoneSound(cur.soundEnabled);
        else playCorrectSound(cur.soundEnabled, cur.combo + 1);
      } else {
        playWrongSound(cur.soundEnabled);
      }

      setState((prev) => {
        if (prev.examCheckSolved[key]) return prev;
        if (!isCorrect) {
          return { ...prev, combo: 0 };
        }
        const nextCheckSolved = { ...prev.examCheckSolved, [key]: true };
        let solvedCount = 0;
        for (let i = 0; i < total; i++) {
          if (nextCheckSolved[`${problemId}#${i}`]) solvedCount += 1;
        }
        const nextCombo = prev.combo + 1;
        const finishedAll = solvedCount >= total;
        const nextExamMastered = finishedAll
          ? { ...prev.examMastered, [problemId]: true }
          : prev.examMastered;
        const gainedXp = finishedAll ? 25 : 15;
        let next: MasteryPersistedState = {
          ...prev,
          xp: prev.xp + gainedXp,
          combo: nextCombo,
          bestCombo: Math.max(prev.bestCombo, nextCombo),
          examCheckSolved: nextCheckSolved,
          examMastered: nextExamMastered,
        };
        if (finishedAll && problem.sectionId !== 'rigid') {
          next = ensureReviewClock(next, problem.sectionId, true);
        }
        return next;
      });
    },
    []
  );

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  /** 一键导出学习存档码（手机/平板/电脑跨设备同步） */
  const exportSaveCode = useCallback((): string => {
    const json = JSON.stringify(stateRef.current);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return `PL2:${btoa(binary)}`;
  }, []);

  /** 一键导入学习存档码（容忍微信/备忘录零宽字符、全角冒号与空白 + 兼容 ML2:/PL2: + 严格字段白名单校验） */
  const importSaveCode = useCallback((rawCode: string): { ok: boolean; message: string } => {
    try {
      const cleaned = rawCode
        .replace(/：/g, ':')
        .replace(/[\s\u00A0\u00AD\u200B-\u200D\u2060\uFEFF]/g, '');
      if (!cleaned.startsWith('ML2:') && !cleaned.startsWith('PL2:')) {
        return { ok: false, message: '存档码格式不正确（应以 ML2: 或 PL2: 开头）。' };
      }
      const binary = atob(cleaned.slice(4));
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const sanitized = sanitizePersistedState(JSON.parse(json));
      if (!sanitized) {
        return { ok: false, message: '存档内容损坏或不合法，未覆盖当前进度。' };
      }
      setState(sanitized);
      setNowTs(Date.now());
      setImportNonce((n) => n + 1);
      return { ok: true, message: '存档导入成功！所有原题进度、错题本与 7 天记忆保鲜计划已同步。' };
    } catch {
      return { ok: false, message: '解析存档码失败，请确认完整复制了整串字符。' };
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => ({ ...DEFAULT_STATE, soundEnabled: prev.soundEnabled }));
    setImportNonce((n) => n + 1);
  }, []);

  return {
    state,
    importNonce,
    sectionBreakdowns,
    overallPercent,
    masteredCount,
    dueSections,
    completedSections,
    mistakeList,
    rankInfo,
    examTotalCount,
    examMasteredCount,
    examOverallPercent,
    hwSetStats,
    recordExperimentStep,
    recordQuizAnswer,
    recordDrillStep,
    completeDrill,
    completeTeachBack,
    recordArenaAnswer,
    completeFreshnessReview,
    recordMatchWin,
    recordExamAttempt,
    toggleManualComplete,
    toggleExamMastered,
    recordExamCheckStep,
    toggleSound,
    exportSaveCode,
    importSaveCode,
    resetAllProgress,
  };
}

export type MasteryStore = ReturnType<typeof useMasteryStore>;
