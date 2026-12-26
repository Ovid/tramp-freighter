# AGENTS.md

## Project Overview

Tramp Freighter Blues is a single-player space trading survival game built with React 18+ and THREE.js. The game features a 3D starmap of 135 stars in 99 systems within 20 light-years of Sol, connected by wormhole networks. Players navigate between systems, engage in commodity trading, manage ship resources, and build relationships with NPCs.

**Key Architecture:**
- React 18+ with Vite for UI and build system
- THREE.js for hardware-accelerated 3D starmap visualization
- GameCoordinator singleton for imperative game state management
- Bridge Pattern connecting React components to game logic via custom hooks
- Property-based testing with Vitest and fast-check
- Feature-based code organization

## Setup Commands

- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Run tests: `npm test`
- Run linter: `npm run lint`
- Run every check, once the work is finished: `make all`
- Build for production: `npm run build`
- Preview production build: `npm run preview`

## Code Style Guidelines

### JavaScript Standards
- ES Modules with strict mode (automatic in React/Vite)
- 2-space indentation
- Use `const` and `let`, never `var`
- Prefer functional patterns and pure functions
- Extract all magic numbers to the domain file in `src/game/constants/`
- Use descriptive, domain-specific naming (avoid generic terms like `data`, `item`, `handler`)

### React Patterns
- Functional components with hooks only (no class components, except error boundaries, which React requires to be classes)
- Use Bridge Pattern for all game state access:
  - `useInGameEvent()` for subscribing to state changes in a component that renders only during a game; `useGameEvent()` where there may be no game yet, or for an event that carries its own data
  - `game.<action>()` on `useGame()` for triggering game actions; the coordinator gates them
  - Never call `GameCoordinator.getState()` directly in components, or copy game state into `useState`
- Custom hooks for reusable logic
- React Context for dependency injection
- Player-facing text comes from the catalogs in `src/i18n/locales/` through `useT()`, or `t()` outside components; see `docs/adding-a-language.md`

### Performance Rules
- **CRITICAL:** Never create objects in hot loops (animation frames, frequent events)
- Cache DOM queries and THREE.js objects
- Initialize THREE.js scenes once in `useEffect` with empty dependencies
- Dispose THREE.js resources on component unmount

### File Organization
```
src/
├── features/           # Feature modules (components + utilities co-located)
├── components/         # Shared UI components
├── hooks/             # Custom React hooks
├── context/           # React Context providers
├── game/              # Game logic (separate from UI)
│   ├── state/         # GameCoordinator and save/load
│   │   └── managers/  # Focused state managers by domain
│   ├── engine/        # THREE.js scene management
│   ├── data/          # Static game data
│   └── utils/         # Pure utility functions
├── i18n/              # Player-facing text and its translations
└── sound/             # Synthesized sound
```

## Testing Instructions

### Test Types
- **Unit tests:** Specific examples and edge cases (`tests/unit/`)
- **Property tests:** Universal properties with randomized inputs (`tests/property/`)
- **Integration tests:** Component interactions (`tests/integration/`)

### Testing Commands
- Run all tests: `npm test`
- Run specific test file: `npm test -- path/to/test.js`
- Run tests in watch mode: `npm run test:watch`

### Testing Standards
- **CRITICAL:** Tests must produce clean output (no stderr warnings)
- Use property-based testing for universal correctness properties
- Mock `localStorage` in tests with Vitest `vi.stubGlobal()`
- Mock `console` methods when testing error conditions
- Property tests must run minimum 100 iterations
- Tag property tests in a form that resolves; see DEVELOPMENT.md, Property tests

### Test-Driven Development
For new functionality, follow RED/GREEN/REFACTOR:
1. **RED:** Write ONE failing test
2. **GREEN:** Write minimal code to pass
3. **REFACTOR:** Improve while keeping tests green
4. Repeat for next test (never batch multiple failing tests)

## Game Architecture

### State Management
- **GameCoordinator:** Single source of truth for all game state, now organized with focused managers
- **Manager Architecture:** Specialized managers handle specific domains:
  - **EventSystemManager:** Event subscription and emission for Bridge Pattern integration
  - **StateManager:** Credits, lifetime statistics, and read-only views of the state
  - **InitializationManager:** Game initialization and state creation
  - **SaveLoadManager:** Save/load operations with debouncing, validation, and migration
  - **TradingManager:** Trading operations, market conditions, price knowledge
  - **ShipManager:** Ship condition, quirks, upgrades, cargo management
  - **NPCManager:** NPC reputation and benefits
  - **NPCFavorsManager:** NPC loans, stored cargo, and Father Okonkwo's gift
  - **TanakaManager:** The Tanaka quest's supplies and HUD line
  - **NavigationManager:** Jump previews, jumps, docking, and undocking
  - **RefuelManager:** Fuel pricing and refueling operations
  - **RepairManager:** Ship repair operations and costs
  - **DialogueManager:** Dialogue state management
  - **TimeManager:** The calendar, and everything that happens each day
  - **EventsManager:** Active economic events
  - **EventEngineManager:** Which story or danger event may fire next, and story choices
  - **EncounterTriggerManager:** Turns jumps, docks, and passing days into encounters and stories
  - **OutcomeManager:** Applies what an encounter or story choice costs and pays
  - **MissionManager:** Jobs, from the board to payment or failure
  - **DebtManager:** The debt to Marcus Cole, his cut, and his favors
  - **QuestManager:** Multi-stage quests
  - **AchievementsManager:** Achievements and progress toward them
  - **TutorialManager:** The first-run tutorial's progress
  - **InfoBrokerManager:** Intelligence trading system
  - **DangerManager:** Danger zones, karma, faction reputation, encounter probability calculations
  - **CombatManager:** Pirate combat resolution (evasive, return fire, dump cargo, distress call)
  - **NegotiationManager:** Pirate negotiation resolution (counter-proposal, medicine, intel, surrender)
  - **InspectionManager:** Customs inspection resolution (cooperate, bribe, flee)
  - **DistressManager:** Civilian distress call encounters (respond, ignore, loot)
  - **MechanicalFailureManager:** Ship system failure checks and repair options
