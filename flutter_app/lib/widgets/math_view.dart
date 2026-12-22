import 'package:flutter/material.dart' hide Step;
import 'package:flutter/services.dart';
import 'package:flutter_math_fork/flutter_math.dart';
import 'package:share_plus/share_plus.dart';
import '../api.dart';
import '../theme.dart';

/// Cleans up LaTeX the server writes for KaTeX into something flutter_math can draw.
String prepTex(String tex) {
  var t = tex;
  // answers with several parts ("a;\quad b") go on separate lines
  if (t.contains(r';\quad')) t = r'\begin{array}{c} ' + t.split(RegExp(r';\\quad\s*')).join(r' \\ ') + r' \end{array}';
  t = t.replaceAll(r'\operatorname{tr}', r'\mathrm{tr}').replaceAll(r'\operatorname{rank}', r'\mathrm{rank}').replaceAll(r'\operatorname{rref}', r'\mathrm{rref}');
  t = t.replaceAllMapped(RegExp(r'\\operatorname\{([^{}]*)\}'), (m) => '\\mathrm{${m[1]}}');
  t = t.replaceAll(r'\degree', r'^{\circ}').replaceAll('°', r'^{\circ}');
  return t;
}

/// A formula; scrolls sideways when it is wider than the screen; falls back to the raw text.
class TexView extends StatelessWidget {
  final String tex;
  final double size;
  final bool display;
  final Color? color;
  final FontWeight? weight;
  /// shrink to fit the width instead of scrolling sideways (used for the final answer)
  final bool fit;
  const TexView(this.tex, {super.key, this.size = 17, this.display = true, this.color, this.weight, this.fit = false});

  @override
  Widget build(BuildContext context) {
    final c = color ?? context.pal.text;
    final math = Math.tex(
      prepTex(tex),
      mathStyle: display ? MathStyle.display : MathStyle.text,
      textStyle: TextStyle(fontSize: size, color: c, fontWeight: weight),
      onErrorFallback: (err) => Text(tex, style: TextStyle(fontSize: size * 0.85, color: c, fontFamily: 'monospace')),
    );
    if (fit) return FittedBox(fit: BoxFit.scaleDown, child: math);
    return SingleChildScrollView(scrollDirection: Axis.horizontal, physics: const BouncingScrollPhysics(), child: math);
  }
}

/// A step label: text with $...$ drawn as maths (same rule as the website's renderLabel).
class LabelView extends StatelessWidget {
  final String text;
  const LabelView(this.text, {super.key});

  @override
  Widget build(BuildContext context) {
    final style = TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: context.pal.text, height: 1.4);
    final spans = <InlineSpan>[];
    void addText(String t) { if (t.isNotEmpty) spans.add(TextSpan(text: t)); }
    void addMath(String t) => spans.add(WidgetSpan(
          alignment: PlaceholderAlignment.middle,
          child: Math.tex(prepTex(t), mathStyle: MathStyle.text, textStyle: TextStyle(fontSize: style.fontSize, color: style.color), onErrorFallback: (_) => Text(t, style: style)),
        ));
    if (text.contains(r'$')) {
      final parts = text.split(r'$');
      for (var i = 0; i < parts.length; i++) {
        if (i.isOdd && i < parts.length - 1) {
          addMath(parts[i]);
        } else {
          addText(i.isOdd ? '\$${parts[i]}' : parts[i]);
        }
      }
    } else {
      final m = RegExp(r'\\[a-zA-Z]+').firstMatch(text);
      if (m != null) {
        addText(text.substring(0, m.start));
        addMath(text.substring(m.start));
      } else {
        addText(text);
      }
    }
    return Text.rich(TextSpan(style: style, children: spans));
  }
}

