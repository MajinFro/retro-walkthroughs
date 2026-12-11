/**
 * Shared helpers for the evidence-first walkthrough pipeline.
 *
 * Every stage reads/writes files under content/research/<gameId>/ so that
 * each stage can be run (or re-run) independently, in any conversation.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const EOL = "\r\n"; // project rule: CRLF line endings

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface Achievement {
  id: number;
  title: string;
  description: string;
  points: number;
  trueRatio?: number;
  badgeName?: string;
  badgeUrl?: string;
  type?: string | null; // "progression" | "win_condition" | "missable" | null
  displayOrder?: number;
  numAwarded?: number;
  dateCreated?: string; // RA API, e.g. "2026-09-24 18:02:11"; spots achievements added after the guides were written
}

/**
 * The newest set revision, when it is recent: achievements created within 30 days of the newest one,
 * if that batch is under a year old and came 180+ days after the set's first achievement. Nobody has
 * written those up yet (Spyro's Sept 2026 revision), so source collection should look for them early.
 * Older revisions are left out: by then guides, comments or videos usually cover them.
 */
export function lateAdditions(achs: Achievement[], now = Date.now()): { since: string; ids: number[] } | null {
  const day = 864e5;
  const dated = achs.filter((a) => a.dateCreated).map((a) => ({ a, t: Date.parse(a.dateCreated!.replace(" ", "T")) })).filter((x) => !Number.isNaN(x.t));
  if (dated.length < 2) return null;
  const first = Math.min(...dated.map((x) => x.t));
  const newest = Math.max(...dated.map((x) => x.t));
  if (now - newest > 365 * day || newest - first < 180 * day) return null;
  const late = dated.filter((x) => newest - x.t <= 30 * day && x.t - first >= 180 * day).sort((x, y) => x.t - y.t);
  return late.length ? { since: late[0].a.dateCreated!.slice(0, 10), ids: late.map((x) => x.a.id) } : null;
}

export interface AchievementsFile {
  gameId: number;
  title: string;
  console: string;
  developer?: string;
  publisher?: string;
  genre?: string;
  released?: string;
  boxArt?: string;
  achievements: Achievement[];
}

export interface SourceEntry {
  id: string; // short id, e.g. "gf1", "neo1", "wiki1", "ra-comments"
  site: string;
  title: string;
  author?: string;
  url: string | string[];
  image_url?: string;
  kind: "guide" | "wiki" | "forum" | "ra-comments" | "ra-guide" | "map" | "checklist" | "other";
  file: string; // relative to 02_sources/
  chars?: number;
  collected_at?: string;
  // which consoles the guide names (rw:collect counts them against 01_achievements.json's console)
  platform?: { target: string; match: "same" | "multi" | "other" | "unknown"; counts: Record<string, number> };
  // false = saved but not used: a guide for another console or for several versions waits for the user
  use?: boolean;
  decision?: "user-approved" | "user-declined";
}

// A QA warning's own wording, without the fact ids and quoted chapter text it carries. Test warning kinds on
// this: fact ids like checklist-items-2-4 matched /checklist/ and cost 669 about 20 score points.
export const warningKind = (w: string) =>
  w.replace(/"[^"]*"?|“[^”]*”?/g, "").replace(/\b[a-z][\w-]*?-\d+-\d+\b/gi, "");

// Stage 2 needs this many substantive guides. The RA comments and the RA guides wiki page come from
// rw:fetch and are extras on top: they never count, and neither do maps or short pages.
export const MIN_GUIDES = 3;
export const isUsedSource = (s: SourceEntry) => s.use !== false;
export const isSubstantiveGuide = (s: SourceEntry) =>
  isUsedSource(s) && s.kind !== "ra-comments" && s.kind !== "ra-guide" && s.kind !== "map" && (s.chars ?? 0) >= 10000;
