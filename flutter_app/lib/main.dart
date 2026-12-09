import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'ads.dart';
import 'api.dart';
import 'offline/engine.dart';
import 'store.dart';
import 'theme.dart';
import 'screens/account.dart';
import 'screens/recents.dart';
import 'screens/simple_calc.dart';
import 'screens/solver.dart';
import 'screens/tools.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Store.init();
  runApp(const AllMathSolverApp());
  Api.refreshMe();
  Ads.init();
  // get the offline solver ready in the background, after the first screen is up
  Future.delayed(const Duration(seconds: 4), OfflineEngine.warmUp);
}

class AllMathSolverApp extends StatelessWidget {
  const AllMathSolverApp({super.key});
  @override
  Widget build(BuildContext context) => ValueListenableBuilder<ThemeMode>(
        valueListenable: Store.themeMode,
        builder: (_, mode, _) => MaterialApp(
          title: 'All Math Solver',
          debugShowCheckedModeBanner: false,
          theme: buildTheme(Brightness.light),
          darkTheme: buildTheme(Brightness.dark),
          themeMode: mode,
          home: const HomeShell(),
        ),
      );
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});
  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int tab = 0;

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final dark = Theme.of(context).brightness == Brightness.dark;
    SystemChrome.setSystemUIOverlayStyle(dark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark);
    final pages = [
      const SimpleCalcScreen(),
      const SolverScreen(),
      const ToolsScreen(),
      RecentsScreen(onLogin: () => showAccount(context)),
    ];
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 16,
        title: Row(children: [
          ClipRRect(borderRadius: BorderRadius.circular(10), child: Image.asset('assets/logo.png', width: 38, height: 38)),
          const SizedBox(width: 10),
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('All Math Solver', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: p.text)),
            const Text('Simple · Advanced', style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: AppColors.brand)),
          ]),
        ]),
        actions: [
          IconButton(
            tooltip: 'Theme',
            onPressed: () => Store.setTheme(dark ? ThemeMode.light : ThemeMode.dark),
            icon: Icon(dark ? Icons.light_mode_outlined : Icons.dark_mode_outlined),
          ),
          ValueListenableBuilder(
            valueListenable: Store.userNotifier,
            builder: (_, u, _) => IconButton(
              tooltip: u == null ? 'Login' : 'Account',
              onPressed: () => showAccount(context),
              icon: u == null
                  ? const Icon(Icons.person_outline)
                  : CircleAvatar(radius: 14, backgroundColor: AppColors.brand, child: Text((u.name.isNotEmpty ? u.name : u.email).substring(0, 1).toUpperCase(), style: const TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w700))),
            ),
          ),
          IconButton(tooltip: 'Menu', onPressed: () => showMenuSheet(context), icon: const Icon(Icons.menu)),
          const SizedBox(width: 4),
        ],
      ),
      body: IndexedStack(index: tab, children: pages),
      bottomNavigationBar: Column(mainAxisSize: MainAxisSize.min, children: [
        if (tab != 0) const BannerAdBar(), // no ads on the Simple calculator tab
        NavigationBar(
          selectedIndex: tab,
          onDestinationSelected: (i) {
            FocusScope.of(context).unfocus();
            setState(() => tab = i);
          },
          destinations: const [
            NavigationDestination(icon: Icon(Icons.calculate_outlined), selectedIcon: Icon(Icons.calculate), label: 'Simple'),
            NavigationDestination(icon: Icon(Icons.functions), label: 'Solver'),
            NavigationDestination(icon: Icon(Icons.apps_outlined), selectedIcon: Icon(Icons.apps), label: 'Calculators'),
            NavigationDestination(icon: Icon(Icons.history), label: 'Recents'),
          ],
        ),
      ]),
    );
  }
}
