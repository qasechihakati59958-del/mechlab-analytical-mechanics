import React from 'react';
import { ExamplePresetPayload, SectionId } from '../types/curriculum';
import { SECTION_PEDAGOGY } from '../data/beginnerGuide';
import { GuidedMissionBox } from '../components/learning/GuidedMissionBox';
import { ConstraintsLab } from './sec51/ConstraintsLab';
import { VirtualDisplacementLab } from './sec52/VirtualDisplacementLab';
import { VirtualWorkLab } from './sec52/VirtualWorkLab';
import { LagrangeDynamicsLab } from './sec53/LagrangeDynamicsLab';
import { ImpulsiveLagrangeLab } from './sec53/ImpulsiveLagrangeLab';
import { StabilitySurfaceLab } from './sec54/StabilitySurfaceLab';
import { CoupledOscillatorsLab } from './sec54/CoupledOscillatorsLab';
import { LegendreTransformLab } from './sec55/LegendreTransformLab';
import { PhaseSpaceFlowLab } from './sec55/PhaseSpaceFlowLab';
import { PoissonBracketLab } from './sec56/PoissonBracketLab';
import { HamiltonPrincipleLab } from './sec57/HamiltonPrincipleLab';

export interface SimulationPresetProp {
  nonce: number;
  payload: ExamplePresetPayload;
}

interface SectionSimulationsProps {
  sectionId: SectionId;
  activePreset: SimulationPresetProp | null;
  showGuidedMissions?: boolean;
  onApplyPreset?: (preset: ExamplePresetPayload) => void;
}

/** 全部 7 节（§5.1–§5.7）、11 个真实物理交互仿真模块与对应实验导学条调度入口 */
export const SectionSimulations: React.FC<SectionSimulationsProps> = ({
  sectionId,
  activePreset,
  showGuidedMissions = true,
  onApplyPreset,
}) => {
  const missions = SECTION_PEDAGOGY[sectionId]?.guidedMissions ?? [];

  const renderMission = (modelId: string) => {
    if (!showGuidedMissions || !onApplyPreset) return null;
    const found = missions.find((m) => m.modelId === modelId);
    if (!found) return null;
    return <GuidedMissionBox key={modelId} mission={found} onApplyPreset={onApplyPreset} />;
  };

  switch (sectionId) {
    case '5.1':
      return (
        <>
          {renderMission('model-5-1')}
          <ConstraintsLab activePreset={activePreset} />
        </>
      );
    case '5.2':
      return (
        <>
          {renderMission('model-5-2-1')}
          <VirtualDisplacementLab activePreset={activePreset} />
          {renderMission('model-5-2-2')}
          <VirtualWorkLab activePreset={activePreset} />
        </>
      );
    case '5.3':
      return (
        <>
          {renderMission('model-5-3-1')}
          <LagrangeDynamicsLab activePreset={activePreset} />
          {renderMission('model-5-3-2')}
          <ImpulsiveLagrangeLab activePreset={activePreset} />
        </>
      );
    case '5.4':
      return (
        <>
          {renderMission('model-5-4-1')}
          <StabilitySurfaceLab activePreset={activePreset} />
          {renderMission('model-5-4-2')}
          <CoupledOscillatorsLab activePreset={activePreset} />
        </>
      );
    case '5.5':
      return (
        <>
          {renderMission('model-5-5-1')}
          <LegendreTransformLab activePreset={activePreset} />
          {renderMission('model-5-5-2')}
          <PhaseSpaceFlowLab activePreset={activePreset} />
        </>
      );
    case '5.6':
      return (
        <>
          {renderMission('model-5-6')}
          <PoissonBracketLab activePreset={activePreset} />
        </>
      );
    case '5.7':
      return (
        <>
          {renderMission('model-5-7')}
          <HamiltonPrincipleLab activePreset={activePreset} />
        </>
      );
  }
};
