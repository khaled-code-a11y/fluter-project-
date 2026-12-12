import 'package:flutter/material.dart';
import '../core/app_theme.dart';
import '../models/models.dart';
import '../services/app_data_service.dart';
import 'queue_tracker_screen.dart';
import 'recipient_gift_screen.dart';

class CustomerBookingsScreen extends StatelessWidget {
  const CustomerBookingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final appData = AppDataService.instance;

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('حجوزاتي وهداياي'),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'حجوزاتي والأدوار'),
              Tab(text: 'الهدايا 🎁'),
            ],
          ),
        ),
        body: ListenableBuilder(
          listenable: appData,
          builder: (context, _) {
            return TabBarView(
              children: [
                // Tab 1: Bookings
                appData.bookings.isEmpty
                    ? const Center(child: Text('لا توجد حجوزات حالية'))
                    : ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: appData.bookings.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 12),
                        itemBuilder: (context, idx) {
                          final b = appData.bookings[idx];
                          final isCancelled = b.state == BookingState.cancelled;

                          return Card(
                            child: Padding(
                              padding: const EdgeInsets.all(16),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(b.salonName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                        decoration: BoxDecoration(
                                          color: b.stateColor.withOpacity(0.12),
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: Text(b.stateArabic, style: TextStyle(color: b.stateColor, fontSize: 11, fontWeight: FontWeight.bold)),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                  Text('الخدمات: ${b.serviceNames.join("، ")}', style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                                  if (b.employeeName != null)
                                    Text('الموظفة: ${b.employeeName}', style: const TextStyle(fontSize: 12, color: AppColors.textMuted)),
                                  const SizedBox(height: 10),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text('رقم الدور: #${b.number}', style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.primary, fontSize: 16)),
                                      Text('${b.totalPriceSAR} ر.س', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                                    ],
                                  ),
                                  const Divider(height: 20),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.end,
                                    children: [
                                      if (!isCancelled) ...[
                                        TextButton(
                                          style: TextButton.styleFrom(foregroundColor: AppColors.error),
                                          onPressed: () {
                                            appData.cancelBookingDirectly(b.id);
                                            ScaffoldMessenger.of(context).showSnackBar(
                                              const SnackBar(content: Text('تم إلغاء الحجز مباشرة وفق V164.')),
                                            );
                                          },
                                          child: const Text('إلغاء مباشر'),
                                        ),
                                        const SizedBox(width: 8),
                                      ],
                                      FilledButton(
                                        onPressed: () {
                                          Navigator.push(
                                            context,
                                            MaterialPageRoute(builder: (_) => QueueTrackerScreen(booking: b)),
                                          );
                                        },
                                        child: const Text('تتبع الدور اللحظي'),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),

                // Tab 2: Gifts
                appData.gifts.isEmpty
                    ? const Center(child: Text('لا توجد هدايا مسجلة'))
                    : ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: appData.gifts.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 12),
                        itemBuilder: (context, idx) {
                          final g = appData.gifts[idx];
                          return Card(
                            child: ListTile(
                              leading: const CircleAvatar(backgroundColor: Color(0xFFFCE7F3), child: Text('🎁')),
                              title: Text('هدية لـ: ${g.recipientName} (من ${g.senderName})', style: const TextStyle(fontWeight: FontWeight.bold)),
                              subtitle: Text('${g.salonName} • ${g.statusArabic}'),
                              trailing: const Icon(Icons.arrow_forward_ios, size: 14),
                              onTap: () {
                                Navigator.push(
                                  context,
                                  MaterialPageRoute(builder: (_) => RecipientGiftScreen(gift: g)),
                                );
                              },
                            ),
                          );
                        },
                      ),
              ],
            );
          },
        ),
      ),
    );
  }
}
