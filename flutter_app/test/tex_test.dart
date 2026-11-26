import 'dart:convert';
import 'dart:io';
import 'package:flutter_math_fork/tex.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:all_math_solver/widgets/math_view.dart';

/// Every formula the server writes (sample from real solutions) must parse in flutter_math.
void main() {
  test('server LaTeX parses', () {
    final samples = (jsonDecode(File('test/tex_samples.json').readAsStringSync()) as List).cast<String>();
    final bad = <String>[];
    for (final s in samples) {
      try {
        TexParser(prepTex(s), const TexParserSettings()).parse();
      } catch (e) {
        bad.add('$e  <<  $s');
      }
    }
    // ignore: avoid_print
    print('${samples.length} samples, ${bad.length} failed');
    // ignore: avoid_print
    for (final b in bad.take(40)) { print('FAIL: $b'); }
    expect(bad, isEmpty);
  });
}
