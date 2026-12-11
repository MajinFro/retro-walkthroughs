/**
 * Receive one guide's text from the user's own Chrome tab and save it for rw:collect --file.
 *
 *   npm run rw:receive -- <gameId> <sourceId>
 *
 * Used when a guide site's Cloudflare check blocks the headless browser (rw:collect) but the user can
 * open the page in their own Chrome (see "Blocked guides" in the generate-walkthrough skill). Listens on
 * 127.0.0.1:47045 for a single POST of plain text, writes scratch/<gameId>-<sourceId>.txt, and exits.
 * In the page (Claude in Chrome javascript tool):
 *   await fetch('http://127.0.0.1:47045/', {method: 'POST', body: <guide text>, targetAddressSpace: 'loopback'}).then(r => r.text())
 * Chrome asks the user once to allow the site to reach the local network.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const [gameId, sourceId] = process.argv.slice(2);
if (!/^\d+$/.test(gameId ?? "") || !/^[a-z0-9][a-z0-9-]{1,40}$/.test(sourceId ?? "")) {
  console.error("Usage: npm run rw:receive -- <gameId> <sourceId>");
  process.exit(1);
}
const PORT = 47045;
const TIMEOUT_MS = 10 * 60_000;
const out = path.join(process.cwd(), "scratch", `${gameId}-${sourceId}.txt`);
fs.mkdirSync(path.dirname(out), { recursive: true });

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Private-Network": "true",
};
const timer = setTimeout(() => {
  console.error(`No text received in ${TIMEOUT_MS / 60_000} minutes; stopped.`);
  process.exit(1);
}, TIMEOUT_MS);

const srv = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, cors);
    res.end();
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405, cors);
    res.end();
    return;
  }
  let body = "";
  req.setEncoding("utf8");
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    fs.writeFileSync(out, body.replace(/\r?\n/g, "\r\n"), "utf8");
    res.writeHead(200, cors);
    res.end(String(body.length));
    clearTimeout(timer);
    console.log(`Saved ${body.length.toLocaleString()} chars -> ${path.relative(process.cwd(), out)}`);
    console.log(`Next: npm run rw:collect -- ${gameId} "<page url>" --file "${out}" --id ${sourceId} --site <site> --title "<title>" --author <author>`);
    srv.close();
  });
});
srv.listen(PORT, "127.0.0.1", () => console.log(`Listening on 127.0.0.1:${PORT} for ${gameId}/${sourceId} (stops after 10 minutes)`));
