import 'package:flutter/material.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import 'calc_base.dart';

// ============================================================================ Kg <-> lb
class WeightScreen extends StatefulWidget {
  const WeightScreen({super.key});
  @override
  State<WeightScreen> createState() => _WeightState();
}

class _WeightState extends CalcState<WeightScreen> {
  late final value = newField();
  late final oz = newField();
  String dir = 'kg2lb';

  @override
  void initState() {
    super.initState();
    value.addListener(_live);
    oz.addListener(_live);
  }

  String live = '';
  // exact answer while typing (1 lb = 0.45359237 kg); Calculate shows the full working
  void _live() {
    (BigInt, BigInt)? dec(String v) {
      v = v.trim();
      if (RegExp(r'^\d{1,3}(,\d{3})+(\.\d+)?$').hasMatch(v)) {
        v = v.replaceAll(',', '');
      } else {
        v = v.replaceFirst(',', '.');
      }
      if (!RegExp(r'^(\d+\.?\d*|\.\d+)$').hasMatch(v) || v.length > 18) return null;
      final parts = v.split('.');
      final f = parts.length > 1 ? parts[1] : '';
      return (BigInt.parse((parts[0].isEmpty ? '0' : parts[0]) + f), BigInt.from(10).pow(f.length));
    }

    String r4(BigInt n, BigInt d) {
      final q = (n * BigInt.from(20000) + d) ~/ (BigInt.two * d);
      final i = q ~/ BigInt.from(10000);
      var f = (q % BigInt.from(10000)).toString().padLeft(4, '0').replaceAll(RegExp(r'0+$'), '');
      return f.isEmpty ? '$i' : '$i.$f';
    }

    final a = dec(value.text);
    final ozRaw = dir == 'lb2kg' ? oz.text.trim() : '';
    final o = ozRaw.isEmpty ? (BigInt.zero, BigInt.one) : dec(ozRaw);
    String s = '';
    if (o != null && (a != null || ozRaw.isNotEmpty)) {
      final v = a ?? (BigInt.zero, BigInt.one);
      final lbKg = BigInt.from(45359237), e8 = BigInt.from(100000000);
      if (dir == 'kg2lb') {
        s = '= ${r4(v.$1 * e8, v.$2 * lbKg)} lb';
      } else {
        final n = (v.$1 * o.$2 * BigInt.from(16) + o.$1 * v.$2) * lbKg;
        final d = v.$2 * o.$2 * BigInt.from(16) * e8;
        s = '= ${r4(n, d)} kg';
      }
    }
    if (s != live && mounted) setState(() => live = s);
  }

  void setDir(String d) {
    setState(() => dir = d);
    if (d == 'kg2lb' && active == oz) focusField(value);
    _live();
  }

  @override
  String get title => 'Kg to Lbs Converter';
  @override
  String get kbTitle => 'Weight Keys';
  @override
  String get subtitle => 'Kilograms to pounds, pounds and ounces or stones, and pounds back to kilograms (1 lb = 0.45359237 kg).';
  @override
  List<TextEditingController> get order => dir == 'lb2kg' ? [value, oz] : [value];
  @override
  List<KSection> get sections => const [
        KSection('Convert', [KKey.a('kg → lb', 'dir:kg2lb', wide: true), KKey.a('lb → kg', 'dir:lb2kg', wide: true), KKey.a('⇄ Swap', 'swap', wide: true)]),
        KSection('Numbers', [...digitKeys, KKey.t('.'), KKey.t('/'), KKey('␣', insert: ' ', hint: 'Space, for 2 1/2')]),
        KSection('Common weights', [KKey.a('1', 'set:1'), KKey.a('5', 'set:5'), KKey.a('10', 'set:10'), KKey.a('50', 'set:50'), KKey.a('70', 'set:70'), KKey.a('100', 'set:100')]),
        KSection('Edit', editKeys),
      ];
  @override
  void onAction(String action) {
    if (action.startsWith('dir:')) setDir(action.substring(4));
    if (action == 'swap') setDir(dir == 'kg2lb' ? 'lb2kg' : 'kg2lb');
    if (action.startsWith('set:')) {
      value.text = action.substring(4);
      focusField(value);
    }
  }

