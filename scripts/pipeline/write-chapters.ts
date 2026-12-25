/**
 * Stage 8 - Chapter writing by direct model calls (replaces one agent per chapter).
 *
 *   npx tsx scripts/pipeline/write-chapters.ts <gameId> [overview|N ...] [--force] [--fix] [--concurrency N] [--model sonnet]
 *
 * Default: every chapter file that does not exist yet (overview + 1..N). Name chapters to limit the run;
 * --force rewrites chapters that already exist.
 * --fix: runs rw:assemble + rw:qa, then revises every chapter with QA errors (with --warnings, also chapters
 *        that only have score-affecting warnings),
 *        plus, with --note "<finding>", the named chapters for a review finding QA cannot see;
 *        sending the current draft, its QA findings and the packet. Use it instead of fixing chapters by hand.
 *
 * Per chapter: build the packet (rw:packet), one model call with the ra-walkthrough-writer rules as the system
 * prompt and the packet as the message, deterministic checks on the reply, one repair call if a check fails,
 * then write 08_chapters/<NN>.md. After the run: rw:assemble + rw:qa.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chapterMermaid, checkpointTotals, duplicateMap, type Graph, type Roadmap, usableFactIds } from "./graph.ts";
import { type LlmRequest, type LlmResult, type Usage, addUsage, backendFor, defaultConcurrency, formatUsage, modelFor, parseJsonReply, runAll, skillText, unwrapMarkdown } from "./llm.ts";
import {
  ACH_RE,
  type AchievementsFile,
  CITE_RE,
  chunkCitation,
  malformedCites,
  remapCitation,
  type VerifiedFact,
  chapterFile,
  flag,
  gameIdArg,
  paths,
  readJson,
  guardFlags,
  readText,
  requireFile,
  writeText,
  saveStateAdvice,
  internalLabels,
  layoutProblems,
  routeCountMismatches,
  blankCiteRows,
  warningKind,
} from "./lib.ts";

const id = gameIdArg();
const P = paths(id);
for (const [f, h] of [[P.verified, "rw:verify"], [P.graph, "route planner"], [P.roadmap, "route planner"]] as const) requireFile(f, h);

const ach = readJson<AchievementsFile>(P.achievements);
const graph = readJson<Graph>(P.graph);
const roadmap = readJson<Roadmap>(P.roadmap);
const verified = readJson<{ facts: VerifiedFact[] }>(P.verified);
const usable = usableFactIds(verified.facts);
const dupOf = duplicateMap(verified.facts);

const run = (cmd: string) => spawnSync(cmd, { shell: true, encoding: "utf8", cwd: P.root });
const fileOf = (t: string) => (t === "overview" ? "00_overview.md" : chapterFile(Number(t)));
const all = ["overview", ...roadmap.chapters.map((c) => String(c.n))];

// ---------------------------------------------------------------------------
// Targets
// ---------------------------------------------------------------------------
guardFlags("fix", "force", "note", "model", "concurrency", "effort"); // before stray values look like chapter names
const named = process.argv.slice(3).filter((a, i, arr) => !a.startsWith("--") && !(arr[i - 1] ?? "").match(/^--(concurrency|model|effort|note)$/));
for (const t of named) if (!all.includes(t)) {
  console.error(`Unknown chapter "${t}" (use overview or 1..${roadmap.chapters.length})`);
  process.exit(1);
}
const fixMode = Boolean(flag("fix"));
const qaFindings = new Map<string, string[]>(); // target -> QA findings to address
// kinds of warning a --fix pass already tried per chapter. The key drops the quoted line, fact ids and numbers,
// which all change when the chapter is rewritten: "WARNING: ch#:#: no factual overlap with cited facts".
const fixTriedPath = path.join(P.dir, "_fix_tried.json");
const fixTried: Record<string, string[]> = fs.existsSync(fixTriedPath) ? readJson(fixTriedPath) : {};
const warningKey = (f: string) =>
  f.replace(/"[^"]*"?|“[^”]*”?|\([^)]*\)?/g, '""').replace(/\s+—.*$/, "").replace(/\d+/g, "#").trim();
let skippedWarnings = 0;
if (fixMode) {
  run(`npx tsx scripts/pipeline/assemble.ts ${id}`);
  run(`npx tsx scripts/pipeline/qa-check.ts ${id}`);
  const qa = readJson<{ errors: string[]; warnings: string[] }>(P.qa);
  // warnings that lower the score (see score.ts beginner_friendliness) are worth a revision too
  const scored = /directions check|spine step missing|internal source label|sparse|brief|checkpoint|checklist|word count|unusually low|mermaid|visual map|uncited|no factual overlap|save state|point of no return|before it is obtained|already earned|which the roadmap collects in/i;
  for (const [kind, list] of [["ERROR", qa.errors], ["WARNING", qa.warnings.filter((w) => scored.test(warningKind(w)))]] as const)
    for (const msg of list) {
      const m = msg.match(/^(overview|ch(\d+))\b/) ?? msg.match(/placed in (ch(\d+))|roadmap says (ch(\d+))/);
      const t = !m ? null : m[1] === "overview" ? "overview" : (m[2] ?? m[4] ?? null);
      if (t && all.includes(t)) qaFindings.set(t, [...(qaFindings.get(t) ?? []), `${kind}: ${msg}`]);
    }
  // A warning gets one revision attempt per chapter: retrying the same warnings rewrites whole chapters and
  // rarely clears them (1985: a second pass rewrote 5 chapters, 15 warnings -> 15). Errors always get revised;
  // --force retries warnings too.
  if (!flag("force"))
    for (const [t, list] of qaFindings) {
      const tried = new Set(fixTried[t] ?? []);
      const keep = list.filter((f) => !f.startsWith("WARNING:") || !tried.has(warningKey(f)));
      if (keep.length) qaFindings.set(t, keep);
      else qaFindings.delete(t);
      if (keep.length < list.length) skippedWarnings += list.length - keep.length;
    }
  // Chapters with only warnings are rewritten only with --warnings. In 91470 one stale citation triggered a pass
  // that rewrote 13 chapters (0.64M tokens, 14% of the run) for warnings, and blind readers saw no difference
  // against a run without it. A chapter that has an error still gets its warnings in the same call.
  if (!flag("warnings"))
    for (const [t, list] of qaFindings)
      // a route step the second-model check doubted is worth one revision even when the chapter has no error
      if (!list.some((f) => !f.startsWith("WARNING:") || /directions check|spine step missing/.test(f))) {
        skippedWarnings += list.length;
        qaFindings.delete(t);
      }
}
// --note "<review finding>": an adversarial-review finding QA cannot detect, applied to the named chapters
const note = flag("note");
if (note && fixMode) for (const t of named) qaFindings.set(t, [...(qaFindings.get(t) ?? []), `REVIEW: ${note}`]);
const targets = fixMode
  ? [...qaFindings.keys()].filter((t) => !named.length || named.includes(t))
  : (named.length ? named : all).filter((t) => flag("force") || named.length || !fs.existsSync(path.join(P.chaptersDir, fileOf(t))));

// ---------------------------------------------------------------------------
// Prompts
// ---------------------------------------------------------------------------
const HEADER = `You are the Stage 8 walkthrough writer of an evidence-first pipeline, running non-interactively.
You receive one writer packet (roadmap entry, usable facts with verbatim quotes, raw source passages) and reply with the finished chapter in Markdown, nothing else: no preamble, no notes to the orchestrator, no fence around the whole reply.
You cannot read files or run commands; everything you may use is in the packet. Cite only fact ids listed in the packet's "Usable facts".
Be exhaustive: route every area room by room and use every packet fact that belongs to this chapter (every chest, item, puzzle step, boss detail, shop, sidequest). A chapter is as long as its sources need; never summarize to save space, and never pad, merge rooms or repeat a room.
The reply is published as-is. Never mention packets, files, other chapters' drafts, or what you were or were not given. If a detail is missing, write "Unable to verify from collected sources."
Roadmap format for this game: ${roadmap.format ?? "prose"}.`;
const system = [HEADER, skillText("ra-walkthrough-writer", ["Workflow: Chapter by Chapter"])].join("\n\n");

function packet(t: string, inlineQuotes = false): string {
  // inlineQuotes: keep every fact's quote on its line (for facts-only packets, which drop the passages)
  const r = inlineQuotes
    ? spawnSync(`npx tsx scripts/pipeline/chapter-packet.ts ${id} ${t}`, { shell: true, encoding: "utf8", cwd: P.root, env: { ...process.env, RW_PACKET_QUOTES: "1" } })
    : run(`npx tsx scripts/pipeline/chapter-packet.ts ${id} ${t}`);
  if (r.status !== 0) throw new Error(`rw:packet ${t} failed: ${r.stderr || r.stdout}`);
  const warn = (r.stdout.match(/⚠.*/g) ?? []).join(" ");
  if (warn) console.log(`  ${fileOf(t)}: ${warn}`);
  return readText(path.join(P.packetsDir, fileOf(t)));
}

