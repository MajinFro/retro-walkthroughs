---
name: ra-route-planner
description: Stages 6 & 7 of the walkthrough pipeline. Builds the verified knowledge graph (06_graph.json) and achievement roadmap (07_roadmap.json), generating Mermaid flowcharts from verified data.
---

# Stages 6 & 7 — Route Planner & Knowledge Graph Builder

**Purpose:** Construct the authoritative game progression graph and optimal 100% RetroAchievements completion roadmap.
**Rule:** You may NOT invent progression nodes, boss connections, or route shortcuts. Every node and edge in the graph must link to usable verified fact IDs (`fact_ids`).

## Step 0: Verification cleanup (folded in from Stage 5)

The coordinator no longer runs a separate Stage 5 agent when `rw:verify` passes (exit 0); this stage does that cleanup first, in the same context, because the graph's area labels and `05_aliases.json` are one job:
0. **Read `content/research/<gameId>/06_plan_digest.md` first** (written automatically by `rw:verify`, or refresh at any time via `npm run rw:plan-prep -- <id>`). It pre-computes `possible_conflicts` with verbatim quotes, candidate location alias clusters, all achievements with supporting facts (and keyword-matched candidate facts for unsupported achievements), canonical locations in source progression order, missables/PONRs, and lockout signals from `ra-comments.txt` — saving dozens of `Grep`/`Read` calls on `05_verified.json`. Then run `npm run rw:aliases -- <id>`. It finds version-comparison tables in the sources (a header row such as `FC | NES | GBC | Switch`), picks the version whose names the achievements use, and merges each row into `05_aliases.json` (e.g. `Midenhall: Roresia, Lorasia`). Read its summary and skip lines; then add by hand only what it could not cover. Do the hand work in one pass: read the digest's alias clusters, write all aliases to `05_aliases.json` in a single edit, and run `rw:verify` once at the end (2403: this stage took 47% of the game's active time, much of it in repeated alias edits and re-runs). `rw:plan` warns when an area sits in a chapter other than the one that holds its achievements; fix those in the same pass.
1. Follow sections 2–4 of the `ra-fact-verifier` skill: extend `05_aliases.json` for naming differences between sources (areas, bosses, items, spellings), add `05_corroborations.jsonl` entries where the same fact is filed differently, and triage `possible_conflicts` in `05_verified.json` into `05_resolutions.json`. Re-run `npm run rw:verify -- <id>` (must still exit 0).
2. If `rw:verify` lists achievements with no supporting fact, look for a source before giving up. First check whether the guides already cover it under another name: RA titles rarely match in-game names ("Thrower" was the Slingshot in StarTropics II), so search the chunks and facts for the nouns in the achievement's **description**, and for the enemy, item or place it describes. When the facts are already there, add the achievement id to those facts' `achievement_ids` and an alias in `05_aliases.json`. Only then search the collected chunks (`npm run rw:chunks -- <id> --grep "<term>"`), then the web (RA forum topic, wikis, achievement guides) with the `ra-source-collector` tools (`rw:browse`, `rw:collect`), and extract any new source (`rw:chunk`, `rw:extract`, `rw:verify`). Only when that finds nothing, mark them `unverifiable_achievement_ids` and report them to the coordinator, so the user is asked once.
A real conflict (`rw:verify` exit 2) still goes to a separate Stage 5 agent before this stage.

## Stage 6: Knowledge Graph (`06_graph.json`)

Construct `content/research/<gameId>/06_graph.json`.

### Graph Structure
```json
{
  "nodes": [
    {
      "id": "Narshe",
      "label": "Narshe Mining Town",
      "kind": "area",
      "fact_ids": ["gf1-10-1"]
    },
    {
      "id": "Whelk",
      "label": "Whelk (Ymir)",
      "kind": "boss",
      "fact_ids": ["gf1-15-2", "neo1-12-1"]
    },
    {
      "id": "Ach_1234",
      "label": "First Steps",
      "kind": "achievement",
      "achievement_id": 1234
    }
  ],
  "edges": [
    {
      "from": "Narshe",
      "to": "Whelk",
      "kind": "leads_to",
      "label": "Mines B2",
      "fact_ids": ["gf1-15-1"]
    },
    {
      "from": "Whelk",
      "to": "Ach_1234",
      "kind": "unlocks",
      "fact_ids": ["gf1-15-3"]
    }
  ]
}
```