/// Plain-text copy of a LaTeX string (for Copy).
String latexToText(String tex) {
  var s = tex;
  for (var i = 0; i < 4; i++) {
    s = s.replaceAllMapped(RegExp(r'\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}'), (m) => '(${m[1]})/(${m[2]})');
    s = s.replaceAllMapped(RegExp(r'\\sqrt\{([^{}]*)\}'), (m) => '√(${m[1]})');
  }
  s = s
      .replaceAllMapped(RegExp(r'\\text\{([^{}]*)\}'), (m) => m[1]!)
      .replaceAllMapped(RegExp(r'\\mathbf\{([^{}]*)\}'), (m) => m[1]!)
      .replaceAll(RegExp(r'\\left|\\right'), '')
      .replaceAll(RegExp(r'\\(cdot|times)'), '×')
      .replaceAll(r'\div', '÷')
      .replaceAll(RegExp(r'\^\{?\\circ\}?'), '°')
      .replaceAll(r'\circ', '°')
      .replaceAll(r'\pi', 'π')
      .replaceAll(r'\infty', '∞')
      .replaceAll(r'\pm', '±')
      .replaceAll(RegExp(r'\\(le|leq)\b'), '≤')
      .replaceAll(RegExp(r'\\(ge|geq)\b'), '≥')
      .replaceAll(RegExp(r'\\(quad|qquad|,|;|!)'), ' ')
      .replaceAll(r'\\', '; ')
      .replaceAll('&', ' ')
      .replaceAllMapped(RegExp(r'\\([a-zA-Z]+)'), (m) => m[1]!)
      .replaceAll(RegExp(r'[{}]'), '')
      .replaceAll(RegExp(r'\s+'), ' ');
  return s.trim();
}

/// The solution, the same for every solver: the answer at the top, then the numbered steps, then
/// Share / Copy (and, where the screen offers them, "Explain more" and the matching calculator).
class ResultView extends StatelessWidget {
  final SolveResult result;
  final String? question;
  final String heading;
  /// "Explain more" (shown only when given)
  final VoidCallback? onExplain;
  final bool explainBusy;
  /// "Open in" + [calculatorName] (shown only when given)
  final String? calculatorName;
  final VoidCallback? onOpenCalculator;
  const ResultView({super.key, required this.result, this.question, this.heading = 'Solution', this.onExplain, this.explainBusy = false, this.calculatorName, this.onOpenCalculator});