// ---------------------------------------------------------------------------
// Deterministic checks on a draft (rw:qa stays the authority; these catch what a repair call can fix)
// ---------------------------------------------------------------------------
const DRAFTING_RE =
  /\b(?:was(?:n't| not) (?:available|provided)|(?:the|this|my) (?:writer )?packet|chapter \d+'s file|I (?:will|would|assume|don't have|do not have|cannot see|cannot|can't|could not|couldn't|was unable)|as an AI|spine guides?|route spines?|(?:the|this|our) route plan)\b/i;

/**
 * Fixes a draft's [ACHIEVEMENT] tags without a repair call (1470: 5 of 9 repairs were duplicate tags):
 * keeps one tag per assigned achievement, preferring a tag on its own line (the placement format), and
 * drops tags this chapter is not assigned (all of them in the overview). A tag inside a line becomes the
 * achievement's name in bold instead of being deleted. A missing tag still needs a repair.
 */
const titleOf = new Map(ach.achievements.map((a) => [a.id, a.title]));
function tidyTags(t: string, text: string): { text: string; fixed: number } {
  const assigned = new Set(t === "overview" ? [] : roadmap.chapters.find((c) => c.n === Number(t))?.achievement_ids ?? []);
  const lines = text.split(/\r?\n/);
  const keepAt = new Map<number, number>(); // achievement id -> line index of the tag to keep
  lines.forEach((l, i) => {
    for (const m of l.matchAll(ACH_RE)) {
      const a = Number(m[1]);
      if (!assigned.has(a)) continue;
      const own = /^\s*\[ACHIEVEMENT:\s*\d+\s*\]\s*$/.test(l);
      const cur = keepAt.get(a);
      if (cur === undefined || (own && !/^\s*\[ACHIEVEMENT:\s*\d+\s*\]\s*$/.test(lines[cur]))) keepAt.set(a, i);
    }
  });
  let fixed = 0;
  const out: string[] = [];
  lines.forEach((l, i) => {
    // a tag at the start of a line (after any list/quote marker) or at its end is a marker, not a word, and can
    // go (23372: the only repair call); one inside the line is named instead (below)
    if (!/^\s*(\[ACHIEVEMENT:\s*\d+\s*\]\s*)+$/.test(l)) {
      const drop = (_tag: string, id: string) => {
        const a = Number(id);
        if (assigned.has(a) && keepAt.get(a) === i) return false;
        return fixed++, true;
      };
      const nl = l
        .replace(/^(\s*(?:[-*+>]|\d+\.)?\s*)\[ACHIEVEMENT:\s*(\d+)\s*\]\s*/, (all, pre, id) => (drop(all, id) ? pre : all))
        .replace(/\s*\[ACHIEVEMENT:\s*(\d+)\s*\]\s*$/, (all, id) => (drop(all, id) ? "" : all))
        // a tag mid-sentence, in a table cell or a checklist item becomes the achievement's name, so the
        // prose still reads ("You unlock **Slime Time** here"). 1471: four such duplicates cost a repair call.
        .replace(/(?:\*\*)?\[ACHIEVEMENT:\s*(\d+)\s*\](?:\*\*)?\s?/g, (all, id, at, line) => {
          const title = titleOf.get(Number(id)); // an unknown id stays: problems() reports it
          if (!title || !drop(all, id)) return all;
          const space = /\s$/.test(all) ? " " : "";
          // "- [x] [ACHIEVEMENT:2] Key Master": the name already follows, so the tag just goes
          return line.slice(at + all.length).replace(/^\W+/, "").toLowerCase().startsWith(title.toLowerCase()) ? "" : `**${title}**${space}`;
        });
      return void out.push(nl);
    }
    const kept = new Set<number>();
    const nl = l.replace(new RegExp(ACH_RE.source, "g"), (tag, id) => {
      const a = Number(id);
      if (assigned.has(a) && keepAt.get(a) === i && !kept.has(a)) return kept.add(a), tag;
      fixed++;
      return "";
    });
    if (nl.trim()) out.push(nl.replace(/[ \t]{2,}/g, " ").trimEnd()); // a line that held only removed tags goes
  });
  return { text: out.join(text.includes("\r\n") ? "\r\n" : "\n"), fixed };
}

// A citation with a stray suffix ("gf4-27-skip", "gf3-37-1-unavailable") is mapped to the fact id inside it
// before any repair call (remapCitation in lib.ts); anything else is left for problems() to report.
// A cited id that is no fact (a placeholder or an invented id, 1449: "gf61-placeholder") is dropped when the same
// citation still names usable facts; if it is the only one the claim has no source, so it stays for a repair call.
// A sentence that talks about the packet or the writer ("the packet did not provide...") is a drafting note, not
// guidance: it goes, with its line if nothing else is on it. Headings and table rows are left to the repair call.
function fixCites(text: string): { text: string; fixed: number } {
  let fixed = 0;
  const out = text.replace(CITE_RE, (_all: string, list: string) => {
    const mapped = list.split(/\s*,\s*/).map((f) => {
      if (dupOf.has(f)) return fixed++, dupOf.get(f)!; // merged by rw:verify: cite the fact that kept its quotes
      if (usable.has(f)) return f;
      const m = remapCitation(f, usable);
      return m ? (fixed++, m) : f;
    });
    const ids = [...new Set(mapped)];
    const good = ids.filter((f) => usable.has(f));
    const keep = good.length ? good : ids;
    fixed += ids.length - keep.length;
    return `[[${keep.join(", ")}]]`;
  });
  const lines: string[] = [];
  for (const l of out.split(/\r?\n/)) {
    if (!DRAFTING_RE.test(l) || /^\s*(#|\|)/.test(l)) {
      lines.push(l);
      continue;
    }
    const kept = l.split(/(?<=[.!?])\s+/).filter((s) => !DRAFTING_RE.test(s));
    if (kept.length === l.split(/(?<=[.!?])\s+/).length) lines.push(l);
    else if (kept.length) lines.push(kept.join(" ")), fixed++;
    else fixed++;
  }
  return { text: lines.join(text.includes("\r\n") ? "\r\n" : "\n"), fixed };
}

/**
 * Deterministically fixes structural/checkpoint issues that would otherwise trigger a full-chapter repair call:
 *  1. Demotes interior top-level `## ` headings (outside code blocks) to `### ` in non-overview chapters.
 *  2. Inserts `[MERMAID]` under the chapter title if the chapter has a route diagram and omitted the placeholder.
 *  3. Appends or updates the `> [!IMPORTANT] Cumulative 100% Checkpoint` block with the exact roadmap totals.
 *  4. Replaces graph node ids written as prose ("Card_Free_Game") with the node's label
 *     (4415: 1 of the 2 repair calls was only for such an id).
 */
const nodeLabel = new Map(graph.nodes.filter((n) => /_/.test(n.id) && n.label).map((n) => [n.id, n.label]));
function replaceNodeIds(lines: string[]): number {
  let inCode = false;
  let fixed = 0;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) inCode = !inCode;
    if (inCode) continue;
    // leave citations, link targets and inline code alone
    lines[i] = lines[i].replace(/(\[\[[^\]\n]*\]\]|\]\([^)]*\)|`[^`\n]*`)|\b[A-Za-z]+(?:_[A-Za-z0-9]+)+\b/g, (m, keep) => {
      if (keep) return m;
      const label = nodeLabel.get(m);
      if (!label) return m;
      fixed++;
      return label;
    });
  }
  return fixed;
}

function tidyStructure(t: string, text: string): { text: string; notes: string[] } {
  const notes: string[] = [];
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  let lines = text.split(/\r?\n/);
  const idsFixed = replaceNodeIds(lines);
  if (idsFixed) notes.push(`replaced ${idsFixed} graph node id(s) in the text with their labels`);

  if (t !== "overview") {
    let inCode = false;
    let h2Fixed = 0;
    lines = lines.map((l) => {
      if (/^\s*```/.test(l)) inCode = !inCode;
      if (!inCode && /^## (?!Chapter\b)/.test(l)) {
        h2Fixed++;
        return `#${l}`;
      }
      return l;
    });
    if (h2Fixed) notes.push(`demoted ${h2Fixed} interior "## " heading(s) to "### "`);

    const n = Number(t);
    const ch = roadmap.chapters.find((c) => c.n === n);
    if (ch && chapterMermaid(graph, ch.areas) && !lines.some((l) => l.includes("[MERMAID]"))) {
      const firstH3 = lines.findIndex((l) => /^###\s/.test(l));
      const insertAt = firstH3 > 0 ? firstH3 : Math.min(2, lines.length);
      lines.splice(insertAt, 0, "[MERMAID]", "");
      notes.push("inserted missing [MERMAID] placeholder");
    }

    if (ch) {
      const tot = checkpointTotals(roadmap, n, ach.achievements);
      const achLine = `> - **RetroAchievements Unlocked:** ${tot.achievements} / ${tot.achievements_total} (${tot.points} / ${tot.points_total} points)`;
      const cpRe = /(cumulative\s*(100%|progress)\s*checkpoint|true\s*100%\s*checkpoint)/i;
      const inCallout = lines.findIndex((l) => l.trim().startsWith(">") && cpRe.test(l));
      const cpAt = inCallout > -1 ? inCallout : lines.findIndex((l) => cpRe.test(l));
      if (cpAt === -1) {
        if (lines.length && lines[lines.length - 1].trim() !== "") lines.push("");
        lines.push(
          "> [!IMPORTANT]",
          "> **Cumulative 100% Checkpoint**",
          achLine,
          ...tot.counters.map((c) => `> - **${c.name}:** ${c.done} / ${c.total}`),
        );
        notes.push("appended missing Cumulative 100% Checkpoint block");
      } else {
        let cpEnd = cpAt + 1;
        while (cpEnd < lines.length && cpEnd < cpAt + 30 && lines[cpEnd].trim().startsWith(">")) cpEnd++;
        let achUpdated = false;
        for (let i = cpAt; i < cpEnd; i++) {
          if (/retroachievements|achievements unlocked/i.test(lines[i])) {
            const am = lines[i].match(/(\d+)\s*\/\s*(\d+)/);
            if (!am || Number(am[1]) !== tot.achievements || Number(am[2]) !== tot.achievements_total || !lines[i].includes(`${tot.points} / ${tot.points_total}`)) {
              lines[i] = achLine;
              notes.push("corrected checkpoint achievement/point totals");
            }
            achUpdated = true;
            break;
          }
        }
        if (!achUpdated) {
          lines.splice(cpAt + 1, 0, achLine);
          cpEnd++;
          notes.push("inserted missing achievement total line in checkpoint");
        }
        const labelOf = (l: string) => l.match(/\*\*([^*]+)\*\*/)?.[1].toLowerCase() ?? "";
        for (const c of tot.counters) {
          const wantLine = `> - **${c.name}:** ${c.done} / ${c.total}`;
          let idx = -1;
          for (let i = cpAt; i < cpEnd; i++) {
            if (labelOf(lines[i]).includes(c.name.toLowerCase()) || (!labelOf(lines[i]) && lines[i].toLowerCase().includes(c.name.toLowerCase()))) {
              idx = i;
              break;
            }
          }
          if (idx > -1) {
            const cm = lines[idx].match(/(\d+)\s*\/\s*(\d+)/);
            if (!cm || Number(cm[1]) !== c.done || Number(cm[2]) !== c.total) {
              lines[idx] = wantLine;
              notes.push(`corrected checkpoint counter "${c.name}" to ${c.done} / ${c.total}`);
            }
          } else {
            lines.splice(cpEnd, 0, wantLine);
            cpEnd++;
            notes.push(`inserted checkpoint counter "${c.name}" (${c.done} / ${c.total})`);
          }
        }
      }
    }
  }

  return { text: lines.join(eol), notes };
}

