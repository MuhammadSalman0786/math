/// Web build: no offline engine (solving always uses the server).
class OfflineEngine {
  static bool get supported => false;
  static Future<void> warmUp() async {}
  static Future<Map<String, dynamic>> solve(String type, Map<String, dynamic> payload) async =>
      {'success': false, 'error': 'Offline solving is not available here.'};
}
