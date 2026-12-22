import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api.dart';

/// Everything kept on the phone: theme, session, recents and the Simple calculator history.
class Store {
  static late SharedPreferences _p;
  static final ValueNotifier<ThemeMode> themeMode = ValueNotifier(ThemeMode.system);
  static final ValueNotifier<User?> userNotifier = ValueNotifier(null);
  static final ValueNotifier<int> recentsVersion = ValueNotifier(0);

  static Future<void> init() async {
    _p = await SharedPreferences.getInstance();
    final t = _p.getString('theme');
    themeMode.value = t == 'dark' ? ThemeMode.dark : t == 'light' ? ThemeMode.light : ThemeMode.system;
    final u = _p.getString('user');
    if (u != null && token != null) {
      try {
        userNotifier.value = User.fromJson(Map<String, dynamic>.from(jsonDecode(u) as Map));
      } catch (_) {}
    }
  }

  // ---------------------------------------------------------------- theme
  static Future<void> setTheme(ThemeMode m) async {
    themeMode.value = m;
    await _p.setString('theme', m == ThemeMode.dark ? 'dark' : m == ThemeMode.light ? 'light' : 'system');
  }

  // ---------------------------------------------------------------- session
  static String? get token => _p.getString('token');
  static User? get user => userNotifier.value;
  static Future<void> setSession(String token, User user) async {
    await _p.setString('token', token);
    await _p.setString('user', jsonEncode(user.toJson()));
    userNotifier.value = user;
  }

  static Future<void> clearSession() async {
    await _p.remove('token');
    await _p.remove('user');
    userNotifier.value = null;
  }

  // ---------------------------------------------------------------- recents (solver & calculators)
  static const _recentsKey = 'recents';
  static List<Map<String, dynamic>> recents() {
    try {
      return (jsonDecode(_p.getString(_recentsKey) ?? '[]') as List).map((e) => Map<String, dynamic>.from(e as Map)).toList();
    } catch (_) {
      return [];
    }
  }

  static Future<void> addRecent({required String type, required String query, required SolveResult result}) async {
    final list = recents();
    list.insert(0, {
      'type': type,
      'query': query,
      'title': result.title,
      'answer': result.answer,
      'steps': result.steps.map((s) => s.toJson()).toList(),
      'created_at': DateTime.now().toIso8601String(),
    });
    await _p.setString(_recentsKey, jsonEncode(list.take(100).toList()));
    recentsVersion.value++;
  }

  static Future<void> clearRecents() async {
    await _p.remove(_recentsKey);
    recentsVersion.value++;
  }

  // ---------------------------------------------------------------- simple calculator history
  static const _simpleKey = 'simple_history';
  static List<Map<String, dynamic>> simpleHistory() {
    try {
      return (jsonDecode(_p.getString(_simpleKey) ?? '[]') as List).map((e) => Map<String, dynamic>.from(e as Map)).toList();
    } catch (_) {
      return [];
    }
  }

  static Future<void> addSimple(String expr, double value) async {
    final h = simpleHistory();
    if (h.isNotEmpty && h.first['e'] == expr && h.first['v'] == value) return;
    h.insert(0, {'e': expr, 'v': value, 't': DateTime.now().millisecondsSinceEpoch});
    await _p.setString(_simpleKey, jsonEncode(h.take(50).toList()));
  }

  static Future<void> clearSimple() => _p.remove(_simpleKey);

  // ---------------------------------------------------------------- misc
  /// A random ID for this install (no personal data): counts the daily free photo solves.
  static String get installId {
    var id = _p.getString('install_id');
    if (id == null || id.length < 16) {
      final r = Random.secure();
      id = List.generate(32, (_) => r.nextInt(16).toRadixString(16)).join();
      _p.setString('install_id', id);
    }
    return id;
  }
}
