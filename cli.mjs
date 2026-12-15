// Command line for the circuit rules: one command per line on stdin.
// Output is ids and numbers only, so verify.py can compare it exactly in every language.
import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('./lib.js');

const num = x => {
  const p = 10000, n = Math.floor(Math.abs(x) * p + 0.5), s = String(n).padStart(5, '0');
  return (x < 0 && n !== 0 ? '-' : '') + s.slice(0, s.length - 4) + '.' + s.slice(s.length - 4);
};

function run(line) {
  const parts = line.trim().split(/\s+/);
  const cmd = parts[0];
  try {
    if (cmd === 'parse') return 'OK R=' + num(S.parse(parts.slice(1).join(' ')));
    if (cmd === 'current') return 'OK I=' + num(S.current(parts[1], parts.slice(2).join(' ')));
    throw Object.assign(new Error('ERR_UNKNOWN_COMMAND'), { code: 'ERR_UNKNOWN_COMMAND', params: { name: cmd } });
  } catch (error) {
    const params = error.params || {};
    const detail = params.pos !== undefined ? String(params.pos) : (params.char !== undefined ? params.char : (params.name || '-'));
    return 'ERROR ' + (error.code || 'ERR_UNEXPECTED') + ' ' + (detail === '' ? '-' : detail);
  }
}

const rl = createInterface({ input: process.stdin });
rl.on('line', line => {
  if (!line.trim()) return;
  console.log(run(line));
});
