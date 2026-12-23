import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme.dart';

/// One key. [insert] is typed into the active box; "§" in it marks where the cursor goes.
/// [action] is handled by the screen (grades, matrix operations, next box, ...).
class KKey {
  final String label;
  final String? insert;
  final String? action;
  final bool wide;
  final String? hint;
  const KKey(this.label, {this.insert, this.action, this.wide = false, this.hint});
  const KKey.t(this.label, [String? text]) : insert = text ?? label, action = null, wide = false, hint = null;
  const KKey.w(this.label, String text) : insert = text, action = null, wide = true, hint = null;
  const KKey.a(this.label, String act, {this.wide = false, this.hint}) : insert = null, action = act;
}

class KSection {
  final String title;
  final List<KKey> keys;
  const KSection(this.title, this.keys);
}

/// Inserts [template] at the cursor of [c]; "§" sets the cursor position.
void insertTemplate(TextEditingController c, String template) {
  final v = c.value;
  final sel = v.selection.isValid ? v.selection : TextSelection.collapsed(offset: v.text.length);
  final mark = template.indexOf('§');
  final clean = template.replaceAll('§', '');
  final text = v.text.replaceRange(sel.start, sel.end, clean);
  final caret = sel.start + (mark >= 0 ? mark : clean.length);
  c.value = TextEditingValue(text: text, selection: TextSelection.collapsed(offset: caret));
}

void backspace(TextEditingController c) {
  final v = c.value;
  final sel = v.selection.isValid ? v.selection : TextSelection.collapsed(offset: v.text.length);
  if (!sel.isCollapsed) {
    c.value = TextEditingValue(text: v.text.replaceRange(sel.start, sel.end, ''), selection: TextSelection.collapsed(offset: sel.start));
  } else if (sel.start > 0) {
    c.value = TextEditingValue(text: v.text.replaceRange(sel.start - 1, sel.start, ''), selection: TextSelection.collapsed(offset: sel.start - 1));
  }
}

const digitKeys = [KKey.t('7'), KKey.t('8'), KKey.t('9'), KKey.t('4'), KKey.t('5'), KKey.t('6'), KKey.t('1'), KKey.t('2'), KKey.t('3'), KKey.t('0')];
/// 1 2 3 … 9 0 in one line, for keyboards where the phone-pad order would wrap out of order
const seqDigitKeys = [KKey.t('1'), KKey.t('2'), KKey.t('3'), KKey.t('4'), KKey.t('5'), KKey.t('6'), KKey.t('7'), KKey.t('8'), KKey.t('9'), KKey.t('0')];
const editKeys = [KKey.a('⌫', 'back', hint: 'Delete'), KKey.a('Clear', 'clear', wide: true), KKey.a('◂', 'prev', hint: 'Previous box'), KKey.a('▸', 'next', hint: 'Next box')];

/// The keyboard panel: section tabs on top (tap = jump), every section below in one scroll.
class KeyboardPanel extends StatefulWidget {
  final String title;
  final List<KSection> sections;
  final void Function(KKey key) onKey;
  final VoidCallback? onClose;
  final double maxHeight;
  /// keys always visible under the sections (delete, cursor, space)
  final List<KKey> pinned;
  const KeyboardPanel({super.key, required this.title, required this.sections, required this.onKey, this.onClose, this.maxHeight = 300, this.pinned = const []});

  @override
  State<KeyboardPanel> createState() => _KeyboardPanelState();
}

class _KeyboardPanelState extends State<KeyboardPanel> {
  final _scroll = ScrollController();
  late List<GlobalKey> _keys;
  int _active = 0;

  @override
  void initState() {
    super.initState();
    _keys = List.generate(widget.sections.length, (_) => GlobalKey());
    _scroll.addListener(_onScroll);
  }

  @override
  void didUpdateWidget(covariant KeyboardPanel old) {
    super.didUpdateWidget(old);
    if (old.sections.length != widget.sections.length) {
      _keys = List.generate(widget.sections.length, (_) => GlobalKey());
      _active = 0;
    }
  }

  void _onScroll() {
    final box = context.findRenderObject() as RenderBox?;
    if (box == null) return;
    var cur = 0;
    for (var i = 0; i < _keys.length; i++) {
      final ctx = _keys[i].currentContext;
      if (ctx == null) continue;
      final rb = ctx.findRenderObject() as RenderBox;
      final dy = rb.localToGlobal(Offset.zero, ancestor: box).dy;
      if (dy <= 110) cur = i;
    }
    if (_scroll.position.pixels >= _scroll.position.maxScrollExtent - 4) cur = _keys.length - 1;
    if (cur != _active) setState(() => _active = cur);
  }

