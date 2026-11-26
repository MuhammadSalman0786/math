import 'package:flutter/material.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import 'calc_base.dart';

// ============================================================================ Matrix
class MatrixScreen extends StatefulWidget {
  const MatrixScreen({super.key});
  @override
  State<MatrixScreen> createState() => _MatrixState();
}

class _Mx {
  int rows, cols;
  List<List<TextEditingController>> cells;
  _Mx(this.rows, this.cols, this.cells);
}

class _MatrixState extends CalcState<MatrixScreen> {
  static const ops = [
    ('det', 'Determinant, det(A)'), ('inverse', 'Inverse, A⁻¹'), ('transpose', 'Transpose, Aᵀ'), ('rank', 'Rank of A'), ('rref', 'Row reduce (RREF) of A'),
    ('trace', 'Trace of A'), ('eigen', 'Eigenvalues & eigenvectors of A'), ('power', 'Power, Aⁿ'), ('scalar', 'Multiply by a number, k × A'),
    ('add', 'Add, A + B'), ('sub', 'Subtract, A − B'), ('mul', 'Multiply, A × B'),
  ];
  static const squareOps = ['det', 'inverse', 'trace', 'eigen', 'power'];
  static const twoOps = ['add', 'sub', 'mul'];
  String op = 'det';
  late _Mx a, b;
  late final k = newField('2'), n = newField('2');

  @override
  void initState() {
    super.initState();
    a = _make(2, 2, [['4', '7'], ['2', '6']]);
    b = _make(2, 2, [['1', '2'], ['3', '4']]);
  }

  _Mx _make(int r, int c, [List<List<String>>? v]) =>
      _Mx(r, c, List.generate(r, (i) => List.generate(c, (j) => newField(v != null && i < v.length && j < v[i].length ? v[i][j] : ''))));

  List<List<String>> _values(_Mx m) => m.cells.map((r) => r.map((c) => c.text.trim()).toList()).toList();

  _Mx _resize(_Mx m, int r, int c, {List<List<String>>? fill}) {
    final old = fill ?? _values(m);
    for (final row in m.cells) {
      for (final cell in row) {
        removeField(cell);
      }
    }
    return _make(r, c, old);
  }

  void _setOp(String v) {
    op = v;
    if (squareOps.contains(op) && a.rows != a.cols) a = _resize(a, a.rows, a.rows);
    if (op == 'eigen' && a.rows > 3) a = _resize(a, 3, 3);
    if ((op == 'add' || op == 'sub') && (b.rows != a.rows || b.cols != a.cols)) b = _resize(b, a.rows, a.cols);
    if (op == 'mul' && b.rows != a.cols) b = _resize(b, a.cols, b.cols);
    setState(() {});
  }

  @override
  List<TextEditingController> get order => [
        for (final r in a.cells) ...r,
        if (twoOps.contains(op)) for (final r in b.cells) ...r,
        if (op == 'scalar') k,
        if (op == 'power') n,
      ];

  @override
  String get title => 'Matrix Calculator';
  @override
  String get kbTitle => 'Matrix Keys';
  @override
  String get subtitle => 'Determinant, inverse, transpose, rank, RREF, eigenvalues and matrix arithmetic, with exact fractions and every step.';
  @override
  List<KSection> get sections => const [
        KSection('Numbers', [...digitKeys, KKey.t('.'), KKey.t('−', '-'), KKey.t('/', '/')]),
        KSection('Move & edit', [KKey.a('◂', 'prev', hint: 'Previous box'), KKey.a('▸', 'next', hint: 'Next box'), KKey.a('⌫', 'back'), KKey.a('Clear box', 'clear', wide: true)]),
        KSection('Operation', [
          KKey.a('det', 'op:det'), KKey.a('A⁻¹', 'op:inverse'), KKey.a('Aᵀ', 'op:transpose'), KKey.a('rank', 'op:rank'), KKey.a('RREF', 'op:rref'), KKey.a('trace', 'op:trace'),
          KKey.a('eigen', 'op:eigen'), KKey.a('Aⁿ', 'op:power'), KKey.a('k·A', 'op:scalar'), KKey.a('A+B', 'op:add'), KKey.a('A−B', 'op:sub'), KKey.a('A×B', 'op:mul'),
        ]),
        KSection('Matrix', [KKey.a('2×2', 'size:2'), KKey.a('3×3', 'size:3'), KKey.a('4×4', 'size:4'), KKey.a('Identity', 'fill:identity', wide: true), KKey.a('Clear matrix', 'fill:zero', wide: true), KKey.a('Swap A ↔ B', 'swap', wide: true)]),
      ];

