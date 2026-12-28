/**
 * @fileoverview The shared types: the saved game state (GameState), and shapes
 * the managers and the UI pass around, which are not all saved.
 *
 * JS files import these with `import('@game/state/game-state').GameState`.
 * Saves from older versions reach this shape only after applyMigrations and
 * addStateDefaults, so code that reads raw save data must not assume it.
 */

type EconomyLists = typeof import('@game/constants/economy.js');
type MissionLists = typeof import('@game/constants/missions.js');

/**
 * Every good a hold can carry. The loader accepts exactly the goods the
 * English catalog names, and a test pins that list to these.
 */
export type GoodId =
  | EconomyLists['COMMODITY_TYPES'][number]
  | MissionLists['MISSION_CARGO_TYPES']['legal' | 'illegal'][number]
  | MissionLists['STORY_CARGO_TYPES'][number];

export interface CargoStack {
  good: GoodId;
  qty: number;
  /** Per unit; 0 for cargo that was not bought */
  buyPrice: number;
  // Mission cargo is loaded without a purchase record. A reload fills these
  // in, so only a hold from this session can lack them.
  buySystem?: number;
  /** Taken from a wreck or a derelict, not bought */
  salvaged?: true;
  buyDate?: number;
  /** Present only on mission cargo */
  missionId?: string;
}

export interface Finance {
  heat: number;
  /** Follows heat, but play reads DebtManager.getLienRate instead */
  lienRate: number;
  /** Follows heat, but play reads DebtManager.getInterestRate instead */
  interestRate: number;
  lastInterestDay: number;
  /** The day it falls due */
  nextCheckpoint: number;
  totalBorrowed: number;
  totalRepaid: number;
  /** totalRepaid as it stood at the last checkpoint */
  lastCheckpointRepaid: number;
  /** In the current interest period; stops heat from cooling when it ends */
  borrowedThisPeriod: boolean;
  lastBorrowDay: number | null;
  debtClearedBonusGiven: boolean;
  /** A Cole favor offered and not yet answered */
  pendingFavor?: { mission: Mission; mandatory: boolean } | null;
}

/** What a load had to drop or reset in the player's save, so the player can be told. */
export type LoadRepair = 'credits' | 'stats' | 'quirks' | 'upgrades';

/** How content a passenger is; each tier has its own fare multiplier. */
export type SatisfactionTier =
  | 'VERY_SATISFIED'
  | 'SATISFIED'
  | 'NEUTRAL'
  | 'DISSATISFIED'
  | 'VERY_DISSATISFIED';

/** Why a stored save could not be loaded, as the title screen words it. */
export type LoadErrorKind =
  | 'corrupted'
  | 'incompatible'
  | 'invalid'
  | 'unreadable';

export type Faction = 'authorities' | 'traders' | 'outlaws' | 'civilians';

/** Every faction's standing; the loader fills in any a save lacks */
export type Factions = Record<Faction, number>;

export interface PlayerState {
  /** As readCaptainName took it; '' for a player who gave none */
  captainName: string;
  credits: number;
  debt: number;
  currentSystem: number;
  daysElapsed: number;
  /** Jumped in and not docked since, so the next dock charges the fee */
  pendingArrival: boolean;
  /** At a station, where its business can be done; a jump leaves it */
  docked: boolean;
  /** Negative for a bad name; KARMA_CONFIG holds the bounds */
  karma: number;
  factions: Factions;
  /** The validator accepts saves without it; addStateDefaults fills it in at load */
  finance: Finance;
}

export interface ShipState {
  name: string;
  quirks: string[];
  upgrades: string[];
  /** Units, up to fuelCapacity; the conditions below are percentages */
  fuel: number;
  hull: number;
  engine: number;
  lifeSupport: number;
  // The three capacities are derived from upgrades (computeShipCapabilities), and
  // a load recalculates them
  fuelCapacity: number;
  cargoCapacity: number;
  cargo: CargoStack[];
  hiddenCargo: CargoStack[];
  hiddenCargoCapacity: number;
}

