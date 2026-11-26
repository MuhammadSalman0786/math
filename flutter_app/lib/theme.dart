import 'package:flutter/material.dart';

/// Colours of allmathsolver.com (style.css :root and body.dark-theme), so the app looks like the brand.
class AppColors {
  static const brand = Color(0xFF7A8DD3);
  static const brandDark = Color(0xFF5F72BD);
  static const danger = Color(0xFFEF4444);
  static const success = Color(0xFF10B981);
}

class Palette extends ThemeExtension<Palette> {
  final Color bg, card, secondary, tertiary, border, text, muted, answerBg, answerBorder;
  const Palette({
    required this.bg,
    required this.card,
    required this.secondary,
    required this.tertiary,
    required this.border,
    required this.text,
    required this.muted,
    required this.answerBg,
    required this.answerBorder,
  });

  static const light = Palette(
    bg: Color(0xFFF7F9FA),
    card: Color(0xFFFFFFFF),
    secondary: Color(0xFFF9FAFB),
    tertiary: Color(0xFFF3F4F6),
    border: Color(0xFFE5E7EB),
    text: Color(0xFF111827),
    muted: Color(0xFF6B7280),
    answerBg: Color(0xFFF0FDF4),
    answerBorder: Color(0xFF86EFAC),
  );
  static const dark = Palette(
    bg: Color(0xFF0F172A),
    card: Color(0xFF1E293B),
    secondary: Color(0xFF172133),
    tertiary: Color(0xFF334155),
    border: Color(0xFF3B4A6B),
    text: Color(0xFFF8FAFC),
    muted: Color(0xFF94A3B8),
    answerBg: Color(0xFF12291F),
    answerBorder: Color(0xFF1F7A4D),
  );

  @override
  Palette copyWith() => this;
  @override
  Palette lerp(ThemeExtension<Palette>? other, double t) => t < 0.5 ? this : (other as Palette? ?? this);
}

extension PaletteX on BuildContext {
  Palette get pal => Theme.of(this).extension<Palette>()!;
}

ThemeData buildTheme(Brightness b) {
  final p = b == Brightness.dark ? Palette.dark : Palette.light;
  final scheme = ColorScheme.fromSeed(seedColor: AppColors.brand, brightness: b).copyWith(
    primary: AppColors.brand,
    onPrimary: Colors.white,
    surface: p.card,
    onSurface: p.text,
    error: AppColors.danger,
  );
  final border = OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: p.border));
  return ThemeData(
    useMaterial3: true,
    brightness: b,
    colorScheme: scheme,
    scaffoldBackgroundColor: p.bg,
    extensions: [p],
    appBarTheme: AppBarTheme(
      backgroundColor: p.bg,
      foregroundColor: p.text,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(color: p.text, fontSize: 18, fontWeight: FontWeight.w800),
    ),
    cardTheme: CardThemeData(
      color: p.card,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16), side: BorderSide(color: p.border)),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: b == Brightness.dark ? const Color(0xFF0F172A) : Colors.white,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      border: border,
      enabledBorder: border,
      focusedBorder: border.copyWith(borderSide: const BorderSide(color: AppColors.brand, width: 2)),
      labelStyle: TextStyle(color: p.muted),
      hintStyle: TextStyle(color: p.muted.withValues(alpha: 0.7)),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: AppColors.brand,
        foregroundColor: Colors.white,
        minimumSize: const Size(0, 48),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: AppColors.brand,
        side: BorderSide(color: p.border),
        minimumSize: const Size(0, 44),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: p.card,
      indicatorColor: AppColors.brand.withValues(alpha: 0.18),
      labelTextStyle: WidgetStatePropertyAll(TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: p.text)),
      iconTheme: WidgetStateProperty.resolveWith((s) => IconThemeData(color: s.contains(WidgetState.selected) ? AppColors.brand : p.muted)),
    ),
    dividerTheme: DividerThemeData(color: p.border, space: 1),
    snackBarTheme: const SnackBarThemeData(behavior: SnackBarBehavior.floating),
  );
}