  @override
  void onAction(String action) {
    final parts = action.split(':');
    switch (parts[0]) {
      case 'op':
        _setOp(parts[1]);
      case 'size':
        final s = int.parse(parts[1]);
        a = _resize(a, s, s);
        if (twoOps.contains(op)) b = _resize(b, s, s);
        WidgetsBinding.instance.addPostFrameCallback((_) => focusField(a.cells[0][0]));
      case 'fill':
        final inB = b.cells.any((r) => r.contains(active));
        final m = inB ? b : a;
        final v = List.generate(m.rows, (i) => List.generate(m.cols, (j) => parts[1] == 'identity' ? (i == j ? '1' : '0') : ''));
        for (var i = 0; i < m.rows; i++) {
          for (var j = 0; j < m.cols; j++) {
            m.cells[i][j].text = v[i][j];
          }
        }
      case 'swap':
        final va = _values(a), vb = _values(b);
        final ar = a.rows, ac = a.cols;
        a = _resize(a, b.rows, b.cols, fill: vb);
        b = _resize(b, ar, ac, fill: va);
    }
  }

  Widget _matrix(String name, _Mx m, void Function(int r, int c) onSize) {
    final p = context.pal;
    Widget dim(int v, void Function(int) on) => SizedBox(
          width: 64,
          child: Pick<int>(value: v, items: [for (var i = 1; i <= 5; i++) (i, '$i')], onChanged: on),
        );
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: p.secondary, borderRadius: BorderRadius.circular(12), border: Border.all(color: p.border)),
      child: Column(children: [
        Row(children: [
          Text('Matrix $name', style: TextStyle(fontWeight: FontWeight.w800, color: p.text, fontSize: 15)),
          const Spacer(),
          dim(m.rows, (v) => onSize(v, m.cols)),
          Padding(padding: const EdgeInsets.symmetric(horizontal: 4), child: Text('×', style: TextStyle(color: p.muted))),
          dim(m.cols, (v) => onSize(m.rows, v)),
        ]),
        const SizedBox(height: 10),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
          decoration: BoxDecoration(border: Border.symmetric(vertical: BorderSide(color: p.muted, width: 2)), borderRadius: BorderRadius.circular(6)),
          child: Column(children: [
            for (final row in m.cells)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 3),
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  for (final cell in row) Padding(padding: const EdgeInsets.symmetric(horizontal: 3), child: SizedBox(width: 56, child: box(cell, hint: '0', fontSize: 16))),
                ]),
              ),
          ]),
        ),
      ]),
    );
  }

  @override
  Widget buildForm(BuildContext context) {
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const FieldLabel('Operation', icon: Icons.grid_on),
      Pick<String>(value: op, items: ops, onChanged: _setOp),
      if (op == 'scalar') ...[const SizedBox(height: 10), Row(children: [const FieldLabel('Number k'), const SizedBox(width: 10), SizedBox(width: 100, child: box(k))])],
      if (op == 'power') ...[const SizedBox(height: 10), Row(children: [const FieldLabel('Power n'), const SizedBox(width: 10), SizedBox(width: 100, child: box(n))])],
      const SizedBox(height: 12),
      SingleChildScrollView(scrollDirection: Axis.horizontal, child: _matrix('A', a, (r, c) => setState(() => a = _resize(a, r, c)))),
      if (twoOps.contains(op)) ...[
        const SizedBox(height: 12),
        SingleChildScrollView(scrollDirection: Axis.horizontal, child: _matrix('B', b, (r, c) => setState(() => b = _resize(b, r, c)))),
      ],
      const SizedBox(height: 10),
      Text('Entries can be whole numbers, decimals or fractions such as 3/4. Empty boxes count as 0.', style: TextStyle(color: context.pal.muted, fontSize: 12.5)),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    final payload = <String, dynamic>{'op': op, 'a': _values(a), 'k': k.text, 'n': n.text};
    if (twoOps.contains(op)) payload['b'] = _values(b);
    final name = ops.firstWhere((o) => o.$1 == op).$2;
    return ('matrix', payload, '$name (${a.rows}×${a.cols})');
  }
}

