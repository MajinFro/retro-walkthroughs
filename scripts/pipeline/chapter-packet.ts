/**
 * Stage 8 support - build a self-contained "writer packet" for one chapter.
 *
 *   npx tsx scripts/pipeline/chapter-packet.ts <gameId> <chapterN|overview>
 *
 * The packet contains ONLY:
 *   - the roadmap entry for the chapter (achievements, missables, PONRs)
 *   - the usable facts relevant to the chapter (with status + verbatim quotes)
 *   - the full source passages those facts came from (+ neighbouring chunks)
 * The writer must not use anything outside the packet.
 */
import path from "node:path";
import { chapterLabel, chapterMaps, chapterMermaid, gameMaps, chapterTitle, checkpointTotals, duplicateMap, gameRulesFor, packetFactIds, sourceUrl, type Graph, type Roadmap } from "./graph.ts";
import {
  type AchievementsFile,
  type Chunk,
  type SourceEntry,
  type VerifiedFact,
  canon,
  chapterFile,
  gameIdArg,
  loadAliases,
  loadChunks,
  paths,
  readJson,
  requireFile,
  writeText,
  readUsedSources,
} from "./lib.ts";

// 80k cut the first writing call ~18% on Spyro, but 4/4 test chapters then needed a repair call
// (vs 6/13 at 160k), so it saved nothing overall. RW_PASSAGE_CHARS overrides.
const MAX_PASSAGE_CHARS = Number(process.env.RW_PASSAGE_CHARS) || 160_000;
const OVERVIEW_PASSAGE_CHARS = 40_000;

const id = gameIdArg();
const which = process.argv[3];
if (!which) {
  console.error("Usage: chapter-packet.ts <gameId> <chapterN|overview>");
  process.exit(1);
}
const P = paths(id);
for (const [f, h] of [[P.verified, "rw:verify"], [P.graph, "route planner"], [P.roadmap, "route planner"]] as const) requireFile(f, h);

const ach = readJson<AchievementsFile>(P.achievements);
const verified = readJson<{ facts: VerifiedFact[]; coverage: Record<string, any>; possible_conflicts?: { key: string; facts: { id: string; value: string; sources: string[] }[] }[] }>(P.verified);
const graph = readJson<Graph>(P.graph);
const roadmap = readJson<Roadmap>(P.roadmap);
const chunks = loadChunks(P.chunks);
const aliases = loadAliases(P.aliases);
const sources = readUsedSources(P.sourcesManifest);
const usable = verified.facts.filter((f) => ["verified", "single_source", "resolved"].includes(f.status));
const factById = new Map(usable.map((f) => [f.id, f]));
const achById = new Map(ach.achievements.map((a) => [a.id, a]));
const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));
const badge = (s: string) => (s === "verified" ? "✅" : s === "resolved" ? "✔" : "🟡");

const packetIds = packetFactIds(roadmap, graph, usable, (s) => canon(aliases, s), duplicateMap(verified.facts), aliases, ach.title);
const factIds = new Set<string>();
// Questions no source answers: the writer must call them unconfirmed and follow the safe guidance,
// never recommend the risky option (593: a chapter told players to use a power-up code on the V.Hard run).
const openQuestions = (n: number | null): string[] => {
  const qs = (roadmap.open_questions ?? []).filter((q) => n === null || !q.chapters?.length || q.chapters.includes(n));
  if (!qs.length) return [];
  return [
    "## ❓ Open questions (no collected source answers these)", "",
    "Say each one is unconfirmed where it matters, follow its guidance, and never recommend the option it warns against (not even as a tip or a fallback).", "",
    ...qs.map((q) => `- **${q.question}** — ${q.guidance}`), "",
  ];
};
// Game-wide rules every step must obey (4415: "hold your set until the eighth set" ignored the forced trade at 5 cards).
const gameRules = (n: number | null): string[] => {
  const rs = gameRulesFor(roadmap, n);
  if (!rs.length) return [];
  return [
    "## 📜 Game rules (every instruction in this chapter must obey these; never advise something they rule out)", "",
    ...rs.map((r) => `- ${r.rule} [${r.fact_ids.join(", ")}]`), "",
  ];
};

