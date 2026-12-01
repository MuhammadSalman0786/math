import 'package:flutter/material.dart';
import '../theme.dart';
import '../widgets/keyboard.dart';
import 'calc_base.dart';

// ============================================================================ Auto loan
class AutoLoanScreen extends StatefulWidget {
  const AutoLoanScreen({super.key});
  @override
  State<AutoLoanScreen> createState() => _AutoLoanState();
}

class _AutoLoanState extends CalcState<AutoLoanScreen> {
  String mode = 'price', termUnit = 'months', currency = '\$';
  bool include = false, afterTrade = true;
  late final price = newField('30000');
  late final payment = newField();
  late final term = newField('60');
  late final rate = newField('6.5');
  late final down = newField();
  late final tradeIn = newField();
  late final owed = newField();
  late final rebate = newField();
  late final tax = newField();
  late final fees = newField();

  @override
  String get title => 'Auto Loan Calculator';
  @override
  String get kbTitle => 'Car Loan Keys';
  @override
  String get subtitle => 'Monthly car payment, total interest and total cost, or the car price you can afford, with tax, fees and trade-in.';
  @override
  List<TextEditingController> get order => [mode == 'price' ? price : payment, term, rate, down, tradeIn, owed, rebate, tax, fees];
  @override
  List<KSection> get sections => const [
        KSection('Find', [KKey.a('Monthly payment', 'mode:price', wide: true), KKey.a('Car price', 'mode:payment', wide: true)]),
        KSection('Term', [KKey.a('36 mo', 'term:36'), KKey.a('48 mo', 'term:48'), KKey.a('60 mo', 'term:60'), KKey.a('72 mo', 'term:72'), KKey.a('84 mo', 'term:84')]),
        KSection('Numbers', [...digitKeys, KKey.t('.'), KKey.t('000')]),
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
    if (action.startsWith('term:')) setState(() { term.text = action.substring(5); termUnit = 'months'; });
  }

  Widget field(TextEditingController c, String label, {String hint = '0'}) =>
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [FieldLabel(label), box(c, hint: hint)]);
  Widget pair(Widget a, Widget b) => Padding(
        padding: const EdgeInsets.only(bottom: 10),
        child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [Expanded(child: a), const SizedBox(width: 10), Expanded(child: b)]),
      );

  @override
  Widget buildForm(BuildContext context) {
    final p = context.pal;
    Widget check(bool v, ValueChanged<bool> on, String t) => CheckboxListTile(
          value: v,
          onChanged: (x) => setState(() => on(x ?? false)),
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
          dense: true,
          title: Text(t, style: TextStyle(color: p.text)),
        );
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SegmentedButton<String>(
        segments: const [ButtonSegment(value: 'price', label: Text('Monthly payment')), ButtonSegment(value: 'payment', label: Text('Car price I can afford'))],
        selected: {mode},
        showSelectedIcon: false,
        onSelectionChanged: (s) => setMode(s.first),
      ),
      const SizedBox(height: 12),
      pair(
        mode == 'price' ? field(price, 'Car price', hint: 'e.g. 30000') : field(payment, 'Monthly payment', hint: 'e.g. 500'),
        Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          const FieldLabel('Currency'),
          Pick<String>(value: currency, items: const [('\$', '\$ dollar'), ('£', '£ pound'), ('€', '€ euro'), ('₹', '₹ rupee'), ('Rs', 'Rs rupee'), ('', 'None')], onChanged: (v) => setState(() => currency = v)),
        ]),
      ),
      pair(
        Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          const FieldLabel('Loan term'),
          Row(children: [
            Expanded(child: box(term, hint: '60')),
            const SizedBox(width: 6),
            SizedBox(width: 118, child: Pick<String>(value: termUnit, items: const [('months', 'months'), ('years', 'years')], onChanged: (v) => setState(() => termUnit = v))),
          ]),
        ]),
        field(rate, 'Interest rate (APR %)', hint: 'e.g. 6.5'),
      ),
      pair(field(down, 'Down payment'), field(tradeIn, 'Trade-in value')),
      pair(field(owed, 'Still owed on trade-in'), field(rebate, 'Cash rebate')),
      pair(field(tax, 'Sales tax (%)', hint: 'e.g. 7'), field(fees, 'Title, registration & fees')),
      check(include, (v) => include = v, 'Add the sales tax and fees to the loan'),
      check(afterTrade, (v) => afterTrade = v, 'Charge sales tax on the price minus the trade-in (most US states)'),
    ]);
  }

  @override
  (String, Map<String, dynamic>, String)? buildRequest() {
    final main = mode == 'price' ? price : payment;
    if (main.text.trim().isEmpty) { snack(mode == 'price' ? 'Enter the price of the car.' : 'Enter the monthly payment you can afford.'); return null; }
    if (term.text.trim().isEmpty) { snack('Enter the loan term.'); return null; }
    if (rate.text.trim().isEmpty) { snack('Enter the interest rate (use 0 for a 0% deal).'); return null; }
    final q = mode == 'price'
        ? 'Car loan $currency${price.text.trim()}, ${term.text.trim()} $termUnit at ${rate.text.trim()}%'
        : 'Car budget $currency${payment.text.trim()}/month, ${term.text.trim()} $termUnit at ${rate.text.trim()}%';
    return ('autoloan', {
      'mode': mode, 'price': price.text, 'payment': payment.text, 'term': term.text, 'termUnit': termUnit, 'rate': rate.text,
      'down': down.text, 'tradeIn': tradeIn.text, 'owed': owed.text, 'incentives': rebate.text, 'taxRate': tax.text, 'fees': fees.text,
      'currency': currency, 'includeTaxFees': include, 'taxAfterTrade': afterTrade,
    }, q);
  }
}
