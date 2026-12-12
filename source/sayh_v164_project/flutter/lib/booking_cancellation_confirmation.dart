import 'package:flutter/material.dart';

/// Confirmation only: dismissing or going back never authorizes a cancellation.
Future<bool?> confirmBookingCancellation(
  BuildContext context, {
  required bool groupedService,
  int? remainingServices,
}) => showDialog<bool>(
  context: context,
  builder: (dialogContext) => AlertDialog(
    title: Text(remainingServices != null
        ? 'إلغاء الحجز'
        : groupedService ? 'إلغاء هذه الخدمة' : 'إلغاء الحجز'),
    content: Text(remainingServices != null
        ? 'سيتم إلغاء الخدمات المتبقية ($remainingServices) مباشرة دون موافقة المنشأة. الخدمات المكتملة تبقى في السجل. هل تؤكدين الإلغاء؟'
        : groupedService
            ? 'سيتم إلغاء هذه الخدمة مباشرة دون موافقة المنشأة، وتستمر بقية الخدمات. هل تؤكدين الإلغاء؟'
            : 'سيتم إلغاء الحجز مباشرة دون موافقة المنشأة. هل تؤكدين الإلغاء؟'),
    actions: [
      TextButton(onPressed: () => Navigator.of(dialogContext).pop(false), child: const Text('رجوع')),
      FilledButton(onPressed: () => Navigator.of(dialogContext).pop(true), child: const Text('تأكيد الإلغاء')),
    ],
  ),
);