- **Node kinds:** `area`, `boss`, `npc`, `item`, `key_item`, `quest`, `achievement`, `missable`, `ponr`, `save_point`
- **Edge kinds:** `leads_to`, `requires`, `unlocks`, `contains`, `missable_before`
- **Validation rule:** Every node (except achievement nodes) and every edge must cite usable fact IDs from `05_verified.json`.

---

## Stage 7: Achievement Roadmap (`07_roadmap.json`)

Construct `content/research/<gameId>/07_roadmap.json`.

### Roadmap Structure
```json
{
  "format": "prose",
  "true_100_criteria": {
    "genre": "Turn-Based RPG",
    "categories": [
      {
        "name": "Dungeon Chests & Hidden Items",
        "description": "Every treasure chest opened and hidden ground tile collected across all dungeons.",
        "tracked_per_chapter": true
      },
      {
        "name": "Sidequests & Superbosses",
        "description": "Complete all optional dungeons, mini-games, and superboss encounters.",
        "tracked_per_chapter": true
      },
      {
        "name": "Collectibles & Companions",
        "description": "Recruit and max all optional summons, pets, capsule monsters, or ultimate weapons.",
        "tracked_per_chapter": true
      }
    ],
    "chapter_checkpoints": ["chests", "collectibles", "sidequests"]
  },
  "playthroughs": 1,
  "playthrough_notes": "100% completion requires a single comprehensive playthrough with no missed missables.",
  "settings_notes": "Hardcore Mode enabled. Normal difficulty or higher required for Achievement 5678.",
  "fact_ids": ["gf1-5-1", "ra-comments-1-1"],
  "counter_totals": { "Dungeon Chests": 142, "Capsule Monsters": 7 },
  "missables": [
    {
      "achievement_id": 1234,
      "label": "Water Scroll in Cave",
      "deadline": "Before boarding the airship at the end of Chapter 2",
      "chapter": 2,
      "fact_ids": ["gf1-45-3"]
    }
  ],
  "ponr": [
    {
      "label": "Floating Continent",
      "chapter": 6,
      "warning": "Boarding the Blackjack locks out all World of Balance sidequests and chests.",
      "fact_ids": ["gf1-180-1"]
    }
  ],
  "challenges": [
    { "achievement_id": 1236, "chapter": 2, "starts_at": "Bash", "restriction": "do not move from where you get control until Bash is defeated", "fact_ids": ["checklist-enemies-3-2"] }
  ],
  "chapters": [
    {
      "n": 1,
      "title": "Escape from Narshe",
      "areas": ["Narshe", "Narshe_Mines", "Whelk"],
      "achievement_ids": [1234, 1235],
      "fact_ids": ["gf1-10-1", "gf1-15-1", "gf1-15-2"],
      "counters": { "Dungeon Chests": 14, "Capsule Monsters": 1 },
      "notes": "Ensure player does not attack Whelk while in shell.",
      "undocumented": ["Whelk's attack pattern"]
    }
  ],
  "unverifiable_achievement_ids": [],
  "open_questions": [
    { "question": "Do Tonight's Match-up codes disqualify the V.Hard achievements?", "guidance": "No source says. Play the V.Hard run with no codes; use codes only in chapter 7's Normal games.", "chapters": [2, 3, 4, 5, 6] }
  ]
}
```