  Widget _dirBtn(String d, String label) {
    final on = dir == d;
    return Expanded(
      child: on
          ? FilledButton(onPressed: () => setDir(d), child: Text(label))
          : OutlinedButton(onPressed: () => setDir(d), child: Text(label)),
    );
  }

  @override
  Widget buildForm(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(children: [
          _dirBtn('kg2lb', 'kg → lb'),
          IconButton(tooltip: 'Swap', onPressed: () => setDir(dir == 'kg2lb' ? 'lb2kg' : 'kg2lb'), icon: const Icon(Icons.swap_horiz, color: AppColors.brand)),
          _dirBtn('lb2kg', 'lb → kg'),
        ]),
        const SizedBox(height: 12),
        FieldLabel(dir == 'kg2lb' ? 'Weight in kilograms (kg)' : 'Weight in pounds (lb)', icon: Icons.scale_outlined),
        box(value, hint: dir == 'kg2lb' ? 'e.g. 70' : 'e.g. 150'),
        if (dir == 'lb2kg') ...[
          const SizedBox(height: 12),
          const FieldLabel('Ounces (oz, optional)'),
          box(oz, hint: 'e.g. 8'),
        ],
        if (live.isNotEmpty) ...[
          const SizedBox(height: 12),
          Text(live, textAlign: TextAlign.center, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.brand)),
        ],
      ]);

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    final o = dir == 'lb2kg' ? oz.text : '';
    if (value.text.trim().isEmpty && o.trim().isEmpty) {
      snack(dir == 'kg2lb' ? 'Enter the weight in kilograms, e.g. 70.' : 'Enter the weight in pounds, e.g. 150.');
      return null;
    }
    final q = dir == 'kg2lb' ? '${value.text.trim()} kg to lb' : '${value.text.trim().isEmpty ? '0' : value.text.trim()} lb${o.trim().isNotEmpty ? ' ${o.trim()} oz' : ''} to kg';
    return ('weight', {'dir': dir, 'value': value.text, 'oz': o}, q);
  }
}

// ============================================================================ Steel weight
class SteelScreen extends StatefulWidget {
  const SteelScreen({super.key});
  @override
  State<SteelScreen> createState() => _SteelState();
}

class _Shape {
  final String name;
  final List<(String, String)> dims; // (key, label)
  const _Shape(this.name, this.dims);
}

