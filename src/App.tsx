import React, { useCallback, useMemo, useState } from 'react';
import { CHAPTER_SECTIONS } from './data/curriculum';
import { ExamplePresetPayload, MainView, SectionId } from './types/curriculum';
import { TopNav } from './components/layout/TopNav';
import { SidebarTree } from './components/layout/SidebarTree';
import { KnowledgeView } from './components/views/KnowledgeView';
import { ModelsOverview } from './components/views/ModelsOverview';
import { SymbolsCheatSheet } from './components/views/SymbolsCheatSheet';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<MainView>('knowledge');
  const [activeSectionId, setActiveSectionId] = useState<SectionId>('5.1');
  const [activeSubsectionId, setActiveSubsectionId] = useState<string | undefined>('5.1.1');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePreset, setActivePreset] = useState<{
    nonce: number;
    payload: ExamplePresetPayload;
  } | null>(null);

  const currentSection = useMemo(
    () => CHAPTER_SECTIONS.find((s) => s.id === activeSectionId) ?? CHAPTER_SECTIONS[0],
    [activeSectionId]
  );

  const handleSelectSection = useCallback((sectionId: SectionId, anchorId?: string) => {
    setActiveView('knowledge');
    setActiveSectionId(sectionId);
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
    setActivePreset({ nonce: Date.now(), payload: preset });
    window.setTimeout(() => {
      const el = document.getElementById(preset.modelId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 50);
  }, []);

  const handleViewChange = useCallback((view: MainView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <TopNav
        activeView={activeView}
        onViewChange={handleViewChange}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      {activeView === 'knowledge' && (
        <div className="flex min-h-[calc(100vh-3.5rem)] w-full">
          <SidebarTree
            sections={CHAPTER_SECTIONS}
            activeSectionId={activeSectionId}
            activeSubsectionId={activeSubsectionId}
            onSelectSection={handleSelectSection}
            open={sidebarOpen}
          />
          <main className="min-w-0 flex-1 bg-white">
            <KnowledgeView
              section={currentSection}
              allSections={CHAPTER_SECTIONS}
              activePreset={activePreset}
              onApplyPreset={handleApplyPreset}
              onSelectSection={handleSelectSection}
            />
          </main>
        </div>
      )}

      {activeView === 'overview' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white">
          <ModelsOverview onJumpToModel={handleSelectSection} />
        </main>
      )}

      {activeView === 'symbols' && (
        <main className="min-h-[calc(100vh-3.5rem)] bg-white">
          <SymbolsCheatSheet onJumpToSection={(id) => handleSelectSection(id)} />
        </main>
      )}
    </div>
  );
};

export default App;
