import 'package:flutter/material.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import 'calc_base.dart';

// ============================================================================ Quadratic
class QuadraticScreen extends StatefulWidget {
  const QuadraticScreen({super.key});
  @override
  State<QuadraticScreen> createState() => _QuadraticState();
}

class _QuadraticState extends CalcState<QuadraticScreen> {
  late final a = newField('1'), b = newField('-5'), c = newField('6');
  @override
  String get title => 'Quadratic Equation';
  @override
  String get subtitle => 'Solve ax² + bx + c = 0 with the discriminant, factorising, the quadratic formula and the vertex.';
  @override
  List<KSection> get sections => const [
        KSection('Numbers', [...digitKeys, KKey.t('.'), KKey.t('−', '-'), KKey.t('/', '/'), KKey.a('±', 'sign', hint: 'Change the sign')]),
        KSection('Edit', editKeys),
        KSection('Examples', [KKey.a('x² − 5x + 6', 'ex:1,-5,6', wide: true), KKey.a('2x² + 3x − 2', 'ex:2,3,-2', wide: true), KKey.a('x² + 2x + 5', 'ex:1,2,5', wide: true)]),
      ];
  @override
  void onAction(String action) {
    if (action.startsWith('ex:')) {
      final v = action.substring(3).split(',');
      a.text = v[0]; b.text = v[1]; c.text = v[2];
    }
  }

  @override
  Widget buildForm(BuildContext context) {
    final p = context.pal;
    Widget term(String t) => Padding(padding: const EdgeInsets.symmetric(horizontal: 4), child: Text(t, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w600, color: p.text)));
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Text('Enter a, b and c of ax² + bx + c = 0 (decimals and fractions such as 3/4 are fine).', style: TextStyle(color: p.muted, fontSize: 13)),
      const SizedBox(height: 12),
      Row(children: [Expanded(child: box(a, label: 'a')), term('x² +'), Expanded(child: box(b, label: 'b')), term('x +'), Expanded(child: box(c, label: 'c')), term('= 0')]),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    if (a.text.trim().isEmpty && b.text.trim().isEmpty) { snack('Please enter the coefficients a, b and c.'); return null; }
    return ('quadratic', {'a': a.text, 'b': b.text, 'c': c.text}, '${a.text}x² + ${b.text}x + ${c.text} = 0');
  }
}

// ============================================================================ LCM / GCF
class LcmGcfScreen extends StatefulWidget {
  final bool gcf;
  const LcmGcfScreen({super.key, this.gcf = false});
  @override
  State<LcmGcfScreen> createState() => _LcmGcfState();
}

class _LcmGcfState extends CalcState<LcmGcfScreen> {
  late final nums = newField('12, 18, 30');
  @override
  String get title => widget.gcf ? 'GCF / HCF Calculator' : 'LCM Calculator';
  @override
  String get kbTitle => widget.gcf ? 'GCF Keys' : 'LCM Keys';
  @override
  String get subtitle => widget.gcf
      ? 'Greatest common factor (HCF, GCD) by prime factors and Euclid\'s algorithm.'
      : 'Least common multiple of two or more numbers by prime factorisation.';
  @override
  List<KSection> get sections => const [
        KSection('Numbers', [...digitKeys, KKey.t(',', ', ')]),
        KSection('Edit', [KKey.a('⌫', 'back'), KKey.a('Clear', 'clear', wide: true)]),
      ];
  @override
  Widget buildForm(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        FieldLabel(widget.gcf ? 'Numbers to find the GCF (HCF) of' : 'Numbers to find the LCM of', icon: Icons.format_list_numbered),
        box(nums, hint: 'e.g. 12, 18, 30'),
        const SizedBox(height: 8),
        Text('Separate the numbers with commas (2 to 10 whole numbers).', style: TextStyle(color: context.pal.muted, fontSize: 12.5)),
      ]);
  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    if (nums.text.trim().isEmpty) { snack('Please enter two or more whole numbers, e.g. 12, 18, 30.'); return null; }
    return (widget.gcf ? 'gcf' : 'lcm', {'numbers': nums.text}, nums.text);
  }
}

// ============================================================================ Percentage
class PercentageScreen extends StatefulWidget {
  const PercentageScreen({super.key});
  @override
  State<PercentageScreen> createState() => _PercentageState();
}