class _SteelState extends CalcState<SteelScreen> {
  static const shapes = <String, _Shape>{
    'round': _Shape('Round bar', [('d', 'Diameter'), ('L', 'Length')]),
    'square': _Shape('Square bar', [('a', 'Side'), ('L', 'Length')]),
    'flat': _Shape('Flat / rectangular bar', [('w', 'Width'), ('t', 'Thickness'), ('L', 'Length')]),
    'hex': _Shape('Hexagonal bar', [('s', 'Width across flats'), ('L', 'Length')]),
    'octagon': _Shape('Octagonal bar', [('s', 'Width across flats'), ('L', 'Length')]),
    'plate': _Shape('Plate / sheet', [('L', 'Length'), ('w', 'Width'), ('t', 'Thickness')]),
    'pipe': _Shape('Round pipe / tube', [('d', 'Outside diameter'), ('t', 'Wall thickness'), ('L', 'Length')]),
    'sqtube': _Shape('Square tube (box)', [('a', 'Outside side'), ('t', 'Wall thickness'), ('L', 'Length')]),
    'recttube': _Shape('Rectangular tube (box)', [('w', 'Outside width'), ('h', 'Outside height'), ('t', 'Wall thickness'), ('L', 'Length')]),
    'angle': _Shape('Angle (L section)', [('a', 'Leg A'), ('b', 'Leg B'), ('t', 'Thickness'), ('L', 'Length')]),
    'channel': _Shape('Channel (C / U section)', [('h', 'Height (depth)'), ('b', 'Flange width'), ('tw', 'Web thickness'), ('tf', 'Flange thickness'), ('L', 'Length')]),
    'beam': _Shape('I-beam / H-beam', [('h', 'Height (depth)'), ('b', 'Flange width'), ('tw', 'Web thickness'), ('tf', 'Flange thickness'), ('L', 'Length')]),
    'tbar': _Shape('T-bar (T section)', [('b', 'Flange width'), ('h', 'Height'), ('t', 'Thickness'), ('L', 'Length')]),
  };
  static const materials = [
    ('mild', 'Mild steel / carbon steel (7850 kg/m³)'), ('ss304', 'Stainless steel 304 (7930 kg/m³)'), ('ss316', 'Stainless steel 316 (7980 kg/m³)'),
    ('castiron', 'Cast iron, grey (7200 kg/m³)'), ('aluminium', 'Aluminium (2700 kg/m³)'), ('copper', 'Copper (8960 kg/m³)'), ('brass', 'Brass (8500 kg/m³)'),
    ('bronze', 'Bronze (8800 kg/m³)'), ('titanium', 'Titanium (4500 kg/m³)'), ('zinc', 'Zinc (7140 kg/m³)'), ('lead', 'Lead (11340 kg/m³)'),
    ('acetal', 'Acetal / POM plastic (1410 kg/m³)'), ('custom', 'Other: enter density…'),
  ];
  static const units = ['mm', 'cm', 'm', 'in', 'ft', 'yd'];

  String shape = 'round', material = 'mild', densityUnit = 'kgm3';
  final Map<String, TextEditingController> dimCtrl = {}; // size key -> box (kept when the shape changes)
  final Map<String, String> unitOf = {};
  late final density = newField();
  late final qty = newField('1');
  late final price = newField();

  bool _long(String k) => k == 'L' || (shape == 'plate' && k == 'w');
  String _id(String k, String label) => k; // a size keeps its value when the shape changes (diameter -> outside diameter)
  TextEditingController _ctrl(String k, String label) => dimCtrl.putIfAbsent(_id(k, label), () => newField());
  String _unit(String k, String label) => unitOf[_id(k, label)] ?? (_long(k) ? 'm' : 'mm');

  @override
  String get title => 'Steel Weight Calculator';
  @override
  String get kbTitle => 'Steel Keys';
  @override
  String get subtitle => 'Weight of bars, pipes, tubes, plates, angles, channels and beams in kg and lb, from any units.';
  @override
  List<TextEditingController> get order => [
        for (final d in shapes[shape]!.dims) _ctrl(d.$1, d.$2),
        if (material == 'custom') density,
        qty,
        price,
      ];
  @override
  List<KSection> get sections => const [
        KSection('Shape', [KKey.a('Round', 'sh:round', wide: true), KKey.a('Square', 'sh:square', wide: true), KKey.a('Flat', 'sh:flat', wide: true), KKey.a('Hex', 'sh:hex', wide: true), KKey.a('Plate', 'sh:plate', wide: true), KKey.a('Pipe', 'sh:pipe', wide: true), KKey.a('Sq. tube', 'sh:sqtube', wide: true), KKey.a('Rect. tube', 'sh:recttube', wide: true), KKey.a('Angle', 'sh:angle', wide: true), KKey.a('Channel', 'sh:channel', wide: true), KKey.a('I-beam', 'sh:beam', wide: true), KKey.a('T-bar', 'sh:tbar', wide: true)]),
        KSection('Unit of this size', [KKey.a('mm', 'u:mm'), KKey.a('cm', 'u:cm'), KKey.a('m', 'u:m'), KKey.a('in', 'u:in'), KKey.a('ft', 'u:ft'), KKey.a('yd', 'u:yd')]),
        KSection('Numbers', [...digitKeys, KKey.t('.')]),
        KSection('Material', [KKey.a('Mild steel', 'mat:mild', wide: true), KKey.a('SS 304', 'mat:ss304', wide: true), KKey.a('SS 316', 'mat:ss316', wide: true), KKey.a('Cast iron', 'mat:castiron', wide: true), KKey.a('Aluminium', 'mat:aluminium', wide: true), KKey.a('Copper', 'mat:copper', wide: true), KKey.a('Brass', 'mat:brass', wide: true)]),
        KSection('Edit', editKeys),
      ];

