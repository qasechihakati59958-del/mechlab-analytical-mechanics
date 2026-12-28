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

interface SingleSimulationProps {
  sectionId: SectionId;
  modelId: string;
  activePreset: SimulationPresetProp | null;
  showGuidedMissions?: boolean;
  onApplyPreset?: (preset: ExamplePresetPayload) => void;
  experimentDone?: Record<string, { betPicked?: number; correctBet?: boolean }>;
  onRecordExperimentStep?: (
    modelId: string,
    stepNumber: number,
    betPicked?: number,
    correctBet?: boolean
  ) => void;
}

/** 按 modelId 渲染单个交互实验卡片及其配套先下注导学步骤条 */
export const SingleSimulation: React.FC<SingleSimulationProps> = ({
  sectionId,
  modelId,
  activePreset,
  showGuidedMissions = true,
  onApplyPreset,
  experimentDone,
  onRecordExperimentStep,
}) => {
  const missions = SECTION_PEDAGOGY[sectionId]?.guidedMissions ?? [];
  const mission = missions.find((m) => m.modelId === modelId);

  const renderLab = () => {
    switch (modelId) {
      case 'model-5-1':
        return <ConstraintsLab activePreset={activePreset} />;
      case 'model-5-2-1':
        return <VirtualDisplacementLab activePreset={activePreset} />;
      case 'model-5-2-2':
        return <VirtualWorkLab activePreset={activePreset} />;
      case 'model-5-3-1':
        return <LagrangeDynamicsLab activePreset={activePreset} />;
      case 'model-5-3-2':
        return <ImpulsiveLagrangeLab activePreset={activePreset} />;
      case 'model-5-4-1':
        return <StabilitySurfaceLab activePreset={activePreset} />;
      case 'model-5-4-2':
        return <CoupledOscillatorsLab activePreset={activePreset} />;
      case 'model-5-5-1':
        return <LegendreTransformLab activePreset={activePreset} />;
      case 'model-5-5-2':
        return <PhaseSpaceFlowLab activePreset={activePreset} />;
      case 'model-5-6':
        return <PoissonBracketLab activePreset={activePreset} />;
      case 'model-5-7':
        return <HamiltonPrincipleLab activePreset={activePreset} />;
      default:
        return null;
    }
  };

  return (
    <div className="my-2">
      {showGuidedMissions && mission && onApplyPreset && (
        <GuidedMissionBox
          key={mission.modelId}
          mission={mission}
          onApplyPreset={onApplyPreset}
          experimentDone={experimentDone}
          onRecordExperimentStep={onRecordExperimentStep}
        />
      )}
      {renderLab()}
    </div>
  );
};
