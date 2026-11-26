import 'package:flutter/material.dart';
import '../ads.dart';
import '../api.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import '../widgets/math_view.dart';

/// Every key here was checked against the server's solver (plain-text forms it understands).
const _numbers = KSection('123', [
  KKey.t('7'), KKey.t('8'), KKey.t('9'), KKey.t('÷', '/'), KKey.t('('), KKey.t(')'),
  KKey.t('4'), KKey.t('5'), KKey.t('6'), KKey.t('×', '*'), KKey.t('x'), KKey.t('^'),
  KKey.t('1'), KKey.t('2'), KKey.t('3'), KKey.t('−', '-'), KKey.t('y'), KKey.t('='),
  KKey.t('0'), KKey.t('.'), KKey.t(','), KKey.t('+'), KKey.t('n'), KKey.t('π', 'pi'),
]);
const pinnedKeys = [KKey.a('◂', 'left', hint: 'Move left'), KKey.a('▸', 'right', hint: 'Move right'), KKey.a('Space', 'space', wide: true), KKey.a('⌫', 'back', hint: 'Delete'), KKey.a('Clear', 'clear')];

const mathSections = [
  _numbers,
  KSection('Basic', [
    KKey.t('+'), KKey.t('−', '-'), KKey.t('×', '*'), KKey.t('÷', '/'), KKey.t('='), KKey.t('<'), KKey.t('>'), KKey.t('≤', '<='), KKey.t('≥', '>='),
    KKey.t('( )', '(§)'), KKey.t('a/b', '(§)/()'), KKey.t('x²', '^2'), KKey.t('xⁿ', '^(§)'), KKey.t('√x', 'sqrt(§)'), KKey.t('∛x', 'cbrt(§)'), KKey.t('ⁿ√x', '(§)^(1/)'),
    KKey.t('|x|', 'abs(§)'), KKey.t('%'), KKey.t('x!', '!'), KKey.t('π', 'pi'), KKey.t('e'), KKey.t('∞', 'infinity'), KKey.t('°'), KKey.t(',', ', '),
  ]),
  KSection('Algebra', [
    KKey.t('x'), KKey.t('y'), KKey.t('z'), KKey.t('a'), KKey.t('b'), KKey.t('n'),
    KKey.w('solve', 'solve '), KKey.w('factor', 'factor '), KKey.w('expand', 'expand '), KKey.w('simplify', 'simplify '),
    KKey.t('log', 'log(§)'), KKey.t('logₐ', 'log_§()'), KKey.t('ln', 'ln(§)'), KKey.t('eˣ', 'e^(§)'),
    KKey.w('GCD of', 'GCD of '), KKey.w('LCM of', 'LCM of '), KKey.w('prime factors', 'prime factorization of '), KKey.w('is prime?', 'is § prime'),
  ]),
  KSection('Trigonometry', [
    KKey.t('sin', 'sin(§)'), KKey.t('cos', 'cos(§)'), KKey.t('tan', 'tan(§)'), KKey.t('csc', 'csc(§)'), KKey.t('sec', 'sec(§)'), KKey.t('cot', 'cot(§)'),
    KKey.t('sin⁻¹', 'arcsin(§)'), KKey.t('cos⁻¹', 'arccos(§)'), KKey.t('tan⁻¹', 'arctan(§)'), KKey.t('sinh', 'sinh(§)'), KKey.t('cosh', 'cosh(§)'), KKey.t('tanh', 'tanh(§)'),
    KKey.t('π', 'pi'), KKey.t('°'), KKey.w('rad → deg', ' rad to degrees'), KKey.w('→ radians', ' to radians'),
  ]),
  KSection('Calculus', [
    KKey.t('d/dx', 'd/dx(§)'), KKey.t('d²/dx²', 'd^2/dx^2(§)'), KKey.w('∫ dx', 'integrate § dx'), KKey.w('∫ₐᵇ dx', 'integral from § to  of  dx'),
    KKey.w('lim x→a', 'lim x->§ '), KKey.w('lim x→∞', 'lim x->infinity '), KKey.w('∑ to ∞', 'sum of § from n=1 to infinity'), KKey.w('∑ to N', 'sum of § from n=1 to '),
    KKey.t("y′", "y'"), KKey.t("y″", "y''"), KKey.w('∂/∂x', 'partial derivative of § with respect to x'), KKey.w('derivative of', 'derivative of '),
    KKey.w('Laplace ℒ', 'laplace transform of '), KKey.w('inverse ℒ⁻¹', 'inverse laplace transform of '), KKey.w('Taylor series', 'taylor series of '), KKey.w('Maclaurin', 'maclaurin series of '),
    KKey.w('Fourier series', 'fourier series of § on (-pi,pi)'), KKey.w('gradient', 'gradient of '), KKey.w('divergence', 'divergence of '), KKey.w('curl', 'curl of '),
  ]),
  KSection('Matrices & Vectors', [
    KKey.w('[2×2]', '[[§,],[,]]'), KKey.w('[3×3]', '[[§,,],[,,],[,,]]'), KKey.w('determinant', 'determinant of '), KKey.w('inverse of', 'inverse of '),
    KKey.w('transpose of', 'transpose of '), KKey.w('eigenvalues', 'eigenvalues of '), KKey.w('rank of', 'rank of '), KKey.w('trace of', 'trace of '),
    KKey.w('(a,b)', '(§,)'), KKey.w('(a,b,c)', '(§,,)'), KKey.w('dot product', 'dot product of '), KKey.w('cross product', 'cross product of '),
    KKey.w('magnitude', 'magnitude of '), KKey.w('and', ' and '),
  ]),
  KSection('Statistics', [
    KKey.w('mean of', 'mean of '), KKey.w('median of', 'median of '), KKey.w('mode of', 'mode of '), KKey.w('range of', 'range of '),
    KKey.w('std deviation', 'standard deviation of '), KKey.w('variance', 'variance of '), KKey.t('nCr', 'C(§,)'), KKey.t('nPr', 'P(§,)'), KKey.t('x!', '!'), KKey.t(',', ', '),
  ]),
  KSection('Complex', [
    KKey.t('i'), KKey.w('modulus |z|', 'modulus of '), KKey.w('conjugate', 'conjugate of '), KKey.w('argument', 'argument of '), KKey.w('real part', 'real part of '), KKey.w('imag part', 'imaginary part of '),
  ]),
  KSection('Induction', [
    KKey.w('Prove by induction', 'Prove by induction that '), KKey.w('+…+', '+...+'), KKey.w('divisible by', ' is divisible by '), KKey.t('n'), KKey.t('k'), KKey.w('(n+1)', '(n+1)'), KKey.w('(2n−1)', '(2n-1)'),
  ]),
];

