# Agentic review: findings the verifier rejected

## ovid/i18n at 32d9256, 2026-12-17

Report: `paad/code-reviews/ovid-i18n-2026-12-17-07-08-49-32d9256.md`

### Rejected in full

- **Spec Compliance**, `src/game/state/state-validators.js:1527` (`originAsId`) and `:172-173` (`normalizeCargoStack`)
  - **Claim:** migrated cargo of unknown origin is labelled as bought at the current system, where the plan says the manifest shows "unknown origin".
  - **Why rejected:** the code does this, but nothing on main saved such a stack: every place that wrote `buySystemName` also wrote `buySystem`. Main's loader had the same default, so it isn't new, and the design promises nothing for this case.
- **Language (fr)**, `trade.fence.buttonLabel` (`trade.js:49`)
  - **Claim:** "Fourguer 3 auprès d’un receleur" should be "à un receleur".
  - **Why rejected:** the current French is clear. "À" is commoner, but nothing showed that "auprès de" is wrong, and the previous review's S8 gave this rendered text as its result. A preference.
- **Language (fr)**, `game.ship.repair.donateToItself` (`game-ship.js:31`)
  - **Claim:** "La coque ne peut pas se donner à elle-même" means the hull gives itself away.
  - **Why rejected:** beside its sibling messages it also reads correctly as "cannot give to itself". Players aren't expected to see it: the repair panel lists only valid donors and disables the button otherwise.

### Rejected in part (the rest of the finding is in the report)

- **Language (fr)**, `refuel.panel.discount` (`refuel.js:15`), part of S9
  - **Claim:** "Remise de {npc}" also puts a bare title after a preposition.
  - **Why rejected:** unreachable. No NPC has `discountService: 'refuel'`.
- **Language (fr)**, `hud.activeMissions.abandon.ban` (`hud.js:21`), part of S10
  - **Claim:** the fix is "La station {giver}", with a capital.
  - **Why rejected:** the text is one clause in a joined list, so the report proposes a lower-case "la".
- **Language (fr)**, `game.mission.cole.declineCost` (`game-npc.js:31`), part of S20
  - **Claim:** "+{heat} d’attention" needs "de Cole".
  - **Why rejected:** correct as it is: a short cost tag on Cole's own offer.
- **Spec Compliance**, `src/features/dev-admin/DevAdminPanel.jsx:668`, part of S7
  - **Claim:** the panel keeps old-language names after a switch, because it calls neither `useT()` nor `useLocale()`.
  - **Why rejected:** it is a direct child of `App`, which subscribes to the language, and it isn't memoized, so it re-renders.
- **Spec Compliance**, `app.devAdminLabel` in `src/App.jsx:576`, part of S7
  - **Claim:** this label should stay in English too.
  - **Why rejected:** it labels the gear button in `App`, not the panel, and the design says every `aria-label` is translated.

## ovid/i18n at ad41972, 2026-12-17

Report: `paad/code-reviews/ovid-i18n-2026-12-17-07-55-04-ad41972.md`

### Rejected in full

- **Spec Compliance**, `tests/i18n-literal-hits.js:136-138`
  - **Claim:** the literal lock skips all of `state-validators.js` and `src/i18n/index.js`, which the design doesn't list as exempt.
  - **Why rejected:** the design also allows "an allowlist for non-display strings" and sends validator detail to the console, and the code comment gives both reasons. With the exemption lifted, every hit in `state-validators.js` is a refusal reason, a key or an old-save value, and none reaches the player.
- **Language (fr)**, `endgame.pavonisRun.areYouSure` (`endgame.js:97`)
  - **Claim:** « C’est ton dernier mot ? » asks a different question from "Are you sure?" and sounds like a game show.
  - **Why rejected:** it asks whether the decision is final, right after the captain's « En route. », and the buttons « OUI, ALLONS-Y » / « PAS ENCORE » answer it. The echo is a matter of taste.

### Rejected in part (the rest of the finding is in the report)