// Save states are off in hardcore. A line may say so ("Hardcore disables save states"); any other line that
// mentions them is advice to use one (593: an RA comment's "(or use save states)" was copied into 5 chapters).
export const saveStateAdvice = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .filter((l) => /save[\s-]?states?/i.test(l) && !/hardcore|disabled|not allowed|cannot|can't|can not|\bno save[\s-]?states?|without save/i.test(l))
    .map((l) => l.trim().slice(0, 100));

/**
 * Layout problems a reader sees, from the 1985 blind comparison (both rw:write and rw:qa use this):
 * a top-level `## ` heading inside a chapter (the assembler's chapter heading is the only one), a blank
 * cell in a Citation/Source table column, and "Unable to verify from collected sources" run into a sentence.
 */
/** Table rows whose Citation/Source column is empty. */
export function blankCiteRows(text: string): string[] {
  const lines = text.split(/\r?\n/);
  const out: string[] = [];
  let citeCol = -1;
  lines.forEach((l, i) => {
    if (!/^\s*\|/.test(l)) return void (citeCol = -1);
    const cells = l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    if (/^\|?\s*:?-{2,}/.test((lines[i + 1] ?? "").trim())) return void (citeCol = cells.findIndex((c) => /^(citation|source|sources|cite)s?$/i.test(c.replace(/\*/g, ""))));
    if (citeCol >= 0 && !/^[-:| ]+$/.test(l.trim()) && !cells[citeCol]) out.push(l);
  });
  return out;
}

export function layoutProblems(text: string, isOverview: boolean): string[] {
  const out: string[] = [];
  const lines = text.split(/\r?\n/);
  let inCode = false;
  const h2 = lines.filter((l) => {
    if (/^\s*```/.test(l)) inCode = !inCode;
    return !inCode && /^## (?!Chapter\b)/.test(l);
  });
  if (!isOverview && h2.length) out.push(`${h2.length} top-level "## " heading(s) inside the chapter ("${h2[0].slice(3, 60)}") — use ### for areas; ## is the chapter title`);
  const blank = blankCiteRows(text).length;
  if (blank) out.push(`${blank} table row(s) with an empty Citation/Source cell — cite the fact or drop the column`);
  const leak = text.match(/unable to verify from collected sources\s+(?:for|about|on|regarding|of)\b[^.\n]{0,40}/i);
  if (leak) out.push(`"Unable to verify from collected sources" is run into a sentence ("${leak[0]}") — write it as its own sentence about one named thing, or say what is missing in plain words`);
  return out;
}

// The sources every stage works from: held guides (use: false) stay on disk but are skipped.
export const readUsedSources = (manifestPath: string): SourceEntry[] =>
  exists(manifestPath) ? readJson<SourceEntry[]>(manifestPath).filter(isUsedSource) : [];
// Held guides the user has not decided on yet. Multi-version guides always need a decision;
// other-console guides only when too few same-console guides exist.
export const pendingSourceDecisions = (all: SourceEntry[]) => {
  const held = all.filter((s) => s.use === false && !s.decision);
  const enough = all.filter(isSubstantiveGuide).length >= MIN_GUIDES;
  return held.filter((s) => s.platform?.match === "multi" || !enough);
};

export interface Chunk {
  chunk_id: string; // "<source_id>#<n>"
  n: number;
  source_id: string;
  site: string;
  source_title: string;
  section: string;
  line_start: number;
  line_end: number;
  has_ascii_map: boolean;
  prev: string | null;
  next: string | null;
  text: string;
}

export interface Evidence {
  source_id: string;
  chunk_id: string;
  quote: string;
  translation?: string; // English translation when the verbatim quote is not in English
  stance?: "supports" | "contradicts";
  note?: string;
}

export type FactType =
  | "location"
  | "transition"
  | "event"
  | "boss"
  | "enemy"
  | "item"
  | "shop"
  | "npc"
  | "quest"
  | "mechanic"
  | "missable"
  | "ponr"
  | "achievement"
  | "map"
  | "save_point"
  | "tip";

export interface Fact {
  id: string; // "<source_id>-<chunk n>-<k>"
  type: FactType;
  subject: string;
  predicate: string;
  object?: string | null;
  location?: string | null;
  requires?: string[];
  achievement_ids?: number[];
  missable?: boolean;
  text: string; // one-sentence plain statement of the fact
  evidence: Evidence[];
}

export type FactStatus =
  | "verified"
  | "single_source"
  | "conflict"
  | "resolved"
  | "rejected"
  | "duplicate"; // the same claim as `duplicate_of`, which carries its evidence; never packeted, cites map to it

export interface VerifiedFact extends Fact {
  status: FactStatus;
  sources: string[];
  problems?: string[];
  duplicate_of?: string;
  merged_ids?: string[]; // on the kept fact: the duplicates merged into it
}

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------
/**
 * Test ids: 9000000 + a real game id (9001984 re-runs game 1984 from scratch in its own content/research/<id>/
 * tree, for comparing pipeline versions); later rounds add a million (10001984, 11001984, ...). RA API calls and
 * the RA wiki lookup use the real id (the id modulo a million); everything on disk uses the test id.
 */
export const TEST_ID_BASE = 9000000;
export const isTestId = (gameId: string | number) => Number(gameId) >= TEST_ID_BASE;
export const realGameId = (gameId: string | number) => (isTestId(gameId) ? Number(gameId) % 1_000_000 : Number(gameId));

export function paths(gameId: string | number) {
  const root = process.cwd();
  const dir = path.join(root, "content", "research", String(gameId));
  const j = (...p: string[]) => path.join(dir, ...p);
  return {
    root,
    dir,
    achievements: j("01_achievements.json"),
    sourcesDir: j("02_sources"),
    sourcesManifest: j("02_sources", "sources.json"),
    chunks: j("03_chunks.jsonl"),
    factsDir: j("04_facts"),
    aliases: j("05_aliases.json"),
    corroborationCandidates: j("05_candidates.md"),
    corroborations: j("05_corroborations.jsonl"),
    resolutions: j("05_resolutions.json"),
    verified: j("05_verified.json"),
    planDigest: j("06_plan_digest.md"),
    graph: j("06_graph.json"),
    graphMermaid: j("06_graph.md"),
    roadmap: j("07_roadmap.json"),
    packetsDir: j("08_packets"),
    chaptersDir: j("08_chapters"),
    cited: j("08_cited.md"),
    qa: j("09_qa.json"),
    auditDigest: j("09_audit_digest.md"),
    review: j("09_review.json"),
    score: j("10_score.json"),
    final: path.join(root, "content", "walkthroughs", `${gameId}.md`),
    apiDump: path.join(root, "content", "api-dumps", `${gameId}.md`),
  };
}

// ---------------------------------------------------------------------------
// IO
// ---------------------------------------------------------------------------
export function ensureDir(d: string) {
  fs.mkdirSync(d, { recursive: true });
}

export function exists(p: string) {
  return fs.existsSync(p);
}

// ---------------------------------------------------------------------------
// Active-time log (_activity.jsonl): one row per rw:auto step and per stage agent.
// Only working time is recorded, so waits for the user or a usage-limit reset never count.
// ---------------------------------------------------------------------------
export interface ActivityRow {
  at: string; // when the work finished
  kind: "step" | "agent";
  label: string; // the command, or the agent's stage ("2 sources", "6-7 route", "9 review")
  active_ms: number;
  exit?: number;
  limit?: boolean; // the step stopped on a usage limit
  tokens?: number; // agent tokens as the agent tool reports them (script calls are in _usage.jsonl)
  tool_uses?: number;
  model?: string;
}

export const activityFile = (gameId: string | number) => path.join(paths(gameId).dir, "_activity.jsonl");

export function logActivity(gameId: string | number, row: Omit<ActivityRow, "at"> & { at?: string }) {
  const f = activityFile(gameId);
  ensureDir(path.dirname(f));
  fs.appendFileSync(f, JSON.stringify({ at: new Date().toISOString(), ...row }) + EOL);
}

export function readActivity(gameId: string | number): ActivityRow[] {
  const f = activityFile(gameId);
  return exists(f) ? readText(f).split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : [];
}

/** 2h 05m / 35m 12s / 48s */
export function fmtDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : m ? `${m}m ${String(sec).padStart(2, "0")}s` : `${sec}s`;
}

export function readText(p: string): string {
  return fs.readFileSync(p, "utf-8").replace(/^\uFEFF/, "");
}

export function writeText(p: string, text: string) {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, text.replace(/\r?\n/g, EOL), "utf-8");
}

export function readJson<T = any>(p: string): T {
  return JSON.parse(readText(p));
}

export function readJsonOr<T>(p: string, fallback: T): T {
  return exists(p) ? readJson<T>(p) : fallback;
}

export function writeJson(p: string, data: unknown) {
  writeText(p, JSON.stringify(data, null, 2) + EOL);
}

export function readJsonl<T = any>(p: string): T[] {
  if (!exists(p)) return [];
  const out: T[] = [];
  readText(p)
    .split(/\r?\n/)
    .forEach((line, i) => {
      const t = line.trim();
      if (!t) return;
      try {
        out.push(JSON.parse(t));
      } catch (e) {
        throw new Error(`${p}:${i + 1} is not valid JSON: ${(e as Error).message}`);
      }
    });
  return out;
}

export function writeJsonl(p: string, rows: unknown[]) {
  writeText(p, rows.map((r) => JSON.stringify(r)).join(EOL) + EOL);
}

// ---------------------------------------------------------------------------
// Text helpers
// ---------------------------------------------------------------------------
/** Normalize for fuzzy-but-strict quote matching. */
export function norm(s: string): string {
  // Keep letters and digits of every script (Japanese guides); NFKC folds full-width forms.
  return (s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201B`´]/g, "'")
    .replace(/[\u201C\u201D\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\p{L}\p{N}'%+\- ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function slug(s: string): string {
  return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const STOP = new Set(
  "the a an and or of to in on at for from with by is are be you your this that then there it its into after before when once will can must have has get got go use".split(
    " ",
  ),
);

// Japanese/Chinese/Korean text has no spaces, so a whole sentence would be one "word".
// Split those runs into character pairs instead; pairs of only hiragana are grammar (して, ので) and are skipped.
const CJK_RUN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー々]+/gu;
const HIRAGANA_ONLY = /^[\p{Script=Hiragana}ー]+$/u;

export function keyTerms(s: string): string[] {
  const n = norm(s);
  const terms = n.replace(CJK_RUN, " ").split(" ").filter((w) => w.length >= 4 && !STOP.has(w));
  for (const run of n.match(CJK_RUN) ?? []) {
    const ch = [...run];
    for (let i = 0; i + 1 < ch.length; i++) {
      const pair = ch[i] + ch[i + 1];
      if (!HIRAGANA_ONLY.test(pair)) terms.push(pair);
    }
  }
  return [...new Set(terms)];
}

/**
 * A citation with a stray suffix ("gf4-27-skip", "gf3-37-1-unavailable"), mapped to the usable fact id inside it;
 * null otherwise. A bare chunk number ("sk1-41", cited from a source passage) is NOT guessed: matching the
 * line's words to that chunk's facts picked the wrong fact 4-22% of the time on 22488/1470/10113/1471 chapters.
 */
export function remapCitation(bad: string, usable: Set<string>): string | null {
  for (let s = bad; /-[^-]+$/.test(s); ) {
    s = s.replace(/-[^-]+$/, "");
    if (usable.has(s)) return s;
  }
  return null;
}

/** "sk1-41" or "gf4-27-skip": a source passage's chunk number, which is not a fact id. */
export const chunkCitation = (bad: string): string | null => (/-\d+-\d+$/.test(bad) ? null : (bad.match(/^(.*-\d+)(?:-[a-z]+)?$/)?.[1] ?? null));

export function words(s: string): number {
  return (s.match(/\S+/g) || []).length;
}

// ---------------------------------------------------------------------------
// CLI helpers
// ---------------------------------------------------------------------------
export function gameIdArg(): string {
  const id = process.argv[2];
  if (!id || !/^\d+$/.test(id)) {
    console.error(`Usage: ${path.basename(process.argv[1])} <gameId> [options]`);
    process.exit(1);
  }
  return id;
}

/**
 * PowerShell runs `npm` as npm.ps1 and strips the `--` before npm sees it, so npm
 * takes `--fix` / `--note x` as its own config: the flag reaches us only as an
 * `npm_config_<name>` env var and its value turns into a stray positional argument.
 * Stop instead of silently running without the flag.
 */
function checkSwallowedFlag(name: string) {
  if (!process.env.npm_lifecycle_event) return;
  // a swallowed flag always arrives as "true"; npm's own settings (npm_config_prefix=<path>, ...) never do
  if (process.env[`npm_config_${name.replace(/-/g, "_")}`] !== "true") return;
  console.error(
    `--${name} was taken by npm, not passed to this script (PowerShell removes the "--" before npm.ps1 sees it).\n` +
      `Re-run with npm.cmd instead of npm, e.g.  npm.cmd run ${process.env.npm_lifecycle_event} -- <gameId> --${name} ...  (or run it from Bash).`,
  );
  process.exit(1);
}

/** Check flags up front, for scripts that parse positional arguments before reading them. */
export function guardFlags(...names: string[]) {
  for (const n of names) if (!process.argv.includes(`--${n}`)) checkSwallowedFlag(n);
}

export function flag(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) {
    checkSwallowedFlag(name);
    return undefined;
  }
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "true";
}

export function requireFile(p: string, hint: string) {
  if (!exists(p)) {
    console.error(`Missing ${path.relative(process.cwd(), p)} — ${hint}`);
    process.exit(1);
  }
}

export function loadAliases(p: string): Map<string, string> {
  // 05_aliases.json: { "Canonical Name": ["alias 1", "alias 2"] }
  const raw = readJsonOr<Record<string, string[]>>(p, {});
  const m = new Map<string, string>();
  for (const [canon, list] of Object.entries(raw)) {
    m.set(norm(canon), norm(canon));
    for (const a of list) m.set(norm(a), norm(canon));
  }
  return m;
}

export function canon(aliases: Map<string, string>, s?: string | null): string {
  const n = norm(s || "");
  return aliases.get(n) ?? n;
}

export function loadFacts(factsDir: string): Fact[] {
  if (!exists(factsDir)) return [];
  const files = fs.readdirSync(factsDir).filter((f) => f.endsWith(".jsonl")).sort();
  return files.flatMap((f) => readJsonl<Fact>(path.join(factsDir, f)));
}

/** 04_facts/_skipped.txt: "<chunk_id> <reason>" per line -> chunk_id => reason */
export function loadSkipped(factsDir: string): Map<string, string> {
  const m = new Map<string, string>();
  const f = path.join(factsDir, "_skipped.txt");
  if (!exists(f)) return m;
  for (const line of readText(f).split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const [chunkId, ...reason] = t.split(/\s+/);
    m.set(chunkId, reason.join(" "));
  }
  return m;
}

/**
 * Why a source's existing chunks no longer describe its file, or null when they still do: each
 * chunk's text must still sit at its recorded lines, and every non-blank, non-separator line must
 * belong to a chunk. A re-fetch (rw:fetch rewrites ra-comments.txt on every set revision) fails
 * this; a change to the chunking rules alone does not, so facts are not thrown away for that.
 */
export function sourceChangedSince(chunks: Chunk[], text: string): string | null {
  const isSep = (l: string) => /^\s*([=\-*~#_+])\1{7,}\s*$/.test(l);
  const lines = text.split(/\r?\n/);
  const covered = new Uint8Array(lines.length);
  for (const c of chunks) {
    if (c.line_end > lines.length) return `${c.chunk_id} ends at line ${c.line_end}, past the end of the file (${lines.length})`;
    const body = lines.slice(c.line_start - 1, c.line_end).join("\n").replace(/^\s+|\s+$/g, "");
    if (body !== c.text) return `${c.chunk_id} no longer matches lines ${c.line_start}-${c.line_end}`;
    covered.fill(1, c.line_start - 1, c.line_end);
  }
  const miss = lines.findIndex((l, i) => !covered[i] && l.trim() && !isSep(l));
  return miss >= 0 ? `line ${miss + 1} is new text that no chunk covers` : null;
}

export interface SourceProgress {
  total: number;
  done: number;
  todo: number[]; // chunk numbers neither cited by a fact nor listed in _skipped.txt
}

/**
 * Stage 4 completeness: a chunk is processed only when a fact cites it or
 * _skipped.txt lists it with a reason. Every source counts, including ra-comments.
 */
export function chunkProgress(chunks: Chunk[], facts: Fact[], skipped: Map<string, string>) {
  // quoting only the "Description:" line rw:fetch writes into ra-comments does not count as reading the chunk
  const isAchMetadata = (e: Evidence) => e.source_id === "ra-comments" && /^\s*description\s*:/i.test(e.quote ?? "");
  const cited = new Set(facts.flatMap((f) => (f.evidence ?? []).filter((e) => !isAchMetadata(e)).map((e) => e.chunk_id)));
  const bySource = new Map<string, SourceProgress>();
  const unprocessed: Chunk[] = [];
  for (const c of chunks) {
    const s = bySource.get(c.source_id) ?? { total: 0, done: 0, todo: [] };
    s.total++;
    if (cited.has(c.chunk_id) || skipped.has(c.chunk_id)) s.done++;
    else {
      s.todo.push(c.n);
      unprocessed.push(c);
    }
    bySource.set(c.source_id, s);
  }
  return { bySource, unprocessed };
}

/** The next extraction batch: up to `max` unprocessed chunks of the first unfinished source, within a span of 10. */
export function nextBatch(gameId: string, bySource: Map<string, SourceProgress>, max = 8): string | null {
  for (const [src, s] of bySource) {
    if (!s.todo.length) continue;
    const from = s.todo[0];
    const within = s.todo.filter((n) => n - from < 10).slice(0, max);
    return `npm run rw:chunks -- ${gameId} --source ${src} --from ${from} --to ${within[within.length - 1]}`;
  }
  return null;
}

/** [1,2,3,5,7,8] -> "1-3, 5, 7-8" */
export function compressRanges(ns: number[]): string {
  if (!ns.length) return "";
  const out: string[] = [];
  let a = ns[0];
  let b = ns[0];
  for (let i = 1; i <= ns.length; i++) {
    if (ns[i] === b + 1) b = ns[i];
    else {
      out.push(a === b ? `${a}` : `${a}-${b}`);
      a = b = ns[i];
    }
  }
  return out.join(", ");
}

// ---------------------------------------------------------------------------
// Fingerprints: detect stale downstream artifacts by content, not mtimes
// (git checkouts and clones reset mtimes).
// ---------------------------------------------------------------------------
export function fingerprint(value: unknown): string {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return createHash("sha1").update(text.replace(/\r\n/g, "\n")).digest("hex").slice(0, 16);
}

/** Content of a file for fingerprinting; JSON outputs drop their generated_at timestamp. */
function fpContent(p: string): string {
  if (!exists(p)) return "";
  const text = readText(p);
  if (!p.endsWith(".json")) return text;
  const { generated_at: _ignored, ...rest } = JSON.parse(text);
  return JSON.stringify(rest);
}

export function fingerprintFiles(files: string[]): string {
  return fingerprint(files.map((f) => `${path.basename(f)}\n${fpContent(f)}`).join("\n\u0000\n"));
}

/** What rw:verify reads: every fact file, the chunks, aliases, corroborations and resolutions. */
export function verifyInputFiles(P: ReturnType<typeof paths>): string[] {
  const factFiles = exists(P.factsDir)
    ? fs.readdirSync(P.factsDir).filter((f) => f.endsWith(".jsonl")).sort().map((f) => path.join(P.factsDir, f))
    : [];
  return [...factFiles, P.chunks, P.aliases, P.corroborations, P.resolutions, P.achievements];
}

/** What rw:qa reads: verified facts, graph, roadmap and every chapter draft. */
export function qaInputFiles(P: ReturnType<typeof paths>, chapterNs: number[]): string[] {
  return [P.verified, P.graph, P.roadmap, path.join(P.chaptersDir, "00_overview.md"), ...chapterNs.map((n) => path.join(P.chaptersDir, chapterFile(n)))];
}

export function chapterInputFiles(P: ReturnType<typeof paths>, chapterNs: number[]): string[] {
  return [path.join(P.chaptersDir, "00_overview.md"), ...chapterNs.map((n) => path.join(P.chaptersDir, chapterFile(n)))];
}

export function loadChunks(p: string): Map<string, Chunk> {
  const m = new Map<string, Chunk>();
  for (const c of readJsonl<Chunk>(p)) m.set(c.chunk_id, c);
  return m;
}

export const CITE_RE = /\[\[([A-Za-z0-9_\-]+(?:\s*,\s*[A-Za-z0-9_\-]+)*)\]\]/g;
export const ACH_RE = /\[ACHIEVEMENT:\s*(\d+)\s*\]/g;
/** [[...]] blocks that are not a list of fact ids, e.g. a writer note left in citation brackets (23372 ch1). */
export const malformedCites = (text: string): string[] =>
  [...text.matchAll(/\[\[([^\]\n]*)\]\]/g)].map((m) => m[0]).filter((s) => !new RegExp(`^${CITE_RE.source}$`).test(s));
export const MERMAID_RE = /\[MERMAID\]/g;

export function chapterFile(n: number | string) {
  return typeof n === "number" ? `${String(n).padStart(2, "0")}.md` : `${n}.md`;
}

// ---------------------------------------------------------------------------
// Per-fact checks shared by rw:verify and rw:extract (deterministic, no model judgement)
// ---------------------------------------------------------------------------
export const FACT_TYPES = new Set<string>([
  "location", "transition", "event", "boss", "enemy", "item", "shop", "npc", "quest",
  "mechanic", "missable", "ponr", "achievement", "map", "save_point", "tip",
]);

/**
 * Box-drawn tables wrap each cell's sentence over several lines, with the other columns' borders between
 * the pieces:
 *    ) Gold Skulltula [001]  |o| This one is located inside the Deku       |  _  |
 *    )                       |o| Tree at the beginning of the game, in the | |_| |
 * so a correct quote ("inside the Deku Tree at the beginning") is never verbatim in the raw text. This
 * returns the text with every such table read column by column: within a run of lines holding 2+ pipes,
 * the pipe positions shared by all lines are the column borders, and each column's pieces are joined
 * with spaces. Text outside tables is kept as is. In 10113 the gf2 tables caused 247 of 351 rejects.
 */
export function unboxText(text: string): string {
  const lines = text.split(/\r?\n/);
  const out: string[] = [];
  const pipes = (l: string) => [...l].flatMap((ch, i) => (ch === "|" ? [i] : []));
  // a row of cells; a rule line with no letters (")-----)-(----+ |_| |") ends the block, since its pipes sit elsewhere
  const isRow = (l: string) => pipes(l).length >= 2 && /[\p{L}\p{N}]/u.test(l);
  for (let i = 0; i < lines.length; ) {
    if (!isRow(lines[i])) {
      out.push(lines[i++]);
      continue;
    }
    let j = i;
    while (j < lines.length && isRow(lines[j])) j++;
    const block = lines.slice(i, j);
    let shared = pipes(block[0]);
    for (const l of block.slice(1)) {
      const p = new Set(pipes(l));
      shared = shared.filter((x) => p.has(x));
    }
    const cuts = [-1, ...shared];
    const cols: string[][] = cuts.map(() => []);
    for (const l of block) cuts.forEach((c, k) => cols[k].push(l.slice(c + 1, k + 1 < cuts.length ? cuts[k + 1] : undefined)));
    out.push(cols.map((c) => c.map((x) => x.trim()).filter(Boolean).join(" ")).filter(Boolean).join("\n"));
    i = j;
  }
  return out.join("\n");
}
const unboxCache = new WeakMap<Chunk, string>();
const unboxed = (c: Chunk): string => {
  let u = unboxCache.get(c);
  if (u === undefined) unboxCache.set(c, (u = unboxText(c.text)));
  return u;
};

/**
 * null when the quote appears verbatim (normalized) in the chunk, or in its tables read column by column
 * (unboxText); "..." may join two verbatim parts in order.
 */
export function quoteProblem(ev: Evidence, chunk: Chunk | undefined): string | null {
  if (!chunk) return `chunk ${ev.chunk_id} does not exist`;
  if (chunk.source_id !== ev.source_id) return `chunk ${ev.chunk_id} belongs to ${chunk.source_id}, not ${ev.source_id}`;
  const q = ev.quote || "";
  const parts = q.split(/\.\.\.|…/).map(norm).filter(Boolean);
  if (!parts.length || norm(q).length < 12) return `quote too short: "${q}"`;
  const found = (hay: string) => {
    let pos = 0;
    for (const p of parts) {
      const i = hay.indexOf(p, pos);
      if (i === -1) return false;
      pos = i + p.length;
    }
    return true;
  };
  if (found(norm(chunk.text))) return null;
  const u = unboxed(chunk);
  if (u !== chunk.text && found(norm(u))) return null;
  // A quote copied from a boxed layout carries the border pipes and the neighbouring column's text between its
  // lines (909: 26 of 30 rejects). Accept it when each of its lines, cut at the pipes, is verbatim in the chunk in order.
  if (q.includes("|")) {
    const segs = q.split(/\.\.\.|…|\||\r?\n/).map(norm).filter((x) => x.length >= 4);
    const hay = norm(chunk.text);
    let pos = 0;
    const ok = segs.every((x) => {
      const i = hay.indexOf(x, pos);
      if (i === -1) return false;
      pos = i + x.length;
      return true;
    });
    if (ok && segs.join("").length >= 12) return null;
  }
  return `quote not found verbatim in ${ev.chunk_id}: "${q.slice(0, 80)}"`;
}

export interface FactCheckContext {
  chunks: Map<string, Chunk>;
  achIds: Set<number>;
  achDescs: Set<string>; // norm(description) of every achievement
}

export function factCheckContext(chunks: Map<string, Chunk>, ach: AchievementsFile): FactCheckContext {
  return { chunks, achIds: new Set(ach.achievements.map((a) => a.id)), achDescs: new Set(ach.achievements.map((a) => norm(a.description))) };
}

const HARD_FAIL_RE = /bad id|unknown type|missing text|achievement description|low quote overlap|unquoted number/;

/**
 * Words that explain a table-row quote: the table's header row above it, and the legend lines that define the
 * header's abbreviations ("HPT – The total amount of HP you now have."), from the chunk before the header to the row.
 * A quote like "| 2 | 7 | 7 | 7 | 22 | ..." holds only numbers, so without this every fact stated from a
 * stats table failed the word-overlap check (game 1471: 24 rejects in one batch). Only these source words are
 * added, so a fact that invents details still fails. "" when the quote is not a table row.
 */
export function tableContext(quote: string, chunk: Chunk | undefined, chunks: Map<string, Chunk>): string {
  if (!chunk || (quote.match(/\|/g) ?? []).length < 3 || /[a-z]{4,}/i.test(quote.replace(/\|/g, " ").replace(/\b[A-Z]{1,6}\b/g, ""))) return "";
  const own = chunk.text.split(/\r?\n/);
  const rowStart = norm(quote.split(/\.\.\.|…/)[0]).slice(0, 40);
  let at = own.findIndex((l) => norm(l).includes(rowStart));
  if (at < 0) at = own.length;
  // header: the nearest pipe row above with letters in it. A long table runs on over several chunks
  // (1471's level table spans gf1#56-60), so walk back up to 6 chunks to find it.
  const isHeader = (l: string) => (l.match(/\|/g) ?? []).length >= 3 && /[A-Za-z]{2,}/.test(l);
  let above = own.slice(0, at);
  let header = [...above].reverse().find(isHeader);
  let headerN = chunk.n;
  for (let n = chunk.n - 1; !header && n >= chunk.n - 6; n--) {
    const t = chunks.get(`${chunk.source_id}#${n}`)?.text;
    if (t === undefined) break;
    const lines = t.split(/\r?\n/);
    above = [...lines, ...above];
    header = [...lines].reverse().find(isHeader);
    headerN = n;
  }
  if (!header) return "";
  const abbrs = new Set((header.match(/[A-Za-z][A-Za-z.%]*/g) ?? []).map((a) => a.toUpperCase()));
  if (!abbrs.size) return "";
  // the legend sits next to the header: anywhere from the chunk before the header's chunk to the row's chunk
  const prevOfHeader = chunks.get(`${chunk.source_id}#${headerN - 1}`)?.text.split(/\r?\n/) ?? [];
  const legend = [...prevOfHeader, ...above, ...own.slice(at)]
    .map((l) => l.match(/^\s*([A-Za-z][A-Za-z.%]*)\s*(?:[-–—:=]|\.{2,})\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => Boolean(m && abbrs.has(m[1].toUpperCase())))
    .map((m) => m[2]);
  return [header, ...legend].join(" ");
}

/**
 * Route tokens: the exact directions, step counts and room/floor numbers in a piece of text ("5 down",
 * "2 left", "room 4", "floor 3"). Sources disagree on these and a one-digit slip sends the player the wrong
 * way (StarTropics II: "6 down" written as "5 down"), so a claim's tokens must all appear in the text it
 * cites. north/south/east/west count as up/down/right/left, and number words up to twelve as digits.
 */
const NUM_WORDS: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12" };
const DIR_WORD: Record<string, string> = { up: "up", north: "up", down: "down", south: "down", left: "left", west: "left", right: "right", east: "right" };
const DIR_ALT = "up|down|left|right|north|south|east|west";
const UNIT = "(?:more\\s+)?(?:(?:steps?|tiles?|squares?|screens?|spaces?|times?|panels?|blocks?|rooms?)\\s+)?(?:to\\s+the\\s+|toward\\s+the\\s+)?";
const COUNT_DIR_RE = new RegExp(`\\b(\\d+)\\s*${UNIT}(${DIR_ALT})\\b`, "g");
const DIR_COUNT_RE = new RegExp(`\\b(${DIR_ALT})\\s+(?:for\\s+|by\\s+)?(\\d+)\\b(?!\\s*(?:hp|%|hearts?|damage|coins?|gold|exp|xp))`, "g");
const WORD_COUNT_RE = new RegExp(`\\b(${Object.keys(NUM_WORDS).join("|")})\\b(?=\\s+(?:more\\s+)?(?:(?:steps?|tiles?|squares?|screens?|spaces?|blocks?|rooms?)\\s+)?(?:to\\s+the\\s+)?(?:${DIR_ALT})\\b)`, "g");
// the direction first: "go east one more screen" (980: the source said this, the draft "one screen east", and the
// check saw "1 right" missing from the source, costing 2 repair calls). Needs a unit, so "north one of the doors" stays.
const DIR_WORD_COUNT_RE = new RegExp(`\\b(${DIR_ALT})\\s+(?:for\\s+|by\\s+)?(${Object.keys(NUM_WORDS).join("|")})\\b(?=\\s+(?:more\\s+)?(?:steps?|tiles?|squares?|screens?|spaces?|blocks?|rooms?)\\b)`, "g");
export function routeTokens(text: string): string[] {
  const t = text
    .replace(/\[\[[^\]\n]*\]\]|\[ACHIEVEMENT:\s*\d+\s*\]/g, " ")
    .toLowerCase()
    .replace(WORD_COUNT_RE, (w) => NUM_WORDS[w])
    .replace(DIR_WORD_COUNT_RE, (_m, dir: string, w: string) => `${dir} ${NUM_WORDS[w]}`);
  const out = new Set<string>();
  for (const m of t.matchAll(COUNT_DIR_RE)) out.add(`${m[1]} ${DIR_WORD[m[2]]}`);
  for (const m of t.matchAll(DIR_COUNT_RE)) out.add(`${m[2]} ${DIR_WORD[m[1]]}`);
  for (const m of t.matchAll(/\broom\s*#?\s*(\d+)\b/g)) out.add(`room ${m[1]}`);
  for (const m of t.matchAll(/\b(b?)(\d+)f\b|\b(basement\s+)?floor\s*#?\s*(\d+)\b/g)) out.add(`floor ${m[1] || m[3] ? "b" : ""}${m[2] ?? m[4]}`);
  return [...out];
}

/**
 * Lines of a chapter whose step counts ("5 down") are not in the facts they cite: the first-draft version of
 * rw:qa's route check, so rw:write repairs them in the same pass. Room and floor numbers are left to rw:qa.
 */
export function routeCountMismatches(text: string, factById: Map<string, { text?: string; evidence?: { quote?: string; translation?: string }[] }>): string[] {
  const out: string[] = [];
  text.split(/\r?\n/).forEach((line, i) => {
    const fids = [...line.matchAll(CITE_RE)].flatMap((m) => m[1].split(",").map((s) => s.trim()));
    if (!fids.length) return;
    const material = fids.flatMap((fid) => {
      const f = factById.get(fid);
      return f ? [f.text ?? "", ...(f.evidence ?? []).map((e) => `${e.quote ?? ""} ${e.translation ?? ""}`)] : [];
    });
    const wrong = material.length ? missingRouteTokens(line, material).filter((x) => !/^(room|floor) /.test(x)) : [];
    if (wrong.length) out.push(`line ${i + 1}: route mismatch: ${wrong.join(", ")} not in the cited fact(s) ${fids.join(", ")} — copy the direction and count exactly from the source (or show both values when guides disagree): "${line.replace(CITE_RE, "").trim().slice(0, 90)}…"`);
  });
  return out;
}

/**
 * Internal source labels in reader text ("gf1", "Gamefaqs 2's directions", "per guide 3"): the writer sees guides as
 * gf1..gfN, but the player knows them by author and title. Citations ([[...]]) are not text.
 */
export function internalLabels(text: string): string[] {
  const bare = text.replace(/```[\s\S]*?```/g, " ").replace(/\[\[[^\]\n]*\]\]/g, " ").replace(/\]\([^)]*\)/g, "]");
  const labels = [...bare.matchAll(/\b(?:gf\d+|ra-comments[\w-]*|ra-guide[\w-]*|gamefaqs[ \t]*#?\d+|(?:guide|source|faq)[ \t]*#?\d+)\b/gi)].map((m) => m[0]);
  // a diagram node id used as a heading or in prose ("### Chapter_1_Prelude")
  const nodeIds = [...bare.matchAll(/\b[A-Za-z]+(?:_[A-Za-z0-9]+)+\b/g)].map((m) => m[0]).filter((s) => /^[A-Z]/.test(s));
  return [...new Set([...labels, ...nodeIds])];
}

/** The route tokens of `claim` that none of `sources` contains. */
export function missingRouteTokens(claim: string, sources: string[]): string[] {
  const have = new Set(sources.flatMap(routeTokens));
  return routeTokens(claim).filter((x) => !have.has(x));
}

/**
 * Schema + evidence checks for one fact (everything except duplicate ids, which need the whole set).
 * Returns the problems, the evidence that survived, and whether the fact must be rejected.
 */
export function checkFact(f: Fact, ctx: FactCheckContext): { problems: string[]; evidence: Evidence[]; reject: boolean } {
  const problems: string[] = [];
  const fid = f.id ?? "";
  if (!/^[a-z0-9][a-z0-9\-]*-\d+-\d+$/.test(fid)) problems.push(`bad id format (want <source>-<chunk n>-<k>)`);
  // models invent "tactic" for boss counter-strategies; the schema calls them tips (Final Fantasy 1449: 25 rejects)
  if (f.type === ("tactic" as string)) f.type = "tip";
  if (!FACT_TYPES.has(f.type)) problems.push(`unknown type "${f.type}"`);
  if (!f.text || !f.subject || !f.predicate) problems.push("missing text/subject/predicate");
  for (const a of f.achievement_ids ?? []) if (!ctx.achIds.has(Number(a))) problems.push(`unknown achievement id ${a}`);

  const goodEv: Evidence[] = [];
  for (const ev of f.evidence ?? []) {
    const err = quoteProblem(ev, ctx.chunks.get(ev.chunk_id));
    if (err) problems.push(err);
    else {
      const qNorm = norm(ev.quote);
      // achievement metadata: the "Description:" line rw:fetch writes into ra-comments, or any quote identical to a description
      const isAchMetadata = ctx.achDescs.has(qNorm) || (ev.source_id === "ra-comments" && qNorm.startsWith("description"));
      if (isAchMetadata || (qNorm.startsWith("description") && f.type !== "achievement")) {
        problems.push(`quote is an achievement description — facts must cite guide text or RA comments, not achievement metadata`);
      } else {
        goodEv.push({ ...ev, stance: ev.stance ?? "supports" });
      }
    }
  }

  // Quote overlap audit for gameplay facts: check if fact text introduces unverified claims
  if (f.type !== "achievement" && goodEv.length > 0 && f.text) {
    // a non-English quote carries an English `translation`; compare the fact text against that
    const quoteTerms = new Set(goodEv.flatMap((e) => keyTerms(e.translation ? `${e.quote} ${e.translation}` : e.quote)));
    for (const e of goodEv) for (const w of keyTerms(tableContext(e.quote, ctx.chunks.get(e.chunk_id), ctx.chunks))) quoteTerms.add(w);
    const textTerms = keyTerms(f.text);
    if (textTerms.length >= 6) {
      const overlap = textTerms.filter((w) => quoteTerms.has(w)).length;
      const ratio = overlap / textTerms.length;
      if (ratio < 0.2) {
        const untranslated = goodEv.some((e) => !e.translation && /[^\p{Script=Latin}\p{N}\p{P}\p{S}\s]/u.test(e.quote ?? ""));
        problems.push(
          `low quote overlap (${Math.round(ratio * 100)}%): fact text contains words not in evidence quote — ensure fact does not invent details` +
            (untranslated ? ` (the quote is not in English: add an English "translation" to its evidence entry)` : ""),
        );
      }
    }
  }

  // Number audit: HP, prices, counts, and other multi-digit numbers in the fact text must appear in its quotes
  // (single digits are tolerated: room/floor ordinals often come from a section heading).
  if (goodEv.length > 0 && f.text) {
    const digits = (s: string) => s.replace(/(\d),(?=\d{3})/g, "$1");
    const quoteNums = new Set(goodEv.flatMap((e) => digits(`${e.quote} ${e.translation ?? ""}`).match(/\d+/g) ?? []));
    const missing = [...new Set(digits(f.text).match(/\b\d{2,}\b/g) ?? [])].filter((n) => !quoteNums.has(n));
    if (missing.length) problems.push(`unquoted number(s) ${missing.join(", ")}: every multi-digit number in the fact text must appear in an evidence quote`);
  }

  // Route audit: a direction count or room number in the fact text ("5 down", "room 4") must be in a quote,
  // single digits included. Phrased as "unquoted number" so rw:extract widens the quote or repairs the fact.
  if (goodEv.length > 0 && f.text) {
    // room and floor numbers often come from a section heading above the quote, so only step counts are required
    const wrong = missingRouteTokens(f.text, goodEv.map((e) => `${e.quote} ${e.translation ?? ""}`)).filter((x) => !/^(room|floor) /.test(x));
    if (wrong.length) problems.push(`unquoted number(s) ${wrong.join(", ")}: every direction count in the fact text must appear in an evidence quote`);
  }

  const reject = !goodEv.some((e) => e.stance === "supports") || problems.some((p) => HARD_FAIL_RE.test(p));
  return { problems, evidence: goodEv, reject };
}

// ---------------------------------------------------------------------------
// Quote widening (rw:extract saves facts with it instead of a repair call)
// ---------------------------------------------------------------------------
/**
 * "Unquoted number" and "low quote overlap" are the rules a model most often trips: its quote is a fragment
 * that stops short of the number or words it states. Instead of spending a repair call:
 *  1. widen the quote to its verbatim sentence (guides are hard-wrapped, so a sentence spans lines; it stops
 *     at sentence punctuation or a blank line), and
 *  2. if a multi-digit number is still missing, prepend the nearest heading line above that holds it
 *     ("ROOM #02:"), joined with "..." as the quote rules allow.
 * The fact is then re-checked with the normal rules, so nothing that fails them gets through.
 */
const MAX_WIDE_QUOTE = 400;
const numbersIn = (s: string) => s.replace(/(\d),(?=\d{3})/g, "$1").match(/\b\d+\b/g) ?? [];
function lastEnd(s: string, re: RegExp): number {
  let end = 0;
  for (const m of s.matchAll(re)) end = m.index! + m[0].length;
  return end;
}
export function widenQuote(f: Fact, chunks: Map<string, Chunk>, extraSentences = 0, back = false): Fact | null {
  let changed = false;
  const want = [...new Set(numbersIn(f.text ?? "").filter((n) => n.length >= 2))];
  const evidence = f.evidence.map((e) => {
    const ch = chunks.get(e.chunk_id);
    const first = (e.quote ?? "").split(/\.\.\.|…/)[0];
    // words of any script (22488: Japanese quotes never widened); Japanese has no spaces, so one long run counts
    const words = first.match(/[\p{L}\p{N}']+/gu);
    const cjk = CJK_RUN.test(first);
    CJK_RUN.lastIndex = 0;
    if (!ch || !words || (words.length < 2 && !(cjk && words[0].length >= 4))) return e;
    const re = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^\\p{L}\\p{N}']+"), "iu");
    // sentence ends: English punctuation + space, Japanese 。！？, a blank line; in Japanese guides a line is
    // usually one list item or table row, so a line break ends it too
    const SENT_BEFORE = cjk ? /[.!?]["')\]]*\s+|[。！？]|\n/g : /[.!?]["')\]]*\s+/g;
    const SENT_AFTER = cjk ? /[.!?](\s|$)|[。！？]|\n/ : /[.!?](\s|$)|\n[ \t]*\n/;
    // widen within the raw text, or else within its tables read by column (unboxText)
    let c = { text: ch.text };
    let m = re.exec(c.text);
    if (!m && (c = { text: unboxed(ch) }).text !== ch.text) m = re.exec(c.text);
    if (!m) return e;
    const before = c.text.slice(0, m.index);
    let start = Math.max(lastEnd(before, SENT_BEFORE), lastEnd(before, /\n[ \t]*\n/g));
    // facts often name the place from the sentence before ("In the King's room ... You'll find in the chests: 120 Gold")
    if (back && start > 0 && !/\n[ \t]*\n\s*$/.test(c.text.slice(0, start))) {
      const prior = c.text.slice(0, start).replace(/\s+$/, "");
      const prevStart = Math.max(lastEnd(prior.slice(0, -1), SENT_BEFORE), lastEnd(prior, /\n[ \t]*\n/g));
      start = prevStart;
    }
    const afterEnd = c.text.slice(m.index + m[0].length).search(SENT_AFTER);
    let end = afterEnd < 0 ? c.text.length : m.index + m[0].length + afterEnd + 1;
    // facts often join a sentence with the next one ("After just a few steps. You fall into ...")
    for (let i = 0; i < extraSentences && end < c.text.length; i++) {
      const rest = c.text.slice(end);
      if (/^\s*\n[ \t]*\n/.test(rest)) break; // paragraph ends here
      const stop = rest.replace(/^\n/, " ").search(SENT_AFTER);
      end = stop < 0 ? c.text.length : end + stop + 1;
    }
    let quote = c.text.slice(start, end).replace(/\s+/g, " ").trim();
    if (quote.length > MAX_WIDE_QUOTE || quote.length <= first.trim().length) quote = first.trim();
    // a number still missing: take it from the nearest short heading-like line above, within the same section
    const have = new Set(numbersIn(quote));
    const lines = c.text.slice(Math.max(0, start - 3000), start).split(/\r?\n/).reverse();
    for (const n of want.filter((x) => !have.has(x))) {
      const head = lines.map((l) => l.trim()).find((l) => l.length <= 60 && new RegExp(`\\b${n}\\b`).test(l) && !/[.!?]\s+\S/.test(l));
      if (head && head.length + quote.length + 5 <= MAX_WIDE_QUOTE) quote = `${head} ... ${quote}`;
    }
    if (quote === (e.quote ?? "").trim()) return e;
    changed = true;
    return { ...e, quote };
  });
  return changed ? { ...f, evidence } : null;
}