  void setShape(String s) {
    final keep = active;
    setState(() => shape = s);
    final o = order;
    if (keep == null || !o.contains(keep)) {
      if (anyFocused) WidgetsBinding.instance.addPostFrameCallback((_) { if (mounted) focusField(order.first); });
    }
  }

  @override
  void onAction(String action) {
    if (action.startsWith('sh:')) setShape(action.substring(3));
    if (action.startsWith('mat:')) setState(() => material = action.substring(4));
    if (action.startsWith('u:')) {
      final c = active;
      for (final d in shapes[shape]!.dims) {
        if (_ctrl(d.$1, d.$2) == c) unitOf[_id(d.$1, d.$2)] = action.substring(2);
      }
    }
  }

  Widget _dimRow(String k, String label) {
    final c = _ctrl(k, label);
    final hint = _long(k) ? (shape == 'plate' ? (k == 'L' ? 'e.g. 2' : 'e.g. 1') : 'e.g. 6') : 'e.g. ${const {'d': 25, 'a': 20, 's': 20, 'w': 50, 'h': 100, 'b': 50, 't': 5, 'tw': 5, 'tf': 8}[k] ?? 10}';
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        FieldLabel(label),
        Row(children: [
          Expanded(child: box(c, hint: hint)),
          const SizedBox(width: 8),
          SizedBox(
            width: 92,
            child: Pick<String>(value: _unit(k, label), items: [for (final u in units) (u, u)], onChanged: (v) => setState(() => unitOf[_id(k, label)] = v)),
          ),
        ]),
      ]),
    );
  }

  @override
  Widget buildForm(BuildContext context) {
    final s = shapes[shape]!;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const FieldLabel('Material', icon: Icons.category_outlined),
      Pick<String>(value: material, items: materials, onChanged: (v) => setState(() => material = v)),
      if (material == 'custom') ...[
        const SizedBox(height: 10),
        const FieldLabel('Density'),
        Row(children: [
          Expanded(child: box(density, hint: 'e.g. 7850')),
          const SizedBox(width: 8),
          SizedBox(width: 110, child: Pick<String>(value: densityUnit, items: const [('kgm3', 'kg/m³'), ('gcm3', 'g/cm³'), ('lbin3', 'lb/in³'), ('lbft3', 'lb/ft³')], onChanged: (v) => setState(() => densityUnit = v))),
        ]),
      ],
      const SizedBox(height: 12),
      const FieldLabel('Shape', icon: Icons.category),
      Pick<String>(value: shape, items: [for (final e in shapes.entries) (e.key, e.value.name)], onChanged: setShape),
      const SizedBox(height: 12),
      for (final d in s.dims) _dimRow(d.$1, d.$2),
      Row(children: [
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [const FieldLabel('Quantity'), box(qty, hint: '1')])),
        const SizedBox(width: 10),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [const FieldLabel('Price per kg'), box(price, hint: 'optional')])),
      ]),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    final s = shapes[shape]!;
    final dims = <String, dynamic>{};
    for (final d in s.dims) {
      final c = _ctrl(d.$1, d.$2);
      if (c.text.trim().isEmpty) { snack('Enter the ${d.$2.toLowerCase()}.'); return null; }
      dims[d.$1] = {'v': c.text, 'u': _unit(d.$1, d.$2)};
    }
    if (material == 'custom' && density.text.trim().isEmpty) { snack('Enter the density of your material.'); return null; }
    final q = '${s.name}: ${[for (final d in s.dims) '${_ctrl(d.$1, d.$2).text.trim()} ${_unit(d.$1, d.$2)}'].join(' × ')}';
    return ('steel', {
      'shape': shape, 'material': material, 'density': density.text, 'densityUnit': densityUnit,
      'dims': dims, 'qty': qty.text, 'price': price.text,
    }, q);
  }
}