  String _plainText() {
    final buf = StringBuffer();
    if (question != null && question!.isNotEmpty) buf.writeln('Question: $question\n');
    buf.writeln('Answer: ${latexToText(result.answer)}\n');
    var n = 0;
    for (final s in _steps) {
      n++;
      buf.writeln('$n. ${latexToText(s.label.replaceFirst(RegExp(r'^\s*Step\s*\d+\s*[:.)-]\s*', caseSensitive: false), '').replaceAll(r'$', ''))}');
      if (s.katex.trim().isNotEmpty) buf.writeln('   ${latexToText(s.katex)}');
    }
    return buf.toString().trim();
  }

  String get _link => (question != null && question!.trim().isNotEmpty)
      ? 'https://allmathsolver.com/solve?q=${Uri.encodeQueryComponent(question!.trim())}'
      : 'https://allmathsolver.com';

  List<Step> get _steps => result.steps.where((s) => !RegExp(r'^Final Answer', caseSensitive: false).hasMatch(s.label)).toList();

  Future<void> _copy(BuildContext context, String text) async {
    await Clipboard.setData(ClipboardData(text: text));
    if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Copied!'), duration: Duration(seconds: 2)));
  }

  Future<void> _share(BuildContext context) async {
    final q = (question ?? '').trim();
    final text = '${q.isNotEmpty ? 'Question: $q\n' : ''}Answer: ${latexToText(result.answer)}\n\nStep-by-step solution: $_link';
    try {
      final r = await SharePlus.instance.share(ShareParams(text: text, subject: 'Maths solution'));
      if (r.status == ShareResultStatus.unavailable && context.mounted) await _copy(context, '${_plainText()}\n\n$_link');
    } catch (_) {
      // no share sheet on this device: copy instead
      if (context.mounted) await _copy(context, '${_plainText()}\n\n$_link');
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final steps = _steps;
    return Card(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(children: [
              Container(
                padding: const EdgeInsets.all(7),
                decoration: BoxDecoration(color: AppColors.brand.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(8)),
                child: const Icon(Icons.task_alt_rounded, size: 18, color: AppColors.brand),
              ),
              const SizedBox(width: 10),
              Expanded(child: Text(heading, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: p.text))),
            ]),
            if (result.offline)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Row(children: [
                  Icon(Icons.cloud_off_outlined, size: 16, color: p.muted),
                  const SizedBox(width: 6),
                  Flexible(child: Text('Solved offline on your phone. Connect to the internet to save it to your account.', style: TextStyle(fontSize: 12.5, color: p.muted))),
                ]),
              ),
            const SizedBox(height: 12),
            // the answer first
            Container(
              padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 12),
              decoration: BoxDecoration(
                color: p.answerBg,
                borderRadius: BorderRadius.circular(12),
                border: Border(
                  left: const BorderSide(color: AppColors.success, width: 5),
                  top: BorderSide(color: p.answerBorder),
                  right: BorderSide(color: p.answerBorder),
                  bottom: BorderSide(color: p.answerBorder),
                ),
              ),
              child: Column(children: [
                Text('Answer', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: p.muted, letterSpacing: 0.3)),
                const SizedBox(height: 8),
                Center(child: TexView(result.answer, size: 24, fit: true)),
              ]),
            ),
            if (steps.isNotEmpty) ...[
              const SizedBox(height: 16),
              Text('Steps', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: p.text)),
            ],
            for (var i = 0; i < steps.length; i++)
              Padding(
                padding: const EdgeInsets.only(top: 12),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Container(
                    width: 24,
                    height: 24,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: AppColors.brand.withValues(alpha: 0.15), shape: BoxShape.circle),
                    child: Text('${i + 1}', style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w800, color: AppColors.brand)),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      // the step number is in the circle, so "Step 3: " is not repeated in the text
                      if (steps[i].label.isNotEmpty) LabelView(steps[i].label.replaceFirst(RegExp(r'^\s*Step\s*\d+\s*[:.)-]\s*', caseSensitive: false), '')),
                      if (steps[i].katex.trim().isNotEmpty)
                        Padding(padding: const EdgeInsets.only(top: 8, bottom: 4), child: Center(child: TexView(steps[i].katex, size: 17))),
                    ]),
                  ),
                ]),
              ),
            const SizedBox(height: 16),
            Divider(height: 1, color: p.border),
            const SizedBox(height: 10),
            Wrap(spacing: 8, runSpacing: 8, children: [
              _ActionChip(icon: Icons.share_rounded, label: 'Share', onTap: () => _share(context)),
              _ActionChip(icon: Icons.copy_rounded, label: 'Copy', onTap: () => _copy(context, _plainText())),
              if (onExplain != null)
                _ActionChip(icon: Icons.menu_book_rounded, label: explainBusy ? 'Explaining…' : 'Explain more', onTap: explainBusy ? null : onExplain, busy: explainBusy),
            ]),
            if (calculatorName != null && onOpenCalculator != null) ...[
              const SizedBox(height: 6),
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton.icon(
                  onPressed: onOpenCalculator,
                  icon: const Icon(Icons.calculate_outlined, size: 18),
                  label: Text('Open in $calculatorName'),
                  style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 4)),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _ActionChip extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final bool busy;
  const _ActionChip({required this.icon, required this.label, this.onTap, this.busy = false});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return OutlinedButton.icon(
      onPressed: onTap,
      icon: busy ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : Icon(icon, size: 18),
      label: Text(label, style: const TextStyle(fontWeight: FontWeight.w700)),
      style: OutlinedButton.styleFrom(shape: const StadiumBorder(), side: BorderSide(color: p.border), minimumSize: const Size(0, 38), padding: const EdgeInsets.symmetric(horizontal: 14)),
    );
  }
}
