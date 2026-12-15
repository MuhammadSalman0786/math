import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'offline/engine.dart';
import 'store.dart';

/// The maths engine runs on allmathsolver.com; the app sends each question to its API.
const String kApiBase = String.fromEnvironment('API_BASE', defaultValue: 'https://allmathsolver.com');

class SolveResult {
  final String answer;
  final List<Step> steps;
  final String title;
  /// solved on the phone because there was no internet
  final bool offline;
  SolveResult(this.answer, this.steps, this.title, {this.offline = false});

  Map<String, dynamic> toJson() => {'answer': answer, 'title': title, 'steps': steps.map((s) => s.toJson()).toList()};
  static SolveResult fromJson(Map<String, dynamic> j) => SolveResult(
        (j['answer'] ?? '').toString(),
        ((j['steps'] as List?) ?? []).map((s) => Step.fromJson(Map<String, dynamic>.from(s as Map))).toList(),
        (j['title'] ?? '').toString(),
      );
}

class Step {
  final String label;
  final String katex;
  Step(this.label, this.katex);
  Map<String, dynamic> toJson() => {'label': label, 'katex': katex};
  static Step fromJson(Map<String, dynamic> j) => Step((j['label'] ?? '').toString(), (j['katex'] ?? '').toString());
}

class ApiException implements Exception {
  final String message;
  /// true when the server could not be reached (no internet, timeout, server down)
  final bool network;
  ApiException(this.message, {this.network = false});
  @override
  String toString() => message;
}

class User {
  final String email;
  final String name;
  User(this.email, this.name);
  static User fromJson(Map<String, dynamic> j) => User((j['email'] ?? '').toString(), (j['name'] ?? '').toString());
  Map<String, dynamic> toJson() => {'email': email, 'name': name};
}

class Api {
  static Map<String, String> _headers() {
    final h = {'Content-Type': 'application/json', 'X-Client': 'android-app'};
    final t = Store.token;
    if (t != null && t.isNotEmpty) h['Authorization'] = 'Bearer $t';
    return h;
  }

  static Future<Map<String, dynamic>> _send(Future<http.Response> req, {Duration timeout = const Duration(seconds: 40)}) async {
    http.Response res;
    try {
      res = await req.timeout(timeout);
    } on TimeoutException {
      throw ApiException('The server took too long to answer. Please try again.', network: true);
    } catch (_) {
      throw ApiException('No internet connection. Please connect and try again.', network: true);
    }
    Map<String, dynamic> data;
    try {
      data = Map<String, dynamic>.from(jsonDecode(utf8.decode(res.bodyBytes)) as Map);
    } catch (_) {
      throw ApiException('The server sent an unexpected reply (${res.statusCode}). Please try again in a moment.', network: res.statusCode >= 500 || res.statusCode == 0);
    }
    if (data['success'] != true) throw ApiException((data['error'] ?? 'Something went wrong. Please try again.').toString());
    return data;
  }

  /// type: expression, induction, quadratic, lcm, gcf, percentage, proportion, age, acdc, matrix, gpa, degree, weight, steel,
  /// and the topic calculators (derivative, integral, limit, ...; see solverTopics)
  /// Online first (newest engine, history synced, ads load); with no internet the same engine
  /// runs on the phone instead.
  static Future<SolveResult> solve(String type, Map<String, dynamic> payload) async {
    Map<String, dynamic> data;
    var offline = false;
    try {
      data = await _send(http.post(Uri.parse('$kApiBase/api/solve'), headers: _headers(), body: jsonEncode({'type': type, 'payload': payload})),
          timeout: const Duration(seconds: 20));
    } on ApiException catch (e) {
      if (!e.network || !OfflineEngine.supported) rethrow;
      data = await OfflineEngine.solve(type, payload);
      if (data['success'] != true) throw ApiException((data['error'] ?? 'Could not solve this question offline.').toString());
      offline = true;
    }
    final steps = ((data['steps'] as List?) ?? []).map((s) => Step.fromJson(Map<String, dynamic>.from(s as Map))).toList();
    return SolveResult((data['answer'] ?? '').toString(), steps, (data['title'] ?? '').toString(), offline: offline);
  }

  /// Is the photo reader set up on the server? (asked once per app start; the button shows only when it is)
  static Future<bool>? _photo;
  static Future<bool> photoAvailable() => _photo ??= () async {
        try {
          final r = await http.get(Uri.parse('$kApiBase/api/ocr'), headers: _headers()).timeout(const Duration(seconds: 10));
          return r.statusCode == 200 && (jsonDecode(r.body) as Map)['available'] == true;
        } catch (_) {
          _photo = null; // ask again next time (no internet now)
          return false;
        }
      }();

  /// Reads the maths question in a photo (a JPEG data URL); returns it as LaTeX/text.
  static Future<String> readPhoto(String dataUrl) async {
    final d = await _send(http.post(Uri.parse('$kApiBase/api/ocr'), headers: _headers(), body: jsonEncode({'image': dataUrl})),
        timeout: const Duration(seconds: 45));
    return (d['text'] ?? '').toString();
  }

  static Future<User> login(String email, String password) async {
    final d = await _send(http.post(Uri.parse('$kApiBase/api/auth/login'), headers: _headers(), body: jsonEncode({'email': email, 'password': password})));
    await Store.setSession(d['token'].toString(), User.fromJson(Map<String, dynamic>.from(d['user'] as Map)));
    return Store.user!;
  }

  static Future<User> register(String name, String email, String password) async {
    final d = await _send(http.post(Uri.parse('$kApiBase/api/auth/register'), headers: _headers(), body: jsonEncode({'name': name, 'email': email, 'password': password})));
    await Store.setSession(d['token'].toString(), User.fromJson(Map<String, dynamic>.from(d['user'] as Map)));
    return Store.user!;
  }

  /// Checks the saved session; signs out when the server says it has expired.
  static Future<void> refreshMe() async {
    if (Store.token == null) return;
    try {
      final d = await _send(http.get(Uri.parse('$kApiBase/api/auth/me'), headers: _headers()));
      await Store.setSession(Store.token!, User.fromJson(Map<String, dynamic>.from(d['user'] as Map)));
    } on ApiException catch (e) {
      if (e.message.toLowerCase().contains('session')) await Store.clearSession();
    }
  }

  /// Permanently deletes the signed-in account and its saved history on the server, then signs out.
  static Future<void> deleteAccount(String password) async {
    final email = Store.user?.email ?? '';
    await _send(http.post(Uri.parse('$kApiBase/api/auth/delete-account'), headers: _headers(), body: jsonEncode({'password': password, 'confirm': email})));
    await Store.clearSession();
  }

  static Future<List<Map<String, dynamic>>> history() async {
    if (Store.token == null) return [];
    final d = await _send(http.get(Uri.parse('$kApiBase/api/history'), headers: _headers()));
    return ((d['history'] as List?) ?? []).map((e) => Map<String, dynamic>.from(e as Map)).toList();
  }

  static Future<void> clearHistory() async {
    if (Store.token == null) return;
    await _send(http.delete(Uri.parse('$kApiBase/api/history'), headers: _headers()));
  }
}
