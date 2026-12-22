const assert = require('node:assert/strict');
const { test } = require('node:test');
const core = require('../lib.js');
test('series and parallel', () => {
  assert.equal(core.parse('10+20'), 30);
  assert.equal(core.parse('10||10'), 5);
  assert.equal(core.parse('(10+20)||30'), 15);
  assert.equal(core.current(12, '(10+20)||30'), 0.8);
});
test('invalid inputs', () => {
  for (const expr of ['', '0', '10||', '(10', '10x', '9'.repeat(400)]) {
    assert.throws(() => core.parse(expr));
  }
  assert.throws(() => core.current(Infinity, '10'));
});
test('large parallel values remain finite', () => {
  const n = '1' + '0'.repeat(200);
  const r = core.parse(n + '||' + n);
  assert.ok(Number.isFinite(r));
  assert.equal(r, 5e199);
});