// ============================================================================ GPA
class GpaScreen extends StatefulWidget {
  const GpaScreen({super.key});
  @override
  State<GpaScreen> createState() => _GpaState();
}

class _Course {
  final TextEditingController name, credits, points;
  String grade;
  String type = 'regular';
  _Course(this.name, this.credits, this.points, this.grade);
}

class _GpaState extends CalcState<GpaScreen> {
  static const letters = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'];
  String scale = '4', mode = 'letter';
  bool weighted = false;
  final courses = <_Course>[];
  late final prev = newField(), prevCredits = newField();
  int activeRow = 0;

  @override
  void initState() {
    super.initState();
    for (final v in [('3', 'A'), ('4', 'B+'), ('2', 'A-'), ('', '')]) {
      _add(v.$1, v.$2);
    }
  }

  _Course _add([String credits = '', String grade = '']) {
    final c = _Course(newField(), newField(credits), newField(), grade);
    courses.add(c);
    return c;
  }

  void _remove(_Course c) {
    if (courses.length == 1) {
      c.credits.clear(); c.points.clear(); c.name.clear(); c.grade = '';
      return;
    }
    courses.remove(c);
    removeField(c.name); removeField(c.credits); removeField(c.points);
  }

  int get _rowOfActive {
    for (var i = 0; i < courses.length; i++) {
      final c = courses[i];
      if (active == c.credits || active == c.points || active == c.name) return i;
    }
    return activeRow.clamp(0, courses.length - 1);
  }

  @override
  bool isWordBox(TextEditingController? c) => courses.any((x) => x.name == c);

  @override
  List<TextEditingController> get order => [for (final c in courses) ...[c.credits, if (mode == 'points') c.points], prev, prevCredits];

  @override
  String get title => 'GPA Calculator';
  @override
  String get kbTitle => 'GPA Keys';
  @override
  String get subtitle => 'Semester GPA and cumulative CGPA from credit hours and grades. US high school? Turn on Weighted GPA for Honors and AP/IB classes.';
  @override
  List<KSection> get sections => [
        KSection('Grade', [for (final g in letters) KKey.a(g.replaceAll('-', '−'), 'grade:$g', hint: 'Grade for the highlighted course')]),
        const KSection('Credit hours', [KKey.a('0.5 cr', 'cr:0.5'), KKey.a('1 cr', 'cr:1'), KKey.a('2 cr', 'cr:2'), KKey.a('3 cr', 'cr:3'), KKey.a('4 cr', 'cr:4'), KKey.a('5 cr', 'cr:5')]),
        const KSection('Class type (weighted)', [KKey.a('Regular', 'type:regular', wide: true), KKey.a('Honors +0.5', 'type:honors', wide: true), KKey.a('AP/IB +1', 'type:ap', wide: true)]),
        const KSection('Courses', [KKey.a('+ Add course', 'add', wide: true), KKey.a('Remove course', 'remove', wide: true), KKey.a('◂', 'prev'), KKey.a('▸', 'next')]),
        const KSection('Numbers', [...digitKeys, KKey.t('.')]),
      ];

  @override
  void onAction(String action) {
    final parts = action.split(':');
    final i = _rowOfActive;
    final row = courses[i];
    switch (parts[0]) {
      case 'grade':
        if (mode == 'points') mode = 'letter';
        row.grade = parts[1];
        if (i == courses.length - 1) _add();
        activeRow = i + 1;
        WidgetsBinding.instance.addPostFrameCallback((_) => focusField(courses[i + 1].credits));
      case 'cr':
        row.credits.text = parts[1];
        activeRow = i;
      case 'type':
        weighted = true;
        row.type = parts[1];
      case 'add':
        final c = _add();
        WidgetsBinding.instance.addPostFrameCallback((_) => focusField(c.credits));
      case 'remove':
        _remove(row);
        final j = i.clamp(0, courses.length - 1);
        WidgetsBinding.instance.addPostFrameCallback((_) => focusField(courses[j].credits));
    }
  }

