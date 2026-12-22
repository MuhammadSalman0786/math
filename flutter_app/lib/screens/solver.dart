import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'dart:ui' as ui;
import 'package:flutter/material.dart' hide Step;
import 'package:image_picker/image_picker.dart';
import '../ads.dart';
import '../api.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import '../widgets/math_view.dart';
import 'tools.dart';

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

/// A topic calculator: the maths solver opened for one topic, like the website's topic pages.
/// Only the expression has to be typed; the solver adds the operation from [type].
class SolverTopic {
  final String type, title, hint;
  final List<String> examples;
  final List<String> first; // keyboard sections shown first (by title)
  const SolverTopic(this.type, this.title, this.hint, this.examples, [this.first = const ['123', 'Basic', 'Algebra']]);

  List<KSection> get sections => [
        for (final t in first) mathSections.firstWhere((s) => s.title == t),
        for (final s in mathSections) if (!first.contains(s.title) && const ['Basic', 'Algebra', 'Trigonometry', 'Calculus'].contains(s.title)) s,
      ];
}

const solverTopics = {
  'derivative': SolverTopic('derivative', 'Derivative Calculator', 'e.g. x^2*sin(3x)', ['3x^4-5x^2+7', 'x^2*sin(3x)', '(x^2+1)/(x-1)', 'ln(x^2+1)'], ['123', 'Calculus', 'Trigonometry']),
  'integral': SolverTopic('integral', 'Integral Calculator', 'e.g. x^2*e^x', ['x^2*e^x', '2x*cos(x^2)', '3x^2-4x+5', 'integral from 0 to 3 of x^2 dx'], ['123', 'Calculus', 'Trigonometry']),
  'limit': SolverTopic('limit', 'Limit Calculator', 'e.g. lim x->0 sin(3x)/x', ['lim x->2 (x^2-4)/(x-2)', 'lim x->0 sin(3x)/x', 'lim x->infinity (3x^2+2x)/(5x^2-1)'], ['Calculus', '123', 'Trigonometry']),
  'system': SolverTopic('system', 'System of Equations', 'e.g. 2x+3y=12, x-y=1', ['2x+3y=12, x-y=1', 'x+y+z=6, 2x-y+z=3, x+2y-z=2', 'x^2+y^2=25, y=x+1']),
  'inequality': SolverTopic('inequality', 'Inequality Calculator', 'e.g. x^2-5x+6<0', ['5-2x>9', 'x^2-5x+6<0', '(x-1)/(x+2)>=0', 'abs(2x-1)<5'], ['123', 'Basic', 'Algebra']),
  'factoring': SolverTopic('factoring', 'Factoring Calculator', 'e.g. 6x^2+11x-10', ['x^2+7x+12', '6x^2+11x-10', '2x^3+3x^2-8x-12']),
  'simplify': SolverTopic('simplify', 'Simplify Calculator', 'e.g. 3(2x-5)-4(x-2)', ['3(2x-5)-4(x-2)', '(x^2-9)/(x^2+5x+6)', 'sqrt(72)']),
  'fraction': SolverTopic('fraction', 'Fraction Calculator', 'e.g. 3/4 + 5/6 or 2 1/3 + 1 3/4', ['3/4 + 5/6', '(5/6)/(10/9)', '2 1/3 + 1 3/4', '0.375']),
  'logarithm': SolverTopic('logarithm', 'Logarithm Calculator', 'e.g. log_2(32) or 3^x=20', ['log_2(8)+log_2(4)', 'log_2(x)+log_2(x-2)=3', '3^x=20'], ['Algebra', '123', 'Basic']),
  'trigonometry': SolverTopic('trigonometry', 'Trigonometry Calculator', 'e.g. 2sin(x)-1=0 or tan(45°)', ['tan(45°)+cos(60°)', '2sin(x)-1=0 for 0<=x<2pi', 'prove tan(x)^2+1=sec(x)^2'], ['Trigonometry', '123', 'Basic']),
  'laplace': SolverTopic('laplace', 'Laplace Transform', 'e.g. e^(2t)*sin(3t)', ['3t^2+4e^(-t)', 'e^(2t)*sin(3t)', '(2s+3)/(s^2+4)'], ['123', 'Calculus', 'Trigonometry']),
};

