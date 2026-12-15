// Circuit Solver rules in C++, the same grammar and digits as lib.js.
// The parser returns numbers or raises Bad with an id and its parameters: no prose here.
#include <cmath>
#include <cstddef>
#include <iostream>
#include <string>
#include <vector>

namespace {

struct Bad {
    std::string code;
    std::string param;
};

class Parser {
  public:
    explicit Parser(const std::string& text) : text_(text), pos_(0) {}

    double par() {
        double value = ser();
        while (text_.compare(pos_, 2, "||") == 0) {
            pos_ += 2;
            const double other = ser();
            value = value * other / (value + other);
        }
        return value;
    }

    std::size_t pos() const { return pos_; }
    std::size_t size() const { return text_.size(); }
    char at(std::size_t i) const { return i < text_.size() ? text_[i] : '\0'; }

  private:
    double num() {
        const std::size_t start = pos_;
        bool seen = false;
        while (pos_ < text_.size() && text_[pos_] >= '0' && text_[pos_] <= '9') { pos_++; seen = true; }
        if (pos_ < text_.size() && text_[pos_] == '.') {
            pos_++;
            while (pos_ < text_.size() && text_[pos_] >= '0' && text_[pos_] <= '9') { pos_++; seen = true; }
        }
        if (!seen) throw Bad{"ERR_EXPECTED_NUMBER", std::to_string(start)};
        const double value = std::stod(text_.substr(start, pos_ - start));
        if (value <= 0.0) throw Bad{"ERR_RESISTANCE_POSITIVE", ""};
        return value;
    }

    double atom() {
        if (at(pos_) == '(') {
            pos_++;
            const double value = par();
            if (at(pos_) != ')') throw Bad{"ERR_MISSING_CLOSE", ""};
            pos_++;
            return value;
        }
        return num();
    }

    double ser() {
        double value = atom();
        while (at(pos_) == '+') {
            pos_++;
            value += atom();
        }
        return value;
    }

    std::string text_;
    std::size_t pos_;
};

std::string num4(double x) {
    const long long n = static_cast<long long>(std::floor(std::fabs(x) * 10000.0 + 0.5));
    std::string s = std::to_string(n);
    while (s.size() < 5) s.insert(0, 1, '0');
    s = s.substr(0, s.size() - 4) + "." + s.substr(s.size() - 4);
    return ((x < 0 && n != 0) ? "-" : "") + s;
}

std::string squash(const std::string& in) {
    std::string out;
    for (const char c : in) {
        if (c != ' ' && c != '\t' && c != '\r' && c != '\n') out.push_back(c);
    }
    return out;
}

double parse(const std::string& expr) {
    Parser p(squash(expr));
    const double value = p.par();
    if (p.pos() != p.size()) throw Bad{"ERR_UNEXPECTED", std::string(1, p.at(p.pos()))};
    return value;
}

double current(double volts, const std::string& expr) { return volts / parse(expr); }

std::vector<std::string> split(const std::string& line) {
    std::vector<std::string> parts;
    std::string token;
    for (const char c : line) {
        if (c == ' ' || c == '\t') {
            if (!token.empty()) { parts.push_back(token); token.clear(); }
        } else {
            token.push_back(c);
        }
    }
    if (!token.empty()) parts.push_back(token);
    return parts;
}

std::string join(const std::vector<std::string>& parts, std::size_t from) {
    std::string out;
    for (std::size_t i = from; i < parts.size(); ++i) {
        if (!out.empty()) out.push_back(' ');
        out += parts[i];
    }
    return out;
}

std::string run(const std::string& line) {
    const std::vector<std::string> parts = split(line);
    if (parts.empty()) return "";
    try {
        if (parts[0] == "parse") return "OK R=" + num4(parse(join(parts, 1)));
        if (parts[0] == "current") return "OK I=" + num4(current(std::stod(parts.at(1)), join(parts, 2)));
        throw Bad{"ERR_UNKNOWN_COMMAND", parts[0]};
    } catch (const Bad& error) {
        return "ERROR " + error.code + " " + (error.param.empty() ? "-" : error.param);
    } catch (const std::exception&) {
        return "ERROR ERR_EXPECTED_NUMBER 0";
    }
}

}  // namespace

int main(int argc, char** argv) {
    if (argc > 1) {
        std::string joined;
        for (int i = 1; i < argc; ++i) {
            if (i > 1) joined += " ";
            joined += argv[i];
        }
        const std::string out = run(joined);
        if (!out.empty()) std::cout << out << "\n";
        return 0;
    }
    std::string line;
    while (std::getline(std::cin, line)) {
        if (line.find_first_not_of(" \t\r\n") == std::string::npos) continue;
        const std::string out = run(line);
        if (!out.empty()) std::cout << out << "\n";
    }
    return 0;
}
