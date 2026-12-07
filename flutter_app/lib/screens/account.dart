import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../ads.dart';
import '../api.dart';
import '../store.dart';
import '../theme.dart';

/// Sign in / create an account (same accounts as allmathsolver.com), or the signed-in profile.
Future<void> showAccount(BuildContext context) async {
  await showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    backgroundColor: context.pal.card,
    builder: (_) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
      child: Store.user == null ? const _LoginForm() : const _Profile(),
    ),
  );
}

class _LoginForm extends StatefulWidget {
  const _LoginForm();
  @override
  State<_LoginForm> createState() => _LoginFormState();
}

class _LoginFormState extends State<_LoginForm> {
  bool register = false, busy = false, hide = true;
  String? error;
  final name = TextEditingController(), email = TextEditingController(), pass = TextEditingController();

  Future<void> _submit() async {
    setState(() { busy = true; error = null; });
    try {
      if (register) {
        await Api.register(name.text.trim(), email.text.trim(), pass.text);
      } else {
        await Api.login(email.text.trim(), pass.text);
      }
      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Signed in as ${Store.user?.name.isNotEmpty == true ? Store.user!.name : Store.user?.email}')));
      }
    } on ApiException catch (e) {
      setState(() => error = e.message);
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(register ? 'Create your account' : 'Welcome back', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: p.text)),
          const SizedBox(height: 4),
          Text('Your history syncs between the app and allmathsolver.com.', style: TextStyle(color: p.muted)),
          const SizedBox(height: 16),
          if (register) ...[
            TextField(controller: name, textCapitalization: TextCapitalization.words, decoration: const InputDecoration(labelText: 'Name', prefixIcon: Icon(Icons.person_outline))),
            const SizedBox(height: 10),
          ],
          TextField(controller: email, keyboardType: TextInputType.emailAddress, autocorrect: false, decoration: const InputDecoration(labelText: 'Email', prefixIcon: Icon(Icons.mail_outline))),
          const SizedBox(height: 10),
          TextField(
            controller: pass,
            obscureText: hide,
            onSubmitted: (_) => _submit(),
            decoration: InputDecoration(
              labelText: register ? 'Password (at least 8 characters)' : 'Password',
              prefixIcon: const Icon(Icons.lock_outline),
              suffixIcon: IconButton(onPressed: () => setState(() => hide = !hide), icon: Icon(hide ? Icons.visibility_outlined : Icons.visibility_off_outlined)),
            ),
          ),
          if (error != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(error!, style: const TextStyle(color: AppColors.danger))),
          const SizedBox(height: 16),
          FilledButton(onPressed: busy ? null : _submit, child: Text(busy ? 'Please wait…' : register ? 'Create account' : 'Sign in')),
          TextButton(onPressed: () => setState(() { register = !register; error = null; }), child: Text(register ? 'Already have an account? Sign in' : 'New here? Create an account')),
          Text('Signed up on the website with Google? Use "Create an account" with the same email once to set a password for the app.', textAlign: TextAlign.center, style: TextStyle(color: p.muted, fontSize: 12)),
        ]),
      ),
    );
  }
}

class _Profile extends StatelessWidget {
  const _Profile();
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final u = Store.user!;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          CircleAvatar(radius: 30, backgroundColor: AppColors.brand, child: Text((u.name.isNotEmpty ? u.name : u.email).substring(0, 1).toUpperCase(), style: const TextStyle(fontSize: 24, color: Colors.white, fontWeight: FontWeight.w700))),
          const SizedBox(height: 10),
          Text(u.name.isNotEmpty ? u.name : 'Signed in', textAlign: TextAlign.center, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: p.text)),
          Text(u.email, textAlign: TextAlign.center, style: TextStyle(color: p.muted)),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: () async {
              await Store.clearSession();
              if (context.mounted) Navigator.pop(context);
            },
            icon: const Icon(Icons.logout),
            label: const Text('Sign out'),
          ),
          const SizedBox(height: 6),
          TextButton.icon(
            onPressed: () => _confirmDelete(context),
            style: TextButton.styleFrom(foregroundColor: AppColors.danger),
            icon: const Icon(Icons.delete_forever_outlined),
            label: const Text('Delete account'),
          ),
        ]),
      ),
    );
  }
}