- **Save Pattern:** Managers call `markDirty()` after mutations (not `saveGame()` directly). SaveLoadManager debounces with 500ms trailing timer.
- **Encounter RNG:** Combat/encounter paths use `SeededRandom` with seeds from `buildEncounterSeed(gameDay, systemId, encounterType, gameSeed)`, where `gameSeed` is `state.meta.seed`, so each game rolls its own encounters. Do not use `Math.random()` in gameplay paths.
- **Bridge Pattern:** React components never duplicate game state
- **Event System:** Components subscribe to state changes via `useInGameEvent()`
- **Actions:** Components trigger changes by calling the coordinator's methods on `useGame()`

### Key Systems
- **Trading:** Buy/sell commodities with dynamic pricing
- **Navigation:** Jump between wormhole-connected star systems
- **NPCs:** Relationship system with reputation tiers and benefits
- **Ship Management:** Fuel, hull condition, cargo, upgrades
- **Save/Load:** Versioned localStorage with migration support

### Constants Management
Game rules live in `src/game/constants/<domain>.js` (`economy`, `ship`, `navigation`, `missions`, `npcs`, `danger`, `narrative`, or `game` for ids, start and defaults that belong to no one domain). Rendering, the save format and UI-only settings live in `src/game/render-config.js`, `src/game/save-format.js` and `src/components/ui-config.js`. Never hard-code numbers in implementation files.

## Development Workflow

### Feature Development
1. Write the design in `docs/plans/YYYY-MM-DD-<feature>-design.md`
2. Follow TDD approach for core logic
3. Implement React components using Bridge Pattern
4. Add comprehensive tests (unit + property + integration)
5. Ensure clean test output and linting

### Code Review Checklist
- [ ] No object allocation in hot loops
- [ ] GameCoordinator remains single source of truth
- [ ] Components use Bridge Pattern (no direct state access)
- [ ] All constants defined in their domain file in `game/constants/`
- [ ] Tests produce clean output (no stderr)
- [ ] Property tests carry a tag that resolves
- [ ] Input validation with descriptive error messages
- [ ] JSDoc explains WHY, not WHAT

## Security Considerations

- Sanitize all user input (ship names, save data)
- Validate localStorage data structure before loading
- Handle localStorage quota exceeded errors
- Never use `eval()` or `new Function()` with user data
- Validate NPC IDs and system IDs against known data

## Browser Compatibility

Target modern browsers:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Targets

- Initial load: < 4 seconds
- Save/load: < 500ms
- UI response: < 100ms
- Memory usage: < 100MB
- localStorage: < 500KB

## Debugging Tips

- Use browser DevTools Performance tab for profiling
- An unmocked `console.warn` or `console.error` fails the test (`tests/setup.js`)
- THREE.js objects must be disposed to prevent memory leaks
- Use React DevTools for component debugging

## Common Patterns

### Adding New Game Features
1. Define constants in their domain file in `game/constants/`
2. Add a saved field as DEVELOPMENT.md's save section describes (its type, new-game value, and load check)
3. Implement and gate the action in the relevant manager, with a delegating method on GameCoordinator
4. Create React components with Bridge Pattern
5. Add comprehensive tests
6. Add a save migration only when data that saves already hold must change (ADR 0014)

### Manager Architecture
GameCoordinator is a facade over the managers. Each manager gets a capabilities object holding only the functions it needs, typed by the `*Capabilities` typedef in its own file, and never the coordinator itself:

```javascript
// In the GameCoordinator constructor
this.initializationManager = new InitializationManager({
  assignShipQuirks: (rng) => this.shipManager.assignShipQuirks(rng),
  starData: this.starData,
});
```

The UI reaches a manager only through GameCoordinator's delegating methods.

### Property-Based Testing
```javascript
// Template for property tests
it('should maintain invariant across all inputs', () => {
  fc.assert(
    fc.property(
      arbGenerator(),
      // Return whether the property holds for this input
      (input) => invariant(run(input))
    ),
    { numRuns: 100 }
  );
});
```

### Bridge Pattern Usage
```javascript
// Component using Bridge Pattern
function MyComponent() {
  const credits = useInGameEvent(EVENT_NAMES.CREDITS_CHANGED);
  const game = useGame(); // writes: game.buyGood(goodType, qty)
  
  return <div>{credits}</div>;
}
```

This project emphasizes correctness through property-based testing, clean architecture through the Bridge Pattern, and maintainable code through consistent patterns and comprehensive documentation.