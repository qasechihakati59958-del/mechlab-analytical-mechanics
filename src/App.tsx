import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTER_SECTIONS } from './data/curriculum';
import { ExamplePresetPayload, MainView, SectionId } from './types/curriculum';
import { TopNav, BottomNav } from './components/layout/TopNav';
import { SidebarTree } from './components/layout/SidebarTree';
import { StartHereView } from './components/views/StartHereView';
import { KnowledgeView } from './components/views/KnowledgeView';
import { ModelsOverview } from './components/views/ModelsOverview';
import { SymbolsCheatSheet } from './components/views/SymbolsCheatSheet';

const PROGRESS_KEY = 'mechlab_ch5_completed_v1';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<MainView>('guide');
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('5.1');
  const [activeSubsectionId, setActiveSubsectionId] = useState<string | undefined>('5.1.1');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const presetNonceRef = useRef(0);
  const [activePreset, setActivePreset] = useState<{
    nonce: number;
    payload: ExamplePresetPayload;
  } | null>(null);
  const [completedSections, setCompletedSections] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedSections));
    } catch {
      // ignore storage quota errors
    }
  }, [completedSections]);

  const handleToggleComplete = useCallback((sectionId: SectionId, forceTrue?: boolean) => {
    setCompletedSections((prev) => ({
      ...prev,
      [sectionId]: forceTrue ? true : !prev[sectionId],
    }));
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
    if (anchorId) {
      const sec = CHAPTER_SECTIONS.find((s) => s.id === sectionId);
      const sub = sec?.subsections.find((s) => s.anchorId === anchorId);
      setActiveSubsectionId(sub?.id);
      window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      const sec = CHAPTER_SECTIONS.find((s) => s.id === sectionId);
      setActiveSubsectionId(sec?.subsections[0]?.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleApplyPreset = useCallback((preset: ExamplePresetPayload) => {
    presetNonceRef.current += 1;
    setActivePreset({ nonce: presetNonceRef.current, payload: preset });
    window.setTimeout(() => {
      const el = document.getElementById(preset.modelId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 50);
  }, []);

  const handleViewChange = useCallback((view: MainView) => {
    setActiveView(view);
    setActivePreset(null);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <TopNav
        activeView={activeView}
        onViewChange={handleViewChange}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        mobileDrawerOpen={mobileDrawerOpen}
        onToggleMobileDrawer={() => setMobileDrawerOpen((v) => !v)}
      />

      {activeView === 'guide' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 sm:pb-0">
          <StartHereView
            completedSections={completedSections}
            onStartSection={(id) => handleSelectSection(id)}
          />
        </main>
      )}

      {activeView === 'knowledge' && (
        <div className="flex min-h-[calc(100vh-3.5rem)] w-full">
          <SidebarTree
            sections={CHAPTER_SECTIONS}
            activeSectionId={activeSectionId}
            activeSubsectionId={activeSubsectionId}
            completedSections={completedSections}
            onSelectSection={handleSelectSection}
            open={sidebarOpen}
            mobileOpen={mobileDrawerOpen}
            onCloseMobile={() => setMobileDrawerOpen(false)}
          />
          <main className="min-w-0 flex-1 bg-white pb-20 sm:pb-0">
            <KnowledgeView
              section={currentSection}
              allSections={CHAPTER_SECTIONS}
              activePreset={activePreset}
              completedSections={completedSections}
              onToggleComplete={handleToggleComplete}
              onApplyPreset={handleApplyPreset}
              onSelectSection={handleSelectSection}
            />
          </main>
        </div>
      )}

      {activeView === 'overview' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 sm:pb-0">
          <ModelsOverview onJumpToModel={handleSelectSection} />
        </main>
      )}

      {activeView === 'symbols' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white pb-20 sm:pb-0">
          <SymbolsCheatSheet onJumpToSection={(id) => handleSelectSection(id)} />
        </main>
      )}

      <BottomNav activeView={activeView} onViewChange={handleViewChange} />
    </div>
  );
};

export default App;
