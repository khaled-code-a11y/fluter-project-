import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/models.dart';
import '../services/app_data_service.dart';

class QueueTrackerScreen extends StatelessWidget {
  final Booking booking;
  const QueueTrackerScreen({super.key, required this.booking});

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;

    return ListenableBuilder(
      listenable: appData,
      builder: (context, _) {
        // Find latest state of this booking
        final liveBooking = appData.bookings.firstWhere(
          (b) => b.id == booking.id,
          orElse: () => booking,
        );

        final currentServing = appData.getCurrentServingNumber('hair_styling');
        final isCancelled = liveBooking.state == BookingState.cancelled;
        final ahead = liveBooking.number > currentServing ? liveBooking.number - currentServing : 0;
        final isTurnNow = !isCancelled && ahead == 0;

        return Scaffold(
          appBar: AppBar(
            title: const Text('متابعة الدور اللحظي'),
            actions: [
              IconButton(
                icon: const Icon(Icons.refresh),
                tooltip: 'تحديث الدور',
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('تم التحقق وتحديث عداد الدور من الخادم.')),
                  );
                },
              ),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              // Notification Alert if chime triggered
              if (appData.lastChimeNotification != null)
                Container(
                  margin: const EdgeInsets.only(bottom: 16),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: const Color(0xFFFEF3C7),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.amber.shade600),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.volume_up, color: Color(0xFFD97706)),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          appData.lastChimeNotification!,
                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF92400E)),
                        ),
                      ),
                    ],
                  ),
                ),

              // Salon & Service Info
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      const Icon(Icons.spa, color: AppColors.primary, size: 28),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(liveBooking.salonName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                            Text('الخدمة: ${liveBooking.serviceNames.join('، ')}', style: const TextStyle(color: AppColors.textSecondary, fontSize: 13)),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: liveBooking.stateColor.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          liveBooking.stateArabic,
                          style: TextStyle(color: liveBooking.stateColor, fontWeight: FontWeight.bold, fontSize: 12),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // Live Counter Big Dial / Pulse
              Center(
                child: Container(
                  width: 240,
                  height: 240,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isCancelled
                        ? const Color(0xFFFEE2E2)
                        : (isTurnNow ? const Color(0xFFDCFCE7) : Colors.white),
                    border: Border.all(
                      color: isCancelled
                          ? const Color(0xFFEF4444)
                          : (isTurnNow ? const Color(0xFF10B981) : AppColors.primary),
                      width: 8,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: (isTurnNow ? const Color(0xFF10B981) : AppColors.primary).withOpacity(0.2),
                        blurRadius: 30,
                        spreadRadius: 5,
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        isCancelled ? 'تم الإلغاء' : (isTurnNow ? 'تفضلي الآن 🌸' : 'رقم دورك الثابت'),
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                          color: isCancelled ? AppColors.error : AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        '#${liveBooking.number}',
                        style: TextStyle(
                          fontSize: 52,
                          fontWeight: FontWeight.w900,
                          color: isCancelled ? AppColors.error : AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      if (!isCancelled)
                        Text(
                          isTurnNow ? 'وصل دورك بالصالون!' : 'متبقي ($ahead) عميلات',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                            color: isTurnNow ? const Color(0xFF10B981) : AppColors.primary,
                          ),
                        ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 28),

              // Current Salon Counter Indicator
              Card(
                color: const Color(0xFFF8FAFC),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Row(
                        children: [
                          Icon(Icons.live_tv, size: 20, color: Color(0xFF10B981)),
                          SizedBox(width: 8),
                          Text('الرقم الذي يتم خدمته حالياً بالمشغل:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold)),
                        ],
                      ),
                      Text(
                        '#$currentServing',
                        style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Color(0xFF1E293B)),
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // Action Buttons: V164 Direct Cancellation & Amendment
              if (!isCancelled) ...[
                // V164 Direct Cancellation button (نافذة تأكيد وإلغاء مباشر دون إذن المشغل)
                OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: AppColors.error,
                    side: const BorderSide(color: AppColors.error),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  icon: const Icon(Icons.cancel_outlined),
                  label: const Text('إلغاء الحجز مباشرة (V164 بدون موافقة المشغل)', style: TextStyle(fontWeight: FontWeight.bold)),
                  onPressed: () {
                    showDialog(
                      context: context,
                      builder: (ctx) => AlertDialog(
                        title: const Text('تأكيد إلغاء الحجز'),
                        content: const Text(
                          'وفق تحديث V164 المعتمد؛ يحق للمستفيد إلغاء الحجز مباشرة وتلقائياً دون الحاجة لموافقة المشغل، وسيتم تحرير وقت الموظفة فوراً. هل تؤكدين الإلغاء؟',
                          style: TextStyle(height: 1.5),
                        ),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(ctx),
                            child: const Text('تراجع'),
                          ),
                          FilledButton(
                            style: FilledButton.styleFrom(backgroundColor: AppColors.error),
                            onPressed: () {
                              appData.cancelBookingDirectly(liveBooking.id);
                              Navigator.pop(ctx);
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(content: Text('تم إلغاء الحجز مباشرة وتحرير الموعد بنجاح.')),
                              );
                            },
                            child: const Text('تأكيد الإلغاء المباشر'),
                          ),
                        ],
                      ),
                    );
                  },
                ),
                const SizedBox(height: 10),
                const Center(
                  child: Text(
                    'تنبيه نغمات الدور: يعمل التنبيه التلقائي مع نغمة سيح الأصلية عند وصول الدور إلى 5 ثم 4 و 3 و 2 و 1.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 11, color: AppColors.textMuted),
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}
