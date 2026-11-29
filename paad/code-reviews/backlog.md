# Out-of-Scope Findings Backlog

> **These items were flagged by `/agentic-review` as out of scope for the branch
> on which they were found.** They may be stale, may already have been fixed by other
> means, may no longer apply after refactors, or may simply have been judged not worth
> addressing. Verify each entry against the current code before acting on it. Entries
> are removed only when explicitly addressed — no automatic cleanup.

---

## `698a00c9` — Star map animation loop keeps rescheduling after a frame throws
- **File (at first sighting):** `src/features/navigation/StarMapCanvas.jsx:273`
- **Symbol:** `animate`
- **Bug class:** Error Handling
- **Description:** animate() calls requestAnimationFrame(animate) before the frame body runs. If updateLabels, controls.update or renderer.render throws, the next frame is already scheduled, so the same exception is thrown about 60 times a second forever. rAF callbacks are outside React, so the StarMapCanvas ErrorBoundary never shows its fallback; with the global error reporter the player gets a repeated toast while the map stays frozen.
- **Suggested fix:** Wrap the frame body in try/catch; on the first throw cancelAnimationFrame, stop rescheduling, and surface the error once (for example via a setState that throws, so the boundary renders its fallback).
- **Confidence:** Medium
- **Found by:** Error Handling (`claude-opus-5-5`)
- **First seen:** 2026-11-29 on branch `ovid/architecture` at `efcada03`
- **Last seen:** 2026-11-29 on branch `ovid/architecture` at `efcada03`
- **Severity:** Suggestion

## `40a818f0` — Star map setup leaves partial scene and animation system registered when it throws
- **File (at first sighting):** `src/features/navigation/StarMapCanvas.jsx:146`
- **Symbol:** `StarMapCanvas`
- **Bug class:** Error Handling
- **Description:** The mount effect performs side effects (canvas append, pointer/click listeners, game.setAnimationSystem, sceneRef, first animate call) before it returns its cleanup. A throw after any of these leaves them in place because React gets no cleanup from a throwing effect: the game keeps an orphaned JumpAnimationSystem, the WebGL renderer is never disposed, and a scheduled rAF loop keeps running.
- **Suggested fix:** Build the cleanup incrementally (teardown list) and wrap setup in try/catch that runs it (setAnimationSystem(null), cancelAnimationFrame, renderer.dispose, listener removal) before rethrowing.
- **Confidence:** Medium
- **Found by:** Error Handling (`claude-opus-5-5`)
- **First seen:** 2026-11-29 on branch `ovid/architecture` at `efcada03`
- **Last seen:** 2026-11-29 on branch `ovid/architecture` at `efcada03`
- **Severity:** Suggestion