export interface PriceKnowledgeEntry {
  /** Days since a visit or a broker's report last set the entry, not a day number */
  lastVisit: number;
  /** Null for a system only seen from orbit */
  prices: Record<string, number> | null;
  /** An INTELLIGENCE_CONFIG.SOURCES value */
  source: string;
}

export interface EconomicEvent {
  id: string;
  type: string;
  systemId: number;
  startDay: number;
  /** The last day it runs */
  endDay: number;
  modifiers: Record<string, number>;
}

export interface DangerFlags {
  piratesFought: number;
  piratesNegotiated: number;
  civiliansSaved: number;
  civiliansLooted: number;
  inspectionsPassed: number;
  inspectionsBribed: number;
  inspectionsFled: number;
}

export interface NarrativeEventsState {
  fired: string[];
  /** Event id -> first day it can fire again */
  cooldowns: Record<string, number>;
  flags: Record<string, boolean>;
  dockedSystems: number[];
  /** Narrative event ids waiting to be seen, the one on screen first */
  pending: string[];
}

export interface WorldState {
  visitedSystems: number[];
  priceKnowledge: Record<number, PriceKnowledgeEntry>;
  activeEvents: EconomicEvent[];
  /** System id -> good -> net units the player's trades left (getLocalModifier) */
  marketConditions: Record<number, Record<string, number>>;
  /** Fixed on arrival until the ship leaves, and again after a rescue */
  currentSystemPrices: Record<string, number>;
  dangerFlags: DangerFlags;
  narrativeEvents: NarrativeEventsState;
  openEncounter: OpenEncounter | null;
  /** Set from the loss until the player continues; for good in hard mode */
  shipLoss: ShipLoss | null;
}

export type LossCause =
  | 'jump'
  | 'flee_pirates'
  | 'fight_pirates'
  | 'flee_customs';

export interface ShipLoss {
  mode: GameMode;
  system: ShipSystem;
  cause: LossCause;
  systemId: number;
  /** The day of the loss, before the days a rescue takes */
  day: number;
  /** Null in hard mode, which has no rescue */
  rescue: RescueBill | null;
}

/** What a rescue took and changed, for the player to read */
export interface RescueBill {
  /** Job cargo is left out: its job is in failedJobs */
  cargo: Array<{ good: string; qty: number }>;
  failedJobs: MissionState['pendingFailureNotices'];
  /** Taken by the encounter that lost the ship */
  credits: number;
  /** The part of that encounter's fine added to the debt */
  fine: number;
  days: number;
  /** Of the rescue's days, and of the jump that lost the ship */
  interest: number;
  missedCheckIn: boolean;
  /** An offered favor of Cole's went unanswered */
  favorLapsed: boolean;
  favorOffered: boolean;
  /** NPC ids */
  defaultedLoans: string[];
  tow: number;
  /** Credits lent with the tow */
  stake: number;
  /** After the tow */
  debt: number;
  /** When the ship was lost, before the failed jobs and days raise it */
  heatBefore: number;
  heatAfter: number;
  raised: ShipSystem[];
}

export interface NPCState {
  rep: number;
  /** The day of it */
  lastInteraction: number;
  /** Set by dialogue nodes, and separate from NarrativeEventsState.flags */
  flags: string[];
  interactions: number;
  lastTipDay: number | null;
  /** A loan or stored cargo: they share one cooldown */
  lastFavorDay: number | null;
  loanAmount: number | null;
  loanDay: number | null;
  storedCargo: CargoStack[];
  lastFreeRepairDay: number | null;
  /** Keys of the rep-gaining dialogue choices already paid out */
  repGainsClaimed?: string[];
}

/** Values are numbers, except flag effects, which are booleans */
export type ShipEffects = Record<string, number | boolean>;

/**
 * A shop or quest upgrade, as defined in SHIP_CONFIG. Its name, description, and
 * tradeoff come from upgradeText(id).
 */
export interface UpgradeDefinition {
  effects: ShipEffects;
  /** Quest upgrades are not sold, so have no price */
  cost?: number;
}

