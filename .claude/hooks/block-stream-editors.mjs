import { readFileSync } from "node:fs";

const BANNED = /(^|[^A-Za-z0-9_-])(sed|gsed|awk|gawk|mawk|nawk|perl)([^A-Za-z0-9_-]|$)/;

function readCommand() {
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    return String(input?.tool_input?.command ?? "");
  } catch {
    return "";
  }
}

const command = readCommand();
const match = command.match(BANNED);
if (match) {
  process.stderr.write(
    `차단: Bash 명령에 ${match[2]} 가 들어 있다. sed, awk, perl 은 읽기와 출력 거르기에도 쓰지 않는다. 파일은 Read 로 읽고, 출력은 grep 으로 거르고, 편집은 Edit 로 하고, 새 파일은 Write 로 만든다. grep 패턴에 이 낱말을 넣어야 하면 s[e]d 처럼 쓴다.\n`,
  );
  process.exit(2);
}
process.exit(0);
