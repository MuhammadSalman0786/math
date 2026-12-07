import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

/// ============================================================================
///  AdMob settings. Release builds use the real All Math Solver ad units; debug and
///  profile builds use GOOGLE'S TEST IDs, so testing never clicks real ads.
///  The App ID is in android/app/src/main/AndroidManifest.xml (com.google.android.gms.ads.APPLICATION_ID).
/// ============================================================================
class AdsConfig {
  static const bannerId = kReleaseMode ? 'ca-app-pub-4241222204485980/6951207992' : 'ca-app-pub-3940256099942544/9214589741'; // test adaptive banner in debug
  static const interstitialId = kReleaseMode ? 'ca-app-pub-4241222204485980/9577371337' : 'ca-app-pub-3940256099942544/1033173712'; // test interstitial in debug
  /// a full-screen ad at most this often, and never before the 3rd solution
  static const interstitialGap = Duration(minutes: 3);
  static const solutionsBeforeFirstInterstitial = 3;
}

class Ads {
  static bool _ready = false;
  static bool get supported => !kIsWeb && defaultTargetPlatform == TargetPlatform.android;
  static final ValueNotifier<bool> canShow = ValueNotifier(false);
  static final ValueNotifier<bool> privacyOptionsRequired = ValueNotifier(false);

  /// Asks for consent where the law requires it (EEA, UK, ...) with Google's form, then starts AdMob.
  static Future<void> init() async {
    if (!supported || _ready) return;
    final done = Completer<void>();
    ConsentInformation.instance.requestConsentInfoUpdate(ConsentRequestParameters(), () async {
      await ConsentForm.loadAndShowConsentFormIfRequired((FormError? e) {});
      if (!done.isCompleted) done.complete();
    }, (FormError e) {
      if (!done.isCompleted) done.complete();
    });
    await done.future.timeout(const Duration(seconds: 20), onTimeout: () {});
    try {
      privacyOptionsRequired.value = await ConsentInformation.instance.getPrivacyOptionsRequirementStatus() == PrivacyOptionsRequirementStatus.required;
    } catch (_) {}
    bool allowed = true;
    try {
      allowed = await ConsentInformation.instance.canRequestAds();
    } catch (_) {}
    if (!allowed) return;
    await MobileAds.instance.initialize();
    _ready = true;
    canShow.value = true;
    _loadInterstitial();
  }

  static Future<void> showPrivacyOptions() async {
    if (!supported) return;
    await ConsentForm.showPrivacyOptionsForm((FormError? e) {});
  }

  // ---------------------------------------------------------------- interstitial after some solutions
  static InterstitialAd? _inter;
  static int _solutions = 0;
  static DateTime _lastShown = DateTime.fromMillisecondsSinceEpoch(0);

  static void _loadInterstitial() {
    if (!_ready) return;
    InterstitialAd.load(
      adUnitId: AdsConfig.interstitialId,
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) => _inter = ad,
        onAdFailedToLoad: (_) => _inter = null,
      ),
    );
  }

  /// Call after a solution is shown; now and then shows a full-screen ad.
  static void onSolution() {
    if (!_ready) return;
    _solutions++;
    final ad = _inter;
    if (ad == null) return _loadInterstitial();
    if (_solutions < AdsConfig.solutionsBeforeFirstInterstitial) return;
    if (DateTime.now().difference(_lastShown) < AdsConfig.interstitialGap) return;
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (a) { a.dispose(); _inter = null; _loadInterstitial(); },
      onAdFailedToShowFullScreenContent: (a, e) { a.dispose(); _inter = null; _loadInterstitial(); },
    );
    _lastShown = DateTime.now();
    ad.show();
  }
}

/// Adaptive banner for the bottom of the main screens (empty space until an ad loads).
class BannerAdBar extends StatefulWidget {
  const BannerAdBar({super.key});
  @override
  State<BannerAdBar> createState() => _BannerAdBarState();
}

class _BannerAdBarState extends State<BannerAdBar> {
  BannerAd? _ad;
  bool _loaded = false;
  int _width = 0;

  @override
  void initState() {
    super.initState();
    Ads.canShow.addListener(_maybeLoad);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _maybeLoad();
  }

  Future<void> _maybeLoad() async {
    if (!Ads.canShow.value || !mounted) return;
    final w = MediaQuery.of(context).size.width.truncate();
    if (w == _width && _ad != null) return;
    _width = w;
    final orientation = MediaQuery.of(context).orientation;
    final size = await AdSize.getLargeAnchoredAdaptiveBannerAdSizeWithOrientation(orientation, w);
    if (size == null || !mounted) return;
    await _ad?.dispose();
    final ad = BannerAd(
      size: size,
      adUnitId: AdsConfig.bannerId,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdLoaded: (a) { if (mounted) setState(() => _loaded = true); },
        onAdFailedToLoad: (a, e) { a.dispose(); if (mounted) setState(() { _ad = null; _loaded = false; }); },
      ),
    );
    setState(() { _ad = ad; _loaded = false; });
    ad.load();
  }

  @override
  void dispose() {
    Ads.canShow.removeListener(_maybeLoad);
    _ad?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ad = _ad;
    if (ad == null || !_loaded) return const SizedBox.shrink();
    return SafeArea(
      top: false,
      child: SizedBox(width: ad.size.width.toDouble(), height: ad.size.height.toDouble(), child: AdWidget(ad: ad)),
    );
  }
}
