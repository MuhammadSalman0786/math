# Google Play: publishing All Math Solver (step by step)

Package: `com.allmathsolver.app` · Version 2.3.3 (code 9) · Upload file: `release/all-math-solver-2.3.3.aab`

AdMob is set up in this build: App ID `ca-app-pub-4241222204485980~2022314940`, banner and interstitial
units are the real ones in release builds (debug builds use Google's test IDs).
`https://allmathsolver.com/app-ads.txt` is live.

---

## 1. Create the app
Play Console → **Create app**
- App name: `All Math Solver`
- Default language: English (United States)
- App or game: **App** · Free or paid: **Free**
- Tick the two declarations → **Create app**

## 2. Store listing (Grow users → Store presence → Main store listing)

**App name (max 30):** `All Math Solver: Step by Step`

**Short description (max 80):**
```
Step-by-step math solver with a maths keyboard, 15 calculators and offline mode.
```

**Full description:**
```
All Math Solver shows every step of the working, so you learn the method instead of just copying an answer.

SOLVER WITH STEPS
• Arithmetic with BODMAS / PEMDAS and exact fractions
• Linear, quadratic and polynomial equations, inequalities and simultaneous equations
• Factorising, expanding and simplifying
• Derivatives, integrals and limits, explained rule by rule
• Matrices, vectors, statistics, complex numbers, series and more
• Mathematical induction proofs for sums and divisibility
• A maths keyboard in sections: Basic, Algebra, Trigonometry, Calculus, Matrices and more

SIMPLE CALCULATOR
• A clean everyday calculator with history

15 CALCULATORS
Math: Induction Solver, Quadratic Equation, Matrix Calculator, LCM, GCF / HCF, Percentage, Proportion
Everyday: GPA and weighted GPA, UK Degree Classification, Kg to Lbs, Steel Weight, Pipe Weight, Auto Loan, Age, AC to DC

WORKS OFFLINE
No internet? The same solving engine runs on your phone, so you still get the answer and the steps.

ALSO
• Recents: your solutions saved on the phone
• Optional free account to sync history with allmathsolver.com
• Light and dark theme

For school, GCSE, A-level, SAT, AP, CBSE and college students, and for anyone who wants to check their working.
```

**Graphics** (files in `Math-Solver-querry-Final/public/icons/` and `flutter_app/store/`):
- App icon 512×512: `public/icons/play-store-icon-512.png`
- Feature graphic 1024×500: `public/icons/play-feature-graphic-1024x500.png`
- Phone screenshots (1080×1920): `flutter_app/store/screenshot-1.png` … `screenshot-6.png` (6 = dark theme)

**Store settings:** Category **Education** · Email `allmathsolver@gmail.com` · Website `https://allmathsolver.com`

## 3. App content (Policy → App content) — answers

| Section | Answer |
|---|---|
| Privacy policy | `https://allmathsolver.com/privacy-policy` |
| App access | **All functionality is available without any special access** (sign-up is free and optional) |
| Ads | **Yes, my app contains ads** |
| Content rating | Category **Reference, News, or Educational**. Every question: **No** (no violence, sexual content, bad language, drugs/alcohol/tobacco, gambling, user-to-user chat or sharing, location sharing, digital purchases) |
| Target audience | **13–15, 16–17, 18 and over** (do NOT tick under 13). "Could the app unintentionally appeal to children?" → **No** |
| News app | **No** |
| Government app | **No** |
| Financial features | **My app doesn't provide any financial features** (the auto loan calculator only does arithmetic) |
| Health | **My app does not have any health features** |
| Advertising ID | **Yes** → purposes **Advertising or marketing** and **Analytics** |
| Data safety | see section 4 |

## 4. Data safety

**Overview**
- Does your app collect or share any of the required user data types? **Yes**
- Is all of the user data encrypted in transit? **Yes**
- Account creation method: **Username and password**
- Delete account URL: `https://allmathsolver.com/delete-account`
- Can users request that some data is deleted without deleting the account? **Yes** (clearing history)

**Data types** (tick these, nothing else):

| Data type | Collected | Shared | Optional? | Purposes |
|---|---|---|---|---|
| Personal info → **Name** | Yes | No | Optional | Account management, App functionality |
| Personal info → **Email address** | Yes | No | Optional | Account management, App functionality |
| App activity → **Other user-generated content** (maths questions saved to the account) | Yes | No | Optional | App functionality |
| App activity → **App interactions** | Yes | Yes (AdMob) | Required | Advertising or marketing, Analytics |
| Location → **Approximate location** (from IP, by AdMob) | Yes | Yes (AdMob) | Required | Advertising or marketing, Fraud prevention, security and compliance |
| App info and performance → **Crash logs**, **Diagnostics** | Yes | Yes (AdMob) | Required | Analytics |
| Device or other IDs | Yes | Yes (AdMob) | Required | Advertising or marketing, Analytics, Fraud prevention, security and compliance |

For every type: "Is this data processed ephemerally?" → **No**.

## 5. Release
1. **Testing → Internal testing → Create new release** → upload `all-math-solver-2.3.3.aab`.
   Accept **Play App Signing** when asked. Release name `2.3.3`. Release notes:
   ```
   First release: step-by-step solver, simple calculator, 15 calculators, offline mode.
   ```
2. Add yourself as a tester (Testers tab → email list) and install from the opt-in link.
3. If the Dashboard asks for a **closed test with 12 testers for 14 days**, create a Closed testing track, add 12+ testers, and keep it running for 14 days before **Apply for production**.
4. Otherwise: **Production → Create new release** → *Add from library* → the same 2.3.3 bundle → **Countries: all** → Review → **Start rollout**.

## 6. After the app is live
- AdMob → Apps → All Math Solver → **App settings → Link to Google Play** (search `com.allmathsolver.app`).
- AdMob → Privacy & messaging: publish a **GDPR** message (the app already shows Google's consent form).
- Never click your own ads. To test, add your phone as a test device in AdMob → Settings → Test devices.
