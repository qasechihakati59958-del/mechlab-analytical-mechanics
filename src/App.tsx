import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTER_SECTIONS } from './data/curriculum';
import { ExamplePresetPayload, MainView, SectionId } from './types/curriculum';
import { useMasteryStore } from './hooks/useMasteryStore';
import { TopNav, BottomNav } from './components/layout/TopNav';
import { SidebarTree } from './components/layout/SidebarTree';
import { StartHereView } from './components/views/StartHereView';
import { KnowledgeView } from './components/views/KnowledgeView';
import { MasteryArenaView, ArenaTab } from './components/views/MasteryArenaView';
import { ModelsOverview } from './components/views/ModelsOverview';
import { SymbolsCheatSheet } from './components/views/SymbolsCheatSheet';

export const App: React.FC = () => {
  const mastery = useMasteryStore();
  const [activeView, setActiveView] = useState<MainView>('guide');
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('5.1');
  const [activeSubsectionId, setActiveSubsectionId] = useState<string | undefined>('5.1.1');
  const [arenaTarget, setArenaTarget] = useState<{ sectionId: SectionId; tab: ArenaTab }>({
    sectionId: '5.1',
    tab: 'section',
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

  const handleSelectSection = useCallback((sectionId: SectionId, anchorId?: string) => {
    setActiveView('knowledge');
    setActiveSectionId(sectionId);
    setActivePreset(null);
    setMobileDrawerOpen(false);
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    if (anchorId) {
      const sec = CHAPTER_SECTIONS.find((s) => s.id === sectionId);
      const sub = sec?.subsections.find((s) => s.anchorId === anchorId);
      setActiveSubsectionId(sub?.id);
      scrollTimerRef.current = window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      const sec = CHAPTER_SECTIONS.find((s) => s.id === sectionId);
      setActiveSubsectionId(sec?.subsections[0]?.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenArena = useCallback((sectionId?: SectionId, tab: ArenaTab = 'section') => {
    setArenaTarget((prev) => ({
      sectionId: sectionId ?? prev.sectionId,
      tab,
    }));
    setActiveView('arena');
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
      if (view === 'arena') {
        setArenaTarget({ sectionId: activeSectionId, tab: 'section' });
      }
      setActiveView(view);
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
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        mobileDrawerOpen={mobileDrawerOpen}
        onToggleMobileDrawer={() => setMobileDrawerOpen((v) => !v)}
        xp={mastery.state.xp}
        arenaAlertCount={arenaAlertCount}
        soundEnabled={mastery.state.soundEnabled}
        onToggleSound={mastery.toggleSound}
      />

      {activeView === 'guide' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <StartHereView
            sectionBreakdowns={mastery.sectionBreakdowns}
            overallPercent={mastery.overallPercent}
            masteredCount={mastery.masteredCount}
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
              onRecordExperimentStep={mastery.recordExperimentStep}
              onToggleComplete={mastery.toggleManualComplete}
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
            onJumpToKnowledge={(id) => handleSelectSection(id)}
          />
        </main>
      )}

      {activeView === 'overview' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 md:pb-0">
          <ModelsOverview onJumpToModel={handleSelectSection} />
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
    </div>
  );
};

export default App;
