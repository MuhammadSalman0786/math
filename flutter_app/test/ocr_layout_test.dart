import 'package:flutter_test/flutter_test.dart';
import 'package:all_math_solver/ocr_layout.dart';

// characters of one line: normal ones 40 high on a baseline at 100, small raised ones 24 high ending at 78
List<OcrSym> line(String spec) {
  final out = <OcrSym>[];
  var x = 0.0;
  for (final part in spec.split(' ')) {
    for (var i = 0; i < part.length; i++) {
      final c = part[i];
      if (c == '_') continue;
      final up = i > 0 && part[i - 1] == '_';
      out.add(up ? OcrSym(c, x, 54, x + 14, 78) : OcrSym(c, x, 60, x + 24, 100));
      x += up ? 16 : 26;
    }
    x += 20;
  }
  return out;
}

void main() {
  test('powers', () {
    expect(lineToMath(line('x_2 -5x +6 =0')), 'x^2 -5x +6 =0');
    expect(lineToMath(line('2_x =8')), '2^x =8');
    expect(lineToMath(line('(x+1)_3')), '(x+1)^3');
    expect(lineToMath(line('e_-_x')), 'e^(-x)');
    expect(lineToMath(line('2x +7 =15')), '2x +7 =15');
  });
  test('tidy', () {
    expect(tidyOcr('x² − 5x + 6 = 0'), 'x^2 - 5x + 6 = 0');
    expect(tidyOcr('3) 12 ÷ 4 × 2'), '12 / 4 * 2');
    expect(linesToQuestion(['2x + 3y = 12', 'x − y = 1']), '2x + 3y = 12, x - y = 1');
    expect(linesToQuestion(['Solve', 'x² = 9']), 'Solve x^2 = 9');
    expect(tidyOcr('x - 5X + 6 = 0'), 'x - 5x + 6 = 0');
    expect(tidyOcr('2X + 3Y = 12'), '2x + 3Y = 12');
    expect(tidyOcr('Solve 5X + 6 = 0'), 'Solve 5x + 6 = 0');
    expect(tidyOcr('Xavier'), 'Xavier');
  });
}
