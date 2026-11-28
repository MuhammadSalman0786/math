import 'package:flutter/material.dart';
import '../theme.dart';
import 'calculators.dart';
import 'calculators2.dart';
import 'calculators3.dart';
import 'solver.dart';

class Tool {
  final String name, desc;
  final IconData icon;
  final Color color;
  final Widget Function() page;
  const Tool(this.name, this.desc, this.icon, this.color, this.page);
}

final tools = <Tool>[
  Tool('Induction Solver', 'Prove sums & divisibility by induction', Icons.stairs_outlined, const Color(0xFF8B5CF6), () => const SolverScreen(induction: true, standalone: true)),
  Tool('Quadratic Equation', 'Solve ax² + bx + c = 0 with steps', Icons.superscript, const Color(0xFF3B82F6), () => const QuadraticScreen()),
  Tool('Matrix Calculator', 'Determinant, inverse, multiply & more', Icons.grid_on, const Color(0xFF8B5CF6), () => const MatrixScreen()),
  Tool('GPA Calculator', 'GPA, CGPA and US weighted GPA', Icons.school_outlined, const Color(0xFF3B82F6), () => const GpaScreen()),
  Tool('UK Degree Calculator', 'First, 2:1 or 2:2 from module marks', Icons.emoji_events_outlined, const Color(0xFFD97706), () => const DegreeScreen()),
  Tool('LCM Calculator', 'Least common multiple of numbers', Icons.layers_outlined, const Color(0xFF10B981), () => const LcmGcfScreen()),
  Tool('GCF / HCF Calculator', 'Greatest common factor (GCD)', Icons.join_inner, const Color(0xFF10B981), () => const LcmGcfScreen(gcf: true)),
  Tool('Percentage Calculator', '% of a number, % change, increase', Icons.percent, const Color(0xFFD97706), () => const PercentageScreen()),
  Tool('Proportion Calculator', 'Solve A/B = C/D by cross multiplication', Icons.drag_handle, const Color(0xFF10B981), () => const ProportionScreen()),
  Tool('Kg to Lbs Converter', 'Kilograms to pounds and pounds to kg', Icons.scale_outlined, const Color(0xFF10B981), () => const WeightScreen()),
  Tool('Steel Weight Calculator', 'Bars, pipes, plates, beams and more', Icons.straighten, const Color(0xFF3B82F6), () => const SteelScreen()),
  Tool('Age Calculator', 'Exact age in years, months and days', Icons.cake_outlined, const Color(0xFFD97706), () => const AgeScreen()),
  Tool('AC to DC Calculator', 'Rectifier DC output from AC voltage', Icons.bolt, const Color(0xFF06B6D4), () => const AcDcScreen()),
];

class ToolsScreen extends StatelessWidget {
  const ToolsScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return ListView(padding: const EdgeInsets.fromLTRB(16, 4, 16, 20), children: [
      Text('Calculators', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: p.text)),
      const SizedBox(height: 4),
      Text('Every calculator shows its working step by step.', style: TextStyle(color: p.muted)),
      const SizedBox(height: 14),
      for (final t in tools)
        Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: Card(
            clipBehavior: Clip.antiAlias,
            child: ListTile(
              contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 4),
              leading: Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(color: t.color.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(12)),
                child: Icon(t.icon, color: t.color),
              ),
              title: Text(t.name, style: TextStyle(fontWeight: FontWeight.w700, color: p.text)),
              subtitle: Text(t.desc, style: TextStyle(color: p.muted, fontSize: 13)),
              trailing: Icon(Icons.chevron_right, color: p.muted),
              onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => t.page())),
            ),
          ),
        ),
    ]);
  }
}
