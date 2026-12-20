import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const REPO = fileURLToPath(new URL("..", import.meta.url));
const HOST_CAP = 0.1;

function git(args) {
  return execFileSync("git", ["-C", REPO, ...args], { encoding: "utf8" });
}

function share(counts, total) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => ({ k, v, r: v / total }));
}

function fragments(since) {
  const changed = new Set(
    git(["log", "origin/claude/human", `--since=${since}`, "--format=", "--name-only", "--", "docs"])
      .split("\n")
      .filter((l) => /^docs\/[a-z0-9-]+\.md$/.test(l) && fs.existsSync(`${REPO}/${l}`)),
  );
  const frags = [];
  for (const path of changed) {
    for (const line of fs.readFileSync(`${REPO}/${path}`, "utf8").split("\n")) {
      const m = line.match(/^\[\^\d+\]: \[([^\]]+)\] .*?, (\d{4}|발행일 미상)[-\d]*, (https?:\/\/[^\s,]+)/);
      if (m) frags.push({ kind: m[1], year: m[2], host: new URL(m[3]).host });
    }
  }
  return frags;
}

function line() {
  const frags = fragments("7 days ago");
  if (!frags.length) return "인간 7일 동안 바뀐 문서 0개";
  const kinds = {};
  const hosts = {};
  let old = 0;
  for (const f of frags) {
    kinds[f.kind] = (kinds[f.kind] ?? 0) + 1;
    hosts[f.host] = (hosts[f.host] ?? 0) + 1;
    if (f.year !== "발행일 미상" && Number(f.year) < 1990) old += 1;
  }
  const overHost = share(hosts, frags.length)
    .filter((x) => x.r > HOST_CAP)
    .map((x) => `${x.k} ${Math.round(x.r * 100)}%`);
  const kindText = share(kinds, frags.length)
    .map((x) => `${x.k} ${x.v}`)
    .join(" ");
  return `인간 바뀐 문서의 파편 ${frags.length}개, 종류 ${kindText}, 1990년 전 ${old}개, 호스트 상한 넘음: ${overHost.join(", ") || "없음"}`;
}

console.log(line());
