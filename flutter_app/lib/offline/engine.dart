// Offline maths engine: the website's solver bundled as JavaScript (assets/offline/ams-engine.js),
// run in a hidden WebView on Android. The web build gets a stub.
export 'engine_stub.dart' if (dart.library.io) 'engine_io.dart';
