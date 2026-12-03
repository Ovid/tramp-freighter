# Achievements Button Design

## Problem

Achievements sit below the fold in the starmap settings panel (desktop) and the
⚙ popover (mobile). Players don't open settings looking for them, so they never
find them.

## Design

Give achievements their own always-visible 🏆 button next to ⚙, and remove the
entry from settings.

### Desktop (`src/features/navigation/CameraControls.jsx`)

- Add a 🏆 button beside the ⚙ toggle in `#camera-controls`, styled like
  `.camera-controls-toggle` (sibling class if positioning needs it).
  `aria-label="Achievements"`, `title="Achievements"`.
- It opens the existing `AchievementsModal` via the existing
  `showAchievements` state. No state moves.
- Remove the "Achievements" action button from the settings panel.

### Mobile (`src/features/navigation/MobileCameraToolbar.jsx`)

- Toolbar becomes `− + [Find…] 🏆 ⚙`; Find absorbs the width.
- `onShowAchievements` now drives the 🏆 button instead of a popover entry.
- Remove "Achievements" from the ⚙ popover.

### Visual note

⚙ renders as a monochrome glyph; 🏆 renders as colour emoji on most platforms.
Start with the emoji; swap for an inline `currentColor` SVG if it clashes in UAT.

## Out of scope

- "Unseen unlocks" dot: add only if players still miss the feature.
- Clickable unlock toast: a cheap follow-up if wanted.

## Testing

TDD, one failing test at a time:

- `CameraControls`: clicking 🏆 opens the modal; settings panel no longer lists
  Achievements.
- `MobileCameraToolbar`: clicking 🏆 calls `onShowAchievements`; popover no
  longer lists Achievements.