const inductionSections = [
  KSection('Induction', [
    KKey.w('Prove by induction', 'Prove by induction that '), KKey.w('+…+', '+...+'), KKey.w('divisible by', ' is divisible by '),
    KKey.t('n'), KKey.t('k'), KKey.t('i'), KKey.w('(n+1)', '(n+1)'), KKey.w('(2n−1)', '(2n-1)'), KKey.t('aⁿ', '^n'), KKey.t('='),
  ]),
  _numbers,
  KSection('Basic', [
    KKey.t('( )', '(§)'), KKey.t('a/b', '(§)/()'), KKey.t('x²', '^2'), KKey.t('xⁿ', '^(§)'), KKey.t('…', '...'),
  ]),
];

/// Math Solver (type "expression") and Induction Solver (type "induction").
class SolverScreen extends StatefulWidget {
  final bool induction;
  final String? initialQuery;
  final bool standalone; // opened from the Calculators list (own app bar)
  const SolverScreen({super.key, this.induction = false, this.initialQuery, this.standalone = false});
  @override
  State<SolverScreen> createState() => _SolverScreenState();
}

class _SolverScreenState extends State<SolverScreen> {
  final _c = TextEditingController();
  final _focus = FocusNode();
  final _scroll = ScrollController();
  bool _ourKeyboard = true;
  bool _busy = false;
  SolveResult? _result;
  String? _resultQuery;

  List<String> get _examples => widget.induction
      ? ['1+3+5+...+(2n-1)=n^2', 'Prove by induction that 4^n-1 is divisible by 3', '1+2+...+n=n(n+1)/2']
      : ['x^2-5x+6=0', 'd/dx(x^3 sin(x))', 'integrate x*sin(x) dx', 'lim x->0 sin(x)/x', 'determinant of [[1,2],[3,4]]', '1/2+1/3'];

