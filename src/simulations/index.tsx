import React from 'react';
import { ExamplePresetPayload, SectionId } from '../types/curriculum';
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
}

/** 全部 7 节（§5.1–§5.7）、11 个真实物理交互仿真模块调度入口 */
export const SectionSimulations: React.FC<SectionSimulationsProps> = ({
  sectionId,
  activePreset,
}) => {
  switch (sectionId) {
    case '5.1':
      return <ConstraintsLab activePreset={activePreset} />;
    case '5.2':
      return (
        <>
          <VirtualDisplacementLab activePreset={activePreset} />
          <VirtualWorkLab activePreset={activePreset} />
        </>
      );
    case '5.3':
      return (
        <>
          <LagrangeDynamicsLab activePreset={activePreset} />
          <ImpulsiveLagrangeLab activePreset={activePreset} />
        </>
      );
    case '5.4':
      return (
        <>
          <StabilitySurfaceLab />
          <CoupledOscillatorsLab activePreset={activePreset} />
        </>
      );
    case '5.5':
      return (
        <>
          <LegendreTransformLab activePreset={activePreset} />
          <PhaseSpaceFlowLab activePreset={activePreset} />
        </>
      );
    case '5.6':
      return <PoissonBracketLab activePreset={activePreset} />;
    case '5.7':
      return <HamiltonPrincipleLab activePreset={activePreset} />;
  }
};
