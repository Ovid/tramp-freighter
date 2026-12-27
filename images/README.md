Source guidance: docs/npcs.md (`npc/`, `pirate/`, `encounter/`) and
docs/extra-npcs.md (`narrative/`)

Chat: https://chatgpt.com/c/6b071393-8210-83eb-8bda-7b5bc77b83b5

## Original titles

| File                                | Original title                            |
| ----------------------------------- | ----------------------------------------- |
| `npc/vasquez_epsilon.png`           | Captain Vasquez at Eridani Hub            |
| `npc/okonkwo_ross154.png`           | Father Okonkwo, Space Station Chaplain    |
| `npc/liu_wolf359.png`               | Lucky Liu at Wolf 359                     |
| `npc/cole_sol.png`                  | Marcus Cole on the Amber CRT              |
| `npc/rodriguez_procyon.png`         | Rusty Rodriguez in the Repair Bay         |
| `npc/kowalski_alpha_centauri.png`   | Station Master Kowalski on Comms          |
| `npc/kim_tau_ceti.png`              | Tau Ceti Station Administrator            |
| `npc/chen_barnards.png`             | Wei Chen of Bore Station 7                |
| `npc/whisper_sirius.png`            | Whisper beneath the green data lens       |
| `npc/tanaka_barnards.png`           | Yuki Tanaka at Bore Station 7             |
| `npc/yumi_delta_pavonis.png`        | Yumi Tanaka on the Alien Frontier         |
| `npc/osman_luyten.png`              | Zara Osman at Luyten’s Outpost            |
| `pirate/weak.png`                   | Desperate Pirate on a CRT                 |
| `pirate/moderate.png`               | Red-Glow Space Pirate Portrait            |
| `pirate/strong.png`                 | Red-Eyed Raider Captain                   |
| `pirate/dangerous.png`              | Scarred space pirate warlord on CRT       |
| `encounter/inspection.png`          | Retro Customs Inspector with Cyan Scanner |
| `encounter/distress.png`            | Mayday pilot on amber comms               |
| `narrative/dock_tech_barnards.png`  | Unimpressed Dock Technician on CRT        |
| `narrative/dockworker_m.png`        | Whispering Dockworker Through CRT Glow    |
| `ship/tanaka_mk3.png`               | Tanaka Mark III Docking Ship              |
| `keyart/title.png`                  | Freighter Departure from the Orbital Station |
| `scene/pavonis_hum.png` | pavonis_hum |
| `scene/pavonis_stretch.png` | pavonis_stretch |
| `scene/pavonis_silence.png` | pavonis_silence |
| `scene/pavonis_arrival.png` | pavonis_arrival |
| `scene/delta_pavonis_colony.png` | delta_pavonis_colony |
| `keyart/epilogue_good.png` | epilogue_good |
| `keyart/epilogue_bad.png` | epilogue_bad |
| `keyart/epilogue_neutral.png` | epilogue_neutral |
| `npc/tanaka_barnards_arrived.png` | tanaka_barnards_arrived |

Filenames are lookup keys: `npc/<npcId>`, `pirate/<threatLevel>`,
`encounter/<type>`, `narrative/<file name from docs/extra-npcs.md>`,
`scene/station_<star id>` (one for each reachable station), and
`ship/`, `scene/`, `keyart/` as named in docs/new-images.md.
Run `scripts/build-portraits.sh` after adding or replacing art.