- **Language (fr)**, `game.save.suspended` (`game-encounters.js:61`), part of S1
  - **Claim:** the player would lose whatever they do next in this tab.
  - **Why rejected:** the modal can't be closed and offers only a reload, so they can't play on.
- **Language (fr)**, the same key, part of S1
  - **Claim:** the fix is "cet onglet ne sauvegarde donc plus".
  - **Why rejected:** right after "un autre onglet" it can still mean the other tab. The report uses "l’onglet actuel".
- **Spec Compliance**, `tests/i18n-literal-hits.js:23-28`, part of S6
  - **Claim:** add `[arguments.0.name='undefined']` selectors.
  - **Why rejected:** they also match arguments that have no name, so they flag correct `getLocale()` calls and fail two tests. They need `[arguments.0.type='Identifier']` first.
- **Spec Compliance**, `tests/i18n-literal-hits.js:23-28`, part of S6
  - **Claim:** `n.toLocaleDateString()` should be caught too.
  - **Why rejected:** the design doesn't promise it, and nothing in `src` calls it.
- **Error Handling & Edge Cases**, `src/game/state/state-validators.js:836` (`missionTextProblem`), part of S7
  - **Claim:** put the check for a known good here, so active and board Cole jobs get it too.
  - **Why rejected:** an active job's cargo is already checked in the hold, and `missionCargo.good` is read only when a job is accepted. It would refuse saves that work today.
- **Security**, `src/game/state/state-validators.js:498-510`, part of S7
  - **Claim:** `hasMissionText(mission)`, or checking both destination ids, is enough.
  - **Why rejected:** neither sees an unknown `missionCargo.good`.
- **Spec Compliance**, `src/game/game-dialogue.js:72`, part of S8
  - **Claim:** a choice with neither `text` nor `textKey` renders as an empty button.
  - **Why rejected:** `validateAllDialogueTrees()` runs when a game starts and throws on such a choice.

## ovid/i18n at 49d9dd8a, 2026-12-17

Report: `paad/code-reviews/ovid-i18n-2026-12-17-08-34-00-49d9dd8a.md`

### Rejected in full

None.

### Rejected in part (the rest of the finding is in the report)

- **Contract & Integration**, `vite.config.js:25-27`, part of S7
  - **Claim:** the branch takes the app chunk past the size limit, so every build now warns.
  - **Why rejected:** `main` already builds at 708 kB and prints the same warning. The branch makes the chunk much larger, but didn't cross the line.
- **Security**, `package.json:47`, part of S1
  - **Claim:** the bug class is Security.
  - **Why rejected:** a missing licence notice doesn't help an attacker. Classed as Contract.
- **Security**, `src/game/state/state-validators.js:116` and `:836-851`, part of S3 and S2
  - **Claim:** the bug class is Security.
  - **Why rejected:** the only way in is the player's own save in their own browser. Classed as Error Handling, as S7 was in the previous review.
- **Spec Compliance**, `src/game/utils/display-names.js:34`, part of S5
  - **Claim:** this is the only visible English change that no document promises.
  - **Why rejected:** S4 and S6 are two more.
- **Spec Compliance**, `docs/plans/2026-12-15-i18n-design.md:97`, part of S10
  - **Claim:** all four rows should simply say `requirements.destination`.
  - **Why rejected:** Cole's offer and the job board's route check do read `destination.systemId`, so row 97 must name both.
- **Language (fr)**, `dialogue.liu_wolf359.request_storage.decline` (`dialogue-station.js:330`), part of S11
  - **Claim:** the fix is "Merci. Entre gens de la table, on se serre les coudes."
  - **Why rejected:** "gens de la table" isn't idiomatic, and Liu has just said "entre joueurs".
- **Language (fr)**, `dialogue.rodriguez_procyon.greeting.family` (`dialogue-traders.js:23`), part of S13
  - **Claim:** keep "tu prends soin d’elle" after "un sacré bon vaisseau".
  - **Why rejected:** "elle" would follow a masculine noun. "Tu en prends soin" avoids it.
