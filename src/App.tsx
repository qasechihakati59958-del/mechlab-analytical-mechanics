import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTER_SECTIONS } from './data/curriculum';
import { EXAM_PROBLEMS } from './data/examProblems';
import { ExamplePresetPayload, MainView, SectionId } from './types/curriculum';
import { useMasteryStore } from './hooks/useMasteryStore';
import { TopNav, BottomNav } from './components/layout/TopNav';
import { UsageGuideModal } from './components/layout/UsageGuideModal';
import { SidebarTree } from './components/layout/SidebarTree';
import { BookshelfView, ShelfEntryMode } from './components/views/BookshelfView';
import { CoursePreviewView } from './components/views/CoursePreviewView';
import { StartHereView } from './components/views/StartHereView';
import { KnowledgeView } from './components/views/KnowledgeView';
import { MasteryArenaView, ArenaTab, ExamFilter } from './components/views/MasteryArenaView';
import { ModelsOverview } from './components/views/ModelsOverview';
import { SymbolsCheatSheet } from './components/views/SymbolsCheatSheet';
import { ExamLabTab } from './simulations/ExamOriginalsLab';

export const App: React.FC = () => {
  const mastery = useMasteryStore();
  // v0.4.0 默认进入 PhysicsLab 3D 学术书架总入口
  const [activeView, setActiveView] = useState<MainView>('shelf');
  const [previewCourseId, setPreviewCourseId] = useState<'quantum' | 'thermo'>('quantum');
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('5.1');
  const [activeSubsectionId, setActiveSubsectionId] = useState<string | undefined>('5.1.1');
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const arenaNavNonceRef = useRef(0);
  const [arenaTarget, setArenaTarget] = useState<{
    sectionId: SectionId;
    tab: ArenaTab;
    hwFilter?: ExamFilter;
    labTab?: ExamLabTab;
    focusProblemId?: string;
    nonce: number;
  }>({
    sectionId: '5.1',
    tab: 'exam-bank',
    hwFilter: 'all',
    nonce: 0,
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const presetNonceRef = useRef(0);
  const scrollTimerRef = useRef<number | null>(null);
  const [activePreset, setActivePreset] = useState<{
    nonce: number;
    payload: ExamplePresetPayload;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const currentSection = useMemo(
    () => CHAPTER_SECTIONS.find((s) => s.id === activeSectionId) ?? CHAPTER_SECTIONS[0],
    [activeSectionId]
  );

  const nextUnmasteredProblem = useMemo(
    () => EXAM_PROBLEMS.find((p) => !mastery.state.examMastered[p.id]) ?? null,
    [mastery.state.examMastered]
  );

  const handleSelectSection = useCallback((sectionId: SectionId, anchorId?: string) => {
    setActiveView('knowledge');
    setActiveSectionId(sectionId);
    setReadingProgress(0);
    setActivePreset(null);
    setMobileDrawerOpen(false);
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    if (anchorId) {
      const sec = CHAPTER_SECTIONS.find((s) => s.id === sectionId);
      const sub =
        sec?.subsections.find((s) => s.anchorId === anchorId) ??
        sec?.subsections.find(
          (s) => s.id === sec.principles.find((p) => p.embedModelId === anchorId)?.subsectionId
        );
      setActiveSubsectionId(sub?.id ?? sec?.subsections[0]?.id);
      scrollTimerRef.current = window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 60);
    } else {
      const sec = CHAPTER_SECTIONS.find((s) => s.id === sectionId);
      setActiveSubsectionId(sec?.subsections[0]?.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenArena = useCallback(
    (opts?: {
      sectionId?: SectionId;
      tab?: ArenaTab;
      hwFilter?: ExamFilter;
      labTab?: ExamLabTab;
      focusProblemId?: string;
    }) => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      arenaNavNonceRef.current += 1;
      setArenaTarget((prev) => ({
        sectionId: opts?.sectionId ?? prev.sectionId,
        tab: opts?.tab ?? 'exam-bank',
        hwFilter: opts?.hwFilter ?? (opts?.tab === 'exam-bank' || !opts?.tab ? 'all' : prev.hwFilter),
        labTab: opts?.labTab,
        focusProblemId: opts?.focusProblemId,
        nonce: arenaNavNonceRef.current,
      }));
      setActiveView('arena');
      setReadingProgress(0);
      setActivePreset(null);
      setMobileDrawerOpen(false);
      if (!opts?.focusProblemId && !opts?.labTab) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    []
  );

  const handleOpenMechanicsFromShelf = useCallback(
    (mode: ShelfEntryMode) => {
      if (mode === 'quick') {
        setActiveView('guide');
        setReadingProgress(0);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (mode === 'lecture') {
        handleSelectSection(activeSectionId);
      } else {
        handleOpenArena({ tab: 'exam-bank', hwFilter: 'all' });
      }
    },
    [activeSectionId, handleOpenArena, handleSelectSection]
  );

  const handleOpenCoursePreview = useCallback((courseId: 'quantum' | 'thermo') => {
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    setPreviewCourseId(courseId);
    setActiveView('course-preview');
    setReadingProgress(0);
    setActivePreset(null);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleApplyPreset = useCallback((preset: ExamplePresetPayload) => {
    presetNonceRef.current += 1;
    setActivePreset({ nonce: presetNonceRef.current, payload: preset });
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      const el = document.getElementById(preset.modelId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 50);
  }, []);

  const handleViewChange = useCallback(
    (view: MainView) => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      if (view === 'arena') {
        arenaNavNonceRef.current += 1;
        setArenaTarget({
          sectionId: activeSectionId,
          tab: 'exam-bank',
          hwFilter: 'all',
          nonce: arenaNavNonceRef.current,
        });
      }
      setActiveView(view);
      setReadingProgress(0);
      setActivePreset(null);
      setMobileDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeSectionId]
  );

  const arenaAlertCount = mastery.dueSections.length + mastery.mistakeList.length;

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <TopNav
        activeView={activeView}
        onViewChange={handleViewChange}
        onOpenGuide={() => setGuideOpen(true)}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        mobileDrawerOpen={mobileDrawerOpen}
        onToggleMobileDrawer={() => setMobileDrawerOpen((v) => !v)}
        xp={mastery.state.xp}
        arenaAlertCount={arenaAlertCount}
        soundEnabled={mastery.state.soundEnabled}
        onToggleSound={mastery.toggleSound}
        readingProgress={activeView === 'knowledge' ? readingProgress : undefined}
      />

      {activeView === 'shelf' && (
        <main className="min-h-[calc(100vh-3.5rem)] pb-20 md:pb-0">
          <BookshelfView
            examMastered={mastery.state.examMastered}
            examMasteredCount={mastery.examMasteredCount}
            examTotalCount={mastery.examTotalCount}
            hwSetStats={mastery.hwSetStats}
            onOpenMechanics={handleOpenMechanicsFromShelf}
            onOpenMechanicsSection={(id) => handleSelectSection(id)}
            onOpenMechanicsArena={handleOpenArena}
            onOpenMechanicsModels={() => handleViewChange('overview')}
            onOpenMechanicsSymbols={() => handleViewChange('symbols')}
            onOpenCoursePreview={handleOpenCoursePreview}
          />
        </main>
      )}

      {activeView === 'course-preview' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <CoursePreviewView
            courseId={previewCourseId}
            onBackToShelf={() => handleViewChange('shelf')}
            onJumpToMechanicsSection={(id) => handleSelectSection(id)}
          />
        </main>
      )}

      {activeView === 'guide' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <StartHereView
            sectionBreakdowns={mastery.sectionBreakdowns}
            overallPercent={mastery.overallPercent}
            masteredCount={mastery.masteredCount}
            examMastered={mastery.state.examMastered}
            examMasteredCount={mastery.examMasteredCount}
            examTotalCount={mastery.examTotalCount}
            examOverallPercent={mastery.examOverallPercent}
            hwSetStats={mastery.hwSetStats}
            rankTitle={mastery.rankInfo.current.title}
            dueCount={mastery.dueSections.length}
            onStartSection={(id) => handleSelectSection(id)}
            onOpenArena={handleOpenArena}
          />
        </main>
      )}

      {activeView === 'knowledge' && (
        <div className="flex min-h-[calc(100vh-3.5rem)] w-full">
          <SidebarTree
            sections={CHAPTER_SECTIONS}
            activeSectionId={activeSectionId}
            activeSubsectionId={activeSubsectionId}
            sectionBreakdowns={mastery.sectionBreakdowns}
            overallPercent={mastery.overallPercent}
            onSelectSection={handleSelectSection}
            open={sidebarOpen}
            mobileOpen={mobileDrawerOpen}
            onCloseMobile={() => setMobileDrawerOpen(false)}
          />
          <main className="min-w-0 flex-1 bg-white pb-20 md:pb-0">
            <KnowledgeView
              section={currentSection}
              allSections={CHAPTER_SECTIONS}
              activePreset={activePreset}
              sectionMastery={mastery.sectionBreakdowns[currentSection.id]}
              experimentDone={mastery.state.experimentDone}
              examMastered={mastery.state.examMastered}
              examCheckSolved={mastery.state.examCheckSolved}
              importNonce={mastery.importNonce}
              sidebarOpen={sidebarOpen}
              onActiveSubsectionChange={setActiveSubsectionId}
              onReadingProgressChange={setReadingProgress}
              onRecordExperimentStep={mastery.recordExperimentStep}
              onToggleComplete={mastery.toggleManualComplete}
              onToggleExamMastered={mastery.toggleExamMastered}
              onAnswerExamCheckStep={mastery.recordExamCheckStep}
              onApplyPreset={handleApplyPreset}
              onSelectSection={handleSelectSection}
              onJumpToArena={handleOpenArena}
            />
          </main>
        </div>
      )}

      {activeView === 'arena' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <MasteryArenaView
            mastery={mastery}
            initialSectionId={arenaTarget.sectionId}
            initialTab={arenaTarget.tab}
            initialHwFilter={arenaTarget.hwFilter}
            initialLabTab={arenaTarget.labTab}
            initialFocusProblemId={arenaTarget.focusProblemId}
            navNonce={arenaTarget.nonce}
            onJumpToKnowledge={handleSelectSection}
          />
        </main>
      )}

      {activeView === 'overview' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <ModelsOverview
            onJumpToModel={handleSelectSection}
            onOpenExamLab={(labTab) => handleOpenArena({ tab: 'exam-bank', labTab: labTab ?? 'rigid' })}
          />
        </main>
      )}

      {activeView === 'symbols' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <SymbolsCheatSheet onJumpToSection={(id) => handleSelectSection(id)} />
        </main>
      )}

      <BottomNav
        activeView={activeView}
        onViewChange={handleViewChange}
        arenaAlertCount={arenaAlertCount}
      />

      <UsageGuideModal
        open={guideOpen}
        nextProblemLabel={nextUnmasteredProblem ? `${nextUnmasteredProblem.code}` : undefined}
        onClose={() => setGuideOpen(false)}
        onStartNext={() => {
          if (nextUnmasteredProblem) {
            handleOpenArena({
              tab: 'exam-bank',
              hwFilter: nextUnmasteredProblem.hwSet,
              focusProblemId: nextUnmasteredProblem.id,
            });
          } else {
            handleOpenArena({ tab: 'exam' });
          }
        }}
      />
    </div>
  );
};

export default App;