function problems(t: string, text: string): string[] {
  const out: string[] = [];
  const bad = [...new Set([...text.matchAll(CITE_RE)].flatMap((m) => m[1].split(/\s*,\s*/)).filter((f) => !usable.has(f)))];
  const passages = bad.map((f) => [f, chunkCitation(f)] as const).filter(([, c]) => c);
  const other = bad.filter((f) => !chunkCitation(f));
  if (passages.length)
    out.push(
      `cites source passages instead of facts: ${passages.slice(0, 20).map(([f, c]) => `${f} → cite the packet fact from that passage that states the claim (ids starting "${c}-")`).join("; ")} — passages are never cited, and a claim no fact states must go`,
    );
  if (other.length) out.push(`cites fact ids that are not usable facts: ${other.slice(0, 20).join(", ")} — cite only ids from the packet`);
  const malformed = malformedCites(text);
  if (malformed.length) out.push(`malformed citations: ${malformed.slice(0, 5).join(" ")} — [[...]] may hold only comma-separated fact ids from the packet; put any explanation in the prose or drop it`);
  const tags = [...text.matchAll(ACH_RE)].map((m) => Number(m[1]));
  const drafting = text.match(DRAFTING_RE);
  if (drafting) out.push(`contains a drafting note ("${drafting[0]}") — remove it; the reply is published as-is`);
  out.push(...layoutProblems(text, t === "overview"));
  const saves = saveStateAdvice(text);
  if (saves.length) out.push(`suggests save states ("${saves[0]}") — hardcore disables them; remove the advice (saying hardcore turns them off is fine)`);
  const labels = internalLabels(text);
  if (labels.length) out.push(`internal source label(s) in the text (${labels.slice(0, 5).join(", ")}) — name a guide by its author or title, or say "one guide"; never gf1/gf2 or "Gamefaqs 2"`);
  out.push(...routeCountMismatches(text, new Map(verified.facts.map((f) => [f.id, f]))).slice(0, 12));
  if (/\(passage only\)/i.test(text)) out.push(`contains "(passage only)" — every statement must cite a fact id from the packet`);
  if (/```mermaid/.test(text)) out.push("contains a hand-written mermaid block — write [MERMAID] instead");
  if (t === "overview") {
    if (tags.length) out.push("the overview must not contain [ACHIEVEMENT:id] tags");
    return out;
  }
  const n = Number(t);
  const ch = roadmap.chapters.find((c) => c.n === n)!;
  for (const a of ch.achievement_ids) {
    const k = tags.filter((x) => x === a).length;
    if (k !== 1) out.push(`[ACHIEVEMENT:${a}] appears ${k} times — place it exactly once`);
  }
  const extra = [...new Set(tags.filter((a) => !ch.achievement_ids.includes(a)))];
  if (extra.length) out.push(`[ACHIEVEMENT:...] tags for achievements not assigned to this chapter: ${extra.join(", ")} — remove them`);
  if (chapterMermaid(graph, ch.areas) && !text.includes("[MERMAID]")) out.push("missing the [MERMAID] placeholder under the chapter title");
  const lines = text.split(/\r?\n/);
  const callouts = lines.filter((l) => /^>\s*\[!(WARNING|CAUTION)\]/i.test(l.trim())).length;
  const missables = roadmap.missables.filter((m) => m.chapter === n).length;
  if (missables && !callouts) out.push(`${missables} missable(s) in this chapter but no > [!WARNING] callout`);
  const ponr = roadmap.ponr.filter((p) => p.chapter === n).length;
  const ponrCallouts = lines.filter((l, i) => /^>\s*\[!CAUTION\]/i.test(l.trim()) && /point of no return/i.test(lines.slice(i, i + 6).join(" "))).length;
  if (ponrCallouts < ponr) out.push(`${ponr} point(s) of no return but ${ponrCallouts} "> [!CAUTION]" callout(s) containing "Point of No Return"`);
  // the callout's own heading first: prose may mention "Cumulative 100% Checkpoint" earlier
  const cpRe = /cumulative\s*(100%|progress)\s*checkpoint/i;
  const inCallout = lines.findIndex((l) => l.trim().startsWith(">") && cpRe.test(l));
  const cpAt = inCallout > -1 ? inCallout : lines.findIndex((l) => cpRe.test(l));
  if (cpAt === -1) out.push("missing the > [!IMPORTANT] Cumulative 100% Checkpoint block");
  else {
    const tot = checkpointTotals(roadmap, n, ach.achievements);
    const am = lines.slice(cpAt, cpAt + 30).find((l) => /retroachievements|achievements unlocked/i.test(l))?.match(/(\d+)\s*\/\s*(\d+)/);
    if (!am || Number(am[1]) !== tot.achievements || Number(am[2]) !== tot.achievements_total)
      out.push(`checkpoint must say "RetroAchievements Unlocked: ${tot.achievements} / ${tot.achievements_total} (${tot.points} / ${tot.points_total} points)"`);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
// Repair calls that failed with no reply (a usage limit, an outage) left a first draft with known problems.
// 10113: the limit cut the repairs of chapters 1 and 13 and nothing re-ran them. They are recorded here and
// re-run by the next rw:write or --fix (rw:auto runs one after the reset), unless that run rewrites the chapter.
const pendingPath = path.join(P.dir, "_repair_pending.json");
const pending: Record<string, string[]> = fs.existsSync(pendingPath) ? readJson(pendingPath) : {};
const savePending = () => (Object.keys(pending).length ? writeText(pendingPath, JSON.stringify(pending, null, 2)) : fs.rmSync(pendingPath, { force: true }));
const resumed = Object.keys(pending).filter((t) => all.includes(t) && !targets.includes(t) && fs.existsSync(path.join(P.chaptersDir, fileOf(t))));
for (const t of Object.keys(pending)) if (!resumed.includes(t)) delete pending[t]; // rewritten now, or gone

console.log(`Stage 8 writing for game ${id}: ${targets.length ? targets.map(fileOf).join(", ") : "nothing to do"}`);
if (skippedWarnings) console.log(`  ${skippedWarnings} warning(s) not revised: chapters with only warnings need --warnings, warnings an earlier --fix pass tried need --force`);
if (!targets.length && !resumed.length) {
  savePending();
  console.log(fixMode ? "✅ No chapter has QA errors or untried score-affecting warnings." : "All chapter files exist (use --force or name chapters to rewrite).");
  process.exit(0);
}
console.log(`  backend ${backendFor("write")}, model ${modelFor("write", flag("model"))}, ${Number(flag("concurrency") ?? defaultConcurrency())} at a time`);

const packets = new Map(targets.map((t) => [t, packet(t)]));
const effort = (flag("effort") ?? process.env.RW_EFFORT_WRITE) as LlmRequest["effort"];
const req = (t: string, user: string): LlmRequest => ({ key: t, tier: "write", system, user, maxTokens: 32000, effort });

// The raw source passages are the last packet section and ~65% of it. Revising a draft for
// citations, tags, callouts or checkpoint numbers only needs the facts, so those calls skip them.
// Findings about missing or thin content keep the full packet.
const NEEDS_PASSAGES = /sparse|brief|word count|unusually low|never mentioned|REVIEW:|route mismatch|directions check|spine step missing/i;
const lightCache = new Map<string, string>();
function factsOnly(t: string): string {
  // rebuilt with quotes inline: the full packet points facts at passages ("gf1#9 ↓") that this one drops
  if (!lightCache.has(t)) {
    const p = packet(t, true);
    const i = p.indexOf("\n## Source passages");
    lightCache.set(t, i < 0 ? p : `${p.slice(0, i)}\n\n## Source passages\n\nNot included for this revision: fix the findings using the usable facts above, and keep the sourced detail already in the draft.\n`);
  }
  return lightCache.get(t)!;
}
const firstMessage = (t: string) => {
  const full = packets.get(t)!;
  if (!fixMode) return full;
  const p = qaFindings.get(t)!.some((f) => NEEDS_PASSAGES.test(f)) ? full : factsOnly(t);
  const draft = readText(path.join(P.chaptersDir, fileOf(t)));
  return `${p}\n\n---\n\n# Current draft of ${fileOf(t)}\n\n${draft}\n\n---\n\n# Revise the draft\n\nrw:qa reported:\n${qaFindings.get(t)!.map((f) => `- ${f}`).join("\n")}\n\nReply with the complete revised chapter. Keep everything that is correct; fix every finding (cite a packet fact for each uncited statement or remove it; expand brief area sections with the packet's facts).`;
};

