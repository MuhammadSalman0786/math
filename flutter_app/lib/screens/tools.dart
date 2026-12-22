import 'package:flutter/material.dart';
import '../theme.dart';
import 'calculators.dart';
import 'calculators2.dart';
import 'calculators3.dart';
import 'calculators4.dart';
import 'solver.dart';

class Tool {
  final String name, desc;
  final IconData icon;
  final Color color;
  final Widget Function() page;
  final bool other; // "Other calculators" group (everyday tools, not maths solvers)
  const Tool(this.name, this.desc, this.icon, this.color, this.page, {this.other = false});
}

final tools = <Tool>[
  Tool('Derivative Calculator', 'Differentiate with every rule shown', Icons.show_chart, const Color(0xFF8B5CF6), () => SolverScreen(topic: solverTopics['derivative'], standalone: true)),
  Tool('Integral Calculator', 'Definite and indefinite integrals', Icons.area_chart, const Color(0xFF10B981), () => SolverScreen(topic: solverTopics['integral'], standalone: true)),
  Tool('Limit Calculator', 'Limits at a point or at infinity', Icons.trending_up, const Color(0xFFD97706), () => SolverScreen(topic: solverTopics['limit'], standalone: true)),
  Tool('System of Equations', 'Simultaneous equations, 2 or 3 unknowns', Icons.drag_handle, const Color(0xFF06B6D4), () => SolverScreen(topic: solverTopics['system'], standalone: true)),
  Tool('Inequality Calculator', 'Linear, quadratic and absolute value', Icons.compare_arrows, const Color(0xFF3B82F6), () => SolverScreen(topic: solverTopics['inequality'], standalone: true)),
  Tool('Factoring Calculator', 'Factor polynomials step by step', Icons.extension_outlined, const Color(0xFF8B5CF6), () => SolverScreen(topic: solverTopics['factoring'], standalone: true)),
  Tool('Simplify Calculator', 'Like terms, fractions and roots', Icons.compress, const Color(0xFF10B981), () => SolverScreen(topic: solverTopics['simplify'], standalone: true)),
  Tool('Fraction Calculator', 'Add, subtract, multiply and divide', Icons.pie_chart_outline, const Color(0xFFD97706), () => SolverScreen(topic: solverTopics['fraction'], standalone: true)),
  Tool('Logarithm Calculator', 'Logs, ln and log equations', Icons.signal_cellular_alt, const Color(0xFF06B6D4), () => SolverScreen(topic: solverTopics['logarithm'], standalone: true)),
  Tool('Trigonometry Calculator', 'sin, cos, tan, equations, identities', Icons.architecture, const Color(0xFF3B82F6), () => SolverScreen(topic: solverTopics['trigonometry'], standalone: true)),
  Tool('Laplace Transform', 'Transforms and inverse transforms', Icons.swap_horiz, const Color(0xFF8B5CF6), () => SolverScreen(topic: solverTopics['laplace'], standalone: true)),
  Tool('Induction Solver', 'Prove sums & divisibility by induction', Icons.stairs_outlined, const Color(0xFF8B5CF6), () => const SolverScreen(induction: true, standalone: true)),
  Tool('Quadratic Equation', 'Solve ax² + bx + c = 0 with steps', Icons.superscript, const Color(0xFF3B82F6), () => const QuadraticScreen()),
  Tool('Matrix Calculator', 'Determinant, inverse, multiply & more', Icons.grid_on, const Color(0xFF8B5CF6), () => const MatrixScreen()),
  Tool('LCM Calculator', 'Least common multiple of numbers', Icons.layers_outlined, const Color(0xFF10B981), () => const LcmGcfScreen()),
  Tool('GCF / HCF Calculator', 'Greatest common factor (GCD)', Icons.join_inner, const Color(0xFF10B981), () => const LcmGcfScreen(gcf: true)),
  Tool('Percentage Calculator', '% of a number, % change, increase', Icons.percent, const Color(0xFFD97706), () => const PercentageScreen()),
  Tool('Proportion Calculator', 'Solve A/B = C/D by cross multiplication', Icons.drag_handle, const Color(0xFF10B981), () => const ProportionScreen()),
  Tool('GPA Calculator', 'GPA, CGPA and US weighted GPA', Icons.school_outlined, const Color(0xFF3B82F6), () => const GpaScreen(), other: true),
  Tool('UK Degree Calculator', 'First, 2:1 or 2:2 from module marks', Icons.emoji_events_outlined, const Color(0xFFD97706), () => const DegreeScreen(), other: true),
  Tool('Kg to Lbs Converter', 'Kilograms to pounds and pounds to kg', Icons.scale_outlined, const Color(0xFF10B981), () => const WeightScreen(), other: true),
  Tool('Steel Weight Calculator', 'Bars, pipes, plates, beams and more', Icons.straighten, const Color(0xFF3B82F6), () => const SteelScreen(), other: true),
  Tool('Pipe Weight Calculator', 'Pipe kg/m and lb/ft, NPS Schedule 40/80', Icons.radio_button_unchecked, const Color(0xFF06B6D4), () => const PipeScreen(), other: true),
  Tool('Auto Loan Calculator', 'Car payment, interest and total cost', Icons.directions_car_outlined, const Color(0xFF3B82F6), () => const AutoLoanScreen(), other: true),
  Tool('Age Calculator', 'Exact age in years, months and days', Icons.cake_outlined, const Color(0xFFD97706), () => const AgeScreen(), other: true),
  Tool('AC to DC Calculator', 'Rectifier DC output from AC voltage', Icons.bolt, const Color(0xFF06B6D4), () => const AcDcScreen(), other: true),
];