### Strict Requirements
1. **Game Format Specification:** Set `"format"` to `"command_steps"` for text/menu-driven adventure games (e.g. Princess Tomato, Shadowgate, Deja Vu, Snatcher) or `"prose"` for standard RPGs, action, and platformers.
2. **True 100% Completion Criteria (`true_100_criteria`):**
   Explicitly define what constitutes True 100% in-game completion for this specific game. Inspect the GameFAQs 100% FAQs and genre standards:
   - **RPGs:** All dungeon treasure chests, hidden ground items, all sidequests, all optional bosses, ultimate equipment, and collectible evolutions.
   - **Action-Adventure / Metroidvania:** 100% map tiles, all health/energy tanks, all missile/item expansions, all heart pieces.
   - **Platformers:** All secret exits, bonus levels, all K-O-N-G/Yoshi coins, max completion percentage (e.g. 101% / 96 exits).
   - Specify `chapter_checkpoints` so the writer includes a numerical cumulative tracking checkpoint at the end of every chapter.
3. **Challenge-run chapters:** when a playthrough (or part of one) must not open optional chests, change class, etc., set `"no_optional_chests": true` on each of its chapters in `07_roadmap.json`. `rw:qa` then warns if the chapter has a TAKE table or tells the player to open chests (Final Fantasy 1449 shipped three critical lockouts of this kind). When achievements need separate runs, plan them as separate `playthroughs` from a new game, the True 100% run first and the challenge run second, rather than a reload of one master save.
4. **Playthrough & Mutual Exclusion Audit:** Must audit `ra-comments` and guide notes for mutually exclusive achievements or item locks. If an achievement locks out another (e.g. buying juices prevents receiving an item later), you MUST account for multiple playthroughs or chapter password replays in `playthroughs` and `playthrough_notes`.
5. **Granular Graph Nodes:** Do NOT collapse entire multi-floor dungeons into a single artificial area node. Dungeons must have distinct milestone nodes or clear floor-by-floor specifications in chapter notes.
6. **100% Achievement Placement:** Every single RetroAchievement from `01_achievements.json` MUST be assigned to exactly ONE chapter in `chapters[].achievement_ids`. No duplicates, no dropped achievements.
7. **Sequential Numbering:** Roadmap chapters carry an internal number `1..N` in chronological story order. Do not start a `title` with "Chapter N". When the game has its own numbered chapters (the achievements, guides and in-game screens say "Chapter 3"), set `game_chapter` on every roadmap chapter that holds one: the assembler then headlines the game's number ("Chapter 3: Egypt"), not the internal one, and a game chapter split over several roadmap chapters is headed "Chapter 4, Part 2". Writers and players only ever see the game's numbers, so never rely on the internal one in prose.
8. **Missables Coverage:** Any achievement flagged as `missable` by RetroAchievements must appear in `missables[]` with explicit deadline and warning facts.
9. **Point of No Return (PONR):** Document all irreversible world state transitions based strictly on source evidence.
9a. **Restriction achievements (`challenges`):** For every achievement with a condition the player must keep from some moment on ("without moving", "without taking damage", "in one session", "within 10 seconds", "with only X in the party"), add an entry to `challenges[]`: the chapter that places it, `starts_at` (the phrase the chapter will use for the moment the condition starts: usually the boss's or place's name as the guides spell it, or the event that starts it), the `restriction` in plain words (including what the player must already be doing at that moment), and the facts. The packet tells the writer to warn before that moment and to give only instructions that obey the restriction from its first second; `rw:qa` errors when no warning naming the achievement comes before the first line that mentions `starts_at`. When the start is unclear (does the session start at the fight or at the password screen?), take the earliest possible moment and add an `open_questions` entry. In 980 the "without moving" step for Bash told the player to stand in the room's center, and the one-session Staff warning came after the Slasher fight that starts the session; only the Stage 9 review caught them.
10. **Checkpoint counters:** For every countable `true_100_criteria` category (hidden boxes, chests, heart pieces…), put its total in `counter_totals` and each chapter's share in `chapters[].counters`; the shares must add up to the total. The packet then gives each writer exact running totals ("Hidden Boxes: 12 / 39"), achievements and points included, and `rw:qa` rejects checkpoints with other numbers. Writers never count by hand. When the guides number a category's items ("Gold Skulltula [012]", "Piece of Heart #5"), also list each chapter's numbers in `chapters[].collectibles` (e.g. `{"Gold Skulltulas": [8, 9, 10]}`, one list per numbered counter, as many numbers as that chapter's counter, each number in one chapter only; `rw:plan` checks this). The packet then tells each writer which numbers are new in its chapter, and `rw:qa` warns when a chapter routes to another chapter's number. In 10113 five chapters sent the player after Skulltulas and hearts that earlier chapters had already collected; only the Stage 9 review caught it.
11. **Area labels match fact locations:** Packets pull facts whose `location` matches a chapter area's label (through `05_aliases.json`). Label area nodes with the location name the guides use ("Coal Mines", not "Moleville Mines Expedition"), and add aliases for the variants. Never add a one-word generic alias ("Cave", "Tunnel", "Ruins", "Castle") unless the game has exactly one such place: it pulls every fact with that location into one area and inflates corroboration; `rw:plan` warns about them. `rw:plan` warns about every area label that matches no fact location and lists similar location names; fix every one before writing, or that chapter's writer gets a thin packet.
12. **Achievement placement:** `rw:plan` warns when an achievement's supporting facts are all located in another chapter's areas. Check each warning: move the achievement, or keep it when the sources say it is earned later (for example, an item bought early but used later).
13. **Conditional choices:** Wherever the route takes two rewards that may exclude each other (two weapons offered by different NPCs, two branches, a reward that depends on what you already carry) or relies on an NPC offering something after an earlier event, find a passage confirming the later step still happens in that order. Game scripts and dialogue dumps are the best evidence, because they show conditional offers ("you don't have a weapon? take this"): grep for the NPC and item (`npm run rw:chunks -- <id> --grep "<name>"`) and read the surrounding chunk. If nothing confirms the order, plan the route the sources do support, list the doubtful step as a missable, and say why in the chapter `notes`. In StarTropics II the route took Jack's dagger and then Cleopatra's, but the game script showed Cleopatra only offers hers when Mike has no dagger. Only the Stage 9 review caught that.
13a. **Finite resources:** Before ordering a playthrough, list everything it has a fixed supply of that achievements use up: opponents to eliminate, the only Expert or boss of a kind, lives, continues, one-time items, unclaimed territories or cards. For each one, write which achievements consume it and which need it still to exist (an achievement for being attacked by an Expert needs that Expert alive; "eliminate two players in one turn" needs two players left to eliminate). Order the chapters so no achievement uses up a resource another still needs, and put the limit in the consuming chapter's `notes` and as a `missables[]` entry with the deadline ("eliminate no more than two computers singly before Two Down"). In 4415 Risk the route had five computer opponents and nothing stopped the player eliminating them one by one, which makes Two Down impossible, and nothing kept the only Expert alive until Hold the Line popped. Only the Stage 9 review caught them, as a critical and a major issue.
14. **Reloaded saves:** When later chapters load a save made earlier (ending runs, branch replays), the chapter that makes the save must list in its `notes` everything those later chapters need from it: key items, keys, gold, levels, and the achievements still left to earn after it. Walk each reloading chapter's route and check every requirement against that list. In 1471 the master save never required a Magic Key, though two ending runs reloaded it and needed one for Gwaelin's door; only the Stage 9 review caught that.
15. **Return trips and boss placement:** A place partly locked behind a later key, spell or item (a Silver Door, a jail cell, a sealed room) must appear again in the `areas` of an existing chapter where the player has that key (the chapter that gets it, or a later one that passes nearby), so its contents reach a writer. Never create a chapter just for a return trip: in 91470 a no-achievement "Silver Doors" chapter cost a writing call and a blind reader marked it down. Otherwise the early chapter's writer drops them as unreachable and no later chapter covers them. Put every boss node in the `areas` of the chapter where it is fought, or link it to one of that chapter's areas, so the Boss Index can name its chapter. `rw:plan` warns about both: "return trip: …" and "boss node(s) are not in a chapter's areas". In 91470 (a Dragon Quest II re-run) Leftwyne's lottery and Midenhall's Golden Key room were never written, and six bosses showed "—" in the Boss Index. A blind reader preferred the older version for exactly that.
16. **Open questions:** Every rule the route depends on that no source settles (do in-game codes, passwords, a difficulty setting or a second controller void an achievement? does a count run per game or in total?) goes in `open_questions` with the safe-play `guidance` the route follows and the `chapters` it affects (omit `chapters` for all). Each affected packet lists them, and writers must call them unconfirmed and never recommend the risky option. Writing them only in chapter `notes` is not enough: in 593 a writer still recommended a power-up code on the V.Hard run. The `guidance` may name only options, bets, items and places a fact describes. When no source says which option works, say so and tell the player how to try the candidates the sources do describe. Never write "the other X" as if the sources had listed them. Writers copy the guidance word for word: in 23456 the planner wrote "try the other trio the table offers", no source describes any trio bet, and both the overview and the roulette chapter repeated it.
16a. **Game rules (`game_rules`):** Every rule that limits what the player may do across chapters (a forced trade-in at 5 cards, a once-per-turn bonus, a lives or continues limit, a timer that keeps running) goes in `game_rules` as `{ "rule": "<one sentence>", "fact_ids": [...], "chapters": [...] }` (omit `chapters` for all). Each affected packet lists the rule with its facts, so a chapter cannot advise something it rules out; `rw:plan` checks the fact ids. In 4415 Risk the War Bonds chapter said to "hold your set until the eighth set", which the forced trade at 5 cards makes impossible, because the forced-trade fact sat only in another chapter's packet.
17. **Route-step disagreements:** `rw:verify` lists guides that give a different step count for the same stretch as possible conflicts keyed `route steps: <place>`. These are real contradictions, not naming variants: do not "resolve" them by accepting one guide. Leave the facts as they are; each packet then shows both values and the writer must give both in the step. Only reject a fact in `05_resolutions.json` when you can show from the sources that it describes a different stretch.
18. **The achievement text decides the route.** When an achievement's description names where something comes from ("Obtain the Dagger from the Jack of All Trades"), the route must do exactly that. RA comments that say another way "also worked", or a guide that suggests a shortcut, are an `open_questions` entry with the safe route as the guidance, never a reason to skip the named source. In a 1984 re-run the planner routed around Jack's dagger on the strength of two comments, and the guide told the player to choose No on the trade that the achievement requires.
18a. **Undocumented details (`chapters[].undocumented`).** When a chapter needs something no fact gives (where a counted secret room is, the order to take them, a boss's attack pattern, a stage's layout), list it in that chapter's `undocumented` as one short phrase ("positions and order of Beach Stage 1's 3 secret rooms", "LeSheets's attack pattern"). The packet tells the writer to say so in one sentence and never build a table, a "room 1 of 3" sequence or a tactic for it. A count in `counters` with no locations is the usual case. In 332 the writer invented a LeSheets tactic and built per-room tables of "Unable to verify" rows; only the Stage 9 review caught them.
19. **No internal labels in reader text.** `playthrough_notes`, chapter `notes` and `warning` strings are printed in the guide. Write "a commenter" or the guide author's name, never `ra-comments-1-2`, `gf2` or "Gamefaqs 2"; ids belong in `fact_ids` or `[[ ]]` citations only. `rw:qa` fails the run on a label in `playthrough_notes`.

---

## Validation Gate

Run the automated validator:
```powershell
npm run rw:plan -- <gameId>
```
This script validates node/edge relationships, chapter completeness, achievement placement, and automatically generates `06_graph.md` with:
- Global game progression flowchart (`flowchart TD`)
- Achievement dependency graph (`flowchart LR`)
- Per-chapter routing diagrams

If `rw:plan` reports any errors, fix `06_graph.json` or `07_roadmap.json` until it passes with exit code 0. Then resolve its area-label and placement warnings (requirements 10 and 11) before Stage 8.