const usageLog = path.join(P.dir, "_usage.jsonl");
const opts = { concurrency: Number(flag("concurrency") ?? defaultConcurrency()), model: flag("model"), usageLog, stage: fixMode ? "write-fix" : "write" };
let usage: Usage = { input: 0, output: 0, cache_read: 0, cache_write: 0 };
const drafts = new Map<string, { text: string; problems: string[] }>();
const repairs: string[] = [];
// Line-local problems (bad/malformed citations, drafting notes, save-state advice, "(passage only)") only touch a few
// lines in a 5,000-word chapter. Asking for a JSON line-patch instead of regenerating the entire chapter cuts repair
// output tokens by ~90% and avoids introducing new errors in unrelated sections.
const LINE_LOCAL_PROBLEM = /^(cites source passages|cites fact ids|malformed citations|contains a drafting note|suggests save states|contains "\(passage only\)"|"Unable to verify from collected sources" is run into a sentence|\d+ table row\(s\) with an empty)/;

function findProblemLines(text: string): string[] {
  const badCites = new Set([...text.matchAll(CITE_RE)].flatMap((m) => m[1].split(/\s*,\s*/)).filter((f) => !usable.has(f)));
  const out: string[] = [...blankCiteRows(text)];
  for (const l of text.split(/\r?\n/)) {
    const hasBadCite = [...l.matchAll(CITE_RE)].some((m) => m[1].split(/\s*,\s*/).some((f) => badCites.has(f)));
    const hasMalformed = malformedCites(l).length > 0;
    const hasDrafting = DRAFTING_RE.test(l);
    const hasSave = saveStateAdvice(l).length > 0;
    const hasPassageOnly = /\(passage only\)/i.test(l);
    const hasRunOnUnable = /unable to verify from collected sources\s+(?:for|about|on|regarding|of)\b/i.test(l);
    if (hasBadCite || hasMalformed || hasDrafting || hasSave || hasPassageOnly || hasRunOnUnable) {
      out.push(l);
    }
  }
  return [...new Set(out)];
}