/// Asks for the password, then deletes the account and its saved history for good.
Future<void> _confirmDelete(BuildContext context) async {
  final pass = TextEditingController();
  String? error;
  bool busy = false;
  final deleted = await showDialog<bool>(
    context: context,
    builder: (dc) => StatefulBuilder(
      builder: (dc, setState) => AlertDialog(
        title: const Text('Delete account?'),
        content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('This permanently deletes your account and all solutions saved to it, in the app and on allmathsolver.com. It cannot be undone.'),
          const SizedBox(height: 12),
          TextField(controller: pass, obscureText: true, autofocus: true, decoration: const InputDecoration(labelText: 'Password', prefixIcon: Icon(Icons.lock_outline))),
          if (error != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(error!, style: const TextStyle(color: AppColors.danger))),
        ]),
        actions: [
          TextButton(onPressed: busy ? null : () => Navigator.pop(dc, false), child: const Text('Cancel')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: AppColors.danger),
            onPressed: busy
                ? null
                : () async {
                    setState(() { busy = true; error = null; });
                    try {
                      await Api.deleteAccount(pass.text);
                      if (dc.mounted) Navigator.pop(dc, true);
                    } on ApiException catch (e) {
                      setState(() { error = e.message; busy = false; });
                    }
                  },
            child: Text(busy ? 'Deleting…' : 'Delete'),
          ),
        ],
      ),
    ),
  );
  if (deleted == true && context.mounted) {
    Navigator.pop(context);
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Your account has been deleted.')));
  }
}

/// Menu: theme, privacy, about.
Future<void> showMenuSheet(BuildContext context) async {
  final p = context.pal;
  Future<void> open(String path) => launchUrl(Uri.parse('$kApiBase$path'), mode: LaunchMode.externalApplication);
  await showModalBottomSheet(
    context: context,
    showDragHandle: true,
    backgroundColor: p.card,
    builder: (c) => SafeArea(
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        ValueListenableBuilder(
          valueListenable: Store.themeMode,
          builder: (_, mode, _) => Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
            child: SegmentedButton<ThemeMode>(
              segments: const [
                ButtonSegment(value: ThemeMode.light, icon: Icon(Icons.light_mode_outlined), label: Text('Light')),
                ButtonSegment(value: ThemeMode.system, icon: Icon(Icons.brightness_auto_outlined), label: Text('Auto')),
                ButtonSegment(value: ThemeMode.dark, icon: Icon(Icons.dark_mode_outlined), label: Text('Dark')),
              ],
              selected: {mode},
              onSelectionChanged: (s) => Store.setTheme(s.first),
            ),
          ),
        ),
        ListTile(leading: const Icon(Icons.shield_outlined), title: const Text('Privacy policy'), onTap: () => open('/privacy-policy')),
        ListTile(leading: const Icon(Icons.description_outlined), title: const Text('Terms and conditions'), onTap: () => open('/terms-and-conditions')),
        ValueListenableBuilder(
          valueListenable: Ads.privacyOptionsRequired,
          builder: (_, req, _) => req ? ListTile(leading: const Icon(Icons.privacy_tip_outlined), title: const Text('Ad privacy choices'), onTap: () { Navigator.pop(c); Ads.showPrivacyOptions(); }) : const SizedBox.shrink(),
        ),
        ListTile(leading: const Icon(Icons.mail_outline), title: const Text('Contact us'), onTap: () => open('/contact')),
        ListTile(leading: const Icon(Icons.person_remove_outlined), title: const Text('Delete account'), onTap: () => open('/delete-account')),
        ListTile(
          leading: const Icon(Icons.info_outline),
          title: const Text('About'),
          onTap: () => showAboutDialog(context: c, applicationName: 'All Math Solver', applicationVersion: '2.3.3', applicationLegalese: 'Step-by-step maths solver and calculators.\nallmathsolver.com'),
        ),
      ]),
    ),
  );
}
