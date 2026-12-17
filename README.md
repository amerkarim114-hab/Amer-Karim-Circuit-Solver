<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim - Circuit Solver

Type a resistor network as an expression and get its equivalent resistance and the current at a
given voltage. `+` is series, `||` is parallel, and brackets group a sub-network. Every answer comes
from `lib.js`, the file the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Circuit-Solver/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Circuit-Solver

## Use

Open the page, type an expression such as `(10+20)||30`, set the voltage, and press the calculate
button. Or call the library:

```js
const S = require("./lib.js");
S.parse("10+20");        // 30      series
S.parse("10||10");       // 5       parallel
S.parse("(10+20)||30");  // 15      a group in parallel with one resistor
S.current(12, "6");      // 2       amps through 6 ohm at 12 V
```

## Interface language

The Arabic interface is the default. The button in the header switches to English and back, and the
choice is remembered in `localStorage` under `amer-circuit-solver-locale`. Arabic mode is right to
left, English mode is left to right.

Every visible word comes from `locales.mjs`, keyed by id, including the four error messages. The
parser in `lib.js` never holds prose: it returns a number, or throws with an `id` and its parameters.

## Grammar and precedence

```
expr   := series ("||" series)*
series := atom ("+" atom)*
atom   := number | "(" expr ")"
```

`+` binds before `||`, so `10+20||30` is `(10+20)||30` and `10||20+30` is `10||(20+30)`. Brackets
override that. Whitespace is ignored.

## Worked examples the tests assert

- `10+20+30` = **60 ohm**
- `10||10` = **5 ohm**, and `4||12` = **3 ohm**
- `2||2||2` = **0.6667 ohm** (parallel applied left to right)
- `(10+20)||30` = **15 ohm**
- `((1+1)||(2+2))+1` = **2.3333 ohm**
- `10+20||30` = **15 ohm** and `10||20+30` = **8.3333 ohm**, pinning the precedence
- `12 V` across `6 ohm` = **2 A**; `230 V` across `10+10` = **11.5 A**

## Refusals

`10+`, `(10`, `10)`, `10||`, `0`, `0+10`, `abc` and the empty string are all refused with an id
instead of returning a wrong number:

| id | meaning |
| --- | --- |
| `ERR_EXPECTED_NUMBER` | a number was expected; the parameter is the position in the expression |
| `ERR_RESISTANCE_POSITIVE` | zero or negative resistance |
| `ERR_MISSING_CLOSE` | a group was opened and never closed |
| `ERR_UNEXPECTED` | a stray character; the parameter is the character |

## Files

| File | Role |
| --- | --- |
| `index.html` | The page: expression box, voltage, result, language button |
| `style.css` | All styling, including the single-column layout below 420px |
| `app.mjs` | Page wiring: reads the fields, calls the parser, renders the chosen language |
| `locales.mjs` | `LOCALES.ar` and `LOCALES.en`, the same keys in both |
| `lib.js` | The parser and solver (browser global `CircuitCore`, or `require` in Node) |
| `logic.py`, `logic.cpp`, `Logic.java` | The same grammar in Python, C++ and Java |
| `cli.mjs` | The same commands as the three ports, for JavaScript |
| `cases.json` | Shared fixtures: the expected output line for each case |
| `verify.py` | Runs every fixture through all four languages and compares the text |
| `test/` | `node --test` tests: the rules, and the shared fixtures |
| `test.js` | The original quick check, kept |

## Commands

Each language build reads one command per line:

```
parse <expression>
current <volts> <expression>
```

Example:

```
$ printf 'parse (10+20)||30\n' | node cli.mjs
OK R=15.0000

$ printf 'parse 10+\n' | node cli.mjs
ERROR ERR_EXPECTED_NUMBER 3
```

## Tests

```bash
node --test test/*.test.mjs   # the rules and the shared fixtures
python3 verify.py             # the same fixtures in JS, Python, C++ and Java
node test.js                  # the original quick check
```

`verify.py` compiles `logic.cpp` with `-Wall -Wextra -Wpedantic -Werror` and runs `Logic.java`
directly, so a compiler warning fails the run. Every language must print the fixture's expected line
character for character, which is why all four use the same four-decimal writer.

## Limits

- Positive resistances only, and a number must start with a digit (`.5` is refused, `0.5` works).
- `+` binds before `||`; write brackets if you mean the other grouping.
- No units in the expression, no tolerance bands, no voltage dividers or multi-source networks.
- It solves resistances, not general circuits: no Kirchhoff loop solve.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).