/// Math Solver (type "expression"), Induction Solver (type "induction") and the topic calculators.
class SolverScreen extends StatefulWidget {
  final bool induction;
  final String? initialQuery;
  final SolverTopic? topic;
  final bool standalone; // opened from the Calculators list (own app bar)
  const SolverScreen({super.key, this.induction = false, this.initialQuery, this.topic, this.standalone = false});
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
  // "Explain more"
  SolveResult? _explained;
  bool _explaining = false;
  // Photo tab (main Math Solver only)
  bool _photoTab = false;
  Uint8List? _photo;
  bool _reading = false;
  PhotoQuestion? _read;
  final _pq = TextEditingController();
  String? _photoMsg;

  bool get _hasPhotoTab => widget.topic == null && !widget.induction;
  /// typed questions the app's solver cannot do get a second solver (main Math Solver and Induction)
  bool get _hasFallback => widget.topic == null;

  List<String> get _examples => widget.topic?.examples ?? (widget.induction
      ? ['1+3+5+...+(2n-1)=n^2', 'Prove by induction that 4^n-1 is divisible by 3', '1+2+...+n=n(n+1)/2']
      : ['x^2-5x+6=0', 'd/dx(x^3 sin(x))', 'integrate x*sin(x) dx', 'lim x->0 sin(x)/x', 'determinant of [[1,2],[3,4]]', '1/2+1/3']);

  @override
  void initState() {
    super.initState();
    if (widget.initialQuery != null) _c.text = widget.initialQuery!;
    _focus.addListener(() => setState(() {}));
    if (_hasFallback) AppApi.refreshStatus();
  }

