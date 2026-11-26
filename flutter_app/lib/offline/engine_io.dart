import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// The website's maths engine running on the phone, used when there is no internet.
/// It runs in a hidden Android WebView (Chrome's V8 engine: fast, and the same JavaScript
/// the server runs), so answers and steps are exactly the website's.
class OfflineEngine {
  static bool get supported => !kIsWeb && defaultTargetPlatform == TargetPlatform.android;
  static WebViewController? _web;
  static Future<bool>? _starting;

  /// Loads the engine in the background (a few seconds after launch, and before an offline solve).
  static Future<void> warmUp() async {
    await (_starting ??= _start());
  }

  static Future<bool> _start() async {
    try {
      final c = WebViewController();
      await c.setJavaScriptMode(JavaScriptMode.unrestricted);
      await c.loadFlutterAsset('assets/offline/engine.html');
      // wait until the script has defined amsSolve (the 1.6 MB engine takes a moment to parse)
      for (var i = 0; i < 150; i++) {
        final r = await c.runJavaScriptReturningResult('typeof amsSolve');
        if (_text(r) == 'function') {
          _web = c;
          return true;
        }
        await Future.delayed(const Duration(milliseconds: 100));
      }
    } catch (e) {
      debugPrint('offline engine: $e');
    }
    _starting = null; // try again next time
    return false;
  }

  /// Android returns JavaScript strings JSON-encoded ("\"...\""); undo that.
  static String _text(Object r) {
    var s = r.toString();
    if (s.length >= 2 && s.startsWith('"')) {
      try {
        s = jsonDecode(s) as String;
      } catch (_) {}
    }
    return s;
  }

  static Future<Map<String, dynamic>> solve(String type, Map<String, dynamic> payload) async {
    if (!supported) return {'success': false, 'error': 'Offline solving is not available on this device.'};
    await warmUp();
    final c = _web;
    if (c == null) return {'success': false, 'error': 'The offline solver could not start. Please connect to the internet and try again.'};
    try {
      final call = 'amsSolve(${jsonEncode(type)}, ${jsonEncode(jsonEncode(payload))})';
      final r = await c.runJavaScriptReturningResult(call).timeout(const Duration(seconds: 45));
      return Map<String, dynamic>.from(jsonDecode(_text(r)) as Map);
    } on TimeoutException {
      return {'success': false, 'error': 'This question takes too long to solve offline. Please try again with internet.'};
    } catch (_) {
      return {'success': false, 'error': 'The offline solver could not solve this question.'};
    }
  }
}