/** A character, as defined in npc-data.js */
export interface NPCDefinition {
  /** Names the NPC's words in the catalog: npc.<id>.name, .role, .station, .tip.N */
  id: string;
  system: number;
  /** Each from 0 to 1; play reads only trust */
  personality: {
    trust: number;
    greed: number;
    loyalty: number;
    morality: number;
  };
  /** A guide for writing their lines; play reads none of it */
  speechStyle: { greeting: string; vocabulary: string; quirk: string };
  initialRep: number;
  /** How they address the captain, in the languages that mark it, until the captain is family */
  register: 'tu' | 'vous';
  /** How the captain addresses them, likewise, until the captain is family */
  captainRegister: 'tu' | 'vous';
  /** The service whose price they lower, as getServiceDiscount takes it */
  discountService: string | null;
  questId?: string;
  /** Hidden NPCs appear once their reveal flag is set */
  hidden?: boolean;
  /** A NarrativeEventsState flag */
  revealFlag?: string;
}

export interface DialogueState {
  currentNpcId: string | null;
  currentNodeId: string | null;
  isActive: boolean;
  display: import('@game/game-dialogue.js').DialogueDisplay | null;
  /**
   * The NPC's interaction count when this conversation opened. Choices that
   * change the NPC's opinion count at once, so the live count can't tell a
   * first meeting from a later one mid-conversation.
   */
  interactionsAtOpen: number | null;
}

export interface Mission {
  id: string;
  type: string;
  /** 'station_master' or 'passenger'; generated jobs only */
  giver?: string;
  giverSystem?: number;
  /** Wormhole jumps from the giver system to the destination */
  hopCount?: number;
  /** Set when the job is accepted */
  deadlineDay?: number;
  /** 'cole' for his favors; absent on a board job */
  source?: string;
  /** A COLE_FAVOR_MISSIONS id */
  templateId?: string;
  /** Paid extra for good faction standing */
  priority?: boolean;
  /** Only false stops the player abandoning it */
  abandonable?: boolean;
  /** Paid less because its route was run lately */
  saturated?: boolean;
  coleRepReward?: number;
  /** A Cole favor the player cannot refuse; failing it adds heat */
  mandatory?: boolean;
  requirements: {
    destination: number;
    /** Days allowed from acceptance */
    deadline?: number;
    /** With quantity, only on an older save's cargo run */
    cargo?: string;
    quantity?: number;
    /** Free units needed to accept; only a passenger goes on using them */
    cargoSpace?: number;
  };
  /** Must name the same system as requirements.destination */
  destination?: { systemId: number };
  rewards: {
    credits?: number;
    rep?: Record<string, number>;
    karma?: number;
    faction?: Record<string, number>;
  };
  penalties?: {
    failure?: {
      faction?: Record<string, number>;
      karma?: number;
      rep?: Record<string, number>;
    };
  };
  /** Favor missions set null rather than omitting it */
  missionCargo?: { good: GoodId; quantity: number } | null;
  passenger?: {
    /**
     * With lastName, a generated passenger's name, as ids from
     * PASSENGER_CONFIG; a Cole favor's comes from its template
     */
    firstName?: string;
    lastName?: string;
    /** Instead of the ids, an older save's name that matches none of them */
    name?: string;
    type: string;
    /** 0 to 100 */
    satisfaction: number;
    /** How much of a drop in speed, comfort, or safety they feel; 0 if absent */
    satisfactionWeights: Record<string, number>;
    /** A generated passenger's line on the board: an index into its type's lines */
    line?: number;
  };
}

/** The fields a mission's text is built from (missionText) */
export type MissionTextFields = Pick<
  Mission,
  | 'type'
  | 'source'
  | 'templateId'
  | 'missionCargo'
  | 'passenger'
  | 'requirements'
>;

/** Something on the trip that passengers mind */
export type PassengerSatisfactionEvent =
  | 'delay'
  | 'combat'
  | 'low_life_support';

/** Why passengers' satisfaction changed, for the message the player sees */
export type PassengerMoodReason =
  | PassengerSatisfactionEvent
  | 'happier'
  | 'less_happy';

