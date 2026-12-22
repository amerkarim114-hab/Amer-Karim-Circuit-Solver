// Amer Karim Circuit Solver: equivalent resistance of series/parallel expressions.
// The parser returns numbers and error ids only, so the page can render either language.
(function (root) {
  'use strict';

  function fail(code, params) {
    var error = new Error(code);
    error.code = code;
    error.params = params || {};
    throw error;
  }

  function parse(input) {
    var s = String(input === undefined || input === null ? '' : input).replace(/\s+/g, '');
    var p = 0;

    function num() {
      var m = /^\d+(\.\d+)?/.exec(s.slice(p));
      if (!m) fail('ERR_EXPECTED_NUMBER', { pos: p });
      p += m[0].length;
      var v = parseFloat(m[0]);
      if (!isFinite(v) || v <= 0) fail('ERR_RESISTANCE_POSITIVE');
      return v;
    }

    function atom() {
      if (s[p] === '(') {
        p++;
        var v = par();
        if (s[p] !== ')') fail('ERR_MISSING_CLOSE');
        p++;
        return v;
      }
      return num();
    }

    function ser() {
      var v = atom();
      while (s[p] === '+') { p++; v += atom(); }
      return v;
    }

    function par() {
      var v = ser();
      while (s.slice(p, p + 2) === '||') {
        p += 2;
        var w = ser();
        var lo = Math.min(v, w), hi = Math.max(v, w);
        v = lo / (1 + lo / hi);
      }
      return v;
    }

    var r = par();
    if (!isFinite(r) || r <= 0) fail('ERR_RESISTANCE_POSITIVE');
    if (p !== s.length) fail('ERR_UNEXPECTED', { char: s[p] });
    return r;
  }

  function current(volts, expr) {
    var v = Number(volts);
    if (!isFinite(v)) fail('ERR_EXPECTED_NUMBER', { pos: 0 });
    var result = v / parse(expr);
    if (!isFinite(result)) fail('ERR_EXPECTED_NUMBER', { pos: 0 });
    return result;
  }

  var api = { parse: parse, current: current };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CircuitCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
