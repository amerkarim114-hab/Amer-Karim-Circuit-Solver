"""Circuit Solver rules in Python, the same grammar and digits as lib.js.

The parser returns numbers or raises Bad with an id and its parameters: no prose lives here.
"""
from dataclasses import dataclass


class Bad(Exception):
    def __init__(self, code, param='-'):
        super().__init__(code)
        self.code = code
        self.param = param


@dataclass
class Parser:
    text: str
    pos: int = 0

    def num(self):
        start = self.pos
        seen_digit = False
        while self.pos < len(self.text) and self.text[self.pos].isdigit():
            self.pos += 1
            seen_digit = True
        if self.pos < len(self.text) and self.text[self.pos] == '.':
            self.pos += 1
            while self.pos < len(self.text) and self.text[self.pos].isdigit():
                self.pos += 1
                seen_digit = True
        if not seen_digit:
            raise Bad('ERR_EXPECTED_NUMBER', str(start))
        value = float(self.text[start:self.pos])
        if value <= 0:
            raise Bad('ERR_RESISTANCE_POSITIVE')
        return value

    def atom(self):
        if self.pos < len(self.text) and self.text[self.pos] == '(':
            self.pos += 1
            value = self.par()
            if self.pos >= len(self.text) or self.text[self.pos] != ')':
                raise Bad('ERR_MISSING_CLOSE')
            self.pos += 1
            return value
        return self.num()

    def ser(self):
        value = self.atom()
        while self.pos < len(self.text) and self.text[self.pos] == '+':
            self.pos += 1
            value += self.atom()
        return value

    def par(self):
        value = self.ser()
        while self.text[self.pos:self.pos + 2] == '||':
            self.pos += 2
            other = self.ser()
            value = value * other / (value + other)
        return value


def parse(expr):
    p = Parser(''.join(str(expr).split()))
    value = p.par()
    if p.pos != len(p.text):
        raise Bad('ERR_UNEXPECTED', p.text[p.pos])
    return value


def current(volts, expr):
    return float(volts) / parse(expr)


def num4(x):
    n = int(abs(x) * 10000 + 0.5)
    s = str(n).rjust(5, '0')
    return ('-' if x < 0 and n != 0 else '') + s[:-4] + '.' + s[-4:]


def run(line):
    parts = line.split()
    if not parts:
        return ''
    cmd, rest = parts[0], parts[1:]
    try:
        if cmd == 'parse':
            return 'OK R=' + num4(parse(' '.join(rest)))
        if cmd == 'current':
            return 'OK I=' + num4(current(rest[0], ' '.join(rest[1:])))
        raise Bad('ERR_UNKNOWN_COMMAND', cmd)
    except Bad as error:
        return 'ERROR %s %s' % (error.code, error.param if error.param else '-')


if __name__ == '__main__':
    import sys
    for raw in sys.stdin:
        line = raw.strip()
        if line:
            print(run(line))
