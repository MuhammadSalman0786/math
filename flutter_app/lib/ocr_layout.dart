/// Turns what an on-device text reader saw (each character with its box) into a maths question.
/// Plain text readers drop the layout of maths; here the boxes put back what they can:
/// a small raised character after a letter, digit or bracket is a power (x2 -> x^2).
class OcrSym {
  final String text;
  final double left, top, right, bottom;
  const OcrSym(this.text, this.left, this.top, this.right, this.bottom);
  double get height => bottom - top;
}

double _median(List<double> v) {
  if (v.isEmpty) return 0;
  final s = [...v]..sort();
  return s[s.length ~/ 2];
}

/// One line of characters (left to right) -> text with ^ for powers and spaces where the gaps are.
String lineToMath(List<OcrSym> syms) {
  if (syms.isEmpty) return '';
  final list = [...syms]..sort((a, b) => a.left.compareTo(b.left));
  final body = list.where((s) => RegExp(r'^[A-Za-z0-9]$').hasMatch(s.text)).toList();
  final ref = _median((body.isEmpty ? list : body).map((s) => s.height).toList());
  if (ref <= 0) return list.map((s) => s.text).join();
  final big = (body.isEmpty ? list : body).where((s) => s.height >= 0.8 * ref).toList();
  final baseline = _median((big.isEmpty ? list : big).map((s) => s.bottom).toList());

  bool raised(OcrSym s) => RegExp(r'^[0-9a-zA-Z+\-−]$').hasMatch(s.text) && s.height < 0.8 * ref && s.bottom < baseline - 0.3 * ref;

  final out = StringBuffer();
  var inPower = false;
  final power = StringBuffer();
  void closePower() {
    if (!inPower) return;
    final p = power.toString();
    out.write(p.length == 1 ? '^$p' : '^($p)');
    power.clear();
    inPower = false;
  }

  for (var i = 0; i < list.length; i++) {
    final s = list[i];
    final gap = i == 0 ? 0 : s.left - list[i - 1].right;
    final up = i > 0 && raised(s) && (inPower || RegExp(r'[A-Za-z0-9)\]]$').hasMatch(out.toString()));
    if (up) {
      inPower = true;
      power.write(s.text);
      continue;
    }
    closePower();
    if (gap > 0.35 * ref && out.isNotEmpty) out.write(' ');
    out.write(s.text);
  }
  closePower();
  return out.toString();
}

/// Maths symbols the reader returns as typographic characters -> what the solver reads
String tidyOcr(String t) {
  const sup = {'⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n'};
  var s = t.replaceAllMapped(RegExp('[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+'), (m) {
    final p = m[0]!.split('').map((c) => sup[c]).join();
    return p.length == 1 ? '^$p' : '^($p)';
  });
  s = s
      .replaceAll(RegExp('[−–—]'), '-')
      .replaceAll('÷', '/')
      .replaceAll(RegExp('[·•]'), '*')
      .replaceAll('×', '*')
      .replaceAll('√', 'sqrt')
      .replaceAll('π', 'pi')
      .replaceAll('≤', '<=')
      .replaceAll('≥', '>=')
      .replaceAll('≠', '!=')
      .replaceAll(RegExp('[“”]'), '"')
      // a lone "=" read as two dashes, a power sign read as a caret with spaces
      .replaceAll(RegExp(r'\s*\^\s*'), '^')
      .replaceAll(RegExp(r'\s{2,}'), ' ')
      .trim();
  // the reader often returns the variable x as a capital X: "5X + 6", "X^2", "2X"
  s = s.replaceAllMapped(RegExp(r'(^|[0-9\s(+\-*/=^<>,])X(?=$|[0-9\s)+\-*/=^<>,])'), (m) => '${m[1]}x');
  // a leading question number: "3) ", "Q2. "
  s = s.replaceFirst(RegExp(r'^(?:Q(?:uestion)?\s*)?\(?\d{1,2}[).]\s+', caseSensitive: false), '');
  return s;
}

/// Lines from top to bottom -> one question. Several equations become a system ("a, b").
String linesToQuestion(List<String> lines) {
  final ls = lines.map(tidyOcr).where((l) => l.isNotEmpty).toList();
  if (ls.isEmpty) return '';
  if (ls.length > 1 && ls.where((l) => l.contains('=')).length == ls.length) return ls.join(', ');
  return ls.join(' ');
}
