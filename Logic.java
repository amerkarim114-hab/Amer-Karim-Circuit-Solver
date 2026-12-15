// Circuit Solver rules in Java, the same grammar and digits as lib.js.
// The parser returns numbers or throws Bad with an id and its parameters: no prose here.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public final class Logic {

    private static final class Bad extends Exception {
        final String code;
        final String param;

        Bad(String code, String param) {
            super(code);
            this.code = code;
            this.param = param;
        }
    }

    private static final class Parser {
        private final String text;
        private int pos;

        Parser(String text) {
            this.text = text;
            this.pos = 0;
        }

        char at(int i) {
            return i < text.length() ? text.charAt(i) : '\0';
        }

        double par() throws Bad {
            double value = ser();
            while (pos + 2 <= text.length() && text.startsWith("||", pos)) {
                pos += 2;
                double other = ser();
                value = value * other / (value + other);
            }
            return value;
        }

        private double num() throws Bad {
            int start = pos;
            boolean seen = false;
            while (pos < text.length() && text.charAt(pos) >= '0' && text.charAt(pos) <= '9') { pos++; seen = true; }
            if (pos < text.length() && text.charAt(pos) == '.') {
                pos++;
                while (pos < text.length() && text.charAt(pos) >= '0' && text.charAt(pos) <= '9') { pos++; seen = true; }
            }
            if (!seen) throw new Bad("ERR_EXPECTED_NUMBER", Integer.toString(start));
            double value = Double.parseDouble(text.substring(start, pos));
            if (value <= 0.0) throw new Bad("ERR_RESISTANCE_POSITIVE", "");
            return value;
        }

        private double atom() throws Bad {
            if (at(pos) == '(') {
                pos++;
                double value = par();
                if (at(pos) != ')') throw new Bad("ERR_MISSING_CLOSE", "");
                pos++;
                return value;
            }
            return num();
        }

        private double ser() throws Bad {
            double value = atom();
            while (at(pos) == '+') {
                pos++;
                value += atom();
            }
            return value;
        }
    }

    private static String num4(double x) {
        long n = (long) Math.floor(Math.abs(x) * 10000.0 + 0.5);
        String s = Long.toString(n);
        while (s.length() < 5) {
            s = "0" + s;
        }
        s = s.substring(0, s.length() - 4) + "." + s.substring(s.length() - 4);
        return ((x < 0 && n != 0) ? "-" : "") + s;
    }

    private static double parse(String expr) throws Bad {
        Parser p = new Parser(expr.replaceAll("\\s+", ""));
        double value = p.par();
        if (p.pos != p.text.length()) throw new Bad("ERR_UNEXPECTED", Character.toString(p.at(p.pos)));
        return value;
    }

    private static double current(double volts, String expr) throws Bad {
        return volts / parse(expr);
    }

    private static String run(String line) {
        String[] parts = line.trim().split("\\s+");
        try {
            if (parts[0].equals("parse")) {
                return "OK R=" + num4(parse(join(parts, 1)));
            }
            if (parts[0].equals("current")) {
                return "OK I=" + num4(current(Double.parseDouble(parts[1]), join(parts, 2)));
            }
            throw new Bad("ERR_UNKNOWN_COMMAND", parts[0]);
        } catch (Bad error) {
            return "ERROR " + error.code + " " + (error.param.isEmpty() ? "-" : error.param);
        } catch (RuntimeException error) {
            return "ERROR ERR_EXPECTED_NUMBER 0";
        }
    }

    private static String join(String[] parts, int from) {
        StringBuilder out = new StringBuilder();
        for (int i = from; i < parts.length; i++) {
            if (out.length() > 0) out.append(' ');
            out.append(parts[i]);
        }
        return out.toString();
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            System.out.println(run(String.join(" ", args)));
            return;
        }
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String line;
        while ((line = in.readLine()) != null) {
            if (line.trim().isEmpty()) continue;
            System.out.println(run(line));
        }
    }
}
