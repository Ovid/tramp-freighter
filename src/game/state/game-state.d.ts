// The shape of the saved game state. JS files import these with
// `import('@game/state/game-state').GameState`. Saves from older versions
// reach this shape only after applyMigrations and addStateDefaults, so code
// that reads raw save data must not assume it.

export interface CargoStack {
  good: string;
  qty: number;
  buyPrice: number;
  buySystem: number;
  buySystemName: string;
  buyDate: number;
  /** Present only on mission cargo */
  missionId?: string;
}

export interface Finance {
  heat: number;
  lienRate: number;
  interestRate: number;
  lastInterestDay: number;
  nextCheckpoint: number;
  totalBorrowed: number;
  totalRepaid: number;
  lastCheckpointRepaid: number;
  borrowedThisPeriod: boolean;
  lastBorrowDay: number | null;
  debtClearedBonusGiven: boolean;
  /** A Cole favor offered and not yet answered */
  pendingFavor?: { mission: Mission; mandatory: boolean } | null;
}

export interface PlayerState {
  credits: number;
  debt: number;
  currentSystem: number;
  daysElapsed: number;
  pendingArrival: boolean;
  karma: number;
  factions: Record<string, number>;
  finance: Finance;
}

export interface ShipState {
  name: string;
  quirks: string[];
  upgrades: string[];
  fuel: number;
  hull: number;
  engine: number;
  lifeSupport: number;
  fuelCapacity: number;
  cargoCapacity: number;
  cargo: CargoStack[];
  hiddenCargo: CargoStack[];
  hiddenCargoCapacity: number;
}

export interface PriceKnowledgeEntry {
  lastVisit: number;
  prices: Record<string, number>;
  source: string;
}

export interface EconomicEvent {
  id: string;
  type: string;
  systemId: number;
  startDay: number;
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
  cooldowns: Record<string, number>;
  flags: Record<string, boolean>;
  dockedSystems: number[];
}

export interface WorldState {
  visitedSystems: number[];
  priceKnowledge: Record<number, PriceKnowledgeEntry>;
  activeEvents: EconomicEvent[];
  marketConditions: Record<number, Record<string, number>>;
  currentSystemPrices: Record<string, number>;
  dangerFlags: DangerFlags;
  narrativeEvents: NarrativeEventsState;
}

export interface NPCState {
  rep: number;
  lastInteraction: number;
  flags: string[];
  interactions: number;
  lastTipDay: number | null;
  lastFavorDay: number | null;
  loanAmount: number | null;
  loanDay: number | null;
  storedCargo: CargoStack[];
  lastFreeRepairDay: number | null;
  repGainsClaimed?: Record<string, boolean>;
}

export interface DialogueState {
  currentNpcId: string | null;
  currentNodeId: string | null;
  isActive: boolean;
  display: object | null;
}

export interface Mission {
  id: string;
  type: string;
  title: string;
  description?: string;
  giverSystem?: number;
  deadlineDay?: number;
  source?: string;
  templateId?: string;
  priority?: boolean;
  abandonable?: boolean;
  saturated?: boolean;
  coleRepReward?: number;
  requirements: {
    destination: number;
    deadline?: number;
    cargo?: string;
    quantity?: number;
    cargoSpace?: number;
  };
  destination?: { systemId: number; name: string };
  rewards: {
    credits?: number;
    rep?: Record<string, number>;
    karma?: number;
    faction?: Record<string, number>;
  };
  penalties?: {
    failure?: { faction?: Record<string, number>; karma?: number };
  };
  missionCargo?: { good: string; quantity: number };
  passenger?: {
    name: string;
    type: string;
    satisfaction: number;
    satisfactionWeights: Record<string, number>;
    dialogue: Record<string, string>;
  };
}

export interface MissionState {
  active: Mission[];
  completed: Mission[];
  failed: Mission[];
  board: Mission[];
  boardLastRefresh: number;
  /** from is missing for missions with no giver system, such as Cole favors */
  completionHistory: Array<{
    from: number | undefined;
    to: number;
    day: number;
  }>;
  pendingFailureNotices: Array<{
    id: string;
    title: string;
    destination: string | null;
  }>;
}

export interface Stats {
  creditsEarned: number;
  jumpsCompleted: number;
  cargoHauled: number;
  charitableActs: number;
  rumorsPurchased?: number;
}

export interface QuestState {
  stage: number;
  /** Each quest keeps its own progress here; see its definition */
  data: Record<string, any>;
  startedDay: number | null;
  completedDay: number | null;
}

export interface AchievementRecord {
  unlocked: boolean;
  unlockedOnDay: number;
}

export interface Preferences {
  jumpWarningsEnabled: boolean;
  /** Degrees per second; null until the player picks one */
  autoRotationSpeed: number | null;
  restrictedExplained: boolean;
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
  meta: { version: string; timestamp: number; victory?: boolean };
}