export interface MissionState {
  active: Mission[];
  /** Mission ids */
  completed: string[];
  failed: string[];
  board: Mission[];
  boardLastRefresh: number;
  /** from is missing when the job had no giverSystem */
  completionHistory: Array<{
    from: number | undefined;
    to: number;
    day: number;
  }>;
  pendingFailureNotices: Array<
    MissionTextFields & {
      id: string;
      /** System whose board the failure banned, null for none; absent in older saves */
      bannedFrom?: number | null;
      /** Credits the missed deadline charged; absent in older saves */
      fee?: number;
      /** The job failed because its cargo was lost, not because time ran out */
      cargoLost?: boolean;
      /** The job failed because pirates took its passenger */
      kidnapped?: boolean;
    }
  >;
  /** System ID -> day its job board opens again after a failed job */
  boardBans: Record<number, number>;
}

export interface Stats {
  /** Before Cole's cut, from sales, jobs, and quests, but not encounters or events */
  creditsEarned: number;
  /** Cole's lien cut of trade and mission income; absent in older saves */
  creditsWithheld?: number;
  jumpsCompleted: number;
  /** Units sold */
  cargoHauled: number;
  /** Every rise in karma counts as one */
  charitableActs: number;
  rumorsPurchased?: number;
}

/**
 * A quest's progress. Objective counters are keyed by the names in its
 * stages' objectives.
 */
export interface QuestData {
  /** Highest stage whose rewards were paid */
  _rewardsClaimedStage?: number;
  /** Counted only during a stage with this objective */
  jumpsCompleted?: number;
  exoticMaterials?: number;
  messageDelivered?: number;
  lastSupplyDay?: number;
  /** Failed scans since the last success; each raises the next chance */
  exoticMisses?: number;
  /** Stations whose scan succeeded */
  exoticStations?: number[];
  /** Stations whose scan failed, which is final */
  exoticFailedStations?: number[];
  [counter: string]: number | number[] | undefined;
}

export interface QuestState {
  /** 0 until the quest starts */
  stage: number;
  data: QuestData;
  startedDay: number | null;
  /** Only older saves set it, and it closes the quest */
  completedDay: number | null;
}

export interface AchievementRecord {
  unlocked: boolean;
  unlockedOnDay: number;
}

export type TutorialStepId =
  (typeof import('@game/constants/game.js').TUTORIAL_STEPS)[number];

export interface Preferences {
  jumpWarningsEnabled: boolean;
  /** Degrees per second; null until the player picks one */
  autoRotationSpeed: number | null;
  restrictedExplained: boolean;
  regionsVisible: boolean;
  /** Null while the tutorial isn't running */
  tutorialStep: TutorialStepId | null;
}

export interface GameState {
  player: PlayerState;
  ship: ShipState;
  world: WorldState;
  npcs: Record<string, NPCState>;
  dialogue: DialogueState;
  missions: MissionState;
  stats: Stats;
  quests: Record<string, QuestState>;
  achievements: Record<string, AchievementRecord>;
  preferences: Preferences;
  meta: {
    version: string;
    timestamp: number;
    victory?: boolean;
    /** Salts every seeded roll (withGameSeed); empty in saves from before games had one */
    seed: string;
    /** null until the player names the ship; it can't change after that */
    mode: GameMode | null;
  };
}

/** What losing the ship does: a rescue at a price, or the end of the career */
export type GameMode =
  (typeof import('@game/constants/game.js').GAME_MODES)[number];

// Static data the managers read, from @game/data/star-data.js and
// wormhole-data.js

export interface StarSystem {
  id: number;
  // Map units, with Sol at the origin; LY_PER_UNIT converts them
  x: number;
  y: number;
  z: number;
  /** Spectral type */
  type: string;
  /** How many WORMHOLE_DATA entries name it; kept in step by hand */
  wh: number;
  /** Station count */
  st: number;
  /** 1 when lanes join it to Sol, else 0, even for Delta Pavonis */
  r: number;
  /** For a companion star, the id of the star its system is drawn at */
  primary?: number;
}

