import 'package:flutter/material.dart';

/// Compatibility widget: customer cancellation no longer has a salon decision.
/// Keep the constructor for existing dashboard imports; no approval endpoint calls.
class SalonCancellationRequests extends StatelessWidget {
  final String salonId;
  const SalonCancellationRequests({super.key, required this.salonId});

  @override
  Widget build(BuildContext context) => const Text(
    'إلغاء المستفيد مباشر دون موافقة المنشأة. تظهر الحجوزات الملغاة في سجل الحجوزات.',
  );
}
