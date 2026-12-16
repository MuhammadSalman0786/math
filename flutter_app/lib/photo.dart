import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_mlkit_text_recognition/google_mlkit_text_recognition.dart';
import 'package:image_picker/image_picker.dart';
import 'ocr_layout.dart';
import 'api.dart';
import 'theme.dart';

/// Solve from a photo: the user takes or picks a photo of one question; it is read on the phone
/// (Google ML Kit, free and offline), or by the server's maths reader when one is set up, and the
/// question comes back as text to check before pressing Calculate.
class PhotoReader {
  static final _picker = ImagePicker();

  /// Returns the question read from the photo, or null when the user cancelled or nothing was read.
  static Future<String?> pickAndRead(BuildContext context) async {
    final source = await showModalBottomSheet<ImageSource>(
      context: context,
      showDragHandle: true,
      builder: (ctx) {
        final p = ctx.pal;
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Text('Solve from a photo', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: p.text)),
              const SizedBox(height: 6),
              Text('Take a clear photo of one question only: good light, text straight and in focus.', style: TextStyle(color: p.muted)),
              const SizedBox(height: 14),
              ListTile(
                leading: const Icon(Icons.photo_camera_outlined, color: AppColors.brand),
                title: const Text('Take Photo'),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: p.border)),
                onTap: () => Navigator.pop(ctx, ImageSource.camera),
              ),
              const SizedBox(height: 10),
              ListTile(
                leading: const Icon(Icons.image_outlined, color: AppColors.brand),
                title: const Text('Upload Image'),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: BorderSide(color: p.border)),
                onTap: () => Navigator.pop(ctx, ImageSource.gallery),
              ),
            ]),
          ),
        );
      },
    );
    if (source == null || !context.mounted) return null;

    XFile? file;
    try {
      // small enough for the reader (base64 under 2 MB), sharp enough for handwriting
      file = await _picker.pickImage(source: source, maxWidth: 1600, maxHeight: 1600, imageQuality: 82);
    } catch (_) {
      if (context.mounted) _snack(context, source == ImageSource.camera ? 'The camera could not be opened.' : 'The photo could not be opened.');
      return null;
    }
    if (file == null || !context.mounted) return null;
    final bytes = await file.readAsBytes();
    if (!context.mounted) return null;

    showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => const PopScope(
        canPop: false,
        child: AlertDialog(content: Row(children: [
          SizedBox(width: 22, height: 22, child: CircularProgressIndicator(strokeWidth: 2.5)),
          SizedBox(width: 16),
          Expanded(child: Text('Reading the question…')),
        ])),
      ),
    );
    String? text;
    String? error;
    // the server's maths reader (Mathpix) reads fractions, roots and handwriting far better; it is
    // used when it is set up and there is internet, otherwise the phone reads the photo itself
    if (await Api.photoAvailable()) {
      try {
        text = plainMath(await Api.readPhoto('data:image/jpeg;base64,${base64Encode(bytes)}'));
      } on ApiException catch (e) {
        if (!e.network) error = e.message;
      }
    }
    if (text == null && error == null) {
      try {
        text = await readOnPhone(file.path);
        if (text.isEmpty) error = 'No maths question was found in the photo. Try a closer, clearer photo.';
      } catch (_) {
        error = 'The photo could not be read on this phone. Please type the question.';
      }
    }
    if (!context.mounted) return null;
    Navigator.of(context, rootNavigator: true).pop();
    if (error != null) {
      _snack(context, error);
      return null;
    }
    return text;
  }

  /// Google ML Kit text recognition, on the phone (no internet needed)
  static Future<String> readOnPhone(String path) async {
    final recognizer = TextRecognizer(script: TextRecognitionScript.latin);
    try {
      final r = await recognizer.processImage(InputImage.fromFilePath(path));
      final lines = <({double top, String text})>[];
      for (final b in r.blocks) {
        for (final l in b.lines) {
          final syms = <OcrSym>[
            for (final e in l.elements)
              for (final s in e.symbols) OcrSym(s.text, s.boundingBox.left, s.boundingBox.top, s.boundingBox.right, s.boundingBox.bottom),
          ];
          final t = syms.isEmpty ? l.text : lineToMath(syms);
          if (t.trim().isNotEmpty) lines.add((top: l.boundingBox.top, text: t));
        }
      }
      lines.sort((a, b) => a.top.compareTo(b.top));
      return linesToQuestion([for (final l in lines) l.text]);
    } finally {
      await recognizer.close();
    }
  }

  static void _snack(BuildContext context, String m) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));
}

/// The reader answers in LaTeX; the app's box uses plain text (x^2, sqrt(x), (a)/(b)).
/// Anything this does not know how to turn into plain text is left as LaTeX, which the solver also reads.
String plainMath(String latex) {
  // dy/dx, partial derivatives and similar notation are read best as LaTeX
  if (RegExp(r'\\frac\{\s*d|\\partial|\\prime|\\mathrm\{d\}').hasMatch(latex)) return latex.trim();
  var s = latex.replaceAllMapped(RegExp(r'(^|[^a-zA-Z\\])d ([a-z])(?![a-zA-Z])'), (m) => '${m[1]}d${m[2]}').replaceAll(RegExp(r'\\left|\\right'), '').replaceAll(RegExp(r'\\[,;:!]|\\ |~'), ' ');
  const words = {
    'cdot': '*', 'times': '*', 'div': '/', 'pi': 'pi', 'le': '<=', 'leq': '<=', 'ge': '>=', 'geq': '>=', 'neq': '!=', 'ne': '!=',
    'infty': 'infinity', 'to': '->', 'rightarrow': '->', 'theta': 'theta', 'alpha': 'alpha', 'beta': 'beta', 'circ': '°',
    'sin': 'sin', 'cos': 'cos', 'tan': 'tan', 'sec': 'sec', 'csc': 'csc', 'cot': 'cot', 'ln': 'ln', 'log': 'log', 'lim': 'lim',
  };
  final simple = RegExp(r'^(?:-?[0-9.]+|[a-zA-Z]|[a-zA-Z0-9]+)$');
  String wrap(String t) => simple.hasMatch(t.trim()) ? t.trim() : '(${t.trim()})';
  for (var i = 0; i < 30; i++) {
    final before = s;
    s = s
        .replaceAllMapped(RegExp(r'\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}'), (m) => '${wrap(m[1]!)}/${wrap(m[2]!)}')
        .replaceAllMapped(RegExp(r'\\sqrt\{([^{}]*)\}'), (m) => 'sqrt(${m[1]!.trim()})')
        .replaceAllMapped(RegExp(r'\^\{([^{}]*)\}'), (m) => '^${wrap(m[1]!)}')
        .replaceAllMapped(RegExp(r'\\(?:text|mathrm)\{([^{}]*)\}'), (m) => ' ${m[1]} ');
    if (s == before) break;
  }
  s = s.replaceAllMapped(RegExp(r'\\([a-zA-Z]+)'), (m) => words.containsKey(m[1]) ? ' ${words[m[1]]} ' : m[0]!);
  if (s.contains('\\') || s.contains('{') || s.contains('_')) return latex.trim();
  return s
      .replaceAllMapped(RegExp(r'\b(sin|cos|tan|sec|csc|cot|ln|log)\s+([a-zA-Z0-9]+)\b'), (m) => '${m[1]}(${m[2]})')
      .replaceAll(RegExp(r'\s{2,}'), ' ')
      .replaceAllMapped(RegExp(r'\s*([=+*/^<>])\s*'), (m) => m[1]!)
      .trim();
}
