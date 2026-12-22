import 'package:flutter_test/flutter_test.dart';
import 'package:all_math_solver/screens/tools.dart';
import 'package:all_math_solver/widgets/math_view.dart';

void main() {
  test('topic -> calculator', () {
    expect(toolForTopic('quadratic equation')?.name, 'Quadratic Equation');
    expect(toolForTopic('definite integral')?.name, 'Integral Calculator');
    expect(toolForTopic('d/dx(x^3 sin(x))')?.name, 'Derivative Calculator');
    expect(toolForTopic('lim x->0 sin(x)/x')?.name, 'Limit Calculator');
    expect(toolForTopic('system of linear equations')?.name, 'System of Equations');
    expect(toolForTopic('3x3 matrix determinant')?.name, 'Matrix Calculator');
    expect(toolForTopic('speed word problem'), isNull);
    expect(toolForTopic(r'\int_0^3 x^2 dx')?.name, 'Integral Calculator');
    expect(toolForTopic('interest rate'), isNull);
    expect(toolForTopic(''), isNull);
  });
  test('copy text', () {
    expect(latexToText(r'720^{\circ}'), '720°');
    expect(latexToText(r'(6-2)\times 180^\circ'), '(6-2)× 180°');
  });
}
