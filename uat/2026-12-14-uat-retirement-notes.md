# UAT Retirement Notes: 2026-12-14 (Honest mode)

Branch `ovid/uat` @ afcce3bb. Mode: **Honest** (no Dev Admin use at all). The user is away; decisions logged here.

## 2026-12-14:04-02-45 · (title screen)

- Dev server started fresh (nothing was on 5173). Title screen renders, version v6.1.3293 (low-res screenshot).
- Backed up 11 localStorage keys to `uatbackup__*` (verified equal). Includes an older `uatrun__trampFreighterSave`.

## 2026-12-14:04-03-31 · HUD 2167-06-20

- **A1 ✅** New Game → confirm dialog ("will overwrite your existing save") → naming ("Long Road Home") → Captain's Briefing
  over the star map at Sol. HUD: ₡5,000, debt ₡100,000, 2167-06-20, cargo 20/50, all bars 100%, fuel 100/100.

## 2026-12-14:04-14-36 · HUD 2167-06-20 → 2167-08-07 (day 0 → 48), Phase A

- **A2 ✅** Sol dock → "Sol Station. The heart of human civilization…" → "Time to get to work." closes it. Menu: People
  (Marcus Cole, COLD), Job Board, Finance, Trade, Refuel, Repairs, Info Broker, Upgrades, Cargo Manifest, Ship Status.
  (The plan says "Mission Board" and "Repair"; the UI says "Job Board" and "Repairs". Plan wording only.)
- Systems so far (8): Sol, L 726-8, L 725-32, Tau Ceti, Epsilon Eridani, Alpha Centauri, Ross 128, Procyon.
- Jobs (all cash_after > cash_before, client cargo ✅; Cole takes 5% of every payout, disclosed on Job Complete):
  freight L 726-8 ₡2,757, freight L 725-32 ₡2,757, passenger Hassan ₡1,372 (advert ₡1,247), pouches Tau Ceti ₡3,544,
  passenger Jun ₡1,372, pouches Ross 128 ₡4,594, passenger Ava Chen ₡1,764, crates Sol ₡5,400 (contraband),
  Prohibited Tech Procyon ₡7,350 (contraband).
- Trades: electronics Sol 210 → L 726-8 347; medicine Alpha Cen 281 → Ross 128 452; ore L 725-32 151 → Ross 128 176;
  electronics Sol 244 → Procyon 306; ore Procyon 133 → Sol 181.
- Encounters: pirates at L 725-32 (MODERATE), Eps Eri (STRONG), Alpha Cen (STRONG), Ross 128 (STRONG). Negotiate →
  Counter-Proposal succeeded 3×, then failed once at Ross 128 → DANGEROUS, "They're done talking." → Surrender (−20% cargo:
  5 units of ore/medicine; job cargo untouched). Customs at Sol (routine, legal cargo) → Cooperate +5 authorities.
  Narratives: "routes beyond the network" rumour (L 725-32), ore tip for L 143-23 (L 726-8), Tanaka-drive engineer rumour
  (Eps Eri), quiet-transit flavour (Alpha Cen), passenger complaint (Apologize −₡200 → "passengers are happier", still 55%).
- MY ROUTING ERRORS: (1) accepted two 8-day jobs from Sol to unconnected 5-day destinations; abandoned Ava (₡170 fee + Sol
  board ban 30 days, both stated in the confirm ✅). (2) Took Prohibited Tech to L 143-23 (board "~15 days" via Sol) but went
  via Eps Eri → Alpha Cen (7 days), so it expired in flight. Job Failed modal on next dock ✅: "L 726-8 won't offer you work
  for 30 days." No fee.
- ⚠ Balance note: **letting a doomed job expire costs less than abandoning it.** Abandon = 10% fee + 30-day ban; expiry =
  the same 30-day ban, no fee. Abandoning only frees the slot and hold space sooner. (Checking the backlog.)
- Cole: "Grace period's over… the lien on your trades just got heavier." arrived at Sol on day 36, after the day-30 interest
  (₡100,000 → ₡103,000). Finance still says "Withholding: 5% of trade sales", unchanged. Paid ₡1,000 (day 36) → "payment
  made"; Cole: "Good. You're learning." at Procyon.
- Day 48: Sol medicine emergency (₡846, 11 days); Alpha Cen electronics ₡798 (Market Data). Bought 50 electronics at Sol ₡209.
## 2026-12-14:04-25-23 · HUD 2167-08-07 → 2167-10-01 (day 48 → 103), Phases A–D