  @override
  void dispose() {
    _c.dispose();
    _pq.dispose();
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

  // the app's solver could not do it ("Try writing...", no steps, no answer)
  static final _cannot = RegExp(r'Try writing|Unable to solve|could not|cannot be|Please type|Sorry|not supported|invalid', caseSensitive: false);
  bool _weak(SolveResult r) => r.steps.isEmpty || r.answer.trim().isEmpty || _cannot.hasMatch(r.answer);

  Future<void> _solve() async {
    final q = _c.text.trim();
    if (q.isEmpty) {
      _snack('Please type a maths question first.');
      return;
    }
    FocusScope.of(context).unfocus();
    setState(() => _busy = true);
    try {
      final type = widget.topic?.type ?? (widget.induction ? 'induction' : 'expression');
      final r = await _solveTyped(type, q);
      if (r == null) return;
      await _show(type, q, r);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  /// The app's own solver first. If it fails in any way (an error, "Try writing...", no steps, or no
  /// answer within 5 seconds) the question goes to the second solver; the user only sees "Solving…".
  /// With no free solves left, or the second solver off, the app's own result shows as it always did.
  Future<SolveResult?> _solveTyped(String type, String q) async {
    final own = Api.solve(type, {'query': q}).then<Object>((r) => r, onError: (Object e) => e);
    if (!_hasFallback) return _ownOrError(await own);
    final first = await Future.any<Object?>([own, Future<Object?>.delayed(const Duration(seconds: 5))]);
    if (first is SolveResult && (!_weak(first) || first.offline)) return first; // solved (or no internet: nothing else can run)
    if (first is ApiException && first.network) return _ownOrError(first);
    try {
      final question = widget.induction && !RegExp(r'prove', caseSensitive: false).hasMatch(q) ? 'Prove by induction: $q' : q;
      return await AppApi.solve(question);
    } on AppApiException catch (e) {
      if (e.limit || e.unavailable || e.network) return _ownOrError(first ?? await own); // as before: the app's own solver only
      final o = first ?? await own;
      if (o is SolveResult && !_weak(o)) return o;
      _snack("We couldn't solve this one. Try rewriting it or use the Photo option.");
      return null;
    }
  }

  SolveResult? _ownOrError(Object? o) {
    if (o is SolveResult) return o;
    _snack(o is ApiException ? o.message : "We couldn't solve this one. Try rewriting it or use the Photo option.");
    return null;
  }

  Future<void> _show(String type, String q, SolveResult r) async {
    await Store.addRecent(type: type, query: q, result: r);
    if (!mounted) return;
    setState(() { _result = r; _resultQuery = q; _explained = null; });
    Ads.onSolution();
    await Future.delayed(const Duration(milliseconds: 80));
    if (_scroll.hasClients) _scroll.animateTo(_scroll.position.maxScrollExtent.clamp(0, 260), duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
  }

  // ---------------------------------------------------------------- Photo tab
  Future<void> _pickPhoto(ImageSource source) async {
    if (!AppApi.photoOn.value) { setState(() => _photoMsg = 'Photo solving is temporarily unavailable.'); return; }
    if (AppApi.freeLeft.value == 0) { setState(() => _photoMsg = 'Daily limit reached, try again tomorrow.'); return; }
    XFile? file;
    try {
      // resized and compressed on the phone: long side 1600 px, JPEG quality 80
      file = await ImagePicker().pickImage(source: source, maxWidth: 1600, maxHeight: 1600, imageQuality: 80);
    } catch (_) {
      setState(() => _photoMsg = source == ImageSource.camera ? 'The camera could not be opened. Allow camera access, or upload a photo instead.' : 'The photo could not be opened. Please try another one.');
      return;
    }
    if (file == null || !mounted) return;
    final raw = await file.readAsBytes();
    final up = await _uploadable(raw);
    if (!mounted) return;
    if (up == null) { setState(() => _photoMsg = "We couldn't read this photo, please try a clearer one."); return; }
    setState(() { _photo = up.$1; _reading = true; _read = null; _photoMsg = null; _result = null; _explained = null; });
    try {
      final r = await AppApi.readPhoto('data:${up.$2};base64,${base64Encode(up.$1)}');
      if (!mounted) return;
      setState(() { _read = r; _pq.text = r.question; });
    } on AppApiException catch (e) {
      if (mounted) setState(() => _photoMsg = e.message);
    } finally {
      if (mounted) setState(() => _reading = false);
    }
  }

  /// JPEG / PNG / WebP under 2 MB as they are; anything else (HEIC, very large files) is redrawn as PNG.
  Future<(Uint8List, String)?> _uploadable(Uint8List b) async {
    String? type;
    if (b.length > 3 && b[0] == 0xFF && b[1] == 0xD8) {
      type = 'image/jpeg';
    } else if (b.length > 8 && b[0] == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47) {
      type = 'image/png';
    } else if (b.length > 12 && String.fromCharCodes(b.sublist(0, 4)) == 'RIFF' && String.fromCharCodes(b.sublist(8, 12)) == 'WEBP') {
      type = 'image/webp';
    }
    if (type != null && b.length <= 2 * 1024 * 1024) return (b, type);
    try {
      final probe = await (await ui.instantiateImageCodec(b)).getNextFrame();
      final w = probe.image.width, h = probe.image.height;
      probe.image.dispose();
      final k = 1280 / (w > h ? w : h);
      final codec = await ui.instantiateImageCodec(b, targetWidth: k < 1 ? (w * k).round() : w);
      final img = (await codec.getNextFrame()).image;
      final png = await img.toByteData(format: ui.ImageByteFormat.png);
      img.dispose();
      if (png == null || png.lengthInBytes > 5 * 1024 * 1024) return null;
      return (png.buffer.asUint8List(), 'image/png');
    } catch (_) {
      return null;
    }
  }

  Future<void> _solvePhoto() async {
    final q = _pq.text.trim();
    if (q.isEmpty) { _snack('Please type the question first.'); return; }
    FocusScope.of(context).unfocus();
    setState(() { _busy = true; _photoMsg = null; });
    try {
      final r = await AppApi.solve(q, ticket: _read?.ticket, difficulty: _read?.difficulty);
      await _show('expression', q, r);
    } on AppApiException catch (e) {
      if (mounted) setState(() => _photoMsg = e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  // ---------------------------------------------------------------- Explain more
  Future<void> _explain() async {
    final r = _result, q = _resultQuery;
    if (r == null || q == null) return;
    setState(() => _explaining = true);
    try {
      final ex = await AppApi.explain(q, r.answer);
      if (!mounted) return;
      setState(() => _explained = ex);
      await Future.delayed(const Duration(milliseconds: 80));
      if (_scroll.hasClients) _scroll.animateTo(_scroll.position.maxScrollExtent, duration: const Duration(milliseconds: 400), curve: Curves.easeOut);
    } on AppApiException catch (e) {
      _snack(e.message);
    } finally {
      if (mounted) setState(() => _explaining = false);
    }
  }

  void _snack(String m) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));

  Widget _resultView(SolveResult r) {
    // "Open in ... Calculator" on the main solvers when the topic has its own calculator
    final tool = widget.topic == null ? toolForTopic(r.topic.isNotEmpty ? r.topic : (_resultQuery ?? '')) : null;
    return ResultView(
      result: r,
      question: _resultQuery,
      onExplain: r.offline ? null : _explain,
      explainBusy: _explaining,
      calculatorName: tool?.name,
      onOpenCalculator: tool == null ? null : () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => tool.page())),
    );
  }

  Widget _photoPanel(Palette p) {
    return ValueListenableBuilder<bool>(
      valueListenable: AppApi.photoOn,
      builder: (context, on, _) => ValueListenableBuilder<int?>(
        valueListenable: AppApi.freeLeft,
        builder: (context, left, _) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          if (on && left != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Text(left == 1 ? '1 free photo solve left today' : '$left free photo solves left today',
                  textAlign: TextAlign.center, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: left == 0 ? AppColors.danger : p.muted)),
            ),
          Row(children: [
            Expanded(child: _BigButton(icon: Icons.photo_camera_rounded, label: 'Take photo', onTap: _reading || _busy ? null : () => _pickPhoto(ImageSource.camera))),
            const SizedBox(width: 10),
            Expanded(child: _BigButton(icon: Icons.photo_library_outlined, label: 'Upload from gallery', onTap: _reading || _busy ? null : () => _pickPhoto(ImageSource.gallery))),
          ]),
          if (_photo != null) ...[
            const SizedBox(height: 12),
            ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: ConstrainedBox(constraints: const BoxConstraints(maxHeight: 220), child: Image.memory(_photo!, fit: BoxFit.contain)),
            ),
          ],
          if (_reading) ...[
            const SizedBox(height: 12),
            const LinearProgressIndicator(minHeight: 3),
            const SizedBox(height: 8),
            Text('Reading the question…', textAlign: TextAlign.center, style: TextStyle(color: p.muted)),
          ],
          if (_read != null && !_reading) ...[
            const SizedBox(height: 14),
            Text('Check the question and fix anything that looks different from the photo:', style: TextStyle(fontSize: 13.5, color: p.muted)),
            const SizedBox(height: 8),
            TextField(
              controller: _pq,
              minLines: 1,
              maxLines: 5,
              autocorrect: false,
              enableSuggestions: false,
              style: TextStyle(fontSize: 18, color: p.text, fontFamily: 'monospace'),
              decoration: const InputDecoration(hintText: 'The question from your photo'),
            ),
            const SizedBox(height: 12),
            _CalculateButton(busy: _busy, onTap: _solvePhoto, label: 'Solve with steps'),
          ],
          if (_photoMsg != null || !on) ...[
            const SizedBox(height: 12),
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Icon(Icons.info_outline_rounded, size: 18, color: p.muted),
              const SizedBox(width: 8),
              Expanded(child: Text(_photoMsg ?? 'Photo solving is temporarily unavailable.', style: TextStyle(color: p.text, fontSize: 14))),
            ]),
          ],
        ]),
      ),
    );
  }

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
                if (_hasPhotoTab) ...[
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment(value: false, label: Text('Type it'), icon: Icon(Icons.keyboard_alt_outlined)),
                      ButtonSegment(value: true, label: Text('Photo'), icon: Icon(Icons.photo_camera_outlined)),
                    ],
                    selected: {_photoTab},
                    showSelectedIcon: false,
                    onSelectionChanged: (v) {
                      setState(() => _photoTab = v.first);
                      if (_photoTab) { _focus.unfocus(); AppApi.refreshStatus(); }
                    },
                  ),
                  const SizedBox(height: 12),
                ],
                if (_photoTab) _photoPanel(p) else ...[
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
                  decoration: InputDecoration(hintText: widget.topic?.hint ?? (widget.induction ? 'e.g. 1+3+5+...+(2n-1)=n^2' : 'e.g. x^2-5x+6=0 or integrate x*sin(x) dx')),
                ),
                const SizedBox(height: 12),
                // keyboard, photo and Calculate on one line (Calculate takes the space that is left)
                Row(children: [
                  _PillButton(
                    icon: _ourKeyboard ? Icons.abc : Icons.functions,
                    label: _ourKeyboard ? 'ABC' : 'f(x)',
                    onTap: () {
                      setState(() => _ourKeyboard = !_ourKeyboard);
                      _focus.unfocus();
                      Future.delayed(const Duration(milliseconds: 60), () => _focus.requestFocus());
                    },
                  ),
                  const SizedBox(width: 8),
                  Expanded(child: _CalculateButton(busy: _busy, onTap: _solve)),
                ]),
                ],
              ]),
            ),
          ),
          if (_result == null && !_photoTab) ...[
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
          if (_result != null) ...[const SizedBox(height: 16), _resultView(_result!)],
          if (_explained != null) ...[const SizedBox(height: 12), ResultView(result: _explained!, question: _resultQuery, heading: 'More detail')],
          // space kept for an ad below the solution
          if (_result != null) const SizedBox(height: 24),
        ]),
      ),
      if (showKb)
        TextFieldTapRegion(
          child: KeyboardPanel(
            title: widget.induction ? 'Induction Keyboard' : 'Math Keyboard',
            sections: widget.topic?.sections ?? (widget.induction ? inductionSections : mathSections),
            onKey: _onKey,
            pinned: pinnedKeys,
            maxHeight: 340,
            onClose: () => _focus.unfocus(),
          ),
        ),
    ]);
    if (!widget.standalone) return body;
    return Scaffold(appBar: AppBar(title: Text(widget.topic?.title ?? (widget.induction ? 'Induction Solver' : 'Math Solver'))), body: body);
  }
}