  @override
  void initState() {
    super.initState();
    if (widget.initialQuery != null) _c.text = widget.initialQuery!;
    _focus.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _c.dispose();
    _focus.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _onKey(KKey k) {
    if (k.insert != null) {
      insertTemplate(_c, k.insert!);
    } else {
      final v = _c.value;
      final pos = v.selection.isValid ? v.selection.baseOffset : v.text.length;
      switch (k.action) {
        case 'back':
          backspace(_c);
        case 'clear':
          _c.clear();
        case 'space':
          insertTemplate(_c, ' ');
        case 'left':
          _c.selection = TextSelection.collapsed(offset: (pos - 1).clamp(0, v.text.length));
        case 'right':
          _c.selection = TextSelection.collapsed(offset: (pos + 1).clamp(0, v.text.length));
      }
    }
    if (!_focus.hasFocus) _focus.requestFocus();
  }

  Future<void> _solve() async {
    final q = _c.text.trim();
    if (q.isEmpty) {
      _snack('Please type a maths question first.');
      return;
    }
    FocusScope.of(context).unfocus();
    setState(() => _busy = true);
    try {
      final type = widget.induction ? 'induction' : 'expression';
      final r = await Api.solve(type, {'query': q});
      await Store.addRecent(type: type, query: q, result: r);
      setState(() { _result = r; _resultQuery = q; });
      Ads.onSolution();
      await Future.delayed(const Duration(milliseconds: 80));
      if (_scroll.hasClients) _scroll.animateTo(_scroll.position.maxScrollExtent.clamp(0, 260), duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
    } on ApiException catch (e) {
      _snack(e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _snack(String m) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final showKb = _focus.hasFocus && _ourKeyboard;
    final body = Column(children: [
      Expanded(
        child: ListView(controller: _scroll, padding: const EdgeInsets.fromLTRB(16, 4, 16, 20), children: [
          // New Query (clears the box and the solution) where the title used to be
          Align(
            alignment: Alignment.centerLeft,
            child: OutlinedButton.icon(
              onPressed: () {
                setState(() { _c.clear(); _result = null; _resultQuery = null; });
                if (_scroll.hasClients) _scroll.animateTo(0, duration: const Duration(milliseconds: 250), curve: Curves.easeOut);
                _focus.requestFocus();
              },
              icon: const Icon(Icons.add, size: 18),
              label: const Text('New Query', style: TextStyle(fontWeight: FontWeight.w700)),
              style: OutlinedButton.styleFrom(shape: const StadiumBorder(), side: const BorderSide(color: AppColors.brand), minimumSize: const Size(0, 38)),
            ),
          ),
          const SizedBox(height: 10),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                TextField(
                  controller: _c,
                  focusNode: _focus,
                  minLines: 2,
                  maxLines: 5,
                  keyboardType: _ourKeyboard ? TextInputType.none : TextInputType.text,
                  showCursor: true,
                  autocorrect: false,
                  enableSuggestions: false,
                  textInputAction: TextInputAction.done,
                  onSubmitted: (_) => _solve(),
                  style: TextStyle(fontSize: 19, color: p.text, fontFamily: 'monospace'),
                  decoration: InputDecoration(hintText: widget.induction ? 'e.g. 1+3+5+...+(2n-1)=n^2' : 'e.g. x^2-5x+6=0 or integrate x*sin(x) dx'),
                ),
                const SizedBox(height: 12),
                Row(children: [
                  OutlinedButton.icon(
                    onPressed: () {
                      setState(() => _ourKeyboard = !_ourKeyboard);
                      _focus.unfocus();
                      Future.delayed(const Duration(milliseconds: 60), () => _focus.requestFocus());
                    },
                    icon: Icon(_ourKeyboard ? Icons.abc : Icons.functions, size: 20),
                    label: Text(_ourKeyboard ? 'ABC' : 'f(x)'),
                  ),
                  const Spacer(),
                  FilledButton.icon(
                    onPressed: _busy ? null : _solve,
                    icon: _busy ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.send_rounded, size: 18),
                    label: Text(_busy ? 'Solving…' : 'Calculate'),
                  ),
                ]),
              ]),
            ),
          ),
          if (_result == null) ...[
            const SizedBox(height: 16),
            Text('Try an example', style: TextStyle(color: p.muted, fontWeight: FontWeight.w600)),
            const SizedBox(height: 8),
            Wrap(spacing: 8, runSpacing: 8, children: [
              for (final e in _examples)
                ActionChip(
                  label: Text(e, style: TextStyle(fontFamily: 'monospace', fontSize: 13, color: p.text)),
                  backgroundColor: p.card,
                  side: BorderSide(color: p.border),
                  onPressed: () { _c.text = e; _solve(); },
                ),
            ]),
          ],
          if (_result != null) ...[const SizedBox(height: 16), ResultView(result: _result!, question: _resultQuery)],
        ]),
      ),
      if (showKb)
        TextFieldTapRegion(
          child: KeyboardPanel(
            title: widget.induction ? 'Induction Keyboard' : 'Math Keyboard',
            sections: widget.induction ? inductionSections : mathSections,
            onKey: _onKey,
            pinned: pinnedKeys,
            maxHeight: 340,
            onClose: () => _focus.unfocus(),
          ),
        ),
    ]);
    if (!widget.standalone) return body;
    return Scaffold(appBar: AppBar(title: Text(widget.induction ? 'Induction Solver' : 'Math Solver')), body: body);
  }
}
