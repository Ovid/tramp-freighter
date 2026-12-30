/**
 * @fileoverview Picks the panel for the open encounter, or for its outcome.
 * useEncounterOrchestration decides when one gives way to the next.
 */

import { DoubleClickGuard } from '@components/DoubleClickGuard.jsx';

import { CombatPanel } from './CombatPanel';
import { DistressCallPanel } from './DistressCallPanel';
import { InspectionPanel } from './InspectionPanel';
import { MechanicalFailurePanel } from './MechanicalFailurePanel';
import { NegotiationPanel } from './NegotiationPanel';
import { OutcomePanel } from './OutcomePanel';
import { PirateEncounterPanel } from './PirateEncounterPanel';

/**
 * @param {Omit<ReturnType<typeof import('@hooks/useEncounterOrchestration.js').useEncounterOrchestration>, 'registerSetViewMode' | 'handleEncounterCrash'>} props
 */
export function EncounterScreen({
  currentEncounter,
  encounterOutcome,
  encounterPhase,
  combatContext,
  escalated,
  outcomeEncounter,
  handleEncounterChoice,
  handleOutcomeContinue,
}) {
  return (
    <DoubleClickGuard>
      {currentEncounter && !encounterOutcome && (
        <>
          {currentEncounter.type === 'pirate' &&
            encounterPhase === 'initial' && (
              <PirateEncounterPanel
                encounter={currentEncounter.encounter}
                onChoice={handleEncounterChoice}
                escalated={escalated}
              />
            )}
          {currentEncounter.type === 'pirate' &&
            encounterPhase === 'combat' && (
              <CombatPanel
                combat={currentEncounter.encounter}
                onChoice={handleEncounterChoice}
                fleeContext={combatContext}
              />
            )}
          {currentEncounter.type === 'pirate' &&
            encounterPhase === 'negotiation' && (
              <NegotiationPanel
                encounter={currentEncounter.encounter}
                onChoice={handleEncounterChoice}
              />
            )}
          {currentEncounter.type === 'inspection' && (
            <InspectionPanel
              inspection={currentEncounter.encounter}
              onChoice={handleEncounterChoice}
            />
          )}
          {currentEncounter.type === 'mechanical_failure' && (
            <MechanicalFailurePanel
              failure={currentEncounter.encounter}
              onChoice={handleEncounterChoice}
            />
          )}
          {currentEncounter.type === 'distress_call' && (
            <DistressCallPanel
              distressCall={currentEncounter.encounter}
              onChoice={handleEncounterChoice}
            />
          )}
        </>
      )}
      {encounterOutcome && (
        <OutcomePanel
          outcome={encounterOutcome}
          encounter={outcomeEncounter}
          onContinue={handleOutcomeContinue}
          onClose={handleOutcomeContinue}
        />
      )}
    </DoubleClickGuard>
  );
}