export type Wormhole = [number, number];

export interface ShipCondition {
  hull: number;
  engine: number;
  lifeSupport: number;
}

export interface ReputationTier {
  min: number;
  max: number;
  /** Its name is the message game.npc.tier.<id> */
  id: string;
}

export type PassengerMission = Mission & {
  passenger: NonNullable<Mission['passenger']>;
};

/** An event trigger test; CONDITION_TYPES in constants/narrative.js names the types */
export type TriggerCondition =
  | {
      type:
        | 'first_visit'
        | 'first_dock'
        | 'has_passenger'
        | 'has_family_passenger'
        | 'debt_zero'
        | 'cole_favor_offerable';
    }
  | {
      type: 'has_wealthy_passenger';
      /** Lowest satisfaction that counts; any wealthy passenger if absent */
      value?: number;
    }
  | {
      type:
        | 'debt_above'
        | 'debt_below'
        | 'karma_above'
        | 'karma_below'
        | 'fuel_below'
        | 'hull_below'
        | 'days_past'
        | 'systems_visited_count'
        | 'credits_above'
        | 'hull_above'
        | 'engine_above';
      value: number;
    }
  | { type: 'in_region'; region: RegionId }
  | { type: 'has_visited'; system: number }
  | { type: 'has_cargo'; good: string }
  | { type: 'flag_set' | 'flag_not_set'; flag: string }
  | { type: 'has_upgrade'; upgrade: string }
  | { type: 'npc_rep_above'; npcId: string; value: number }
  // Holds at exactly this stage, not past it
  | { type: 'quest_stage'; questId: string; value: number };

export interface NarrativeChoice {
  text: string;
  /** The catalog key for text; when present the panel shows it instead */
  textKey?: import('@i18n/index.js').MessageKey;
  /** Values textKey and costLabelKey insert, as ICU parameters */
  params?: Record<string, string | number>;
  /** Id of the authored event this choice chains to */
  next?: string | null;
  /** A generated chain's next step, carried inline instead of by id */
  nextEvent?: NarrativeStep;
  /** NarrativeEventsState flags to set */
  flags?: string[] | null;
  effects?: EncounterOutcome | null;
  /** The catalog key for a label shown when the choice has no paid cost */
  costLabelKey?: import('@i18n/index.js').MessageKey;
}

export interface NarrativeContent {
  text: string[];
  /**
   * Catalog keys parallel to text. Content is never saved, so it is
   * translated when shown: when present the panel shows these, read in the
   * active language, instead of text.
   */
  textKeys?: import('@i18n/index.js').MessageKey[];
  /** Values every textKeys line may insert, as ICU parameters */
  params?: Record<string, string | number>;
  /** The speaking NPC's id, which picks their name and portrait */
  speaker?: string | null;
  /** A 'category/key' portrait path, shown instead of the speaker's own */
  art?: string;
  /** A note for writers; nothing shows it */
  mood?: string;
  choices: NarrativeChoice[];
}

/** What the narrative panel shows: an authored event, or a generated step */
export interface NarrativeStep {
  id: string;
  cooldown?: number | null;
  content: NarrativeContent;
}

interface EventDefinitionBase {
  id: string;
  /**
   * dock | jump | time | condition | chain. A chain event never fires by itself:
   * only another event's choice leads to it.
   */
  type: string;
  once?: boolean;
  /** Days before the event can fire again */
  cooldown?: number;
  priority?: number;
  trigger: {
    /** Any system when null or absent */
    system?: number | null;
    condition?: TriggerCondition | TriggerCondition[] | null;
    /**
     * A probability, the name of one in the trigger context's chances, or a
     * function of state, called only once the condition holds
     */
    chance: number | string | ((state: GameState) => number);
  };
}

export interface NarrativeEventDefinition extends EventDefinitionBase {
  category: 'narrative';
  content: NarrativeContent;
  /** Builds content at emit time, merged over the static content */
  generateContent?: (
    state: GameState,
    starData: StarSystem[],
    wormholeData: Wormhole[]
  ) => Partial<NarrativeContent>;
}

