/**
 * Mock data for the DevPanelPreview component.
 * Each key maps to a panel name and contains the props needed to render it.
 *
 * Each entry's props are checked by tsc against its panel's prop types; keep
 * them shaped like the encounters EncounterTriggerManager generates.
 */

export const PREVIEW_PANELS = {
  pirateEncounter: {
    label: 'Pirate Encounter',
    component: 'PirateEncounterPanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/PirateEncounterPanel.jsx').PirateEncounterPanel>, 'onChoice'|'onClose'>} */ ({
        encounter: {
          id: 'pirate_preview',
          type: /** @type {const} */ ('pirate'),
          systemId: 5,
          threatLevel: 'moderate',
          demandPercent: 30,
        },
        escalated: false,
      }),
  },

  combat: {
    label: 'Combat',
    component: 'CombatPanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/CombatPanel.jsx').CombatPanel>, 'onChoice'|'onClose'>} */ ({
        combat: {
          id: 'pirate_preview',
          type: /** @type {const} */ ('pirate'),
          systemId: 5,
          threatLevel: 'moderate',
        },
        fleeContext: null,
      }),
  },

  negotiation: {
    label: 'Negotiation',
    component: 'NegotiationPanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/NegotiationPanel.jsx').NegotiationPanel>, 'onChoice'|'onClose'>} */ ({
        encounter: {
          id: 'pirate_preview',
          type: /** @type {const} */ ('pirate'),
          systemId: 5,
          threatLevel: 'moderate',
          demandPercent: 30,
        },
      }),
  },

  inspection: {
    label: 'Customs Inspection',
    component: 'InspectionPanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/InspectionPanel.jsx').InspectionPanel>, 'onChoice'|'onClose'>} */ ({
        inspection: {
          id: 'inspection_preview',
          type: /** @type {const} */ ('inspection'),
          systemId: 5,
          severity: 'routine',
        },
      }),
  },

  mechanicalFailure: {
    label: 'Mechanical Failure',
    component: 'MechanicalFailurePanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/MechanicalFailurePanel.jsx').MechanicalFailurePanel>, 'onChoice'|'onClose'>} */ ({
        failure: {
          id: 'failure_preview',
          type: /** @type {const} */ ('engine_failure'),
          systemId: 5,
          // The failing system's condition, as the generator sets it
          severity: 45,
          luckyNegated: false,
        },
      }),
  },

  distressCall: {
    label: 'Distress Call',
    component: 'DistressCallPanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/DistressCallPanel.jsx').DistressCallPanel>, 'onChoice'|'onClose'>} */ ({
        distressCall: {
          id: 'distress_preview',
          type: 'civilian_distress',
          options: ['respond', 'ignore', 'loot'],
          description:
            'A civilian freighter is broadcasting an emergency beacon. Their life support is failing.',
        },
      }),
  },

  dangerWarning: {
    label: 'Danger Warning',
    component: 'DangerWarningDialog',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/DangerWarningDialog.jsx').DangerWarningDialog>, 'onProceed'|'onCancel'>} */ ({
        destinationSystemId: 5,
        destinationSystemName: 'Wolf 359',
      }),
  },

  outcome: {
    label: 'Outcome',
    component: 'OutcomePanel',
    props:
      /** @satisfies {Omit<import('react').ComponentProps<typeof import('@features/danger/OutcomePanel.jsx').OutcomePanel>, 'onClose'|'onContinue'>} */ ({
        outcome: {
          success: true,
          encounterType: 'pirate',
          choiceMade: 'return_fire',
          // The preview skips transformOutcomeForDisplay, which sets this in play
          outcomeKey: 'pirate_drove_off',
          explanation:
            'Your weapons found their mark. The pirate vessel broke off its attack and limped away.',
          consequences: {},
          karmaChanges: [{ amount: 2, reason: 'Self-defense against pirates' }],
          reputationChanges: [
            { faction: 'outlaws', amount: -5, reason: 'Defeated pirate crew' },
            {
              faction: 'authorities',
              amount: 3,
              reason: 'Reduced pirate activity',
            },
          ],
          resourceChanges: {
            hull: -8,
            fuel: -2,
          },
        },
      }),
  },
};