  @override
  Widget buildForm(BuildContext context) {
    final p = context.pal;
    final cur = anyFocused ? _rowOfActive : -1;
    Widget head(String t, int flex) => Expanded(flex: flex, child: Text(t, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: p.muted)));
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const FieldLabel('Grading scale', icon: Icons.school_outlined),
      Pick<String>(value: scale, items: const [('4', '4.0 scale (A+ and A = 4.0)'), ('4.33', '4.33 scale (A+ = 4.33)')], onChanged: (v) => setState(() => scale = v)),
      const SizedBox(height: 10),
      SegmentedButton<String>(
        segments: const [ButtonSegment(value: 'letter', label: Text('Letter grades')), ButtonSegment(value: 'points', label: Text('Grade points'))],
        selected: {mode},
        showSelectedIcon: false,
        onSelectionChanged: (s) => setState(() => mode = s.first),
      ),
      CheckboxListTile(
        value: weighted,
        onChanged: (v) => setState(() => weighted = v ?? false),
        contentPadding: EdgeInsets.zero,
        controlAffinity: ListTileControlAffinity.leading,
        dense: true,
        title: Text('Weighted GPA (US high school)', style: TextStyle(fontWeight: FontWeight.w700, color: p.text)),
        subtitle: Text('Honors +0.5, AP/IB +1.0', style: TextStyle(color: p.muted)),
      ),
      Row(children: [head('Course (optional)', 5), head('Credits', 3), head('Grade', 4), if (weighted) head('Type', 4), const SizedBox(width: 36)]),
      const SizedBox(height: 6),
      for (var i = 0; i < courses.length; i++)
        Container(
          margin: const EdgeInsets.only(bottom: 8),
          padding: const EdgeInsets.all(3),
          decoration: BoxDecoration(color: i == cur ? AppColors.brand.withValues(alpha: 0.08) : null, borderRadius: BorderRadius.circular(10)),
          child: Row(children: [
            Expanded(flex: 5, child: textBox(courses[i].name, hint: 'Course ${i + 1}')),
            const SizedBox(width: 6),
            Expanded(flex: 3, child: box(courses[i].credits, hint: '3', fontSize: 15)),
            const SizedBox(width: 6),
            Expanded(
              flex: 4,
              child: mode == 'points'
                  ? box(courses[i].points, hint: '0–$scale', fontSize: 15)
                  : Pick<String>(value: courses[i].grade, items: [('', 'Grade'), for (final g in letters) (g, g.replaceAll('-', '−'))], onChanged: (v) => setState(() => courses[i].grade = v)),
            ),
            if (weighted) ...[
              const SizedBox(width: 6),
              Expanded(flex: 4, child: Pick<String>(value: courses[i].type, items: const [('regular', 'Regular'), ('honors', 'Honors'), ('ap', 'AP/IB')], onChanged: (v) => setState(() => courses[i].type = v))),
            ],
            SizedBox(width: 36, child: IconButton(onPressed: () => setState(() => _remove(courses[i])), icon: const Icon(Icons.close, size: 18), color: p.muted, tooltip: 'Remove course')),
          ]),
        ),
      OutlinedButton.icon(onPressed: () => setState(() { final c = _add(); focusField(c.credits); }), icon: const Icon(Icons.add), label: const Text('Add course')),
      const SizedBox(height: 6),
      Theme(
        data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
        child: ExpansionTile(
          tilePadding: EdgeInsets.zero,
          title: const Text('Add previous semesters (for CGPA)', style: TextStyle(color: AppColors.brand, fontWeight: FontWeight.w700, fontSize: 14)),
          children: [
            Row(children: [
              Expanded(child: box(prev, label: weighted ? 'Previous weighted GPA' : 'Previous CGPA', fontSize: 15)),
              const SizedBox(width: 10),
              Expanded(child: box(prevCredits, label: 'Credits completed', fontSize: 15)),
            ]),
            const SizedBox(height: 6),
          ],
        ),
      ),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    final list = [
      for (final c in courses)
        {'name': c.name.text.trim(), 'credits': c.credits.text.trim(), 'grade': mode == 'points' ? c.points.text.trim() : c.grade, 'type': c.type}
    ];
    if (!list.any((c) => (c['credits'] as String).isNotEmpty || (c['grade'] as String).isNotEmpty)) {
      snack('Enter the credit hours and grade of at least one course.');
      return null;
    }
    final n = list.where((c) => (c['grade'] as String).isNotEmpty).length;
    return ('gpa', {'scale': scale, 'mode': mode, 'weighted': weighted, 'courses': list, 'prevGpa': prev.text.trim(), 'prevCredits': prevCredits.text.trim()}, 'GPA of $n course${n == 1 ? '' : 's'}');
  }
}