// chapters whose repair request asked for a line patch (a reply that patches nothing falls back to a full rewrite)
const patchRequested = new Set<string>();

function buildRepairReq(t: string, allowPatch = true): LlmRequest {
  const d = drafts.get(t)!;
  const canPatch = allowPatch && d.problems.every((p) => LINE_LOCAL_PROBLEM.test(p));
  const badLines = canPatch ? findProblemLines(d.text) : [];
  patchRequested.delete(t);
  if (canPatch && badLines.length > 0 && badLines.length <= 15) {
    patchRequested.add(t);
    return {
      key: t,
      tier: "write",
      system,
      maxTokens: 4096,
      effort,
      user: [
        factsOnly(t),
        "",
        "---",
        "",
        `# Surgical line-patch repair for ${fileOf(t)}`,
        "",
        "Fix these line-level problems without rewriting the rest of the chapter:",
        ...d.problems.map((p) => `- ${p}`),
        "",
        "Offending lines in the current draft:",
        ...badLines.map((l, i) => `${i + 1}. \`${l}\``),
        "",
        "Reply with ONLY a fenced JSON block of exact line replacements (set `\"replace\": \"\"` to delete a line that has no supporting fact):",
        "```json",
        '{"patches": [{"find": "<exact offending line from above>", "replace": "<corrected line citing only usable fact ids, or empty string>"}]}',
        "```",
      ].join("\n"),
    };
  }
  // Structural problems (missing achievement tag, missing missable/PONR callout) rewrite the chapter
  return req(
    t,
    `${factsOnly(t)}\n\n---\n\n# Your draft of ${fileOf(t)}\n\n${d.text}\n\n---\n\n# Fix these problems\n\n${d.problems.map((p) => `- ${p}`).join("\n")}\n\nReply with the complete corrected chapter.`,
  );
}