// ============================================================================ Pipe weight
class PipeScreen extends StatefulWidget {
  const PipeScreen({super.key});
  @override
  State<PipeScreen> createState() => _PipeState();
}

class _PipeState extends CalcState<PipeScreen> {
  static const nps = ['1/8', '1/4', '3/8', '1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/2', '3', '4', '5', '6', '8', '10', '12'];
  static const units = ['mm', 'cm', 'm', 'in', 'ft', 'yd'];
  String material = 'mild', mode = 'wall', size = '2', sch = '40', densityUnit = 'kgm3';
  late final od = newField();
  late final wall = newField();
  late final idc = newField();
  late final len = newField();
  late final qty = newField('1');
  late final price = newField();
  late final density = newField();
  final Map<TextEditingController, String> unit = {};
  String unitOf(TextEditingController c) => unit[c] ?? (c == len ? 'm' : 'mm');

  @override
  String get title => 'Pipe Weight Calculator';
  @override
  String get kbTitle => 'Pipe Keys';
  @override
  String get subtitle => 'Weight of steel and metal pipe in kg and lb, per metre and per foot, from OD and wall, OD and ID, or NPS and schedule.';
  @override
  List<TextEditingController> get order => [
        if (mode != 'nps') od,
        if (mode == 'wall') wall,
        if (mode == 'id') idc,
        len,
        if (material == 'custom') density,
        qty,
        price,
      ];
  @override
  List<KSection> get sections => const [
        KSection('Size given as', [KKey.a('OD + wall', 'mode:wall', wide: true), KKey.a('OD + ID', 'mode:id', wide: true), KKey.a('NPS / Schedule', 'mode:nps', wide: true)]),
        KSection('Unit of this size', [KKey.a('mm', 'u:mm'), KKey.a('cm', 'u:cm'), KKey.a('m', 'u:m'), KKey.a('in', 'u:in'), KKey.a('ft', 'u:ft'), KKey.a('yd', 'u:yd')]),
        KSection('Numbers', [...digitKeys, KKey.t('.')]),
        KSection('Material', [KKey.a('Mild steel', 'mat:mild', wide: true), KKey.a('SS 304', 'mat:ss304', wide: true), KKey.a('SS 316', 'mat:ss316', wide: true), KKey.a('Copper', 'mat:copper', wide: true), KKey.a('Aluminium', 'mat:aluminium', wide: true), KKey.a('Brass', 'mat:brass', wide: true)]),
        KSection('Edit', editKeys),
      ];

  void setMode(String m) {
    setState(() => mode = m);
    final a = active;
    if (a != null && !order.contains(a)) WidgetsBinding.instance.addPostFrameCallback((_) { if (mounted) focusField(order.first); });
  }

  @override
  void onAction(String action) {
    if (action.startsWith('mode:')) setMode(action.substring(5));
    if (action.startsWith('mat:')) setState(() => material = action.substring(4));
    if (action.startsWith('u:') && active != null && [od, wall, idc, len].contains(active)) unit[active!] = action.substring(2);
  }