  void _jump(int i) {
    final ctx = _keys[i].currentContext;
    if (ctx != null) Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 250), alignment: 0);
    setState(() => _active = i);
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return Material(
      color: p.card,
      elevation: 8,
      shadowColor: Colors.black26,
      shape: RoundedRectangleBorder(borderRadius: const BorderRadius.vertical(top: Radius.circular(18)), side: BorderSide(color: p.border)),
      child: SafeArea(
        top: false,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxHeight: widget.maxHeight),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 8, 4, 0),
              child: Row(children: [
                const Icon(Icons.keyboard_alt_outlined, size: 18, color: AppColors.brand),
                const SizedBox(width: 8),
                Text(widget.title, style: TextStyle(fontWeight: FontWeight.w700, color: p.text, fontSize: 14)),
                const Spacer(),
                if (widget.onClose != null) IconButton(onPressed: widget.onClose, icon: const Icon(Icons.keyboard_hide_outlined), tooltip: 'Hide keyboard', color: p.muted),
              ]),
            ),
            if (widget.sections.length > 1)
              SizedBox(
                height: 36,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  itemCount: widget.sections.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 6),
                  itemBuilder: (_, i) => ChoiceChip(
                    label: Text(widget.sections[i].title),
                    selected: i == _active,
                    onSelected: (_) => _jump(i),
                    showCheckmark: false,
                    visualDensity: VisualDensity.compact,
                    selectedColor: AppColors.brand,
                    labelStyle: TextStyle(color: i == _active ? Colors.white : p.text, fontSize: 12.5, fontWeight: FontWeight.w600),
                    backgroundColor: p.tertiary,
                    side: BorderSide.none,
                  ),
                ),
              ),
            Flexible(
              child: SingleChildScrollView(
                controller: _scroll,
                padding: const EdgeInsets.fromLTRB(12, 6, 12, 12),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  for (var i = 0; i < widget.sections.length; i++) ...[
                    Padding(
                      key: _keys[i],
                      padding: const EdgeInsets.only(top: 8, bottom: 6, left: 2),
                      child: Text(widget.sections[i].title.toUpperCase(), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 0.6, color: p.muted)),
                    ),
                    LayoutBuilder(builder: (context, cons) {
                      const gap = 6.0;
                      final cols = (cons.maxWidth / 52).floor().clamp(5, 10);
                      final unit = math.max(0.0, (cons.maxWidth - gap * (cols - 1)) / cols);
                      return Wrap(
                        spacing: gap,
                        runSpacing: gap,
                        children: [for (final k in widget.sections[i].keys) _KeyButton(k: k, width: k.wide ? unit * 2 + gap : unit, onTap: () => widget.onKey(k))],
                      );
                    }),
                  ],
                ]),
              ),
            ),
            if (widget.pinned.isNotEmpty)
              Container(
                padding: const EdgeInsets.fromLTRB(12, 6, 12, 8),
                decoration: BoxDecoration(border: Border(top: BorderSide(color: p.border))),
                child: Row(children: [
                  for (final k in widget.pinned)
                    Expanded(
                      flex: k.wide ? 2 : 1,
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 3),
                        child: _KeyButton(k: k, width: double.infinity, onTap: () => widget.onKey(k)),
                      ),
                    ),
                ]),
              ),
          ]),
        ),
      ),
    );
  }
}

class _KeyButton extends StatelessWidget {
  final KKey k;
  final double width;
  final VoidCallback onTap;
  const _KeyButton({required this.k, required this.width, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final isWord = k.label.length > 4;
    return SizedBox(
      width: width,
      height: 42,
      child: Material(
        color: p.secondary,
        borderRadius: BorderRadius.circular(9),
        child: InkWell(
          borderRadius: BorderRadius.circular(9),
          onTap: () {
            HapticFeedback.selectionClick();
            onTap();
          },
          child: Container(
            alignment: Alignment.center,
            padding: const EdgeInsets.symmetric(horizontal: 3),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(9), border: Border.all(color: p.border)),
            child: Tooltip(
              message: k.hint ?? '',
              triggerMode: TooltipTriggerMode.longPress,
              child: Text(
                k.label,
                maxLines: 2,
                textAlign: TextAlign.center,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: isWord ? 12.5 : 16,
                  fontWeight: k.action != null ? FontWeight.w700 : FontWeight.w500,
                  color: k.action != null ? AppColors.brand : p.text,
                  height: 1.1,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