class _PercentageState extends CalcState<PercentageScreen> {
  late final x = newField('15'), y = newField('80');
  String mode = 'of';
  static const modes = [('of', 'What is X% of Y?'), ('whatpercent', 'X is what percent of Y?'), ('change', 'Percentage change from X to Y'), ('increase', 'Increase Y by X%'), ('decrease', 'Decrease Y by X%')];
  static const labels = {
    'of': ['Percentage (%)', 'Of the number'],
    'whatpercent': ['The part', 'The whole'],
    'change': ['Original value', 'New value'],
    'increase': ['Increase by (%)', 'The number'],
    'decrease': ['Decrease by (%)', 'The number'],
  };
  @override
  String get title => 'Percentage Calculator';
  @override
  String get subtitle => 'X% of Y, what percent one number is of another, and percentage increase or decrease.';
  @override
  List<KSection> get sections => const [
        KSection('Question', [KKey.a('X% of Y', 'pct:of', wide: true), KKey.a('X is ?% of Y', 'pct:whatpercent', wide: true), KKey.a('% change', 'pct:change', wide: true), KKey.a('+ X%', 'pct:increase', wide: true), KKey.a('− X%', 'pct:decrease', wide: true)]),
        KSection('Numbers', [...digitKeys, KKey.t('.'), KKey.t('−', '-')]),
        KSection('Edit', editKeys),
      ];
  @override
  void onAction(String action) {
    if (action.startsWith('pct:')) mode = action.substring(4);
  }

  @override
  Widget buildForm(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const FieldLabel('What do you want to work out?', icon: Icons.percent),
        Pick<String>(value: mode, items: modes, onChanged: (v) => setState(() => mode = v)),
        const SizedBox(height: 12),
        Row(children: [Expanded(child: box(x, label: labels[mode]![0])), const SizedBox(width: 10), Expanded(child: box(y, label: labels[mode]![1]))]),
      ]);
  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    if (x.text.trim().isEmpty || y.text.trim().isEmpty) { snack('Please fill in both numbers.'); return null; }
    return ('percentage', {'mode': mode, 'x': x.text, 'y': y.text}, '${modes.firstWhere((m) => m.$1 == mode).$2} X=${x.text}, Y=${y.text}');
  }
}

// ============================================================================ Proportion
class ProportionScreen extends StatefulWidget {
  const ProportionScreen({super.key});
  @override
  State<ProportionScreen> createState() => _ProportionState();
}

