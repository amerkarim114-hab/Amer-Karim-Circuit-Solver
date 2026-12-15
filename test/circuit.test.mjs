import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);
const code = (fn) => {
  try { fn(); } catch (error) { return error.code; }
  return "no error";
};

test("series adds", () => {
  assert.equal(S.parse("10+20"), 30);
  assert.equal(S.parse("10+20+30"), 60);
  assert.equal(S.parse(" 10 + 20 "), 30);
});

test("parallel of equal resistors halves", () => {
  close(S.parse("10||10"), 5, 1e-12, "10||10");
  close(S.parse("4||12"), 3, 1e-12, "4||12");
});

test("three in parallel go left to right", () => {
  close(S.parse("2||2||2"), 2 / 3, 1e-12, "2||2||2");
});

test("brackets group a sub-network", () => {
  close(S.parse("(10+20)||30"), 15, 1e-12, "(10+20)||30");
  close(S.parse("((1+1)||(2+2))+1"), 1 + 2 * 4 / 6, 1e-12, "nested");
});

test("+ binds before ||", () => {
  close(S.parse("10+20||30"), 15, 1e-12, "10+20||30");
  close(S.parse("10||20+30"), 500 / 60, 1e-12, "10||20+30");
});

test("current divides the voltage by the resistance", () => {
  close(S.current(12, "6"), 2, 1e-12, "12 V over 6 ohm");
  close(S.current(230, "10+10"), 11.5, 1e-12, "230 V over 20 ohm");
  close(S.current(12, "4||4"), 6, 1e-12, "12 V over 2 ohm");
});

test("bad expressions are refused with an id, not a wrong number", () => {
  assert.equal(code(() => S.parse("10+")), "ERR_EXPECTED_NUMBER");
  assert.equal(code(() => S.parse("(10")), "ERR_MISSING_CLOSE");
  assert.equal(code(() => S.parse("10)")), "ERR_UNEXPECTED");
  assert.equal(code(() => S.parse("10||")), "ERR_EXPECTED_NUMBER");
  assert.equal(code(() => S.parse("0")), "ERR_RESISTANCE_POSITIVE");
  assert.equal(code(() => S.parse("0+10")), "ERR_RESISTANCE_POSITIVE");
  assert.equal(code(() => S.parse("abc")), "ERR_EXPECTED_NUMBER");
  assert.equal(code(() => S.parse("")), "ERR_EXPECTED_NUMBER");
});

test("an equivalent resistance is positive and never above the plain sum", () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 200; i++) {
    const x = 1 + Math.floor(rnd() * 100);
    const y = 1 + Math.floor(rnd() * 100);
    const p = S.parse(x + "||" + y);
    assert.ok(p > 0, "positive");
    assert.ok(p < Math.min(x, y) + 1e-9, "parallel is smaller than either");
    assert.equal(S.parse(x + "+" + y), x + y);
  }
});