// Lines are shown to the model in backticks and it sometimes drops list/quote markers, so matching ignores both.
const loose = (s: string) => s.trim().replace(/^`+|`+$/g, "").replace(/^(?:>\s*)*(?:[-*+]\s+|\d+\.\s+)?/, "").trim();

/** Applies a line-patch reply, or takes a full-chapter reply as-is. `patched` is null for a full-chapter reply. */
function applyRepairReply(rawReply: string, beforeText: string): { text: string; patched: number | null } {
  let patches: { find: string; replace: string }[] | undefined;
  try {
    patches = parseJsonReply<{ patches?: { find: string; replace: string }[] }>(rawReply)?.patches;
  } catch {
    // not a JSON patch: a full markdown chapter
  }
  if (!Array.isArray(patches) || !patches.length) return { text: unwrapMarkdown(rawReply), patched: null };
  const eol = beforeText.includes("\r\n") ? "\r\n" : "\n";
  const exact = new Map(patches.filter((p) => typeof p.find === "string").map((p) => [p.find.trim().replace(/^`+|`+$/g, ""), p.replace ?? ""]));
  const fuzzy = new Map(patches.filter((p) => typeof p.find === "string" && loose(p.find)).map((p) => [loose(p.find), p.replace ?? ""]));
  let patched = 0;
  const next: string[] = [];
  for (const l of beforeText.split(/\r?\n/)) {
    const rep = exact.get(l.trim()) ?? (loose(l) ? fuzzy.get(loose(l)) : undefined);
    if (rep === undefined) {
      next.push(l);
      continue;
    }
    patched++;
    if (rep.trim()) next.push(rep);
  }
  return { text: next.join(eol), patched };
}

