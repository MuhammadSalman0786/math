import 'package:flutter/material.dart';
import '../ads.dart';
import '../api.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import '../widgets/math_view.dart';

/// Shared layout of every calculator: heading, input card, Calculate, solution,
/// and this calculator's own keyboard while one of its boxes is being typed in.
abstract class CalcState<T extends StatefulWidget> extends State<T> {
  final List<TextEditingController> _ctrls = [];
  final List<FocusNode> _nodes = [];
  TextEditingController? active;
  bool busy = false;
  SolveResult? result;
  String resultQuery = '';
  final scroll = ScrollController();

  String get title;
  String get subtitle;
  String get kbTitle => '$title Keys';
  List<KSection> get sections;
  Widget buildForm(BuildContext context);
  /// returns (type, payload, readable query) or null after showing a message
  (String, Map<String, dynamic>, String)? buildRequest();
  void onAction(String action) {}

  TextEditingController newField([String text = '']) {
    final c = TextEditingController(text: text);
    final n = FocusNode();
    n.addListener(() {
      if (n.hasFocus) active = c;
      if (mounted) setState(() {});
    });
    _ctrls.add(c);
    _nodes.add(n);
    return c;
  }

  void removeField(TextEditingController c) {
    final i = _ctrls.indexOf(c);
    if (i < 0) return;
    if (active == c) active = null;
    final n = _nodes.removeAt(i);
    _ctrls.removeAt(i);
    WidgetsBinding.instance.addPostFrameCallback((_) { n.dispose(); c.dispose(); });
  }

  FocusNode nodeOf(TextEditingController c) => _nodes[_ctrls.indexOf(c)];
  bool get anyFocused => _nodes.any((n) => n.hasFocus);

  /// the boxes in the order "next" walks through (default: creation order, visible ones)
  List<TextEditingController> get order => _ctrls;

  void focusField(TextEditingController c) {
    active = c;
    nodeOf(c).requestFocus();
    c.selection = TextSelection.collapsed(offset: c.text.length);
  }

  void move(int step) {
    final list = order;
    if (list.isEmpty) return;
    final i = active == null ? -1 : list.indexOf(active!);
    focusField(list[(i + step + list.length) % list.length]);
  }

  void handleKey(KKey k) {
    final c = active;
    if (k.insert != null) {
      if (c != null) insertTemplate(c, k.insert!);
      return;
    }
    switch (k.action) {
      case 'back':
        if (c != null) backspace(c);
      case 'clear':
        c?.clear();
      case 'next':
        move(1);
      case 'prev':
        move(-1);
      case 'sign':
        if (c != null) {
          final t = c.text.trim();
          c.text = t.startsWith('-') ? t.substring(1) : '-$t';
          c.selection = TextSelection.collapsed(offset: c.text.length);
        }
      default:
        onAction(k.action ?? '');
    }
    setState(() {});
  }

  /// a box that types with this calculator's keys (the phone keyboard stays closed)
  Widget box(TextEditingController c, {String? label, String? hint, TextAlign align = TextAlign.center, double fontSize = 17, bool bold = true}) {
    return TextField(
      controller: c,
      focusNode: nodeOf(c),
      keyboardType: TextInputType.none,
      showCursor: true,
      textAlign: align,
      autocorrect: false,
      enableSuggestions: false,
      style: TextStyle(fontSize: fontSize, fontWeight: bold ? FontWeight.w700 : FontWeight.w500, color: context.pal.text),
      decoration: InputDecoration(labelText: label, hintText: hint, isDense: true),
    );
  }

  /// a box for words (course names): uses the phone keyboard
  Widget textBox(TextEditingController c, {String? hint}) => TextField(
        controller: c,
        focusNode: nodeOf(c),
        textCapitalization: TextCapitalization.words,
        style: TextStyle(fontSize: 15, color: context.pal.text),
        decoration: InputDecoration(hintText: hint, isDense: true),
      );

  bool isWordBox(TextEditingController? c) => false;

  void snack(String m) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));

  Future<void> calculate() async {
    final req = buildRequest();
    if (req == null) return;
    FocusScope.of(context).unfocus();
    setState(() => busy = true);
    try {
      final r = await Api.solve(req.$1, req.$2);
      await Store.addRecent(type: req.$1, query: req.$3, result: r);
      setState(() { result = r; resultQuery = req.$3; });
      Ads.onSolution();
      await Future.delayed(const Duration(milliseconds: 80));
      if (scroll.hasClients) scroll.animateTo(scroll.position.maxScrollExtent.clamp(0, 400), duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
    } on ApiException catch (e) {
      snack(e.message);
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  void dispose() {
    for (final c in _ctrls) {
      c.dispose();
    }
    for (final n in _nodes) {
      n.dispose();
    }
    scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final showKb = anyFocused && !isWordBox(active);
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Column(children: [
        Expanded(
          child: ListView(controller: scroll, padding: const EdgeInsets.fromLTRB(16, 0, 16, 24), children: [
            Text(subtitle, style: TextStyle(color: p.muted, fontSize: 14)),
            const SizedBox(height: 12),
            Card(child: Padding(padding: const EdgeInsets.all(14), child: buildForm(context))),
            const SizedBox(height: 12),
            FilledButton.icon(
              onPressed: busy ? null : calculate,
              icon: busy ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.send_rounded, size: 18),
              label: Text(busy ? 'Calculating…' : 'Calculate'),
            ),
            if (result != null) ...[const SizedBox(height: 16), ResultView(result: result!, question: resultQuery)],
          ]),
        ),
        if (showKb)
          TextFieldTapRegion(
            child: KeyboardPanel(
              title: kbTitle,
              // delete / clear / next box are pinned under the sections
              sections: sections.where((x) => x.title != 'Edit' && x.title != 'Move & edit').toList(),
              pinned: const [KKey.a('◂', 'prev', hint: 'Previous box'), KKey.a('▸', 'next', hint: 'Next box'), KKey.a('⌫', 'back', hint: 'Delete'), KKey.a('Clear', 'clear')],
              onKey: handleKey,
              onClose: () => FocusScope.of(context).unfocus(),
              maxHeight: 300,
            ),
          ),
      ]),
    );
  }
}

/// Small label above a group of boxes.
class FieldLabel extends StatelessWidget {
  final String text;
  final IconData? icon;
  const FieldLabel(this.text, {super.key, this.icon});
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 6, top: 4),
        child: Row(children: [
          if (icon != null) ...[Icon(icon, size: 16, color: AppColors.brand), const SizedBox(width: 6)],
          Flexible(child: Text(text, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: context.pal.text))),
        ]),
      );
}

/// A dropdown in the app's style.
class Pick<V> extends StatelessWidget {
  final V value;
  final List<(V, String)> items;
  final ValueChanged<V> onChanged;
  const Pick({super.key, required this.value, required this.items, required this.onChanged});
  @override
  Widget build(BuildContext context) => DropdownButtonFormField<V>(
        key: ValueKey(value), // shows a value set from outside (keyboard keys)
        initialValue: value,
        isExpanded: true,
        decoration: const InputDecoration(isDense: true),
        dropdownColor: context.pal.card,
        style: TextStyle(color: context.pal.text, fontSize: 14.5),
        items: [for (final it in items) DropdownMenuItem(value: it.$1, child: Text(it.$2, overflow: TextOverflow.ellipsis))],
        onChanged: (v) { if (v != null) onChanged(v); },
      );
}
