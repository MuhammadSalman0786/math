import 'package:flutter/material.dart';
import '../api.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets/math_view.dart';

/// Solutions from the Math Solver and calculators: saved on this phone, plus the account's
/// history from the website when signed in (merged, newest first).
class RecentsScreen extends StatefulWidget {
  final VoidCallback onLogin;
  const RecentsScreen({super.key, required this.onLogin});
  @override
  State<RecentsScreen> createState() => _RecentsScreenState();
}

class _RecentsScreenState extends State<RecentsScreen> {
  List<Map<String, dynamic>> server = [];
  bool loading = false;

  @override
  void initState() {
    super.initState();
    Store.recentsVersion.addListener(_refresh);
    Store.userNotifier.addListener(_load);
    _load();
  }

  @override
  void dispose() {
    Store.recentsVersion.removeListener(_refresh);
    Store.userNotifier.removeListener(_load);
    super.dispose();
  }

  void _refresh() { if (mounted) setState(() {}); }

  Future<void> _load() async {
    if (Store.user == null) {
      setState(() => server = []);
      return;
    }
    setState(() => loading = true);
    try {
      server = await Api.history();
    } catch (_) {
      server = [];
    }
    if (mounted) setState(() => loading = false);
  }

  List<Map<String, dynamic>> get _items {
    final all = [...Store.recents(), ...server];
    final seen = <String>{};
    final out = <Map<String, dynamic>>[];
    for (final it in all) {
      final key = '${it['type']}|${it['query']}|${it['answer']}';
      if (seen.add(key)) out.add(it);
    }
    out.sort((a, b) => (b['created_at'] ?? '').toString().compareTo((a['created_at'] ?? '').toString()));
    return out;
  }

  String _when(String iso) {
    final d = DateTime.tryParse(iso)?.toLocal();
    if (d == null) return '';
    final diff = DateTime.now().difference(d);
    if (diff.inMinutes < 1) return 'just now';
    if (diff.inHours < 1) return '${diff.inMinutes} min ago';
    if (diff.inDays < 1) return '${diff.inHours} h ago';
    if (diff.inDays < 7) return '${diff.inDays} d ago';
    return '${d.day}/${d.month}/${d.year}';
  }

  static const _names = {
    'expression': 'Math Solver', 'induction': 'Induction', 'quadratic': 'Quadratic', 'lcm': 'LCM', 'gcf': 'GCF', 'percentage': 'Percentage',
    'proportion': 'Proportion', 'age': 'Age', 'acdc': 'AC to DC', 'matrix': 'Matrix', 'gpa': 'GPA', 'degree': 'UK Degree', 'weight': 'Kg ⇄ Lbs', 'steel': 'Steel Weight', 'pipe': 'Pipe Weight', 'autoloan': 'Auto Loan', 'bac': 'BAC', 'math': 'Math Solver',
    'derivative': 'Derivative', 'integral': 'Integral', 'limit': 'Limit', 'system': 'System of Equations', 'inequality': 'Inequality', 'factoring': 'Factoring', 'simplify': 'Simplify', 'fraction': 'Fraction', 'logarithm': 'Logarithm', 'trigonometry': 'Trigonometry', 'laplace': 'Laplace Transform',
  };

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final items = _items;
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(padding: const EdgeInsets.fromLTRB(16, 4, 16, 20), children: [
        Row(children: [
          Text('Recents', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: p.text)),
          const Spacer(),
          if (items.isNotEmpty)
            TextButton.icon(
              onPressed: () async {
                final ok = await showDialog<bool>(
                  context: context,
                  builder: (c) => AlertDialog(
                    title: const Text('Clear all history?'),
                    content: Text(Store.user != null ? 'This removes your history on this phone and in your account.' : 'This removes your history on this phone.'),
                    actions: [TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Cancel')), TextButton(onPressed: () => Navigator.pop(c, true), child: const Text('Clear', style: TextStyle(color: AppColors.danger)))],
                  ),
                );
                if (ok != true) return;
                await Store.clearRecents();
                try { await Api.clearHistory(); } catch (_) {}
                await _load();
              },
              icon: const Icon(Icons.delete_outline, size: 18, color: AppColors.danger),
              label: const Text('Clear', style: TextStyle(color: AppColors.danger)),
            ),
        ]),
        if (Store.user == null)
          Card(
            child: ListTile(
              leading: const Icon(Icons.person_outline, color: AppColors.brand),
              title: Text('Sign in to keep your history on every device', style: TextStyle(color: p.text, fontSize: 14, fontWeight: FontWeight.w600)),
              subtitle: Text('Website and app share the same history.', style: TextStyle(color: p.muted, fontSize: 12.5)),
              trailing: TextButton(onPressed: widget.onLogin, child: const Text('Login')),
            ),
          ),
        if (loading) const Padding(padding: EdgeInsets.all(16), child: Center(child: CircularProgressIndicator())),
        if (items.isEmpty && !loading)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 60),
            child: Column(children: [Icon(Icons.forum_outlined, size: 44, color: p.muted), const SizedBox(height: 10), Text('No history yet', style: TextStyle(color: p.muted, fontSize: 15))]),
          ),
        const SizedBox(height: 8),
        for (final it in items)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Card(
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => _RecentDetail(item: it))),
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: AppColors.brand.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(20)),
                        child: Text(_names[it['type']] ?? 'Solver', style: const TextStyle(color: AppColors.brand, fontSize: 11.5, fontWeight: FontWeight.w700)),
                      ),
                      const Spacer(),
                      Text(_when((it['created_at'] ?? '').toString()), style: TextStyle(color: p.muted, fontSize: 12)),
                    ]),
                    const SizedBox(height: 6),
                    Text((it['query'] ?? it['title'] ?? '').toString(), maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(color: p.text, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 4),
                    Align(alignment: Alignment.centerLeft, child: TexView((it['answer'] ?? '').toString(), size: 15, display: false, color: p.muted)),
                  ]),
                ),
              ),
            ),
          ),
      ]),
    );
  }
}

class _RecentDetail extends StatelessWidget {
  final Map<String, dynamic> item;
  const _RecentDetail({required this.item});
  @override
  Widget build(BuildContext context) {
    final r = SolveResult.fromJson(item);
    final q = (item['query'] ?? item['title'] ?? '').toString();
    return Scaffold(
      appBar: AppBar(title: const Text('Solution')),
      body: ListView(padding: const EdgeInsets.fromLTRB(16, 4, 16, 20), children: [
        if (q.isNotEmpty) Padding(padding: const EdgeInsets.only(bottom: 12), child: Text(q, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: context.pal.text))),
        ResultView(result: r, question: q),
      ]),
    );
  }
}
