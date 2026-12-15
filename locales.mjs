// Every visible string of the tool, in both languages, keyed by id.
// The parser returns numbers and error ids only; the words live here.
export const LOCALES = {
  ar: {
    dir: 'rtl',
    title: 'Amer Karim Circuit Solver',
    toggle: 'English',
    help: '\u0627\u0643\u062a\u0628 \u0627\u0644\u062f\u0627\u0626\u0631\u0629: + \u062a\u0648\u0627\u0644\u064a\u060c || \u062a\u0648\u0627\u0632\u064a. \u0645\u062b\u0627\u0644: (10+20)||30',
    'label.voltage': '\u0627\u0644\u062c\u0647\u062f V:',
    'btn.calc': '\u0627\u062d\u0633\u0628',
    footer: '\u0623\u062f\u0627\u0629 \u0637\u0627\u0644\u0628 \u063a\u064a\u0631 \u0631\u0633\u0645\u064a\u0629\u060c \u0645\u0646 \u0625\u0639\u062f\u0627\u062f Amer Karim',
    'err.ERR_EXPECTED_NUMBER': '\u062e\u0637\u0623: expected number at {pos}',
    'err.ERR_RESISTANCE_POSITIVE': '\u062e\u0637\u0623: resistance must be positive',
    'err.ERR_MISSING_CLOSE': '\u062e\u0637\u0623: missing )',
    'err.ERR_UNEXPECTED': '\u062e\u0637\u0623: unexpected {char}',
  },
  en: {
    dir: 'ltr',
    title: 'Amer Karim Circuit Solver',
    toggle: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
    help: 'Type the circuit: + series, || parallel. Example: (10+20)||30',
    'label.voltage': 'Voltage V:',
    'btn.calc': 'Work it out',
    footer: 'An unofficial student tool, made by Amer Karim',
    'err.ERR_EXPECTED_NUMBER': 'Error: expected number at {pos}',
    'err.ERR_RESISTANCE_POSITIVE': 'Error: resistance must be positive',
    'err.ERR_MISSING_CLOSE': 'Error: missing )',
    'err.ERR_UNEXPECTED': 'Error: unexpected {char}',
  },
};

export const DEFAULT_LOCALE = 'ar';