export interface DangerEventDefinition extends EventDefinitionBase {
  category: 'danger';
  /** Which encounter the danger panels open */
  encounter: { generator: string };
}

/** A narrative or danger event, as registered with EventEngineManager */
export type EventDefinition = NarrativeEventDefinition | DangerEventDefinition;

export interface EventContext {
  system?: number;
  chances?: Record<string, number>;
  /** Dock checks only: whether Cole can offer a favor now */
  coleFavorOfferable?: boolean;
}

/**
 * A market rumor as a message key and the ids it names, so it reads in
 * whichever language is active when shown
 */
export interface Rumor {
  key: import('@i18n/index.js').MessageKey;
  systemId?: number;
  good?: string;
  event?: string;
}

/** A connected system the information broker can sell prices for */
export interface IntelligenceListing {
  systemId: number;
  cost: number;
  /** Days since, as in PriceKnowledgeEntry; null for an unknown system */
  lastVisit: number | null;
  source: string | null;
  /** Shown only with the Advanced Sensor Array */
  event?: {
    /** Key into ECONOMIC_EVENTS */
    type: string;
    commodities: string[];
    modifiers: Record<string, number>;
  };
}

/**
 * Save data as read from storage: any field may be missing or null. The validator
 * accepts null for some sections and refuses it for others (save-structure.js).
 */
export type DeepPartial<T> = T extends (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> | null }
    : T;

export type RawSave = DeepPartial<GameState>;

/** A save the loader has confirmed carries a version, so migrations can run */
export type VersionedSave = RawSave & {
  meta: DeepPartial<GameState['meta']> & { version: string };
};

/** Saves before buyPrice/buySystem/buyDate used the purchase* names */
export type RawCargoStack = DeepPartial<CargoStack> & {
  purchasePrice?: number | null;
  purchaseSystem?: number | null;
  purchaseDay?: number | null;
};

/** The sections validateStateStructure guarantees before defaults are added */
export type ValidatedSave = VersionedSave & {
  player: DeepPartial<PlayerState> &
    Pick<PlayerState, 'credits' | 'debt' | 'currentSystem' | 'daysElapsed'>;
  ship: DeepPartial<ShipState> &
    Pick<ShipState, 'name' | 'fuel' | 'cargoCapacity'> & {
      cargo: RawCargoStack[];
    };
  world: DeepPartial<WorldState> & { visitedSystems: number[] };
  meta: { version: string; timestamp: number };
};

/** A cultural region of the map. */
export type RegionId =
  | 'sol_sphere'
  | 'centauri_cluster'
  | 'sirius_compact'
  | 'eridani_federation'
  | 'outer_reach';

/** How dangerous a system is; fees and encounter odds key on it */
export type DangerZone = 'safe' | 'contested' | 'dangerous';

/**
 * What the encounter odds read, so that previewEncounterChances and tests can
 * pass a ship that is not the one in state.
 */
export interface EncounterOddsState {
  player: { factions: Factions };
  ship: {
    cargo: CargoStack[];
    engine: number;
    quirks?: string[];
    upgrades?: string[];
  };
  /** Job cargo counts at its pay, so the odds need the active jobs */
  missions: { active: Mission[] };
}

/** A multiplier the pirate odds applied, so a preview can name it */
export type PirateOddsFactor =
  | 'cargo'
  | 'engine'
  | 'ship'
  | 'authoritiesGood'
  | 'authoritiesPoor'
  | 'outlawsGood'
  | 'outlawsPoor'
  | 'illegalCargo';

/** A ship system that has a condition and can be repaired */
export type ShipSystem = keyof ShipCondition;

/** A jump's wear, in the whole percentages the player is shown */
export interface JumpForecast {
  systems: Record<
    ShipSystem,
    {
      now: number;
      after: number;
      /** At or below the critical line, now or on arrival */
      critical: boolean;
    }
  >;
  /** The system whose failure would lose the ship */
  fatal: ShipSystem | null;
}

