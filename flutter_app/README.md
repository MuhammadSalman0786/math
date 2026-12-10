# All Math Solver – Flutter app (Android)

Native Android app for allmathsolver.com, built with Flutter. It has its own screens (not the website inside a frame):

- **Simple** – phone-style calculator with **History** (top-left of the calculator, kept on the phone, works offline)
- **Solver** – Math Solver with its own maths keyboard in sections (123, Basic, Algebra, Trigonometry, Calculus, Matrices & Vectors, Statistics, Complex, Induction) and full step-by-step solutions
- **Calculators** – two groups: Math calculators (every step) and Other calculators (answer in one step): Induction, Quadratic, Matrix, GPA (with US weighted GPA), UK Degree Classification, Kg to Lbs Converter, Steel Weight, Pipe Weight, LCM, GCF/HCF, Percentage, Proportion, Age, AC to DC; each with its own keys
- **Recents** – solutions saved on the phone, plus the account history from the website when signed in
- Login / sign up (same accounts as the website), light / dark theme, AdMob banner + occasional full-screen ad, Google consent form (EEA/UK)

**Online + offline (hybrid).** With internet, every question goes to the website's server (`https://allmathsolver.com/api/solve`): newest engine, history saved to the account, ads load. Without internet, the **same engine runs on the phone** (`assets/offline/ams-engine.js`, the website's solver bundled into one JavaScript file and run in a hidden Android WebView), so every question still gets the same answer and steps. Offline answers show "Solved offline on your phone" and are kept in Recents on the phone.

Package name: `com.allmathsolver.app` (same as the earlier app, so it installs as an update). Version 2.3.5 (version code 11).

---

## 1. Open the project on Windows

1. Install **Flutter** (https://docs.flutter.dev/get-started/install/windows/mobile) and **Android Studio**.
2. Download this folder (`git clone`, or GitHub → Code → Download ZIP) and open the `flutter_app` folder in Android Studio or VS Code.
3. In a terminal inside the folder: `flutter pub get`
4. Connect your phone (USB debugging on) and run: `flutter run`

Built with Flutter 3.47.9. Android Gradle Plugin 9.3.1 needs **JDK 21** for release builds (Android Studio's bundled JDK is fine; with JDK 17 the release lint step fails with `NoSuchMethodError: List.removeLast()`).

## 2. Before publishing: put in your AdMob IDs

**Done in 2.3.3:** the real All Math Solver IDs are in (App ID in AndroidManifest.xml; banner and interstitial in `lib/ads.dart`, used only in release builds, debug builds keep Google's test IDs), and `https://allmathsolver.com/app-ads.txt` is live. How they were set up, for reference:

1. **Apps → Add app → Android →** "Is the app listed on Google Play?" → No (for now) → name: All Math Solver.
2. Copy the **App ID** (looks like `ca-app-pub-1234567890123456~1234567890`) and put it in
   `android/app/src/main/AndroidManifest.xml` → `com.google.android.gms.ads.APPLICATION_ID`.
3. Create two ad units: **Banner** (adaptive) and **Interstitial**. Copy their IDs
   (`ca-app-pub-…/…`) into `lib/ads.dart` → `AdsConfig.bannerId` and `AdsConfig.interstitialId`.
4. In AdMob → **Privacy & messaging**, create a **GDPR** message (needed for users in Europe/UK; the app already shows it through Google's consent SDK).
5. After the app is on Play, link it in AdMob (App settings → Link to Google Play) and add an **app-ads.txt** file to the website (AdMob shows the exact line).

Never click your own real ads. While testing with real IDs, add your phone as a test device in AdMob.

## 3. Build the file for Play Store

```
flutter build appbundle --release
```

The file is `build/app/outputs/bundle/release/app-release.aab`. To sign it, the build reads `android/key.properties`
(not in GitHub, on purpose):

```
storePassword=...
keyPassword=...
keyAlias=allmathsolver
storeFile=C:\\path\\to\\allmathsolver.keystore
```

The keystore and passwords are kept on the server (`~/android-build/app/`). **Every update must be signed with the same key** – keep a safe backup and never put it on GitHub.

A ready, signed build is in `release/` in this folder (built on the server): `all-math-solver-2.3.3.aab` (for Play) and `all-math-solver-2.3.3.apk` (for testing on a phone).

## 4. Play Console checklist

- Create the app → upload the `.aab` in **Testing → Internal testing** first, then **Production**.
- Choose **Play App Signing** (recommended); the key above becomes your *upload key*.
- **App content**: Privacy policy URL `https://allmathsolver.com/privacy-policy` (it should mention AdMob ads and the advertising ID); **Ads: Yes**; **Data safety**: email + name (account, optional), app activity (questions you solve), device/advertising ID (AdMob); data is encrypted in transit; users can ask for deletion through the contact page.
- **Target audience**: 13+ is simplest. If you select children under 13, AdMob needs child-directed settings and Families policy rules.
- Store listing: icon `../public/icons/play-store-icon-512.png`, feature graphic `../public/icons/play-feature-graphic-1024x500.png`, and at least 2 phone screenshots.

## Updating the offline engine

When the website's solver changes, rebuild the bundled engine so the app gets the fixes too (then publish a new app version):

```
cd Math-Solver-querry-Final
npm install --no-save esbuild@0.24.2
node scripts/build-offline-engine.js ../flutter_app/assets/offline/ams-engine.js
```

The file is about 1.6 MB. It was checked in Chrome (the engine inside Android WebView) and in QuickJS against the server on 1434 questions (and on 2334 kg/lb and steel weight questions in version 2.1.0): every answer and step was identical.

## Code map

| File | What it is |
| --- | --- |
| `lib/main.dart` | App shell: header, 4 tabs, banner ad |
| `lib/api.dart` | Calls to allmathsolver.com (solve, login, history); falls back to the offline engine |
| `lib/offline/engine_io.dart` | Offline engine: loads `assets/offline/engine.html` in a hidden WebView and calls `amsSolve()` |
| `lib/store.dart` | Saved on the phone: theme, session, recents, Simple history |
| `lib/ads.dart` | AdMob IDs, consent, banner, interstitial |
| `lib/theme.dart` | Colours of the website (light and dark) |
| `lib/widgets/keyboard.dart` | The section keyboard used by every screen |
| `lib/widgets/math_view.dart` | Draws formulas and step-by-step solutions |
| `lib/screens/simple_calc.dart` | Simple calculator + history |
| `lib/screens/solver.dart` | Math / Induction solver and the maths keyboard |
| `lib/screens/calculators.dart`, `calculators2.dart`, `calculators3.dart` | All calculators (calculators3: kg ⇄ lb, steel weight, pipe weight) |
| `test/tex_test.dart` | Checks that 367 real solution formulas draw correctly |