/// Outlined pill (keyboard switch, photo)
class _PillButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  const _PillButton({required this.icon, required this.label, this.onTap});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return Material(
      color: p.card,
      shape: StadiumBorder(side: BorderSide(color: p.border, width: 1.5)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: SizedBox(
          height: 44,
          child: Padding(
            padding: EdgeInsets.symmetric(horizontal: MediaQuery.sizeOf(context).width >= 350 ? 13 : 11),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              // very narrow phones: text only, so Calculate keeps a readable size
              if (MediaQuery.sizeOf(context).width >= 350) ...[Icon(icon, size: 21, color: AppColors.brand), const SizedBox(width: 5)],
              Text(label, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14, color: p.text)),
            ]),
          ),
        ),
      ),
    );
  }
}

/// The main button: brand gradient, soft shadow, label shrinks on narrow phones instead of wrapping
class _CalculateButton extends StatelessWidget {
  final bool busy;
  final VoidCallback onTap;
  final String label;
  const _CalculateButton({required this.busy, required this.onTap, this.label = 'Calculate'});

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(999),
        gradient: LinearGradient(colors: busy ? [AppColors.brand.withValues(alpha: 0.6), const Color(0xFF6366F1).withValues(alpha: 0.6)] : const [AppColors.brand, Color(0xFF6366F1)]),
        boxShadow: busy ? null : [BoxShadow(color: const Color(0xFF6366F1).withValues(alpha: 0.35), blurRadius: 14, offset: const Offset(0, 4))],
      ),
      child: Material(
        type: MaterialType.transparency,
        shape: const StadiumBorder(),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: busy ? null : onTap,
          child: SizedBox(
            height: 44,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              child: Center(
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Row(mainAxisSize: MainAxisSize.min, children: [
                    busy
                        ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                        : const Icon(Icons.send_rounded, size: 19, color: Colors.white),
                    const SizedBox(width: 7),
                    Text(busy ? 'Solving…' : label, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15.5, letterSpacing: 0.2)),
                  ]),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Large outlined button of the Photo tab (camera / gallery)
class _BigButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  const _BigButton({required this.icon, required this.label, this.onTap});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return Material(
      color: p.card,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: AppColors.brand.withValues(alpha: 0.5), width: 1.5)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 8),
          child: Column(children: [
            Icon(icon, size: 28, color: onTap == null ? p.muted : AppColors.brand),
            const SizedBox(height: 6),
            Text(label, textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: p.text)),
          ]),
        ),
      ),
    );
  }
}