// ============================================================================ UK degree classification
class DegreeScreen extends StatefulWidget {
  const DegreeScreen({super.key});
  @override
  State<DegreeScreen> createState() => _DegreeState();
}

class _Module {
  final TextEditingController name, credits, mark;
  _Module(this.name, this.credits, this.mark);
}

class _DegreeState extends CalcState<DegreeScreen> {
  static const presets = [
    ('1:2', 'Year 2: 1/3, final year: 2/3 (1 : 2)'), ('40:60', 'Year 2: 40%, final year: 60%'), ('30:70', 'Year 2: 30%, final year: 70%'),
    ('25:75', 'Year 2: 25%, final year: 75%'), ('20:80', 'Year 2: 20%, final year: 80%'), ('50:50', 'Year 2: 50%, final year: 50%'),
    ('0:100', 'Final year only'), ('custom', 'Custom weights…'),
  ];
  String weights = '1:2';
  late final w2 = newField('1'), w3 = newField('2');
  final y2 = <_Module>[], y3 = <_Module>[];

  @override
  void initState() {
    super.initState();
    for (final v in [('20', '62'), ('20', '58'), ('40', '65'), ('40', '')]) {
      y2.add(_newModule(v.$1, v.$2));
    }
    for (final v in [('40', '72'), ('20', '68'), ('20', '66'), ('40', '')]) {
      y3.add(_newModule(v.$1, v.$2));
    }
  }

  _Module _newModule([String cr = '20', String mark = '']) => _Module(newField(), newField(cr), newField(mark));

  void _setWeights(String v) {
    weights = v;
    if (v != 'custom') {
      final p = v.split(':');
      w2.text = p[0];
      w3.text = p[1];
    }
    setState(() {});
  }

  bool get _finalOnly => weights == '0:100';

  @override
  bool isWordBox(TextEditingController? c) => [...y2, ...y3].any((m) => m.name == c);

  @override
  List<TextEditingController> get order => [
        if (weights == 'custom') ...[w2, w3],
        if (!_finalOnly) for (final m in y2) ...[m.credits, m.mark],
        for (final m in y3) ...[m.credits, m.mark],
      ];

  _Module? get _activeModule {
    for (final m in [...y2, ...y3]) {
      if (active == m.mark || active == m.credits || active == m.name) return m;
    }
    return null;
  }

  @override
  String get title => 'UK Degree Calculator';
  @override
  String get kbTitle => 'Degree Keys';
  @override
  String get subtitle => 'Your weighted average from module marks and credits, and whether it is a First, 2:1, 2:2 or Third.';
  @override
  List<KSection> get sections => const [
        KSection('Mark %', [...digitKeys, KKey.t('.')]),
        KSection('Credits', [KKey.a('10 cr', 'cr:10'), KKey.a('15 cr', 'cr:15'), KKey.a('20 cr', 'cr:20'), KKey.a('30 cr', 'cr:30'), KKey.a('40 cr', 'cr:40'), KKey.a('60 cr', 'cr:60')]),
        KSection('Modules', [KKey.a('+ Year 2 module', 'add:2', wide: true), KKey.a('+ Final year module', 'add:3', wide: true), KKey.a('Remove module', 'remove', wide: true)]),
        KSection('Year weights', [KKey.a('1 : 2', 'w:1:2', wide: true), KKey.a('40 / 60', 'w:40:60', wide: true), KKey.a('30 / 70', 'w:30:70', wide: true), KKey.a('50 / 50', 'w:50:50', wide: true), KKey.a('Final only', 'w:0:100', wide: true)]),
      ];

