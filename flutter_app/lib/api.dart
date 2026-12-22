import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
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
  /// short topic name, e.g. "quadratic equation" (empty when unknown)
  final String topic;
  SolveResult(this.answer, this.steps, this.title, {this.offline = false, this.topic = ''});

  Map<String, dynamic> toJson() => {'answer': answer, 'title': title, 'topic': topic, 'steps': steps.map((s) => s.toJson()).toList()};
  static SolveResult fromJson(Map<String, dynamic> j) => SolveResult(
        (j['answer'] ?? '').toString(),
        ((j['steps'] as List?) ?? []).map((s) => Step.fromJson(Map<String, dynamic>.from(s as Map))).toList(),
        (j['title'] ?? '').toString(),
        topic: (j['topic'] ?? '').toString(),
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
  static Future<SolveResult> solve(String type, Map<String, dynamic> payload, {Duration timeout = const Duration(seconds: 20)}) async {
    Map<String, dynamic> data;
    var offline = false;
    try {
      data = await _send(http.post(Uri.parse('$kApiBase/api/solve'), headers: _headers(), body: jsonEncode({'type': type, 'payload': payload})),
          timeout: timeout);
    } on ApiException catch (e) {
      if (!e.network || !OfflineEngine.supported) rethrow;
      data = await OfflineEngine.solve(type, payload);
      if (data['success'] != true) throw ApiException((data['error'] ?? 'Could not solve this question offline.').toString());
      offline = true;
    }
    final steps = ((data['steps'] as List?) ?? []).map((s) => Step.fromJson(Map<String, dynamic>.from(s as Map))).toList();
    return SolveResult((data['answer'] ?? '').toString(), steps, (data['title'] ?? '').toString(), offline: offline);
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

/// A failure from the photo / extra-help service, with a message that can be shown as it is.
class AppApiException extends ApiException {
  /// the free solves for today are used up
  final bool limit;
  /// the service is off for now (not set up, or a billing problem on the server)
  final bool unavailable;
  AppApiException(super.message, {this.limit = false, this.unavailable = false, super.network});
}

/// What was read from a photo; [ticket] lets the solve that follows count as the same free solve.
class PhotoQuestion {
  final String question, topic, difficulty, ticket;
  PhotoQuestion(this.question, this.topic, this.difficulty, this.ticket);
}

/// Photo solving, the extra solver for typed questions the app's solver cannot do, and "Explain more".
/// All of it runs on allmathsolver.com/api/app (the phone never talks to any other service).
class AppApi {
  /// free photo / extra solves left today (null until the server has been asked)
  static final ValueNotifier<int?> freeLeft = ValueNotifier(null);
  static int freeLimit = 3;
  static final ValueNotifier<bool> photoOn = ValueNotifier(true);

  static Map<String, String> _headers() => {...Api._headers(), 'X-Install-Id': Store.installId};

  static Future<Map<String, dynamic>> _post(String path, Map<String, dynamic> body, Duration timeout) async {
    http.Response res;
    try {
      res = await http.post(Uri.parse('$kApiBase/api/app$path'), headers: _headers(), body: jsonEncode(body)).timeout(timeout);
    } on TimeoutException {
      throw AppApiException('This is taking too long. Please try again.', network: true);
    } catch (_) {
      throw AppApiException('No internet connection. Please connect and try again.', network: true);
    }
    Map<String, dynamic> d;
    try {
      d = Map<String, dynamic>.from(jsonDecode(utf8.decode(res.bodyBytes)) as Map);
    } catch (_) {
      throw AppApiException("We couldn't solve this one. Try rewriting it or use the Photo option.", network: res.statusCode >= 500);
    }
    if (d['freeLeft'] is int) freeLeft.value = d['freeLeft'] as int;
    if (d['unavailable'] == true) photoOn.value = false;
    if (d['success'] != true) {
      throw AppApiException((d['message'] ?? "We couldn't solve this one. Try rewriting it or use the Photo option.").toString(),
          limit: d['limit'] == true, unavailable: d['unavailable'] == true);
    }
    return d;
  }

  /// Is photo solving on, and how many free solves are left today?
  static Future<void> refreshStatus() async {
    try {
      final r = await http.get(Uri.parse('$kApiBase/api/app/status'), headers: _headers()).timeout(const Duration(seconds: 10));
      final d = Map<String, dynamic>.from(jsonDecode(utf8.decode(r.bodyBytes)) as Map);
      if (d['success'] == true) {
        photoOn.value = d['photo'] == true;
        if (d['freeLeft'] is int) freeLeft.value = d['freeLeft'] as int;
        if (d['freeLimit'] is int) freeLimit = d['freeLimit'] as int;
      }
    } catch (_) {/* no internet: asked again next time */}
  }

  /// Reads the question in a photo (JPEG/PNG data URL).
  static Future<PhotoQuestion> readPhoto(String dataUrl) async {
    final d = await _post('/photo/read', {'image': dataUrl}, const Duration(seconds: 40));
    return PhotoQuestion((d['question'] ?? '').toString(), (d['topic'] ?? '').toString(), (d['difficulty'] ?? 'easy').toString(), (d['ticket'] ?? '').toString());
  }

  /// Solves a question (from a photo with its [ticket], or a typed one the app's solver could not do).
  static Future<SolveResult> solve(String question, {String? ticket, String? difficulty}) async {
    final d = await _post('/solve', {'question': question, 'ticket': ?ticket, 'difficulty': ?difficulty}, const Duration(seconds: 60));
    return _result(d);
  }

  /// A longer explanation of a solution.
  static Future<SolveResult> explain(String question, String answer) async =>
      _result(await _post('/explain', {'question': question, 'answer': answer}, const Duration(seconds: 75)));

  static SolveResult _result(Map<String, dynamic> d) => SolveResult(
        (d['answer'] ?? '').toString(),
        ((d['steps'] as List?) ?? []).map((s) => Step.fromJson(Map<String, dynamic>.from(s as Map))).toList(),
        (d['title'] ?? '').toString(),
        topic: (d['topic'] ?? '').toString(),
      );
}
