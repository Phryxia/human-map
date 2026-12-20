import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const REPO = fileURLToPath(new URL("..", import.meta.url));
const BRANCH = "claude/human";

function parseArgs(argv) {
  const out = { since: "", from: "", count: 5 };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--since") out.since = argv[i + 1];
    if (argv[i] === "--from") out.from = argv[i + 1];
    if (argv[i] === "--count") out.count = Number(argv[i + 1]);
  }
  return out;
}

function changedDocs(args) {
  const range = args.from ? `${args.from}..origin/${BRANCH}` : `origin/${BRANCH}`;
  const gitArgs = ["-C", REPO, "log", range, "--format=@%H", "--name-only", "--diff-filter=AM", "--", "docs"];
  if (args.since) gitArgs.splice(4, 0, `--since=${args.since}`);
  const log = execFileSync("git", gitArgs, { encoding: "utf8" });
  const pairs = [];
  let commit = "";
  for (const line of log.split("\n")) {
    if (line.startsWith("@")) {
      commit = line.slice(1);
      continue;
    }
    const m = line.match(/^docs\/([a-z0-9-]+)\.md$/);
    if (m && commit) pairs.push({ commit, id: m[1] });
  }
  return pairs;
}

function pick(pairs, count) {
  const seen = new Set();
  const scored = pairs
    .map((p) => ({ ...p, key: createHash("sha256").update(p.commit + p.id).digest("hex") }))
    .sort((a, b) => (a.key < b.key ? -1 : 1));
  const out = [];
  for (const p of scored) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
    if (out.length === count) break;
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (!args.since && !args.from) {
  console.error("사용: node ops/pick.mjs (--from <지난 검수 커밋> | --since <기간>) [--count 5]");
  process.exit(2);
}
const pairs = changedDocs(args);
if (!pairs.length) console.log("(바뀐 문서 없음)");
for (const p of pick(pairs, args.count)) console.log(`${p.id}\t${p.commit.slice(0, 7)}`);
