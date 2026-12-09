import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../store.dart';
import '../theme.dart';

/// Safe arithmetic (same rules as the website's app calculator):
/// expr = term (('+'|'−') term)* ; term = unary (('×'|'÷') unary)* ; unary = '−' unary | number '%'?
/// "a + b%" means a + a×b/100 like phone calculators; a lone "b%" is b/100.
class CalcError implements Exception {
  final String code;
  CalcError(this.code);
}

double? evaluate(String src) {
  final s = src.replaceAll(RegExp(r'[+−×÷]+$'), '');
  if (s.isEmpty) return null;
  var i = 0;
  String? peek() => i < s.length ? s[i] : null;
  double number() {
    final start = i;
    while (i < s.length && RegExp(r'[0-9.]').hasMatch(s[i])) {
      i++;
    }
    if (start == i) throw CalcError('syntax');
    if (i < s.length && s[i] == 'e' && RegExp(r'^e[+-]?\d').hasMatch(s.substring(i))) {
      i++;
      if (s[i] == '+' || s[i] == '-') i++;
      while (i < s.length && RegExp(r'\d').hasMatch(s[i])) {
        i++;
      }
    }
    var t = s.substring(start, i);
    if (t == '.') t = '0';
    final v = double.tryParse(t);
    if (v == null || !v.isFinite) throw CalcError('syntax');
    return v;
  }

  (double, bool, double) unary() {
    if (peek() == '−') {
      i++;
      final u = unary();
      return (-u.$1, u.$2, -u.$3);
    }
    final n = number();
    if (peek() == '%') {
      i++;
      return (n / 100, true, n);
    }
    return (n, false, n);
  }

  (double, bool, double) term() {
    var left = unary();
    var single = true;
    while (peek() == '×' || peek() == '÷') {
      final op = s[i++];
      final r = unary();
      single = false;
      if (op == '×') {
        left = (left.$1 * r.$1, false, 0);
      } else {
        if (r.$1 == 0) throw CalcError('div0');
        left = (left.$1 / r.$1, false, 0);
      }
    }
    if (!single) left = (left.$1, false, left.$3);
    return left;
  }

  var acc = term().$1;
  while (peek() == '+' || peek() == '−') {
    final op = s[i++];
    final r = term();
    final rv = r.$2 ? acc * r.$3 / 100 : r.$1;
    acc = op == '+' ? acc + rv : acc - rv;
  }
  if (i != s.length) throw CalcError('syntax');
  if (!acc.isFinite) throw CalcError('overflow');
  return double.parse(acc.toStringAsPrecision(12));
}

String formatNumber(double v) {
  if (v == 0) v = 0; // -0
  final a = v.abs();
  if (a != 0 && (a >= 1e15 || a < 1e-9)) {
    return v.toStringAsExponential(6).replaceAll(RegExp(r'\.?0+e'), 'e').replaceAll('e+', 'e');
  }
  var s = v.toStringAsFixed(10).replaceAll(RegExp(r'\.?0+$'), '');
  if (s == '-0') s = '0';
  return _commas(s);
}

String _commas(String s) {
  final neg = s.startsWith('-');
  if (neg) s = s.substring(1);
  final parts = s.split('.');
  final whole = parts[0].replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
  return (neg ? '-' : '') + whole + (parts.length > 1 ? '.${parts[1]}' : '');
}

String prettyExpr(String e) => e.replaceAllMapped(RegExp(r'\d+(\.\d*)?'), (m) => _commas(m[0]!));

String numToExpr(double v) {
  var s = v.toString();
  if (s.endsWith('.0')) s = s.substring(0, s.length - 2);
  return v < 0 ? '−${s.substring(1)}' : s;
}

class SimpleCalcScreen extends StatefulWidget {
  const SimpleCalcScreen({super.key});
  @override
  State<SimpleCalcScreen> createState() => _SimpleCalcScreenState();
}

