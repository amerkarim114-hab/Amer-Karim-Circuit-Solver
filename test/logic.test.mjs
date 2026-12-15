// Shared fixtures: the same cases the Python, C++ and Java builds must reproduce.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const cases = JSON.parse(readFileSync(new URL("../cases.json", import.meta.url), "utf8"));

const num4 = (x) => {
  const n = Math.floor(Math.abs(x) * 10000 + 0.5);
  const s = String(n).padStart(5, "0");
  return (x < 0 && n !== 0 ? "-" : "") + s.slice(0, s.length - 4) + "." + s.slice(s.length - 4);
};

const run = (input) => {
  const [cmd, ...a] = input.trim().split(/\s+/);
  try {
    if (cmd === "parse") return "OK R=" + num4(S.parse(a.join(" ")));
    if (cmd === "current") return "OK I=" + num4(S.current(a[0], a.slice(1).join(" ")));
    return "ERROR ERR_UNKNOWN_COMMAND " + cmd;
  } catch (error) {
    const p = error.params || {};
    const detail = p.pos !== undefined ? String(p.pos) : (p.char !== undefined ? p.char : "-");
    return "ERROR " + (error.code || "ERR_UNEXPECTED") + " " + (detail === "" ? "-" : detail);
  }
};

for (const item of cases) {
  test(`fixture ${item.name}`, () => {
    assert.equal(run(item.input), item.expected);
  });
}
