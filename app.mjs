// Page wiring: read the fields, call lib.js, render the result in the chosen language.
import { LOCALES, DEFAULT_LOCALE } from './locales.mjs';

const CORE = window.CircuitCore;
const STORAGE_KEY = 'amer-circuit-solver-locale';
const OHM = '\u03a9';
let locale = DEFAULT_LOCALE;
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && LOCALES[saved]) locale = saved;
} catch (error) { /* storage blocked: keep the default */ }

const t = (key, params) => {
  const table = LOCALES[locale];
  let text = table[key];
  if (text === undefined) return key;
  if (params) text = text.replace(/\{(\w+)\}/g, (whole, name) => (name in params ? params[name] : whole));
  return text;
};
const $ = id => document.getElementById(id);

function applyLocale() {
  const table = LOCALES[locale];
  document.documentElement.lang = locale;
  document.documentElement.dir = table.dir;
  document.title = table.title;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  $('langBtn').textContent = table.toggle;
  run();
}

function run() {
  const out = $('o');
  try {
    const r = CORE.parse($('e').value);
    const volts = Number($('v').value);
    if (!$('v').value.trim() || !Number.isFinite(volts) || !Number.isFinite(volts / r)) throw Object.assign(new Error('ERR_EXPECTED_NUMBER'), { code: 'ERR_EXPECTED_NUMBER', params: { pos: 0 } });
    out.textContent = 'R = ' + r.toFixed(4) + ' ' + OHM + '\nI = ' + (volts / r).toFixed(4) + ' A';
  } catch (error) {
    const code = error && error.code ? error.code : 'ERR_UNEXPECTED';
    out.textContent = t('err.' + code, error && error.params ? error.params : { char: '' });
  }
}

$('calc').addEventListener('click', run);
$('langBtn').addEventListener('click', () => {
  locale = locale === 'ar' ? 'en' : 'ar';
  try { localStorage.setItem(STORAGE_KEY, locale); } catch (error) { /* ignore */ }
  applyLocale();
});

applyLocale();
