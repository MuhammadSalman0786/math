import 'dart:typed_data';

import 'package:crop_your_image/crop_your_image.dart';
import 'package:flutter/material.dart';

import '../theme.dart';

/// Full-screen crop step after taking or choosing a photo: the user drags the box around just the
/// question they want solved. Returns the cropped image (same format as the input), or null on Cancel.
Future<Uint8List?> cropPhoto(BuildContext context, Uint8List image) =>
    Navigator.of(context).push<Uint8List>(MaterialPageRoute(fullscreenDialog: true, builder: (_) => _CropPage(image)));

class _CropPage extends StatefulWidget {
  final Uint8List image;
  const _CropPage(this.image);

  @override
  State<_CropPage> createState() => _CropPageState();
}

class _CropPageState extends State<_CropPage> {
  final _controller = CropController();
  bool _ready = false;
  bool _cropping = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        title: const Text(
          'Crop the question',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
        ),
        leading: IconButton(icon: const Icon(Icons.close), tooltip: 'Cancel', onPressed: () => Navigator.of(context).pop()),
      ),
      body: SafeArea(
        child: Column(
          children: [
            const Padding(
              padding: EdgeInsets.fromLTRB(16, 4, 16, 10),
              child: Text(
                'Drag the corners so the box holds only the question you want solved.',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.white70, fontSize: 14),
              ),
            ),
            Expanded(
              // room around the photo so the corner dots are never under the screen edge
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 12),
                child: Crop(
                  image: widget.image,
                  controller: _controller,
                  baseColor: Colors.black,
                  maskColor: Colors.black.withValues(alpha: 0.6),
                  // start with the box over the whole photo (just inside its edges, so the corners are easy to grab);
                  // any shape is allowed, the user drags it in around the question
                  initialRectBuilder: InitialRectBuilder.withBuilder((viewport, image) {
                    final inset = (image.shortestSide * 0.04).clamp(4.0, 24.0);
                    return image.deflate(inset);
                  }),
                  interactive: false,
                  progressIndicator: const CircularProgressIndicator(color: Colors.white),
                  cornerDotBuilder: (size, edge) => Container(
                    width: size,
                    height: size,
                    decoration: BoxDecoration(
                      color: AppColors.brand,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 2),
                    ),
                  ),
                  onStatusChanged: (s) {
                    if (s == CropStatus.ready && mounted) setState(() => _ready = true);
                  },
                  onCropped: (result) {
                    if (!mounted) return;
                    switch (result) {
                      case CropSuccess(:final croppedImage):
                        Navigator.of(context).pop(croppedImage);
                      case CropFailure():
                        // could not cut the photo: use it whole rather than lose it
                        Navigator.of(context).pop(widget.image);
                    }
                  },
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
              child: Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _cropping ? null : () => Navigator.of(context).pop(widget.image),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.white,
                        side: const BorderSide(color: Colors.white54),
                        minimumSize: const Size(0, 48),
                        shape: const StadiumBorder(),
                      ),
                      child: const Text('Use whole photo'),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: FilledButton.icon(
                      onPressed: !_ready || _cropping
                          ? null
                          : () {
                              setState(() => _cropping = true);
                              _controller.crop();
                            },
                      icon: _cropping
                          ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                          : const Icon(Icons.crop_rounded),
                      label: const Text('Use this part'),
                      style: FilledButton.styleFrom(backgroundColor: AppColors.brand, minimumSize: const Size(0, 48), shape: const StadiumBorder()),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