- Event spikes are very lucrative: Alpha Cen festival (electronics 798) + Sol medicine emergency (846) + Barnard's mining
  strike (ore 342, tritium 966) gave about ₡75,000 in 30 days, more than a third of the endgame money. One Fence All of
  50 electronics at Alpha Cen paid ₡49,150 (−10 Authorities); the button shows the gross, and Cole's 5% (₡2,458) was taken
  as with Sell All. ⚠ Balance observation: spikes make the money gate easy once a player learns to read Market Data.
- **A3 ✅ (same caveat as earlier runs)** First Barnard's dock (day 57, 9 systems) fired `dock_barnards_first` (Chen); a
  passenger drop-off opened Job Complete **on top of** the Chen narrative (backlog "Job Complete modal opens on top of a dock
  narrative", updated). Re-dock (no second fee ✅) fired `dock_barnards_pre_tanaka`: "How many ports are we talking?" →
  "More than you've got… Visit more systems." People: Wei Chen only ✅. The hint never gives the number (10).
- **A4 ✅** 10th system: 70 Ophiuchi on day 63. Optional Vasquez hint skipped (Eps Eri was visited before 10 systems).
- **A5 ✅** Barnard's dock day 69: `tanaka_intro` ("Tanaka drive. Mark III…") → "It's a good drive." → Yuki Tanaka
  (Engineer, NEUTRAL) in People.
- **B6 ✅** "Trust: 0 / 100 (Next: Field Test at 10)" + "I like you, captain… Keep visiting. Bring supplies." Clear enough
  about *what* (supplies), but not which goods or how many. Tone nit (known): "I like you" at trust 0.
- **B7 ✅** +1/+2/+3 → 6. Supply (5 electronics bought at Barnard's ₡274): goods leave the hold (8 → 3), credits unchanged,
  trust 6 → 9 after "Glad to help." Thanks line for electronics was about Tanaka's research in general; for medicine (day 87)
  "Medical-grade sealant compounds", which matches. ❌ (known) During the 7-day cooldown, with 5 medicine aboard, the greeting
  still says "Bring supplies" and the option is just missing.
- **B8 ✅** Second run of the chain: 6 → 6 → 6 → 6. No rep farming.
- **C9 ✅** Day 87, trust 12, engine 83%: "You mentioned needing a field test?" → offer names ₡10,000 + engine restoration →
  accept: trust 17 (+5).
- **C10 ✅** HUD "QUEST · Tanaka: Field Test · 0/3 jumps" → 1/3 (Sol) → 2/3 (Alpha Cen) → "Return to Tanaka at Barnard's Star".
- **C11 ✅** Engine had worn to 79% (claim not gated, good). "Glad the data worked out…" says she "transfers your payment" but
  nothing lands until "What's next?" (known): ₡26,693 → ₡36,693 (+₡10,000), engine 79 → 100%, trust 17 → 35 (+18).
  Greeting repeats "The field test data looks excellent" after the claim (known).
- **D12 ✅** "What do you need?" → "I'll keep my eyes open" → trust 40 (+5), HUD "Tanaka: Rare Materials · 0/5 samples".
  Reward (₡30,000 + sensors) only stated after accepting (known).
- Distress call ×2 (Respond: +₡1,500, karma +1, civilians +10, +2 days). With a passenger aboard the card now lists
  "Passengers: Lower fare" (an earlier backlog finding, now disclosed ✅); the line is absent with no passenger ✅. Niko was
  paid ₡912 vs ₡1,140 advertised (38% Dissatisfied). The outcome screen doesn't mention the passenger.
- Wealthy tip at Sol (₡642) opened right after the passenger's Job Complete; no toast for the credits.
- Customs at Sol ×1 more (legal cargo, Cooperate). Pirates at Barnard's (Safe!) and 70 Oph: Flee 70% / 80% succeeded.
- Cole: paid ₡50,000 (day 54) and ₡30,000 (day 75). Debt ₡24,267 on day 103; attention 0/100.

## 2026-12-14:04-41-28 · HUD 2167-10-01 → 2168-02-14 (day 103 → 239), Phase D

- **D13 ✅** Hits: 70 Ophiuchi [1/5] (visited before the quest; still scanned on first post-quest dock), Sigma Draconis [2/5],
  L 143-23 [3/5], CD-40 9712 [4/5], Groombridge 1618 [5/5]. Misses: Altair, L 145-141, G9-38, Lalande 25372. Toasts exactly
  "Scanner: Exotic matter detected. Sample collected. [n/5]" / "Scanner: No exotic matter here." (no odds hint ✅).
- **D14 ✅** "Scanner: Already scanned this station." on re-dock after a miss (Altair), after a hit (70 Oph, L 143-23), and on
  later visits (L 145-141). **Pity rule exercised:** G9-38 miss → Lalande 25372 miss → Groombridge 1618 hit.
  HUD → "Return to Tanaka at Barnard's Star" at 5/5.
- Encounters: pirates ×7 (Altair MODERATE credits → Surrender ₡1,907 within the stated ₡1,500–2,500 ✅; Sigma Surrender
  −20%; CD-40, Ross 128 DANGEROUS, G9-38 Negotiate ✅; Alpha Cen, Groombridge Flee ✅). Customs at Barnard's (Cooperate).
  Distress ×1 more (Respond). Debris field ×3: with a full hold "Your hold is full — nothing salvaged." (earlier backlog
  finding, now handled ✅, though the 2 fuel is spent before you learn it); with room it adds 3 parts, but no toast says so.
- Narratives: newsfeed ×5, old distress beacon ×2, dockworker tips (medicine 70 Oph, ore L 726-8, ore DENIS 1048-39,
  "markets are shifting").
- Cole: missed check-in window (paid day 75, then nothing until day 113): attention 0 → 10 silently (known backlog
  "Missed Cole check-ins are silent"). Paid ₡5,000 (d113), ₡10,000 (d172), ₡5,000 (d212). Debt ₡6,092 on day 239.
- Money: ₡112,468 on day 239. Contraband jobs (₡4,410–₡8,820 each) carried most of this leg; only routine customs met,
  never with contraband aboard.
- MY SCRIPT ERRORS: my job-accept helper matched the wrong card once and took "Registered Freight to Sol" instead of
  "Prohibited Tech to Struve 2398" (fixed the helper; delivered the freight). I jumped once without accepting a job I'd
  meant to take. Blind ore speculation lost money three times (my trading, not the game).

## 2026-12-14:04-50-37 · HUD 2168-02-14 → 2168-04-02 (day 239 → 287), Phases D–G

- **D15 ✅** Day 260: "Took some searching…" → text says she installs the sensors; nothing lands until "What comes next?":
  ₡93,466 → ₡123,466 (+₡30,000), `advanced_sensors` installed (Ship Status: "Advanced Sensor Array … See economic events
  in connected systems, Pirate encounter chance −20%"), trust 40 → 58 (+18). The ₡30,000 is never mentioned on claim.
  The sensors work: System Info's jump rows now show "Medical Emergency at Alpha Centauri … 11 days remaining".
- **E16 ✅ (partly)** Hull 84%, engine 87% → "I'm ready for the prototype installation." offered at once; the offer restates
  hull 70 / engine 80. Accept → trust 63 (+5). ⚠ Stage 3's own hull/engine hints not exercised (ship was healthy).
- **E17 ✅** Reopen straight away: "The prototype integration is complete. The diagnostics came back clean." No test flight.
  "Your work is impressive" → "Name it.": +₡20,000 (₡123,466 → ₡143,466), trust 65 → 87 (+22). Trust also rose 63 → 65
  between the two conversations (`repGainsClaimed` shows "Thank you, Tanaka." at mission-3 accept: +2, fine).
  The HUD kept "Tanaka: The Prototype · Return to Tanaka at Barnard's Star" after the claim until Stage 4 was accepted.
- ❓ Unexplained once: right after the "About that personal request…" node opened, the station panel and the dialogue
  closed between two of my tool calls (no clicks, no console errors, no HMR). Not reproduced in a retry (dialogue stayed
  open 10 s+). Logged only.
- **F18 ✅** Four choices. "Tell me more about Yumi first." → backstory → "I'll get it there." / "I need some time…".
  Accept → trust 92, **Family before delivery** (as in earlier runs).
- **F19 ✅** HUD "QUEST · Tanaka: Personal Request · Deliver to Epsilon Eridani". Route taken: Barnard's → Sol → Alpha Cen
  (medicine-emergency detour Sol ↔ Alpha, +₡36,000) → Eps Eri.
- **F20 ✅ (known gap)** Vasquez: "I have a message from Yuki Tanaka." → reads it, "tell her I'm glad she never gave up.";
  HUD → "Return to Tanaka at Barnard's Star". No "Message delivered." toast (backlog "Plain dialogue choices drop their
  success message"). Story nits (known): Vasquez is a "Retired Trader" but "served together" with a biologist.
- **F21 ✅** "Vasquez understood…" → "She would want to hear from you." → trust 92 → 100.
- **G22 ✅** Hint order seen on one visit, fixing one gate at a time: engine 79% → "Your drive's running rough…" (HUD "Repair
  engine to 90%") → engine fixed → hull 58% → "Your hull's taken a beating…" (HUD "Repair hull to 80%") → hull fixed →
  debt ₡4,373 → "You're still in Cole's pocket. Settle that first." (HUD "Pay off Cole's debt"). The HUD step list is a
  nice touch. ⚠ Credits and rep hints not seen (credits stayed above ₡150,000, trust 100). ⚠ Vasquez's "ready when I am"
  not checked (no Eps Eri visit while blocked).
- **G23 ✅** Pay All ₡4,373 → "Debt paid in full!", debt ₡0, withholding 0%. **Total paid to Cole: ₡107,373** against the
  ₡100,000 loan (9 payments; plus ₡28,991 withheld from sales and payouts, which never reduced the debt).
  "Debt free" narrative on the star map ("I'm free."). ❌ (new, backlog) With ₡4,373 owed, Make Payment showed "Pay ₡1,000",
  "Pay ₡4,373", "Pay ₡4,373", "Pay All (₡4,373)": tiers clamped to the debt duplicate Pay All. Finance at zero debt shows
  "0% every 30 days (−5%, Cole's goodwill)" (known).
- **G24 ✅** ₡176,939, hull 100%, engine 100% on day 287.
- **G25 ✅** "Tell me about the final preparations." lists zero debt, 150,000 "for fuel and supplies", hull 80, engine 90,
  trust → "I'm ready. Let's do this." → "Together." → stage 5; Ship Status lists "Range Extender … Single use. There is no
  coming back." HUD "Tanaka: Pavonis Run · Talk to Tanaka at Barnard's Star".
- Pre-run save copied to `uatrun__trampFreighterSave`. State: day 287 (2168-04-02), ₡176,939, debt 0, karma 12,
  21 systems visited, creditsEarned 638,709, jumps 62, cargoHauled 1,092, jobs completed 45 / failed 3, Trusted+ NPCs:
  Tanaka (100). Factions: authorities 1, traders 56, outlaws 48, civilians 100.
- Other: first Fight → Combat panel → Return Fire 56% (weak) succeeded: −10% hull, +5 outlaws, as previewed. Barnard's job
  board banned 30 days after the Eps Eri pouches expired (my choice: the Alpha medicine run paid far more).
- Mining strike at Barnard's showed in Sol's jump list (sensors) but my jump script didn't stop for it.

## 2026-12-14:04-53-35 · HUD 2168-04-02 (day 287), Phase H–I

- **H26 ✅** "I'm ready for the Pavonis Run." → "Coordinates locked… Are you certain?" → "Let's fly." / "Not yet."
- **H27 ✅** "Let's fly." → POINT OF NO RETURN (Tanaka portrait, "YES, I'M READY" / "NOT YET").
- **H28 ✅** NOT YET → back at Barnard's Star station; quest still "Tanaka: Pavonis Run". Credits unchanged.
- **H29 ✅** YES → six texts (Range Extender hums / coordinates locked / stars stretch / silence / Delta Pavonis burns
  ahead / "You made it.") → "Arrive at Delta Pavonis" over the cockpit art. **No credits deducted** at any point:
  ₡176,939 before and after, though Tanaka says the ₡150,000 is "for fuel and supplies" (a gate, not a cost).
- **H30 ✅** Epilogue: Pavonis arrival, Tanaka's thanks, karma-neutral paragraph ("Neither saint nor villain…").
- **H31 ✅** Voyage statistics match the save: final date 2168-04-02, systems 22 (21 + Pavonis), credits earned ₡638,709,
  jobs completed 45, Trusted+ NPCs 1, cargo 1,092, jumps 63 (62 + Pavonis). The card shows a final date, not a day count.
- **H32 ✅** Credits roll. Real Space key pauses (scroll held at 798.7 px for 1.5 s, button → "Play"), Space resumes
  (798.7 → 761.4), Escape skips. Synthetic `KeyboardEvent`s did nothing (untrusted events, expected).
- **H33 ✅** Post-credits "Delta Pavonis Colony", Yumi Tanaka (Colony Director, WARM). Greeting escalates per visit:
  "The credits rolled. The story's over." → "Most people take the hint…" → "Do you just... live in menus?" Return to
  Title works; the save has `meta.victory: true`, system 115.
- **H34 ✅ (sensible)** Reload → Continue Game → orbit at Delta Pavonis, no Active Jobs, Dock opens the Colony station
  (Yumi + Return to Title), System Info: "Wormholes: 0 · Off the wormhole network · No wormhole connections". The game
  knows it is over; nothing to do but talk to Yumi. Nit: System Info still says "Security Level: Dangerous" for the
  colony.
- **I35 ✅** Reloaded to title, restored all 11 `uatbackup__` keys over the originals (verified equal), deleted the
  backups. Title shows Continue Game for the user's own day-0 save.
