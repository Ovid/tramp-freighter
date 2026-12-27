/** @fileoverview German messages for the repair panel. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'repair.system.hull': 'Hülle',
  'repair.system.engine': 'Triebwerk',
  'repair.system.lifeSupport': 'Lebenserhaltung',
  'repair.panel.close': 'Reparaturen schließen',
  'repair.panel.title': 'Reparaturen – {system}',
  'repair.panel.errorTitle': 'Reparaturen – Fehler',
  'repair.panel.loadError':
    'Fehlerhafte Systemdaten: Die Reparaturen konnten nicht geladen werden. Bitte starte das Spiel neu.',
  'repair.panel.back': 'Zurück zur Station',
  'repair.panel.repairFailed': 'Reparatur gescheitert: {reason}',
  'repair.panel.freeRepairCompleted':
    'Kostenlose Reparatur erledigt: {message}',
  'repair.panel.freeRepairFailed': 'Kostenlose Reparatur gescheitert: {reason}',
  'repair.panel.patchApplied':
    'Notreparatur erledigt: {system}. +{days, plural, one {# Tag} other {# Tage}}.',
  'repair.panel.patchFailed': 'Notreparatur gescheitert: {reason}',
  'repair.panel.cannibalized':
    'Mit ausgeschlachteten Teilen geflickt: {system}.',
  'repair.panel.cannibalizeFailed': 'Ausschlachten gescheitert: {reason}',
  'repair.panel.shipCondition': 'Schiffszustand',
  'repair.panel.hullIntegrity': 'Zustand der Hülle',
  'repair.panel.conditionLabel': '{label}:',
  'repair.panel.fullyRepaired': 'Voll repariert',
  'repair.panel.repairFull': 'Komplett ({cost})',
  'repair.panel.repairAmount': '+{amount}\u00a0% ({cost})',
  'repair.panel.repairOptions': 'Reparaturen',
  'repair.panel.repairAll': 'Alles reparieren ({cost})',
  'repair.panel.emergencyPatch': 'Notreparatur',
  'repair.panel.emergencyWarning':
    'Notdürftige Reparatur, gerade gut genug zum Fliegen. Dauert {days, plural, one {# Tag} other {# Tage}} pro System.{passengers, select, yes { Die Verspätung wird deine Passagiere verärgern (weniger Fahrgeld).} other {}}',
  'repair.panel.patchButton':
    'Notreparatur: {system} (+{days, plural, one {# Tag} other {# Tage}})',
  'repair.panel.cannibalizeHeading': 'Systeme ausschlachten',
  'repair.panel.cannibalizeWarning':
    'Opfere Teile anderer Systeme. 50\u00a0% mehr Teile nötig (1,5-fache Kosten).',
  'repair.panel.cannibalizeTarget':
    '{system} reparieren ({current}\u00a0% → {target}\u00a0%)',
  'repair.panel.cannibalizeNeed':
    '{required}\u00a0% aus anderen Systemen nötig:',
  'repair.panel.donor': '{system} ({condition}\u00a0%, max. {max}\u00a0%)',
  'repair.panel.donorLabel': '{system} ausschlachten',
  'repair.panel.cannibalizeButton':
    'Ausschlachten ({allocated}/{required}\u00a0%)',
  'repair.panel.npcDiscountHeading': 'NPC-Rabatt aktiv',
  'repair.panel.npcDiscount':
    '{npc} gibt dir {percent} Rabatt auf Reparaturen.',
  'repair.panel.discountIncluded':
    'Der Rabatt ist in allen Reparaturpreisen oben enthalten.',
  'repair.panel.freeRepair': 'Kostenlose Reparatur',
  'repair.panel.tier.family': 'Stufe „Familie“: ',
  'repair.panel.tier.trusted': 'Stufe „Vertraut“: ',
  'repair.panel.tierLimit': 'Bis zu {percent}\u00a0% Hüllenschaden',
  'repair.panel.tierLimitPerVisit':
    'Bis zu {percent}\u00a0% Hüllenschaden (einmal pro Besuch)',
  'repair.panel.oncePerVisit': 'Nur einmal pro Besuch',
  'repair.panel.willRepair': 'Wird repariert: {percent} Hüllenschaden',
  'repair.panel.noDamage': 'Die Hülle ist unbeschädigt',
  'repair.panel.getFreeRepair': 'Kostenlos reparieren',
  'repair.panel.requirementsHeading': 'Voraussetzungen',
  'repair.panel.requirementsNotMet': 'Voraussetzungen nicht erfüllt',
  'repair.panel.tierRequirements': 'Nötige Stufe:',
  'repair.panel.noNpcs':
    'Auf dieser Station bietet niemand kostenlose Reparaturen an.',
};
export default DE;