class _ProportionState extends CalcState<ProportionScreen> {
  late final a = newField('45'), b = newField('52'), c = newField('634'), d = newField('x');
  @override
  String get title => 'Proportion Calculator';
  @override
  String get subtitle => 'Find the unknown in A/B = C/D by cross multiplication.';
  @override
  List<KSection> get sections => const [
        KSection('Numbers', [...digitKeys, KKey.t('.'), KKey.t('−', '-'), KKey.t('x'), KKey.t('y')]),
        KSection('Edit', editKeys),
      ];
  @override
  Widget buildForm(BuildContext context) {
    final p = context.pal;
    Widget frac(TextEditingController top, TextEditingController bottom) => SizedBox(
          width: 96,
          child: Column(children: [box(top), Container(height: 2, margin: const EdgeInsets.symmetric(vertical: 8), color: p.text), box(bottom)]),
        );
    return Column(children: [
      Text('Put a letter such as x in the box you want to find.', style: TextStyle(color: p.muted, fontSize: 13)),
      const SizedBox(height: 14),
      Row(mainAxisAlignment: MainAxisAlignment.center, children: [
        frac(a, b),
        Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Text('=', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w700, color: p.text))),
        frac(c, d),
      ]),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() =>
      ('proportion', {'a': a.text, 'b': b.text, 'c': c.text, 'd': d.text}, '${a.text}/${b.text} = ${c.text}/${d.text}');
}

// ============================================================================ Age
class AgeScreen extends StatefulWidget {
  const AgeScreen({super.key});
  @override
  State<AgeScreen> createState() => _AgeState();
}

class _AgeState extends CalcState<AgeScreen> {
  DateTime dob = DateTime(2000, 1, 1);
  String get _iso => '${dob.year}-${dob.month.toString().padLeft(2, '0')}-${dob.day.toString().padLeft(2, '0')}';
  @override
  String get title => 'Age Calculator';
  @override
  String get subtitle => 'Your exact age in years, months and days, plus total days and hours.';
  @override
  List<KSection> get sections => const [];
  @override
  Widget buildForm(BuildContext context) {
    final p = context.pal;
    void shift({int y = 0, int m = 0, int d = 0}) {
      final n = DateTime(dob.year + y, dob.month + m, dob.day + d);
      if (n.isAfter(DateTime.now())) return;
      setState(() => dob = n);
    }

    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const FieldLabel('Date of birth', icon: Icons.cake_outlined),
      OutlinedButton.icon(
        onPressed: () async {
          final picked = await showDatePicker(context: context, initialDate: dob, firstDate: DateTime(1900), lastDate: DateTime.now());
          if (picked != null) setState(() => dob = picked);
        },
        icon: const Icon(Icons.calendar_month),
        label: Text(_iso, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: p.text)),
        style: OutlinedButton.styleFrom(minimumSize: const Size(0, 54)),
      ),
      const SizedBox(height: 10),
      Wrap(spacing: 8, runSpacing: 8, alignment: WrapAlignment.center, children: [
        for (final s in [('− 1 year', -1, 0, 0), ('+ 1 year', 1, 0, 0), ('− 1 month', 0, -1, 0), ('+ 1 month', 0, 1, 0), ('− 1 day', 0, 0, -1), ('+ 1 day', 0, 0, 1)])
          ActionChip(label: Text(s.$1), onPressed: () => shift(y: s.$2, m: s.$3, d: s.$4), backgroundColor: p.secondary, side: BorderSide(color: p.border)),
      ]),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() => ('age', {'dob': _iso}, _iso);
}

// ============================================================================ AC to DC
class AcDcScreen extends StatefulWidget {
  const AcDcScreen({super.key});
  @override
  State<AcDcScreen> createState() => _AcDcState();
}

class _AcDcState extends CalcState<AcDcScreen> {
  late final volts = newField('230');
  String conv = 'rms_to_dc', rect = 'full_wave';
  @override
  String get title => 'AC to DC Calculator';
  @override
  String get kbTitle => 'Voltage Keys';
  @override
  String get subtitle => 'DC output of a half-wave or full-wave (bridge) rectifier from RMS or peak AC voltage.';
  @override
  List<KSection> get sections => const [
        KSection('Common mains', [KKey.a('230 V', 'v:230', wide: true), KKey.a('220 V', 'v:220', wide: true), KKey.a('120 V', 'v:120', wide: true), KKey.a('110 V', 'v:110', wide: true), KKey.a('24 V', 'v:24', wide: true), KKey.a('12 V', 'v:12', wide: true)]),
        KSection('Numbers', [...digitKeys, KKey.t('.')]),
        KSection('Edit', [KKey.a('⌫', 'back'), KKey.a('Clear', 'clear', wide: true)]),
      ];
  @override
  void onAction(String action) {
    if (action.startsWith('v:')) volts.text = action.substring(2);
  }

  @override
  Widget buildForm(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const FieldLabel('AC voltage (V)', icon: Icons.power_outlined),
        box(volts, hint: 'e.g. 230 or 120'),
        const SizedBox(height: 12),
        const FieldLabel('Voltage type', icon: Icons.tune),
        Pick<String>(value: conv, items: const [('rms_to_dc', 'RMS voltage (household 230 V / 120 V)'), ('peak_to_dc', 'Peak voltage (V peak)')], onChanged: (v) => setState(() => conv = v)),
        const SizedBox(height: 12),
        const FieldLabel('Rectifier', icon: Icons.waves),
        Pick<String>(value: rect, items: const [('full_wave', 'Full-wave (bridge / centre-tapped)'), ('half_wave', 'Half-wave (single diode)')], onChanged: (v) => setState(() => rect = v)),
      ]);
  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    if (volts.text.trim().isEmpty) { snack('Please enter the AC voltage.'); return null; }
    return ('acdc', {'voltage': volts.text, 'conversionType': conv, 'rectifierType': rect}, '${volts.text} V');
  }
}