/** Payload of the DOCKED and UNDOCKED events */
export interface DockedEvent {
  systemId: number;
}

/** Payload of the ACHIEVEMENT_UNLOCKED event */
export interface AchievementUnlockedEvent {
  id: string;
  category: string;
  tier: number;
}

/** What a resolved encounter or narrative choice takes from the player */
export interface OutcomeCosts {
  fuel?: number;
  hull?: number;
  engine?: number;
  lifeSupport?: number;
  /** Damage stops at 1%, so these costs can't lose the ship */
  survivable?: true;
  credits?: number;
  /** A fine's unpaid rest goes onto the debt; other costs' is waived */
  isFine?: boolean;
  /** Empties the hold, job cargo included, but not the hidden one */
  cargoLoss?: boolean;
  /** Percent of each stack in the hold */
  cargoPercent?: number;
  /** Lets cargoPercent take job cargo too; only choices the player makes set it */
  includeJobCargo?: boolean;
  hiddenCargoConfiscated?: boolean;
  restrictedGoodsConfiscated?: boolean;
  days?: number;
  /** The passenger's mission id */
  kidnappedPassengerId?: string;
  passengerSatisfaction?: number;
}

/** Salvage added to the hold; buySystem is always the current system */
export interface SalvageReward {
  good: GoodId;
  qty: number;
  buyPrice: number;
}

/** What a resolved encounter or narrative choice gives the player */
export interface OutcomeRewards {
  coleFavor?: 'accept' | 'decline';
  credits?: number;
  /** Fuel is raised to this if lower; it must fit the tank */
  fuelMinimum?: number;
  /** Negative for a loss, as in factionRep: OutcomeCosts has neither */
  karma?: number;
  factionRep?: Record<string, number>;
  cargo?: SalvageReward[];
  passengerSatisfaction?: number;
}

/** What failing one of Cole's favors costs: his reputation and the heat */
export interface ColeFavorFailureCost {
  rep: number;
  heat: number;
}

/**
 * A job an encounter failed, and the faction reputation failing it cost;
 * `cole` is set for Cole's favors
 */
export interface FailedJob extends MissionTextFields {
  factionRep: Record<string, number>;
  cole?: ColeFavorFailureCost;
  /**
   * The passenger was kidnapped, rather than cargo lost. factionRep is empty,
   * because factionRepApplied counts the change.
   */
  kidnapped?: boolean;
}

/** The input OutcomeManager.apply takes */
export interface EncounterOutcome {
  costs?: OutcomeCosts;
  rewards?: OutcomeRewards;
  /** Pirates hit the hull, which upsets passengers */
  combat?: boolean;
}

/** An encounter choice the check turned down; nothing changed */
export interface RefusedOutcome {
  refused: true;
  reason: string;
  /** With reasonParams, the message `reason` came from, when the check gave it */
  reasonKey?: import('@i18n/index.js').MessageKey;
  reasonParams?: Record<string, unknown>;
}

/** A combat or negotiation choice's result */
export interface ResolvedOutcome extends EncounterOutcome {
  success: boolean;
  /** The explanation, translated when the outcome screen draws it */
  descriptionKey: import('@i18n/index.js').MessageKey;
  /** A param may itself be keyed text; see translateKeyed */
  descriptionParams: Record<string, unknown>;
  /** A failed counter-proposal forces combat */
  escalate?: boolean;
  /** Shown in place of Success or Failure when neither fits the choice */
  badgeKey?: import('@i18n/index.js').MessageKey;
}

/** A pirate crew's tier: the keys THREAT_STRENGTH prices in combat */
export type ThreatTier =
  keyof typeof import('@game/constants/danger.js').THREAT_STRENGTH;

export interface PirateEncounter {
  id: string;
  type: 'pirate';
  systemId: number;
  threatLevel: ThreatTier;
  /** Percent of cargo demanded; CARGO_DEMAND_PERCENT if absent */
  demandPercent?: number;
  /** Set when a damaged hull, not the hold, made the crew Strong */
  threatCause?: 'hull';
}

