# Retheme and station screen redesign

Status: design agreed from a mock on 2026-12-22 and implemented on the branch.
Branch: `ovid/redesign`.

## Why

The game has two visual identities. The art is warm and painted (muted
olive, stone, rust, amber lamp light). The interface around it is a
neon-green terminal: `#00ff88` 3px borders, glow, Courier New at 11–14px on
pure black. The art is the stronger asset and the interface drowns it.

The change has two parts:

1. **Retheme:** take the interface colours and type from the art.
2. **Station screen:** make docking look like arriving at a place, with the
   station art shown whole and large.

## The mock

`scratch/retheme-mock/station.html` is a standalone HTML page using the real
art. Open it in a browser. It has two switches: Current / Proposed, and
Safe / Contested / Dangerous. `?theme=current&zone=contested` sets both from
the URL.

`scratch/` is gitignored, so the mock exists only on the machine it was made
on. Everything needed to rebuild the design is in this document; the mock is
a reference, not a source.

The mock is not exact in two ways:

- Its "Current" side was rebuilt from the CSS, not captured from the game.
- Its HUD leaves out the System and Distance rows, the Quick Access buttons
  and active missions. Those stay in the real HUD.

## Decisions made

| Decision | Detail |
| --- | --- |
| Palette comes from the art | Values in "Tokens" below |
| No neon borders, no glow | Panels are a slightly lighter surface with a 1px line or no border |
| System mono font, no webfont | Replaces Courier New everywhere |
| Larger desktop type | Body 15–16px; today desktop is 11–14px and only phones are larger |
| Station art shown whole | Square, large, in its own column; no 3:1 banner crop on the station screen |
| All three zone images framed the same way | The image's own dark vignette, 8px rounded corners, no fade |
| Docked screen is opaque and full-window | The star sphere is hidden while docked and shown in orbit |
| Undock is a labelled button | Replaces the `×`; click-outside-to-undock goes away on this screen |
| Services with art get a thumbnail | Job Board, Trade, Refuel, Repairs, Info Broker, Upgrades use `scene/service_*` |
| Finance, Cargo Manifest, Ship Status stay plain | Superseded: they now have art and thumbnails like the other services |
| Gauges are thin bars with the number beside them | Not text inside a fat coloured bar |
| A healthy gauge is the text colour | Amber, then red, only for fair and poor. The mock's amber healthy gauges are wrong |
| Sub-panels float over the docked screen | Trade, Refuel and the rest open through `PanelContainer` as today |
| Star map takes the new palette | Current-system marker, sector boundary and star labels |
| The docked screen has a Star map button | Superseded: the button is gone, and Routes in the HUD opens the sphere without undocking. A Back to station control returns |

Already done and uncommitted on the branch: `images/scene/station_safe.png`
and `public/portraits/scene/station_safe.webp` were replaced with a new
top-down wheel station.

## Not in this work

- A cockpit view. Rejected: play happens in panels, so a cockpit would be a
  frame around them that costs screen space, worst on phones.
- Sound. Worth doing, but separate.
- New art for the contested and dangerous stations. The safe station is a
  whole station seen from above and the other two are close-up scenes. That
  mismatch ships; matching art is later work.
- Redesigning the layout of any panel other than the station screen and the
  HUD. Other panels get the new colours and type only.

## Tokens

Proposed values, as used in the mock:

| Role | Value | Notes |
| --- | --- | --- |
| Page background | `#0a0e0b` | The art's night sky, not pure black |
| Surface (buttons, rows) | `#141912` | |
| Line | `rgba(236, 229, 211, 0.16)` | 1px borders and gauge tracks |
| Text | `#ece5d3` | Warm off-white |
| Muted text | `#a39c88` | Labels and secondary text |
| Accent | `#e9a23b` | Amber; hover and focus only, never a healthy gauge |
| Font | `ui-monospace, 'SF Mono', Menlo, Consolas, monospace` | |

Desktop sizes in the mock: body 16px, HUD and secondary 15px, small 14px,
station name `clamp(30px, 3.4vw, 46px)`. The real work must express these
through the `--font-size-*` variables (see "Repo rules").

Interaction states in the mock: hover turns the border and text to the
accent; `:focus-visible` is a 2px accent outline with 2px offset; active is
`scale(0.99)`.

The accent `#e9a23b` sits close to the warning amber `#ffaa00`. Look at a
hovered control beside a warning in step 2. If they read as the same thing,
move the accent to another hue from the art.

## Station screen layout

Desktop, three columns in one grid, as wide as the window (the mock's 1500px
limit was dropped: the HUD is pinned to the left edge, so a limit left the
right of a wide screen empty):

| Column | Width | Content |
| --- | --- | --- |
| HUD | 250px | Credits, debt, date, ship name, gauges, cargo, plus the rows the mock left out |
| Place | fills the rest | Station name, then System and Distance from Sol on one line, then the art |
| Menu | 360px | Undock (top right), People, Services (superseded: the three plain buttons became service rows) |

- The art is square, `min(100%, 78vh)` wide, centred in its column.
- People rows and service rows share one shape: a thumbnail, the name, and
  for people the role beneath and the standing on the right. The mock's
  48px thumbnail is too small for the `service_*` scenes; use about
  64–72px and settle the size in the live game.
- Routes hides the docked screen and shows the sphere, with a Back to
  station control. The player stays docked throughout.
- With no NPC present the People section is absent, as it is today.
- Below 1050px the HUD collapses to one wrapped line above the other two
  columns, without gauge bars.