class _SimpleCalcScreenState extends State<SimpleCalcScreen> {
  String expr = '';
  bool justEvaluated = false;
  String lastLine = '';
  String? error;

  bool _isOp(String c) => c == '+' || c == '−' || c == '×' || c == '÷';
  String get _lastCh => expr.isEmpty ? '' : expr[expr.length - 1];

  ({int start, int end, String text}) _lastNumber() {
    final end = expr.length - (expr.endsWith('%') ? 1 : 0);
    final m = RegExp(r'(\d*\.?\d*)$').firstMatch(expr.substring(0, end));
    final num = m?[1] ?? '';
    return (start: end - num.length, end: end, text: num);
  }

  void press(String k) {
    HapticFeedback.selectionClick();
    setState(() {
      error = null;
      if (k == 'C') { expr = ''; justEvaluated = false; lastLine = ''; return; }
      if (k == '⌫') {
        if (justEvaluated) { justEvaluated = false; return; }
        if (expr.isNotEmpty) expr = expr.substring(0, expr.length - 1);
        return;
      }
      if (k == '=') {
        if (expr.isEmpty) return;
        try {
          final v = evaluate(expr);
          if (v == null) return;
          lastLine = prettyExpr(expr.replaceAll(RegExp(r'[+−×÷]+$'), ''));
          Store.addSimple(lastLine, v);
          lastLine = '$lastLine =';
          expr = numToExpr(v);
          justEvaluated = true;
        } on CalcError catch (e) {
          error = e.code == 'div0' ? "Can't divide by 0" : e.code == 'overflow' ? 'Number too large' : 'Check the expression';
        }
        return;
      }
      if (RegExp(r'^[0-9]$').hasMatch(k)) {
        if (justEvaluated) { expr = ''; lastLine = ''; justEvaluated = false; }
        if (_lastCh == '%') expr += '×';
        final n = _lastNumber().text;
        if (n == '0') expr = expr.substring(0, expr.length - 1);
        if (n.replaceAll('.', '').length >= 15) return;
        expr += k;
        return;
      }
      if (k == '.') {
        if (justEvaluated) { expr = ''; lastLine = ''; justEvaluated = false; }
        if (_lastCh == '%') expr += '×';
        final n = _lastNumber().text;
        if (n.contains('.')) return;
        expr += n.isEmpty ? '0.' : '.';
        return;
      }
      justEvaluated = false;
      if (k == '±') {
        final r = _lastNumber();
        if (r.text.isEmpty) {
          if (expr.isEmpty || _isOp(_lastCh)) expr += '−';
          return;
        }
        final before = expr.substring(0, r.start);
        if (before.endsWith('−') && (before.length == 1 || _isOp(before[before.length - 2]))) {
          expr = before.substring(0, before.length - 1) + expr.substring(r.start);
        } else {
          expr = '$before−${expr.substring(r.start)}';
        }
        return;
      }
      if (k == '%') {
        if (RegExp(r'[0-9.]').hasMatch(_lastCh)) expr += '%';
        return;
      }
      if (_isOp(k)) {
        if (expr.isEmpty) { expr = k == '−' ? '−' : '0$k'; return; }
        if (expr == '−') return;
        if (_isOp(_lastCh)) {
          if (k == '−' && (_lastCh == '×' || _lastCh == '÷')) { expr += k; return; }
          expr = expr.replaceAll(RegExp(r'[+−×÷]+$'), '') + k;
          return;
        }
        expr += k;
      }
    });
  }

  String get _preview {
    if (justEvaluated || !RegExp(r'[+−×÷%]').hasMatch(expr.replaceFirst(RegExp(r'^−'), ''))) return '';
    try {
      final v = evaluate(expr);
      return v == null ? '' : '= ${formatNumber(v)}';
    } catch (_) {
      return '';
    }
  }