class ToolsScreen extends StatelessWidget {
  const ToolsScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return ListView(padding: const EdgeInsets.fromLTRB(16, 4, 16, 20), children: [
      Text('Calculators', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: p.text)),
      const SizedBox(height: 4),
      Text('Math calculators show every step; other calculators give the answer in one step.', style: TextStyle(color: p.muted)),
      const SizedBox(height: 14),
      _Group(title: 'Math calculators', icon: Icons.calculate_outlined, tools: [for (final t in tools) if (!t.other) t], initiallyExpanded: true),
      const SizedBox(height: 10),
      _Group(title: 'Other calculators', icon: Icons.category_outlined, tools: [for (final t in tools) if (t.other) t]),
    ]);
  }
}

/// A dropdown group of calculators (Math calculators / Other calculators).
class _Group extends StatelessWidget {
  final String title;
  final IconData icon;
  final List<Tool> tools;
  final bool initiallyExpanded;
  const _Group({required this.title, required this.icon, required this.tools, this.initiallyExpanded = false});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: Theme(
        data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
        child: ExpansionTile(
          initiallyExpanded: initiallyExpanded,
          leading: Icon(icon, color: AppColors.brand),
          title: Text(title, style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: p.text)),
          subtitle: Text('${tools.length} calculators', style: TextStyle(color: p.muted, fontSize: 12.5)),
          childrenPadding: const EdgeInsets.only(bottom: 6),
          children: [
            for (final t in tools)
              ListTile(
                dense: true,
                contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
                leading: Container(
                  width: 38,
                  height: 38,
                  decoration: BoxDecoration(color: t.color.withValues(alpha: 0.14), borderRadius: BorderRadius.circular(10)),
                  child: Icon(t.icon, color: t.color, size: 20),
                ),
                title: Text(t.name, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, color: p.text)),
                subtitle: Text(t.desc, style: TextStyle(color: p.muted, fontSize: 12.5)),
                trailing: Icon(Icons.chevron_right, color: p.muted, size: 20),
                onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => t.page())),
              ),
          ],
        ),
      ),
    );
  }
}

/// The app's calculator for a topic name ("quadratic equation", "definite integral", ...), if there is one.
Tool? toolForTopic(String topic) {
  final t = topic.toLowerCase();
  if (t.trim().isEmpty) return null;
  const rules = <List<String>>[
    ['quadratic', 'Quadratic Equation'],
    ['laplace', 'Laplace Transform'],
    ['induction', 'Induction Solver'],
    ['deriv|differentiat|d/dx|dy/dx', 'Derivative Calculator'],
    ['integra|antideriv|\\\\int', 'Integral Calculator'],
    ['\\blimit|\\blim\\b', 'Limit Calculator'],
    ['system|simultaneous', 'System of Equations'],
    ['inequal', 'Inequality Calculator'],
    ['matri|determinant', 'Matrix Calculator'],
    ['\\blcm\\b|least common multiple', 'LCM Calculator'],
    ['\\bgcf\\b|\\bhcf\\b|\\bgcd\\b|greatest common', 'GCF / HCF Calculator'],
    ['percent', 'Percentage Calculator'],
    ['proportion|ratio', 'Proportion Calculator'],
    ['logarithm|\\blog', 'Logarithm Calculator'],
    ['trig|sine|cosine|tangent', 'Trigonometry Calculator'],
    ['factor', 'Factoring Calculator'],
    ['fraction', 'Fraction Calculator'],
    ['simplif', 'Simplify Calculator'],
  ];
  for (final r in rules) {
    if (RegExp(r[0]).hasMatch(t)) {
      for (final tool in tools) {
        if (tool.name == r[1]) return tool;
      }
    }
  }
  return null;
}