- Below 700px everything stacks: HUD line, name, art cropped to 16:10 and
  fading out at the bottom, People, Services, Undock last and full width.

The phone layout was only rendered down to about 500px wide. Check it at a
real phone width, and against `MobileHUD`, which already exists and should
be used in place of the mock's collapsed HUD line.

## Order of work

Each step leaves the game working and can be reviewed on its own.

1. **Move hard-coded values into tokens, with no visual change.** There are
   334 uses of `#00ff88` or `rgba(0, 255, 136, …)` in 41 CSS files, and 29
   hard-coded `'Courier New'` declarations. Replace them with variables that
   hold today's values. This is where green must be split by meaning: see
   "The green problem".
2. **Change the token values.** Palette, font and desktop sizes. The whole
   game shifts at once. Look at every panel afterwards; the danger panels
   (`src/features/danger/`) have the most colour and the most CSS.
3. **Rebuild the station screen** to the layout above, including hiding the
   star sphere while docked, the Undock button and the Star map button.
4. **Rework the HUD gauges.**
5. **Retake `screenshots/main.png`.** It is the image at the top of
   `README.md` and shows the old look: Sol Station with the Marcus Cole
   dialogue open over it. Take it from the running game once the steps
   above are done.

### The green problem

Today `#00ff88` means three different things, and they must not all become
the same new colour:

- **Interface chrome:** borders, headings, labels. Becomes line, text or
  muted text.
- **Good or success:** `--color-success`, `--condition-good`, and the
  "easy" or "routine" levels returned as literal `'#00ff88'` from
  `DangerWarningDialog.jsx`, `InspectionPanel.jsx`, `dangerDisplayUtils.js`
  and `src/game/constants/danger.js`. These keep a green meaning.
- **Star map:** `currentSystemColor` and `sectorBoundaryColor` in
  `src/game/render-config.js`, and the canvas label font in
  `src/game/engine/stars.js`. These move to the new palette in step 2:
  marker in the accent, boundary in the line colour, labels in the text
  colour and the new font. Check that the marker still stands out from
  the star colours.

Step 1 has to classify each use. A blind find-and-replace would be wrong.

## Repo rules that affect this work

- **Font sizes.** `scripts/lint-css-font-sizes.sh` (part of `make lint-css`)
  forbids pixel `font-size` below 24px outside `css/variables.css`. New
  sizes go into the `--font-size-*` variables. The phone block at
  `max-width: 600px` already raises them to 14–18px; the desktop values are
  the small ones.
- **Z-index.** `scripts/lint-css-z-index.sh` exists; use the `--z-*`
  variables.
- **Text.** "Undock", "Services", "Star map" and "Back to station" are new
  player-facing strings. They need
  keys in both `src/i18n/locales/en/station.js` and the `fr` catalog, read
  through `useT()`. No "Undock" string exists in the catalogs today.
- **Docking.** `STATION` is never set as a view mode: it is `ORBIT` while
  the game says `player.docked`. The sphere is hidden when the player is
  docked and not looking at the map. "Docked" is read from the game, never
  copied into React state. "Looking at the map" is interface state, not
  game state: it is not saved, and it must not survive an undock.
- **Three.js.** The star map canvas is always rendered. Whether it keeps
  animating when covered has not been checked. If it does, pause it while
  docked. Props reach the scene through a ref updated in `useLayoutEffect`.
- **Accessibility.** The current `×` has `aria-label` from
  `station.menu.close`. The Undock button's visible text replaces it. Keep
  a visible focus style on every control.
- **TDD.** One failing test, then the code, then refactor.
- **Finish with `make all`**, not `npm run all`; only `make all` runs the
  CSS lints and the build.

## Tests likely to change

Found by searching for the colour, the font and the station classes:

- `tests/unit/station-menu-art.test.jsx`
- `tests/unit/station-mobile.test.js`
- `tests/unit/panel-fullscreen-mobile.test.js`
- `tests/unit/panel-container-escape.test.jsx`
- `tests/unit/mobile-css-variables.test.js`
- `tests/unit/system-panel-star-art.test.jsx`
- `tests/unit/i18n-literal-locks.test.js`
- `tests/property/app-view-modes.property.test.jsx`
- `tests/property/title-screen-display.property.test.jsx`
- `tests/integration/quick-access-buttons.integration.test.jsx`
- `tests/integration/starmap-remount-safety-net.integration.test.jsx`
- `tests/fixtures/game-constants/constants.json`

`StationMenu` uses `useClickOutside(ref, onUndock)`. Any test of undocking
by clicking outside will need to change with it.

`PostCreditsStation` shares `StationPeople` and shows in the same place as
`StationMenu`. It needs the same layout or a deliberate decision to leave
it.

## Questions answered

Answered by Ovid on 2026-12-22. The sections above already include these.

1. **Amber is already the warning colour.** A healthy gauge is drawn in the
   text colour; amber, then red, mean fair and poor. The accent stays amber
   for hover and focus.
2. **Sub-panels on the docked screen.** They float over it as they do
   today. They do not take over the Place column.
3. **Star map colours.** They change to the new palette.
4. **Service thumbnails.** Enlarge the rows. No new icons.
5. **Planning a jump while docked.** The docked screen gets a Star map
   button. (Superseded: Routes in the HUD opens the map.)
6. **Zone art mismatch.** Leave it; redo one side later.

## Checked and not checked

- Checked: the mock at 1440×900 in headless Chrome, proposed design, all
  three zones; current design for the safe zone only.
- Not checked: true phone width, French text lengths, the live game with any
  of these changes, colour contrast measured with a tool.