const lines: string[] = [];
let title: string;
let outName: string;
let chapterAch: number[] = [];

if (which === "overview") {
  title = `${ach.title} — Overview packet`;
  outName = "00_overview.md";
  packetIds.overview.forEach((f) => factIds.add(f));
  lines.push(
    `# ${title}`, "",
    "Write `08_chapters/00_overview.md`: **Game Overview** (premise, controls/mechanics a first-timer needs, how RetroAchievements/hardcore applies) and a plain-language explanation of the 100% plan.",
    "The assembler auto-generates the roadmap tables, missables summary, PONR summary, Mermaid diagrams and checklists — do NOT duplicate those.", "",
    "## Game", "",
    `- Title: ${ach.title}`, `- Console: ${ach.console}`, `- Developer: ${ach.developer ?? "?"}`, `- Publisher: ${ach.publisher ?? "?"}`, `- Genre: ${ach.genre ?? "?"}`, `- Released: ${ach.released ?? "?"}`,
    `- Achievements: ${ach.achievements.length} (${ach.achievements.reduce((s, a) => s + a.points, 0)} points)`, "",
    "## Roadmap (authoritative)", "",
    `- Playthroughs required: **${roadmap.playthroughs}** — ${roadmap.playthrough_notes}`,
    roadmap.settings_notes ? `- Settings: ${roadmap.settings_notes}` : "",
    ...roadmap.chapters.map((c) => `- ${chapterLabel(c, roadmap.chapters)}: ${chapterTitle(c)} (${c.achievement_ids.length} achievements)`), "",
    "Refer to chapters only by these names (\"Chapter 3\" is the game's own chapter 3), never by a position in this list.", "",
    ...gameRules(null),
    ...openQuestions(null),
  );
  const maps = gameMaps(sources, graph, roadmap, aliases);
  if (maps.length)
    lines.push(
      "## Whole-game maps (link EACH one in the overview, e.g. under a \"Map and getting around\" heading; no chapter links them, and `rw:qa` checks every URL)", "",
      ...maps.map((s) => `- 🗺️ **Map:** [View ${s.title}${s.author ? ` by ${s.author}` : ""}](${sourceUrl(s)})`), "",
    );
} else {
  const n = Number(which);
  const ch = roadmap.chapters.find((c) => c.n === n);
  if (!ch) {
    console.error(`Chapter ${which} not in roadmap (1..${roadmap.chapters.length})`);
    process.exit(1);
  }
  title = `${chapterLabel(ch, roadmap.chapters)}: ${chapterTitle(ch)}`;
  outName = chapterFile(ch.n);
  chapterAch = ch.achievement_ids;
  // roadmap facts, achievement facts, graph area + neighbour facts, location matches, missables/PONRs,
  // and unlocated facts that follow their chunk (packetFactIds in graph.ts)
  packetIds.chapters.get(n)!.forEach((f) => factIds.add(f));
  const missables = roadmap.missables.filter((m) => m.chapter === n);
  const ponrs = roadmap.ponr.filter((p) => p.chapter === n);

  const prev = roadmap.chapters.find((c) => c.n === n - 1);
  const next = roadmap.chapters.find((c) => c.n === n + 1);
  lines.push(
    `# Writer packet — ${title}`, "",
    `Write \`08_chapters/${outName}\`. Previous chapter: ${prev ? `${chapterLabel(prev, roadmap.chapters)}: ${chapterTitle(prev)}` : "(start of game)"}. Next chapter: ${next ? `${chapterLabel(next, roadmap.chapters)}: ${chapterTitle(next)}` : "(end of game)"}.`,
    ch.notes ? `Planner notes: ${ch.notes}` : "", "",
    "## Areas in this chapter (in order)", "",
    ...ch.areas.map((a) => `- \`${a}\` — ${nodeById.get(a)?.label ?? a}`), "",
    "## Achievements to place in this chapter (each EXACTLY once as `[ACHIEVEMENT:<id>]`)", "",
    ...chapterAch.map((aid) => {
      const a = achById.get(aid)!;
      const cov = verified.coverage[aid];
      const support = cov?.facts?.length ? `supporting facts: ${cov.facts.join(", ")}` : "**NO supporting facts → write \"Unable to verify from collected sources.\" for the method**";
      return `- **${aid}** — ${a.title} (${a.points} pts${a.type ? `, ${a.type}` : ""}): ${a.description}  \n  ${support}`;
    }), "",
  );
  lines.push(...gameRules(n), ...openQuestions(n));
  // details no source gives: one plain sentence each, never a table, an "N of M" sequence or a tactic
  // (332: an invented LeSheets tactic and per-room tables of "Unable to verify" rows reached the review)
  if (ch.undocumented?.length)
    lines.push(
      "## 🚫 Not documented in any collected source", "",
      "For each item, write ONE plain sentence where the player needs it saying the sources do not give it (plus any search advice the open questions give). Never build a table, a numbered or \"1 of 3\" sequence, a route order or a fight tactic for it, and never fill it in from general game knowledge.", "",
      ...ch.undocumented.map((u) => `- ${u}`), "",
    );
  if (missables.length) lines.push("## ⚠ Missables in this chapter (each needs a `> [!WARNING]` BEFORE the point it can be missed)", "", ...missables.map((m) => `- ${m.label}${m.achievement_id ? ` (achievement ${m.achievement_id})` : ""} — deadline: ${m.deadline} [${m.fact_ids.join(", ")}]`), "");
  const challenges = (roadmap.challenges ?? []).filter((c) => (c.starts_chapter ?? c.chapter) === n || c.chapter === n);
  if (challenges.length)
    lines.push(
      "## ⏱ Restriction achievements (where one starts in this chapter: a `> [!WARNING]` naming the achievement by title or id BEFORE the first step of its start; `rw:qa` checks the order)", "",
      "From that start the player must already be obeying the restriction: give only instructions that obey it from the first moment (never \"walk to the center\" for a no-moving challenge; say \"stay where you get control\").", "",
      ...challenges.map((c) => {
        const from = c.starts_chapter ?? c.chapter;
        const where = from === n ? (c.chapter === n ? "starts and is earned in this chapter" : "starts in this chapter, earned in a later one: warn here, keep the restriction to the chapter's end") : "started in an earlier chapter: remind the player it is still running";
        return `- **${c.achievement_id}** ${achById.get(c.achievement_id)?.title ?? ""} (${where}) — starts at: **${c.starts_at}**; restriction: ${c.restriction} [${c.fact_ids.join(", ")}]`;
      }), "",
    );
  if (ponrs.length) lines.push("## ⛔ Points of no return in this chapter (each needs a `> [!CAUTION]` containing the words \"Point of No Return\"; write no others)", "", ...ponrs.map((p) => `- ${p.label}: ${p.warning} [${p.fact_ids.join(", ")}]`), "");
  else lines.push("## ⛔ Points of no return in this chapter", "", "None. Do not write any \"Point of No Return\" callout. To remind the player to finish an area before moving on, use a `> [!TIP]` (\"Before you leave …\").", "");
  const maps = chapterMaps(sources, graph, ch, aliases, roadmap.chapters);
  if (maps.length)
    lines.push(
      "## Visual maps for this chapter (link EACH one directly under the heading of the area it shows; `rw:qa` checks every URL)", "",
      ...maps.map((s) => `- 🗺️ **Map:** [View ${s.title}${s.author ? ` by ${s.author}` : ""}](${sourceUrl(s)})`), "",
    );
  const mm = chapterMermaid(graph, ch.areas);
  if (mm) lines.push("## Route diagram (inserted automatically where you write `[MERMAID]`)", "", "```mermaid", mm, "```", "");
  const t = checkpointTotals(roadmap, n, ach.achievements);
  lines.push(
    "## Cumulative checkpoint totals (use EXACTLY these numbers in this chapter's `> [!IMPORTANT]` checkpoint; never write notes about other chapters' files)", "",
    `- RetroAchievements Unlocked: ${t.achievements} / ${t.achievements_total} (${t.points} / ${t.points_total} points)`,
    ...t.counters.map((c) => `- ${c.name}: ${c.done} / ${c.total}`), "",
  );
  const numbered = Object.entries(ch.collectibles ?? {}).filter(([, nums]) => nums.length);
  const elsewhere = roadmap.chapters.some((c) => c.n !== n && Object.keys(c.collectibles ?? {}).length);
  if (numbered.length || elsewhere)
    lines.push(
      "## Numbered collectibles collected in THIS chapter (the guides' numbering)", "",
      ...(numbered.length ? numbered.map(([k, nums]) => `- ${k}: ${nums.map((x) => `#${x}`).join(", ")}`) : ["- none"]),
      "",
      "Route the player to these numbers only. Every other number belongs to another chapter: never send the player after it again; at most say which chapter collects it. `rw:qa` checks this.", "",
    );
}

// ---------------------------------------------------------------------------
// Facts
// ---------------------------------------------------------------------------
const facts = [...factIds].map((f) => factById.get(f)).filter(Boolean) as VerifiedFact[];
facts.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

// ---------------------------------------------------------------------------
// Source passages (the detail-preserving part) — chosen first, so fact lines can point to them
// ---------------------------------------------------------------------------
// Identify the primary walkthrough (same rule as extract-facts.ts: "primary": true, else largest guide).
// Essential passages: all cited chunks from the primary guide, checklists, ra-guide/ra-comments, any chunk with
// an ASCII map, and any secondary-guide chunk that backs a fact not already present in the primary guide.
// Secondary-guide chunks whose facts are all already corroborated by the primary guide (and have no ASCII map)
// already have their verbatim quotes inline in "Usable facts" above, and secondary neighbour chunks often bleed
// into adjacent chapters; skipping those redundant raw chunks cuts packet size ~25-40% without losing any fact.
// Set RW_FULL_PASSAGES=1 to include all secondary chunks and neighbours up to the cap.
const guides = sources.filter((s) => s.kind === "guide");
const primaryGuide = (guides.find((s) => (s as SourceEntry & { primary?: boolean }).primary) ?? [...guides].sort((a, b) => (b.chars ?? 0) - (a.chars ?? 0))[0])?.id;
const sourceById = new Map(sources.map((s) => [s.id, s]));
const fullPassages = process.env.RW_FULL_PASSAGES === "1";

const primary = new Set<string>();
const uniqueSecondaryChunks = new Set<string>();
for (const f of facts) {
  const backedByPrimary = Boolean(primaryGuide && f.sources.includes(primaryGuide));
  for (const e of f.evidence) {
    primary.add(e.chunk_id);
    if (!backedByPrimary || f.type === "boss" || f.type === "missable" || f.type === "ponr") {
      uniqueSecondaryChunks.add(e.chunk_id);
    }
  }
}
const isEssentialChunk = (c: Chunk): boolean => {
  if (fullPassages || !primaryGuide) return true;
  if (c.source_id === primaryGuide || c.has_ascii_map) return true;
  const s = sourceById.get(c.source_id);
  if (s?.kind === "checklist" || /^checklist/i.test(c.source_id) || c.source_id === "ra-guide" || c.source_id === "ra-comments") return true;
  return uniqueSecondaryChunks.has(c.chunk_id);
};
const neighbours = new Set<string>();
for (const cid of primary) {
  const c = chunks.get(cid);
  if (!c) continue;
  // Context neighbours are only pulled for the primary guide (unless RW_FULL_PASSAGES=1) so secondary guides
  // do not bleed adjacent chapters' collectibles into this chapter's packet.
  if (!fullPassages && primaryGuide && c.source_id !== primaryGuide) continue;
  if (c.prev && !primary.has(c.prev)) neighbours.add(c.prev);
  if (c.next && !primary.has(c.next)) neighbours.add(c.next);
}
const srcRank = (c: Chunk) => (c.has_ascii_map ? 0 : c.source_id === primaryGuide ? 1 : 2);
const priorityOrder = (a: Chunk, b: Chunk) => srcRank(a) - srcRank(b) || a.source_id.localeCompare(b.source_id) || a.n - b.n;
const order = (a: Chunk, b: Chunk) => a.source_id.localeCompare(b.source_id) || a.n - b.n;
const allPrim = [...primary].map((c) => chunks.get(c)).filter(Boolean) as Chunk[];
const prim = allPrim.filter(isEssentialChunk);
const skippedRedundant = allPrim.length - prim.length;
const neigh = [...neighbours].map((c) => chunks.get(c)).filter(Boolean) as Chunk[];
// the overview is a ~2,000-word summary (the assembler builds its tables), so it gets far fewer passages
const passageCap = which === "overview" ? Math.min(MAX_PASSAGE_CHARS, OVERVIEW_PASSAGE_CHARS) : MAX_PASSAGE_CHARS;
let budget = passageCap;
const chosen: { c: Chunk; neighbour: boolean }[] = [];
for (const c of prim.sort(priorityOrder)) if (budget - c.text.length > 0) { chosen.push({ c, neighbour: false }); budget -= c.text.length; }
for (const c of neigh.sort(priorityOrder)) if (budget - c.text.length > 0) { chosen.push({ c, neighbour: true }); budget -= c.text.length; }
const dropped = prim.length + neigh.length - chosen.length;
chosen.sort((a, b) => order(a.c, b.c));

// Route spines. Merging several guides into one room-by-room route is where directions went wrong (StarTropics II
// Gold Cave: gf3 numbers Rooms 1-13, and the writer shuffled in steps from gf1, gf2 and gf4, so Room 4 came twice).
// For each place with enough facts, the guide whose cited passages carry the most room/floor numbers is its spine:
// the route is written in that guide's order, and the others only add notes to a step.
const ROUTE_MARKERS = /\broom\s*#?\s*\d+\b|\bb?\d+f\b|\bfloor\s*\d+\b/gi;
if (which !== "overview") {
  const byPlace = new Map<string, VerifiedFact[]>();
  for (const f of facts) if (f.location) byPlace.set(canon(aliases, f.location), [...(byPlace.get(canon(aliases, f.location)) ?? []), f]);
  const spines: string[] = [];
  for (const fs of byPlace.values()) {
    if (fs.length < 4) continue;
    const score = new Map<string, { n: number; chunks: Set<string> }>();
    for (const f of fs)
      for (const e of f.evidence) {
        const c = chunks.get(e.chunk_id);
        if (!c || sourceById.get(c.source_id)?.kind !== "guide") continue;
        const sc = score.get(c.source_id) ?? { n: 0, chunks: new Set<string>() };
        if (!sc.chunks.has(c.chunk_id)) (sc.chunks.add(c.chunk_id), (sc.n += (c.text.match(ROUTE_MARKERS) ?? []).length));
        score.set(c.source_id, sc);
      }
    const ranked = [...score.entries()].sort((a, b) => b[1].n - a[1].n);
    if (!ranked.length || ranked[0][1].n < 6 || (ranked[1] && ranked[0][1].n < 1.5 * ranked[1][1].n)) continue;
    const src = sourceById.get(ranked[0][0]);
    spines.push(`- **${fs[0].location}**: ${src?.title ?? ranked[0][0]} (${ranked[0][0]}; passages ${[...ranked[0][1].chunks].sort().join(", ")})`);
  }
  if (spines.length)
    lines.push(
      "## 🧭 Route spines — write each of these places in ONE guide's order", "",
      "For each place below, the named guide numbers its rooms or floors and is the spine: write the route in that guide's order, using its room numbers and floor names, one numbered step per room. Another guide may only add a note to a step it matches (\"Another guide adds: …\"); it must never add, repeat or reorder steps, and never changes a direction or count. Do not invent floor or room headings the spine does not use. \"Spine\" and \"route plan\" are words for you only: in the chapter, say \"one guide\" or name the guide's author. Where guides disagree on a count or direction, give the spine's value and add the other in the same step (\"one guide says 6\").", "",
      ...spines, "",
    );
}

// Route-step disagreements (rw:verify): two guides give different counts for the same stretch. The packet shows
// both so the writer can never pick one silently.
{
  const here = new Set(facts.map((f) => f.id));
  const disputes = (verified.possible_conflicts ?? []).filter((c) => c.key.startsWith("route steps") && c.facts.some((x) => here.has(x.id)));
  if (disputes.length)
    lines.push(
      "## ⚠ Guides disagree on these route steps — show BOTH values in the step", "",
      "Write the value from the route spine (or the first listed when there is no spine) and name the other in the same step (\"6 down; one guide says 5\"), with a safe fallback the player can check on screen. Never state one as certain.", "",
      ...disputes.flatMap((c) => [`- **${c.key.replace("route steps: ", "")}**`, ...c.facts.map((x) => `  - \`${x.id}\` (${x.sources.join(",")}): ${x.value}`)]), "",
    );
}

// Opt-in (RW_PACKET_DEDUPE=1): a quote whose chunk is printed below is replaced by a pointer to it.
// Off by default: on Spyro it cut first writing calls 7-10%, but chapter 5 then used 11% fewer facts
// (308 vs 348; chapter 8 unchanged), and a 0.15M-token saving per game is not worth that risk.
const dedupe = process.env.RW_PACKET_DEDUPE === "1" && process.env.RW_PACKET_QUOTES !== "1";
const inPassages = new Set(dedupe ? chosen.map((x) => x.c.chunk_id) : []);
lines.push(`## Usable facts (${facts.length}) — cite as [[fact-id]]`, "", `Legend: ✅ verified (2+ sources) · ✔ conflict resolved · 🟡 single source${dedupe ? ". `evidence: gf1#9 ↓` = the supporting quote is in that source passage below." : ""}`, "");
for (const f of facts) {
  const ev = f.evidence.filter((e) => e.stance !== "contradicts").map((e) => (inPassages.has(e.chunk_id) ? `${e.chunk_id} ↓` : `${e.chunk_id}: "${e.quote}"`)).join(" | ");
  const extra = [f.location ? `@${f.location}` : "", f.requires?.length ? `requires: ${f.requires.join("; ")}` : "", f.achievement_ids?.length ? `ach: ${f.achievement_ids.join(",")}` : "", f.missable ? "MISSABLE" : ""].filter(Boolean).join(" · ");
  lines.push(`- ${badge(f.status)} **${f.id}** (${f.type}) ${f.text}${extra ? ` — ${extra}` : ""}  \n  evidence: ${ev}`);
}
lines.push("");

lines.push(
  `## Source passages (${chosen.length} chunks${dropped ? `, ${dropped} omitted for size — use \`npm run rw:chunks -- ${id} --id <chunk>\`` : ""})`, "",
  "Use these for detail (directions, chest contents, enemy names, boss patterns, ASCII maps). Every statement you take from a passage must cite a fact id; if no fact covers a detail you need, add a fact to `04_facts/` first (with a verbatim quote) and re-run `rw:verify`.", "",
);
for (const { c, neighbour } of chosen) {
  lines.push(`### ${c.chunk_id} — ${c.site}: ${c.source_title} — [${c.section}]${neighbour ? " (context neighbour)" : ""}${c.has_ascii_map ? " — contains ASCII map (copy verbatim if used)" : ""}`, "", "```text", c.text.replace(/```/g, "'''"), "```", "");
}

const out = path.join(P.packetsDir, outName);
writeText(out, lines.filter((l) => l !== undefined).join("\n"));
console.log(`Packet: ${title}`);
console.log(`  ${facts.length} facts, ${chosen.length} source chunks (${passageCap - budget} chars)${skippedRedundant ? `, ${skippedRedundant} redundant secondary chunk(s) omitted (quotes inline)` : ""}${dropped ? `, ${dropped} chunks omitted for size` : ""}`);
if (chapterAch.length) console.log(`  ${chapterAch.length} achievements to place`);
// thin packets mean the writer has nothing to route with (usually graph labels that match no fact location — fix 05_aliases.json)
if (which !== "overview" && facts.length < 40) console.log(`  ⚠ only ${facts.length} facts — check that the chapter's area labels match fact locations (npm run rw:plan -- ${id} lists unmatched areas)`);
console.log(`  -> ${path.relative(P.root, out)}`);
