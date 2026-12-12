# Project Structure

## Directory Layout

```
.
├── .git/              # Git version control
├── .gitignore         # Ignores build output, coverage, worktrees and editor files
├── .kiro/             # Kiro AI assistant configuration
│   ├── specs/         # Earlier feature specifications (historical; new plans go in docs/plans/)
│   └── steering/      # AI steering rules and guidelines
├── src/               # React application source
│   ├── main.jsx       # Application entry point
│   ├── App.jsx        # Root component
│   ├── assets/        # Images and static resources
│   ├── components/    # Shared UI components
│   │   ├── Button.jsx
│   │   ├── Modal.jsx
│   │   ├── CustomSelect.jsx
│   │   ├── NotificationContainer.jsx
│   │   └── ErrorBoundary.jsx
│   ├── context/       # React Context providers
│   │   ├── GameContext.jsx
│   │   ├── MobileContext.jsx
│   │   ├── NotificationContext.jsx
│   │   └── StarmapContext.jsx
│   ├── hooks/         # Custom React hooks
│   │   ├── useGameEvent.js
│   │   ├── useGameAction.js
│   │   ├── useAnimationLock.js
│   │   └── useNotification.js
│   ├── features/      # Feature modules
│   │   ├── hud/
│   │   │   ├── HUD.jsx
│   │   │   ├── ResourceBar.jsx
│   │   │   ├── DateDisplay.jsx
│   │   │   ├── ShipStatus.jsx
│   │   │   └── QuickAccessButtons.jsx
│   │   ├── navigation/
│   │   │   ├── StarMapCanvas.jsx
│   │   │   └── SystemPanel.jsx
│   │   ├── station/
│   │   │   ├── StationMenu.jsx
│   │   │   └── PanelContainer.jsx
│   │   ├── trade/
│   │   │   ├── TradePanel.jsx
│   │   │   └── tradeUtils.js
│   │   ├── refuel/
│   │   │   ├── RefuelPanel.jsx
│   │   │   └── refuelUtils.js
│   │   ├── repair/
│   │   │   ├── RepairPanel.jsx
│   │   │   └── repairUtils.js
│   │   ├── upgrades/
│   │   │   ├── UpgradesPanel.jsx
│   │   │   └── upgradesUtils.js
│   │   ├── info-broker/
│   │   │   ├── InfoBrokerPanel.jsx
│   │   │   └── infoBrokerUtils.js
│   │   ├── cargo/
│   │   │   ├── CargoManifestPanel.jsx
│   │   │   └── cargoUtils.js
│   │   ├── ship-status/
│   │   │   └── ShipStatusPanel.jsx
│   │   └── dev-admin/
│   │       └── DevAdminPanel.jsx
│   └── game/          # Game logic
│       ├── constants.js
│       ├── game-trading.js
│       ├── game-navigation.js
│       ├── game-events.js
│       ├── game-information-broker.js
│       ├── state/
│       │   ├── game-coordinator.js   # GameCoordinator: facade over the managers
│       │   ├── capabilities.js       # What each manager may read and call
│       │   ├── managers/             # Domain managers (trading, navigation, ...)
│       │   ├── save-load.js
│       │   └── state-validators.js
│       ├── engine/
│       │   ├── game-animation.js
│       │   └── scene.js
│       ├── data/
│       │   ├── star-data.js
│       │   └── wormhole-data.js
│       └── utils/
│           ├── seeded-random.js
│           └── string-utils.js
├── css/               # Global stylesheets only
│   ├── base.css       # Global styles and resets
│   └── variables.css  # Design tokens (colours, font sizes, spacing)
├── tests/             # Test suite
│   ├── unit/          # Unit tests
│   ├── property/      # Property-based tests
│   └── integration/   # Integration tests
├── docs/              # Design plans (docs/plans/), backlog, reviews
├── notes/             # Product requirements and design notes
├── index.html         # Vite entry point
├── vite.config.js     # Vite configuration
├── vitest.config.js   # Vitest configuration
├── package.json       # Dependencies and scripts
└── package-lock.json  # Dependency lock file
```

## Organization Principles

- **Root level**: Build configuration (vite.config.js, vitest.config.js, package.json) and HTML entry point (index.html)
- **src/**: React application source code organized by feature
  - **features/**: Feature-based organization with components, hooks, and utilities co-located
  - **components/**: Shared UI components used across features
  - **context/**: React Context providers (GameContext)
  - **hooks/**: Custom React hooks (useGameEvent, useGameAction, etc.)
  - **game/**: Game logic organized by category
    - **state/**: State management (GameCoordinator, save/load)
    - **engine/**: Scene and animation logic
    - **data/**: Static game data (star systems, wormhole connections)
    - **utils/**: Reusable utility functions
  - **assets/**: Images and static resources
  - **main.jsx**: Application entry point
  - **App.jsx**: Root component
- **css/**: Global styles and design tokens only; each component's styles live beside it in a `*.module.css` file
- **tests/**: Test suite organized by test type
- **notes/**: Product requirements and design notes
- **docs/**: Design plans, the backlog, and review reports
- **.kiro/specs/**: Earlier feature specifications with requirements, design, and tasks
- **.kiro/steering/**: AI assistant configuration and steering rules

## Key Files

- `index.html`: Vite entry point for React application
- `src/main.jsx`: Application entry point, initializes GameCoordinator, imports global CSS
- `src/App.jsx`: Root component, manages view mode state
- `src/context/GameContext.jsx`: Provides GameCoordinator to all components
- `src/hooks/useGameEvent.js`: Custom hook for subscribing to GameCoordinator events
- `src/hooks/useGameAction.js`: Custom hook for triggering game actions
- `src/game/state/game-coordinator.js`: GameCoordinator, the singleton facade over the domain managers
- `src/game/state/managers/`: Domain managers, each given a capabilities object (`src/game/state/capabilities.js`)
- `src/game/constants.js`: Configuration objects for all game constants
- `src/features/`: Feature modules with React components and utilities
- `vite.config.js`: Vite build configuration
- `vitest.config.js`: Vitest test configuration
- `notes/tramp-freighter-00-index.md`: Index of the product requirements specs
- `.kiro/specs/react-migration/`: React migration specification
- `.kiro/specs/tramp-freighter-core-loop/`: Core game loop specification

## Development Status

All six phases below are implemented; current work is fixes, balance and polish.

1. **Phase 1**: Core Loop - Navigation, trading, fuel, save/load
2. **Phase 2**: Ship condition, dynamic prices, price discovery
3. **Phase 3**: NPCs, relationships, events
4. **Phase 4**: Danger systems (pirates, inspections, failures)
5. **Phase 5**: Content expansion and polish
6. **Phase 6**: Endgame (Range Extender, Pavonis Run)