  void _openHistory() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      backgroundColor: context.pal.card,
      builder: (_) => _HistorySheet(onUse: (e, v) {
        setState(() {
          expr = numToExpr(v);
          lastLine = '$e =';
          justEvaluated = true;
          error = null;
        });
      }),
    );
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final shown = expr.isEmpty ? '0' : prettyExpr(expr);
    final len = shown.length;
    final size = len > 18 ? 26.0 : len > 13 ? 34.0 : len > 9 ? 42.0 : 50.0;
    const keys = [
      ['C', 'clear'], ['⌫', 'back'], ['%', 'op'], ['÷', 'op'],
      ['7', 'num'], ['8', 'num'], ['9', 'num'], ['×', 'op'],
      ['4', 'num'], ['5', 'num'], ['6', 'num'], ['−', 'op'],
      ['1', 'num'], ['2', 'num'], ['3', 'num'], ['+', 'op'],
      ['±', 'num'], ['0', 'num'], ['.', 'num'], ['=', 'eq'],
    ];
    // Fill the whole screen height (no empty space under the calculator on tall phones):
    // the keys grow first (up to 112 px), anything left over makes the display taller.
    return LayoutBuilder(builder: (context, outer) {
      if (outer.maxWidth < 120 || (outer.maxHeight.isFinite && outer.maxHeight < 200)) return const SizedBox.shrink();
      const gap = 10.0, outerPad = 8.0 + 12.0, cardPad = 32.0, divider = 20.0, minDisplay = 160.0;
      final keyW = (math.min(outer.maxWidth, 440.0) - 32 - cardPad - gap * 3) / 4;
      double keyH = math.max(0.0, math.min(keyW * 0.86, 72.0));
      double displayH = minDisplay;
      if (outer.maxHeight.isFinite) {
        final fixed = outerPad + cardPad + divider + gap * 4;
        keyH = ((outer.maxHeight - fixed - minDisplay) / 5).clamp(52.0, 112.0);
        // small screens: a shorter display keeps all the keys on the screen
        if (outer.maxHeight - fixed - minDisplay < 52.0 * 5) keyH = ((outer.maxHeight - fixed - 112.0) / 5).clamp(44.0, 52.0);
        displayH = math.max(112.0, outer.maxHeight - fixed - keyH * 5);
      }
      return SingleChildScrollView(child: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 440),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                // display, with History in its top-left corner
                SizedBox(
                  height: displayH,
                  child: Stack(children: [
                    Positioned(
                      top: 0,
                      left: 0,
                      child: OutlinedButton.icon(
                        onPressed: _openHistory,
                        icon: const Icon(Icons.history, size: 18),
                        label: const Text('History', style: TextStyle(fontWeight: FontWeight.w700)),
                        style: OutlinedButton.styleFrom(minimumSize: const Size(0, 36), padding: const EdgeInsets.symmetric(horizontal: 12), shape: const StadiumBorder(), backgroundColor: p.secondary),
                      ),
                    ),
                    Positioned.fill(
                      top: 40,
                      child: Column(mainAxisAlignment: MainAxisAlignment.end, crossAxisAlignment: CrossAxisAlignment.end, children: [
                        Text(lastLine, style: TextStyle(fontSize: 15, color: p.muted), maxLines: 1, overflow: TextOverflow.ellipsis),
                        Flexible(
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            alignment: Alignment.centerRight,
                            child: Text(shown, style: TextStyle(fontSize: size, fontWeight: FontWeight.w600, color: justEvaluated ? AppColors.brand : p.text, fontFeatures: const [FontFeature.tabularFigures()])),
                          ),
                        ),
                        SizedBox(
                          height: 28,
                          child: Text(error ?? _preview, style: TextStyle(fontSize: error != null ? 16 : 21, color: error != null ? AppColors.danger : p.muted)),
                        ),
                      ]),
                    ),
                  ]),
                ),
                Divider(color: p.border, height: 20),
                LayoutBuilder(builder: (context, c) {
                  final w = math.max(0.0, (c.maxWidth - gap * 3) / 4);
                  final h = keyH;
                  return Wrap(spacing: gap, runSpacing: gap, children: [
                    for (final k in keys)
                      SizedBox(
                        width: w,
                        height: h,
                        child: Material(
                          color: k[1] == 'eq' ? AppColors.brand : p.secondary,
                          borderRadius: BorderRadius.circular(16),
                          child: InkWell(
                            borderRadius: BorderRadius.circular(16),
                            onTap: () => press(k[0]),
                            child: Container(
                              alignment: Alignment.center,
                              decoration: BoxDecoration(borderRadius: BorderRadius.circular(16), border: Border.all(color: k[1] == 'eq' ? AppColors.brand : p.border)),
                              child: k[0] == '⌫'
                                  ? const Icon(Icons.backspace_outlined, color: AppColors.brand)
                                  : Text(k[0],
                                      style: TextStyle(
                                        fontSize: 26,
                                        fontWeight: FontWeight.w600,
                                        color: k[1] == 'eq' ? Colors.white : k[1] == 'clear' ? AppColors.danger : k[1] == 'op' ? AppColors.brand : p.text,
                                      )),
                            ),
                          ),
                        ),
                      ),
                  ]);
                }),
              ]),
            ),
          ),
        ),
      ),
      ));
    });
  }
}