  Widget sized(TextEditingController c, String label, String hint) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          FieldLabel(label),
          Row(children: [
            Expanded(child: box(c, hint: hint)),
            const SizedBox(width: 8),
            SizedBox(width: 92, child: Pick<String>(value: unitOf(c), items: [for (final u in units) (u, u)], onChanged: (v) => setState(() => unit[c] = v))),
          ]),
        ]),
      );

  @override
  Widget buildForm(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        const FieldLabel('Material', icon: Icons.category_outlined),
        Pick<String>(value: material, items: const [
          ('mild', 'Mild steel / carbon steel (7850 kg/m³)'), ('ss304', 'Stainless steel 304 (7930 kg/m³)'), ('ss316', 'Stainless steel 316 (7980 kg/m³)'),
          ('castiron', 'Cast iron, grey (7200 kg/m³)'), ('aluminium', 'Aluminium (2700 kg/m³)'), ('copper', 'Copper (8960 kg/m³)'), ('brass', 'Brass (8500 kg/m³)'),
          ('bronze', 'Bronze (8800 kg/m³)'), ('titanium', 'Titanium (4500 kg/m³)'), ('custom', 'Other: enter density…'),
        ], onChanged: (v) => setState(() => material = v)),
        if (material == 'custom') ...[
          const SizedBox(height: 10),
          const FieldLabel('Density'),
          Row(children: [
            Expanded(child: box(density, hint: 'e.g. 7850')),
            const SizedBox(width: 8),
            SizedBox(width: 110, child: Pick<String>(value: densityUnit, items: const [('kgm3', 'kg/m³'), ('gcm3', 'g/cm³'), ('lbin3', 'lb/in³'), ('lbft3', 'lb/ft³')], onChanged: (v) => setState(() => densityUnit = v))),
          ]),
        ],
        const SizedBox(height: 12),
        const FieldLabel('Pipe size given as', icon: Icons.radio_button_unchecked),
        Pick<String>(value: mode, items: const [('wall', 'Outside diameter + wall thickness'), ('id', 'Outside diameter + inside diameter'), ('nps', 'Standard size (NPS, Schedule 40 / 80)')], onChanged: setMode),
        const SizedBox(height: 12),
        if (mode == 'nps')
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Row(children: [
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [const FieldLabel('NPS'), Pick<String>(value: size, items: [for (final n in nps) (n, '$n"')], onChanged: (v) => setState(() => size = v))])),
              const SizedBox(width: 10),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [const FieldLabel('Schedule'), Pick<String>(value: sch, items: const [('40', 'Sch 40 (STD)'), ('80', 'Sch 80 (XS)')], onChanged: (v) => setState(() => sch = v))])),
            ]),
          )
        else ...[
          sized(od, 'Outside diameter (OD)', 'e.g. 60.3'),
          if (mode == 'wall') sized(wall, 'Wall thickness', 'e.g. 3.9') else sized(idc, 'Inside diameter (ID)', 'e.g. 52.5'),
        ],
        sized(len, 'Length', 'e.g. 6'),
        Row(children: [
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [const FieldLabel('Quantity'), box(qty, hint: '1')])),
          const SizedBox(width: 10),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [const FieldLabel('Price per kg'), box(price, hint: 'optional')])),
        ]),
      ]);

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    final need = <(TextEditingController, String)>[
      if (mode != 'nps') (od, 'outside diameter'),
      if (mode == 'wall') (wall, 'wall thickness'),
      if (mode == 'id') (idc, 'inside diameter'),
      (len, 'length'),
    ];
    for (final n in need) {
      if (n.$1.text.trim().isEmpty) { snack('Enter the ${n.$2}.'); return null; }
    }
    if (material == 'custom' && density.text.trim().isEmpty) { snack('Enter the density of your material.'); return null; }
    Map<String, String> s(TextEditingController c) => {'v': c.text, 'u': unitOf(c)};
    final q = mode == 'nps'
        ? 'NPS $size" Sch $sch, ${len.text.trim()} ${unitOf(len)}'
        : 'Pipe ${od.text.trim()} ${unitOf(od)} × ${mode == 'wall' ? '${wall.text.trim()} ${unitOf(wall)} wall' : 'ID ${idc.text.trim()} ${unitOf(idc)}'}, ${len.text.trim()} ${unitOf(len)}';
    return ('pipe', {
      'material': material, 'density': density.text, 'densityUnit': densityUnit, 'mode': mode, 'nps': size, 'sch': sch,
      'od': s(od), 'wall': s(wall), 'id': s(idc), 'L': s(len), 'qty': qty.text, 'price': price.text,
    }, q);
  }
}
