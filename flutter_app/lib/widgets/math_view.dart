import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_math_fork/flutter_math.dart';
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

/// The solution: final answer in a green box, then every step.
class ResultView extends StatelessWidget {
  final SolveResult result;
  final String? question;
  const ResultView({super.key, required this.result, this.question});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return Card(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(children: [
              Container(
                padding: const EdgeInsets.all(7),
                decoration: BoxDecoration(color: AppColors.brand.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(8)),
                child: const Icon(Icons.auto_awesome, size: 18, color: AppColors.brand),
              ),
              const SizedBox(width: 10),
              Text('Solution', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: p.text)),
              const Spacer(),
              TextButton.icon(
                onPressed: () {
                  final buf = StringBuffer();
                  if (question != null && question!.isNotEmpty) buf.writeln('Question: $question\n');
                  for (final s in result.steps) {
                    buf.writeln(latexToText(s.label.replaceAll(r'$', '')));
                    if (s.katex.trim().isNotEmpty) buf.writeln('   ${latexToText(s.katex)}');
                  }
                  buf.writeln('\nAnswer: ${latexToText(result.answer)}');
                  buf.writeln('\nSolved with All Math Solver');
                  Clipboard.setData(ClipboardData(text: buf.toString()));
                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Solution copied')));
                },
                icon: const Icon(Icons.copy_rounded, size: 18),
                label: const Text('Copy'),
              ),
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
            const SizedBox(height: 8),
            for (final s in result.steps.where((s) => !RegExp(r'^Final Answer', caseSensitive: false).hasMatch(s.label))) ...[
              Padding(
                padding: const EdgeInsets.only(top: 12),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  if (s.label.isNotEmpty) LabelView(s.label),
                  if (s.katex.trim().isNotEmpty)
                    Padding(padding: const EdgeInsets.only(top: 8, bottom: 4), child: Center(child: TexView(s.katex, size: 17))),
                ]),
              ),
            ],
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.symmetric(vertical: 18, horizontal: 12),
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
              child: Center(child: TexView(result.answer, size: 24, fit: true)),
            ),
          ],
        ),
      ),
    );
  }
}