  @override
  void onAction(String action) {
    final parts = action.split(':');
    final m = _activeModule;
    switch (parts[0]) {
      case 'cr':
        if (m != null) {
          m.credits.text = parts[1];
          WidgetsBinding.instance.addPostFrameCallback((_) => focusField(m.mark));
        }
      case 'add':
        final list = parts[1] == '2' ? y2 : y3;
        final nm = _newModule();
        list.add(nm);
        WidgetsBinding.instance.addPostFrameCallback((_) => focusField(nm.mark));
      case 'remove':
        if (m == null) return;
        final list = y2.contains(m) ? y2 : y3;
        if (list.length > 1) {
          final i = list.indexOf(m);
          list.remove(m);
          removeField(m.name); removeField(m.credits); removeField(m.mark);
          final next = list[i.clamp(0, list.length - 1)];
          WidgetsBinding.instance.addPostFrameCallback((_) => focusField(next.mark));
        } else {
          m.mark.clear();
        }
      case 'w':
        _setWeights('${parts[1]}:${parts[2]}');
    }
  }

  Widget _year(String title, String sub, List<_Module> list, String addLabel) {
    final p = context.pal;
    Widget head(String t, int f) => Expanded(flex: f, child: Text(t, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: p.muted)));
    return Container(
      margin: const EdgeInsets.only(top: 12),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(color: p.secondary, borderRadius: BorderRadius.circular(12), border: Border.all(color: p.border)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text.rich(TextSpan(children: [
          TextSpan(text: title, style: TextStyle(fontWeight: FontWeight.w800, color: p.text)),
          TextSpan(text: '  $sub', style: TextStyle(color: p.muted, fontSize: 13)),
        ])),
        const SizedBox(height: 8),
        Row(children: [head('Module (optional)', 5), head('Credits', 3), head('Mark %', 3), const SizedBox(width: 36)]),
        const SizedBox(height: 6),
        for (var i = 0; i < list.length; i++)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(children: [
              Expanded(flex: 5, child: textBox(list[i].name, hint: 'Module ${i + 1}')),
              const SizedBox(width: 6),
              Expanded(flex: 3, child: box(list[i].credits, hint: '20', fontSize: 15)),
              const SizedBox(width: 6),
              Expanded(flex: 3, child: box(list[i].mark, hint: '%', fontSize: 15)),
              SizedBox(
                width: 36,
                child: IconButton(
                  onPressed: () => setState(() {
                    final m = list[i];
                    if (list.length > 1) {
                      list.removeAt(i);
                      removeField(m.name); removeField(m.credits); removeField(m.mark);
                    } else {
                      m.mark.clear();
                    }
                  }),
                  icon: const Icon(Icons.close, size: 18),
                  color: p.muted,
                ),
              ),
            ]),
          ),
        OutlinedButton.icon(onPressed: () => setState(() { final nm = _newModule(); list.add(nm); focusField(nm.mark); }), icon: const Icon(Icons.add), label: Text(addLabel)),
      ]),
    );
  }

  @override
  Widget buildForm(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const FieldLabel('How your university weights the years', icon: Icons.emoji_events_outlined),
        Pick<String>(value: weights, items: presets, onChanged: _setWeights),
        if (weights == 'custom') ...[
          const SizedBox(height: 10),
          Row(children: [Expanded(child: box(w2, label: 'Year 2 weight')), const SizedBox(width: 10), Expanded(child: box(w3, label: 'Final year weight'))]),
        ],
        if (!_finalOnly) _year('Year 2', 'modules', y2, 'Add Year 2 module'),
        _year('Final year', 'modules (Year 3)', y3, 'Add final year module'),
        const SizedBox(height: 8),
        Text('Leave the mark empty for modules you have not finished; they are not counted.', style: TextStyle(color: context.pal.muted, fontSize: 12.5)),
      ]);

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    List<Map<String, String>> read(List<_Module> l) => [for (final m in l) {'name': m.name.text.trim(), 'credits': m.credits.text.trim(), 'mark': m.mark.text.trim()}];
    final p2 = _finalOnly ? <Map<String, String>>[] : read(y2), p3 = read(y3);
    if (![...p2, ...p3].any((m) => m['mark']!.isNotEmpty)) { snack('Enter the mark (%) of at least one module.'); return null; }
    return ('degree', {'w2': w2.text, 'w3': w3.text, 'year2': p2, 'year3': p3}, 'UK degree classification');
  }
}