class _HistorySheet extends StatefulWidget {
  final void Function(String expr, double value) onUse;
  const _HistorySheet({required this.onUse});
  @override
  State<_HistorySheet> createState() => _HistorySheetState();
}

class _HistorySheetState extends State<_HistorySheet> {
  String _day(int t) {
    final d = DateTime.fromMillisecondsSinceEpoch(t);
    final now = DateTime.now();
    final y = now.subtract(const Duration(days: 1));
    bool same(DateTime a, DateTime b) => a.year == b.year && a.month == b.month && a.day == b.day;
    if (same(d, now)) return 'Today';
    if (same(d, y)) return 'Yesterday';
    const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return '${d.day} ${m[d.month - 1]} ${d.year}';
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final h = Store.simpleHistory();
    final rows = <Widget>[];
    String last = '';
    for (final it in h) {
      final day = _day((it['t'] as num).toInt());
      if (day != last) {
        rows.add(Padding(padding: const EdgeInsets.fromLTRB(4, 14, 4, 4), child: Text(day.toUpperCase(), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: p.muted, letterSpacing: 0.5))));
        last = day;
      }
      final v = (it['v'] as num).toDouble();
      rows.add(InkWell(
        onTap: () {
          widget.onUse(it['e'].toString(), v);
          Navigator.pop(context);
        },
        child: Container(
          width: double.infinity,
          padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
          decoration: BoxDecoration(border: Border(bottom: BorderSide(color: p.border))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Text('${it['e']} =', style: TextStyle(fontSize: 14, color: p.muted)),
            Text(formatNumber(v), style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: p.text)),
          ]),
        ),
      ));
    }
    return SafeArea(
      child: ConstrainedBox(
        constraints: BoxConstraints(maxHeight: MediaQuery.of(context).size.height * 0.75),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Row(children: [
              const Icon(Icons.history, color: AppColors.brand),
              const SizedBox(width: 8),
              Text('History', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: p.text)),
              const Spacer(),
              if (h.isNotEmpty)
                TextButton(
                  onPressed: () async {
                    await Store.clearSimple();
                    setState(() {});
                  },
                  child: const Text('Clear', style: TextStyle(color: AppColors.danger, fontWeight: FontWeight.w700)),
                ),
            ]),
            Divider(color: p.border),
            if (h.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 40),
                child: Column(children: [Icon(Icons.history_toggle_off, size: 34, color: p.muted), const SizedBox(height: 8), Text('No calculations yet', style: TextStyle(color: p.muted))]),
              )
            else
              Flexible(child: ListView(shrinkWrap: true, children: rows)),
          ]),
        ),
      ),
    );
  }
}