for (const t of resumed) {
  const raw = readText(path.join(P.chaptersDir, fileOf(t)));
  const { text: sText, notes: sNotes } = tidyStructure(t, raw);
  if (sNotes.length) {
    writeText(path.join(P.chaptersDir, fileOf(t)), sText);
    console.log(`  ${fileOf(t)}: ${sNotes.join("; ")}`);
  }
  const ps = problems(t, sText); // re-checked: the draft or the packet may have changed since
  if (ps.length) {
    drafts.set(t, { text: sText, problems: ps });
    repairs.push(t);
    console.log(`  ${fileOf(t)}: repair cut off last run, resuming: ${ps.join(" | ").slice(0, 200)}`);
  }
  delete pending[t];
}

await runAll(targets.map((t) => req(t, firstMessage(t))), {
  ...opts,
  onResult: (r) => {
    usage = addUsage(usage, r.usage);
    if (r.error && !r.text) {
      console.log(`  ${fileOf(r.key)}: ❌ ${r.error.slice(0, 120)}`);
      return;
    }
    const { text: tagged, fixed } = tidyTags(r.key, unwrapMarkdown(r.text));
    const { text: cited, fixed: recited } = fixCites(tagged);
    const { text, notes: sNotes } = tidyStructure(r.key, cited);
    if (recited) console.log(`  ${fileOf(r.key)}: fixed ${recited} citation or drafting-note issue(s) without a repair call`);
    if (fixed) console.log(`  ${fileOf(r.key)}: removed ${fixed} duplicate or unassigned [ACHIEVEMENT] tag(s)`);
    if (sNotes.length) console.log(`  ${fileOf(r.key)}: ${sNotes.join("; ")}`);
    const ps = problems(r.key, text);
    drafts.set(r.key, { text, problems: ps });
    writeText(path.join(P.chaptersDir, fileOf(r.key)), text);
    if (fixMode) {
      const sent = qaFindings.get(r.key)!.filter((f) => f.startsWith("WARNING:")).map(warningKey);
      fixTried[r.key] = [...new Set([...(fixTried[r.key] ?? []), ...sent])];
      writeText(fixTriedPath, JSON.stringify(fixTried, null, 2));
    }
    console.log(`  ${fileOf(r.key)}: ${text.split(/\s+/).length} words${ps.length ? `, ${ps.length} problem(s) → repair: ${ps.join(" | ").slice(0, 300)}` : " ✅"}`);
    if (ps.length) repairs.push(r.key);
  },
});