export interface InspectionEncounter {
  id: string;
  type: 'inspection';
  systemId: number;
  /** 'routine' or 'thorough' */
  severity: string;
}

export interface MechanicalFailureEncounter {
  id: string;
  type: import('@game/state/managers/mechanical-failure.js').MechanicalFailure['type'];
  systemId: number;
  /** The failing system's condition */
  severity: number;
  luckyNegated: boolean;
}

export interface DistressCall {
  id: string;
  type: string;
  options: string[];
}

/** The ENCOUNTER_TRIGGERED payload; `type` says what `encounter` holds */
export type EncounterData =
  | { type: 'pirate'; encounter: PirateEncounter }
  | { type: 'inspection'; encounter: InspectionEncounter }
  | { type: 'mechanical_failure'; encounter: MechanicalFailureEncounter }
  | { type: 'distress_call'; encounter: DistressCall };

/** Only a pirate encounter leaves 'initial' */
export type EncounterPhase = 'initial' | 'combat' | 'negotiation';

/** The encounter the player has not finished; saved, so a reload returns to it */
export interface OpenEncounter {
  encounter: EncounterData;
  phase: EncounterPhase;
  /** A failed counter-proposal escalated it; Negotiate is refused */
  escalated: boolean;
  /** A failed flee put the player in combat; its damage joins the outcome */
  fleeFailed?: { hullDamage: number };
}

export type AppliedOutcome = ReturnType<
  import('@game/state/managers/outcome.js').OutcomeManager['apply']
>;

/** What chooseEncounterOption did with the player's choice */
export type EncounterChoiceResult =
  | RefusedOutcome
  | { kind: 'phase' }
  | {
      kind: 'continued';
      outcome: ResolvedOutcome;
      applied: AppliedOutcome;
      encounter: EncounterData;
    }
  | { kind: 'escalated'; outcome: ResolvedOutcome; encounter: EncounterData }
  | { kind: 'lost'; loss: ShipLoss }
  | {
      kind: 'resolved';
      outcome: ResolvedOutcome;
      applied: AppliedOutcome;
      encounter: EncounterData;
    };

export interface QuestRewards {
  credits?: number;
  /** NPC id to reputation gained */
  rep?: Record<string, number>;
  karma?: number;
  engineRestore?: boolean;
  upgrade?: string;
}

/** A requirement that can block a Tanaka quest stage, in the order she raises them */
export type TanakaRequirementKey =
  | 'engine'
  | 'hull'
  | 'debt'
  | 'credits'
  | 'rep';

export interface QuestStage {
  stage: number;
  /**
   * All must hold before the quest giver offers the stage. debt must match
   * exactly; the others are minimums.
   */
  requirements?: {
    npcRep?: [npcId: string, minRep: number];
    engineCondition?: number;
    hullCondition?: number;
    debt?: number;
    credits?: number;
  };
  /** Counter name in QuestData to the value that completes the stage */
  objectives?: Record<string, number>;
  rewards?: QuestRewards;
  /** Where Tanaka's offer is; nothing reads it */
  dialogueNode?: string;
}

export interface QuestDefinition {
  id: string;
  npcId: string;
  /** Unread: the tanaka_intro event sets what opens the quest */
  unlockConditions?: { systemsVisited: number; system: number };
  stages: QuestStage[];
  /**
   * One past the last stage. Unread, and the quest never reaches it: winning is
   * GameState's meta.victory.
   */
  victoryStage: number;
}

/** What abandoning a job would change; standing changes stop at bounds. */
export interface AbandonPreview {
  fee: number;
  bannedFrom: number | null;
  rep: Record<string, number>;
  faction: Record<string, number>;
  karma: number;
}

/**
 * Plays a jump from one system to another and settles when it ends. Calls
 * onNearEnd once, when the ship nears its destination, so an encounter can be
 * revealed before the camera pulls back. A ship that is lost ends its flight
 * before its destination.
 */
export type JumpAnimator = (
  fromSystemId: number,
  toSystemId: number,
  onNearEnd: () => void,
  shipLost: boolean
) => Promise<void>;