if (repairs.length) {
  console.log(`\nRepair pass: ${repairs.map(fileOf).join(", ")}`);
  const fallback: string[] = [];
  const repairOpts = {
    ...opts,
    stage: `${opts.stage}-repair`,
    onResult: (r: LlmResult) => {
        usage = addUsage(usage, r.usage);
        if (r.error && !r.text) {
          pending[r.key] = drafts.get(r.key)!.problems;
          savePending();
          return void console.log(`  ${fileOf(r.key)}: ❌ ${r.error.slice(0, 120)} (first draft kept; the next rw:write or --fix retries the repair)`);
        }
        const before = drafts.get(r.key)!;
        const { text: candidate, patched } = applyRepairReply(r.text, before.text);
        if (patchRequested.has(r.key) && !patched) {
          fallback.push(r.key);
          return void console.log(`  ${fileOf(r.key)}: line patch matched no lines, retrying as a full rewrite`);
        }
        const { text: tagged, fixed } = tidyTags(r.key, candidate);
        const { text: cited, fixed: recited } = fixCites(tagged);
        const { text, notes: sNotes } = tidyStructure(r.key, cited);
        if (recited) console.log(`  ${fileOf(r.key)}: fixed ${recited} citation or drafting-note issue(s) without a repair call`);
        if (fixed) console.log(`  ${fileOf(r.key)}: removed ${fixed} duplicate or unassigned [ACHIEVEMENT] tag(s)`);
        if (sNotes.length) console.log(`  ${fileOf(r.key)}: ${sNotes.join("; ")}`);
        const ps = problems(r.key, text);
        if (ps.length <= before.problems.length) writeText(path.join(P.chaptersDir, fileOf(r.key)), text);
        console.log(`  ${fileOf(r.key)}: ${ps.length ? `${ps.length} problem(s) left: ${ps.join(" | ").slice(0, 300)}` : "✅"}`);
    },
  };
  await runAll(repairs.map((t) => buildRepairReq(t)), repairOpts);
  if (fallback.length) {
    console.log(`\nFull-rewrite repair: ${fallback.map(fileOf).join(", ")}`);
    await runAll(fallback.map((t) => buildRepairReq(t, false)), repairOpts);
  }
}

savePending();
console.log(`\nusage: ${formatUsage(usage)} (logged to ${path.relative(P.root, usageLog)})`);
const missing = all.filter((t) => !fs.existsSync(path.join(P.chaptersDir, fileOf(t))));
if (missing.length) console.log(`Still missing: ${missing.map(fileOf).join(", ")} — re-run rw:write.`);
else {
  // second-model route check of the chapters just written (Gemini Flash by default; RW_DIRECTIONS=0 skips it)
  const nums = targets.filter((t) => /^\d+$/.test(t));
  if (process.env.RW_DIRECTIONS !== "0" && nums.length) {
    const d = run(`npx tsx scripts/pipeline/check-directions.ts ${id} ${nums.join(" ")}`);
    console.log(d.stdout.split(/\r?\n/).filter((l) => l.trim()).slice(0, 8).join("\n") || `directions check failed: ${(d.stderr || "").slice(-200)}`);
  }
  run(`npx tsx scripts/pipeline/assemble.ts ${id}`);
  const qa = run(`npx tsx scripts/pipeline/qa-check.ts ${id}`);
  console.log(qa.stdout.split(/\r?\n/).filter((l) => /error\(s\)|❌/.test(l)).slice(0, 15).join("\n"));
  console.log(`Next: ${qa.status === 0 ? "adversarial review (ra-qa-auditor skill)" : `npm run rw:write -- ${id} --fix`}`);
}
